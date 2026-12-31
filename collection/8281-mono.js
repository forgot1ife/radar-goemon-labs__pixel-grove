window.pixelBatch("8281-mono",[
function(){
const raffia_sun_wall_mirror_mono = (() => {
  // 太陽の光芒を編んだラフィア丸壁鏡　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  function ray(a, r0, r1, w, long) {
    const c = Math.cos(a), s = Math.sin(a), P = (r, o) => [78 + c * r - s * o, 79 + s * r + c * o];
    const light = 0.5 - (c + s) * 0.18;
    poly([P(r0, -w), P(r1 - w * 1.2, -w * 0.62), P(r1, 0), P(r1 - w * 1.2, w * 0.62), P(r0, w)], (l, x, y) => {
      const r = Math.hypot(x - 78, y - 79), o = -(x - 78) * s + (y - 79) * c;
      const weave = Math.sin(r * 0.95 + o * (o > 0 ? -0.8 : 0.8)) > 0.45;
      return weave ? (long ? 0.18 : 0.08) : clamp(light + (long ? 0.45 : 0.2) - (o > 0 ? 0.12 : 0));
    }, 1.6);
    const a0 = P(r0, 0), a1 = P(r1 - 2, 0);
    seg(a0[0], a0[1], a1[0], a1[1], "K", 1);
  }
  function hanger() {
    path(arcPts(78, 19, 6, 8, Math.PI * 0.85, Math.PI * 2.15, 16), "W", 3, 1.5);
  }
  function mirrorFrame() {
    ell(78, 79, 40, 40, 0.5, 2);
    // 三つ編みの縁
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26;
      ell(78 + Math.cos(a) * 35, 79 + Math.sin(a) * 35, 6.4, 3.8, l => (l > 0.55 ? "W" : 0.25 + l * 0.8), 1.3, a + 0.85);
    }
    ell(78, 79, 30, 30, l => (l > 0.5 ? 0.85 : 0.35), 1.6);
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40;
      dot(78 + Math.cos(a) * 28, 79 + Math.sin(a) * 28, 1);
    }
  }
  function scene(f, t) {
    for (let i = 0; i < 16; i++) {
      const a = (i + 0.5) * TAU / 16 + Math.sin(t + i * 1.7) * 0.035;
      ray(a, 34, 53 + Math.sin(t * 2 + i * 2.1) * 1.5, 6.5, false);
    }
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + Math.sin(t * 2 + i * 0.9) * 0.028;
      ray(a, 34, 65 + Math.sin(t + i * TAU / 8) * 2, 6, true);
    }
    bake("frame", mirrorFrame);
    bake("hang", hanger);
    const pos = ((f % 48) / 48) * 130 - 65;
    ell(78, 79, 25, 25, (l, x, y, u, v) => {
      const d = (x - 78) + (y - 79) - pos;
      if (Math.abs(d) < 8) return "W";
      if (d > 12 && d < 16) return "W";
      const rim = u * u + v * v;
      return clamp(0.12 + (u + v + 1.4) * 0.17 + (rim > 0.82 && u + v > 0 ? 0.4 : 0));
    }, 1.6);
    path(arcPts(78, 79, 19, 19, 3.5, 4.4, 10), "W", 2);
    twinkle(f, 12, 66, 66, 5);
    twinkle(f, 36, 92, 91, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raffia_sun_wall_mirror_mono;
},
function(){
const raw_damascus_steel_billet_mono = (() => {
  // 波紋鋼の層が光る鍛造ダマスカス鋼塊　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層

  const FRONT = [[11, 70], [105, 93], [105, 133], [11, 108]];
  const TOP = [[11, 70], [52, 36], [146, 57], [105, 93]];
  const END = [[105, 93], [146, 57], [146, 94], [105, 133]];
  function wave(u, v) {
    const w = v + Math.sin(u * 0.085) * 6 + Math.sin(u * 0.23 + v * 0.11) * 3.2 + Math.sin(u * 0.041 - v * 0.19) * 4;
    const d = Math.hypot(u - 62, (v - 16) * 1.9), d2 = Math.hypot(u - 20, (v - 30) * 1.7);
    const k = d < 17 ? d * 1.15 : d2 < 13 ? d2 * 1.15 : w * 0.92;
    return Math.sin(k);
  }
  function steel(shine) {
    const lit = (x, y) => {
      const d = x + (y - 80) * 0.55 - shine;
      return Math.abs(d) < 9 ? 0.55 * (1 - Math.abs(d) / 9) + 0.12 : d > 14 && d < 18 ? 0.25 : 0;
    };
    poly(TOP, (l, x, y) => {
      const q = (y - 36 - (x - 52) * 0.223) / 34, u = x - 52 + q * 41;
      const s = wave(u, q * 34), sh = lit(x, y);
      return clamp(s > 0.25 ? 0.12 + sh * 1.3 : s > -0.15 ? 0.6 + sh : 0.98);
    }, 2.6);
    poly(FRONT, (l, x, y) => {
      const u = x - 11, v = y - 70 - u * 0.245;
      const s = wave(u * 1.05 + 7, v + 41), sh = lit(x, y);
      return clamp(s > 0.05 ? 0.02 + sh * 1.2 : s > -0.3 ? 0.4 + sh : 0.86 + sh - (v > 30 ? 0.3 : 0));
    }, 2.6);
    // 鍛え重ねた層が見える断面
    poly(END, (l, x, y) => {
      const u = x - 105, v = y - 93 + u * 0.88;
      const s = Math.sin(v * 1.35 + Math.sin(u * 0.2) * 1.6);
      return clamp((s > 0 ? 0.04 : 0.55) + lit(x, y) * 0.8 - (v > 32 ? 0.1 : 0));
    }, 2.6);
    path([[12, 70], [105, 93], [145, 58]], "W", 2.2);
    path([[105, 94], [105, 131]], "W", 1.6);
    path([[13, 69], [52, 37], [143, 57]], "W", 1.2);
  }
  function scene(f, t) {
    // 鍛造の欠けと刻印
    steel(-20 + (f % 48) * 4.4);
    for (const p of [[24, 112], [27, 113], [88, 129], [142, 62]]) dot(p[0], p[1], 1);
    ell(91, 108, 5.5, 6, "W", 1.6);
    ell(91, 108, 2.6, 3, "K", 0);
    dot(91, 108, 2);
    twinkle(f, 3, 33, 72, 6);
    twinkle(f, 17, 90, 46, 4);
    twinkle(f, 29, 105, 93, 6);
    twinkle(f, 40, 137, 64, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_damascus_steel_billet_mono;
},
function(){
const turkish_saz_baglama_mono = (() => {
  // 細長い棹と丸胴が優雅なトルコ弦楽器サズ　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const BX = 31, BY = 134, C = 0.66, D = -0.751, Z = 0.885;
  const P = (u, v) => [BX + (u * C - v * D) * Z, BY + (u * D + v * C) * Z];
  const PL = a => a.map(q => P(q[0], q[1]));
  const UV = (x, y) => [((x - BX) * C + (y - BY) * D) / Z, (-(x - BX) * D + (y - BY) * C) / Z];
  function width(u) {
    if (u < 0 || u > 74) return 0;
    if (u < 28) return 31 * Math.sqrt(1 - Math.pow((28 - u) / 28, 2));
    const s = (u - 28) / 46;
    return 31 - 26.5 * s * s * (3 - 2 * s);
  }
  function outline(off, k, u0, u1) {
    const a = [], b = [];
    for (let u = u0; u <= u1; u += 2) { a.push(P(u, off + width(u) * k)); b.push(P(u, off - width(u) * k)); }
    return a.concat(b.reverse());
  }
  function body() {
    // 張り合わせた縞の胴
    poly(outline(8, 1.05, 0, 74), (l, x, y) => {
      const [u, v] = UV(x, y), r = (v - 8) / (width(u) * 1.05 + 1);
      const rib = Math.floor((Math.asin(Math.max(-1, Math.min(1, r))) + 1.6) * 4.6);
      const edge = Math.abs(r) > 0.9 ? -0.2 : 0;
      return clamp((rib % 2 ? 0.14 : 0.66) + edge + (u > 45 ? 0.08 : 0));
    }, 2.4);
    poly(outline(-3, 0.94, 2, 74), (l, x, y) => {
      const [u, v] = UV(x, y);
      const grain = Math.sin(v * 1.25 + Math.sin(u * 0.07) * 2) > 0.82;
      return grain ? 0.45 : clamp(0.98 - Math.max(0, (v + 3) * 0.009) - (u < 14 ? 0.1 : 0));
    }, 2);
    path(outline(-3, 0.83, 6, 66).concat([P(6, -3)]), "K", 1.2);
    // 透かしの共鳴穴
    const h = P(41, -3);
    ell(h[0], h[1], 10, 10, "K", 1);
    ell(h[0], h[1], 7.6, 7.6, "W", 0);
    ell(h[0], h[1], 6, 6, "K", 0);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6;
      ell(h[0] + Math.cos(a) * 3.2, h[1] + Math.sin(a) * 3.2, 1.5, 1.5, "W", 0);
    }
    dot(h[0], h[1], 2);
    // 駒と緒止め
    poly(PL([[19, -13], [23, -13], [23, 7], [19, 7]]), 0.12, 1.5);
    poly(PL([[0, -8], [8, -6], [8, 2], [0, 4]]), 0.1, 1.5);
  }
  function neck() {
    poly(PL([[65, -7.5], [149, -6.5], [149, 1.5], [65, 2.5]]), (l, x, y) => {
      const [u, v] = UV(x, y);
      return v > -0.5 ? 0.2 : v > -5 ? 0.78 : 0.95;
    }, 2);
    for (let i = 0; i < 12; i++) {
      const u = 70 + i * 6.6 - i * i * 0.08;
      path(PL([[u, -6.5], [u + 0.5, 1.5]]), "K", 1.8);
    }
    poly(PL([[147, -8], [170, -6], [173, -2], [170, 3], [147, 3]]), mix(0.1, 0.6), 2);
    for (const [u, s] of [[153, 1], [165, 1], [156, -1], [166, -1]]) {
      const v = s > 0 ? 3 : -8;
      const a = P(u, v), b = P(u, v + s * 8), c = P(u - 4, v + s * 9), d = P(u + 4, v + s * 9);
      seg(a[0], a[1], b[0], b[1], "W", 2.6, 1.4);
      cap(c[0], c[1], d[0], d[1], 2.6, 2.6, mix(0.3, 1), 1.4);
    }
  }
  function note(x, y, double) {
    ell(x, y, 3.6, 2.8, "K", 1.6, -0.4);
    seg(x + 3, y - 1, x + 3, y - 13, "K", 1.8, 0);
    if (double) {
      ell(x + 10, y - 3, 3.6, 2.8, "K", 1.6, -0.4);
      seg(x + 13, y - 4, x + 13, y - 16, "K", 1.8);
      seg(x + 3, y - 13, x + 13, y - 16, "K", 3);
    } else path([[x + 3, y - 13], [x + 8, y - 8], [x + 7, y - 4]], "K", 1.8);
  }
  function scene(f, t) {
    bake("body", body);
    bake("neck", neck);
    const amp = [0, 1.8, 0, -1.8][f % 4] * (0.6 + 0.4 * Math.cos(t * 2));
    for (let k = 0; k < 3; k++) {
      const v = -6 + k * 3.2, pts = [];
      for (let i = 0; i <= 18; i++) {
        const u = 8 + i * (152 - 8) / 18;
        pts.push(P(u, v + (u > 22 && u < 80 ? Math.sin((u - 22) / 58 * Math.PI) * amp * (k % 2 ? -1 : 1) : 0)));
      }
      path(pts, "K", 1.2);
    }
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const x = 58 - s * 34 + Math.sin(s * 9 + k) * 4, y = 82 - s * 52;
      if (s > 0.05 && s < 0.93) {
        ell(x + 2, y - 5, 10, 11, "W", 0);
        note(x - 2, y, k === 1);
      }
      if (s < 0.4) {
        const r = 12 + s * 22;
        path(arcPts(P(41, -3)[0], P(41, -3)[1], r, r, 3.3, 4.3, 10), "W", 1.8, 1);
      }
    }
    twinkle(f, 10, 50, 108, 4);
    twinkle(f, 34, 134, 24, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return turkish_saz_baglama_mono;
},
function(){
const brass_tofu_skimmer_net_mono = (() => {
  // 豆腐をそっと掬う真鍮細網の丸杓子　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const brass = l => (l > 0.8 ? "W" : l > 0.55 ? 0.72 : l > 0.35 ? 0.45 : l > 0.18 ? 0.22 : 0.55);
  const CX = 64, CY = 101;
  function handle() {
    cap(100, 87, 139, 23, 6.5, 6, (l, x, y, s, v) => {
      const node = Math.abs(s - 0.34) < 0.02 || Math.abs(s - 0.72) < 0.02;
      if (node) return "K";
      if (Math.abs(s - 0.375) < 0.012 || Math.abs(s - 0.755) < 0.012) return "W";
      return Math.abs(v * 3 + Math.sin(s * 30)) < 0.35 ? 0.3 : clamp(0.3 + l * 0.75);
    }, 2.2);
    ell(139, 23, 4, 4, 0.55, 1.5);
    // 竹と針金をつなぐ口金
    cap(94, 92, 103, 83, 6, 7, brass, 2);
    seg(95, 86, 101, 92, "K", 1.6);
  }
  function net() {
    // 底の丸い網
    area(CX - 48, CY, CX + 48, CY + 40, (x, y) => {
      const u = (x - CX) / 46, v = (y - CY) / 36;
      if (v < 0 || u * u + v * v > 1) return null;
      const w = Math.sqrt(Math.max(0.02, 1 - v * v));
      const m = Math.asin(Math.max(-1, Math.min(1, u / w))) * 9, n = Math.asin(Math.min(1, v)) * 9;
      const wire = ((m + n * 0.9 + 40) % 2) < 0.62 || ((m - n * 0.9 + 40) % 2) < 0.62;
      return wire ? (u < -0.2 ? "W" : 0.7) : (u > 0.3 ? 0.04 : 0.14);
    }, 2.4);
    ell(CX, CY, 46, 18, (l, x, y) => {
      const a = (x - CX) + (y - CY) * 1.8, b = (x - CX) - (y - CY) * 1.8;
      return ((a + 200) % 9) < 1.8 || ((b + 200) % 9) < 1.8 ? 0.75 : 0.1;
    }, 2);
  }
  function rim() {
    path(arcPts(CX, CY, 46, 18, 0.02, Math.PI - 0.02, 40), "W", 4.4, 1.6);
    path(arcPts(CX, CY + 1.4, 46, 18, 0.15, Math.PI - 0.15, 32), 0.45, 1.6);
  }
  function tofu(t) {
    const w = Math.sin(t * 2), sx = w * 3.2, sq = Math.cos(t * 2) * 1.6;
    const T = (x, y, h) => [x + sx * h, y + sq * h];
    const L = T(33, 74, 1), B = T(60, 62, 1), R = T(94, 72, 1), F = T(66, 86, 1);
    const L0 = [36, 100], F0 = [66, 113], R0 = [91, 98];
    poly([L, F, [F0[0], F0[1]], L0], (l, x, y) => (hash(x, y) < 0.05 ? 0.35 : 0.86), 1.8);
    poly([F, R, R0, F0], (l, x, y) => clamp(0.58 - (y - 84) * 0.004 - (hash(x, y) < 0.05 ? 0.3 : 0)), 1.8);
    poly([L, B, R, F], (l, x, y) => (hash(x, y) < 0.03 ? 0.6 : "W"), 1.8);
    path([[L[0] + 1, L[1]], [F[0], F[1]], [R[0] - 1, R[1]]], 0.62, 1.4);
    path([[L[0] + 6, L[1] + 6], [L0[0] + 5, L0[1] - 7]], "W", 2.6);
    path([[B[0] - 16, B[1] + 9], [B[0] - 3, B[1] + 4]], 0.7, 1.4);
  }
  function steam(x, y, h, f, ph) {
    const list = [];
    for (let i = 0; i <= 44; i++) {
      const s = i / 44;
      if ((s * 2.2 - f / 24 + ph + 8) % 1 > 0.7) continue;
      list.push([x + Math.sin(s * 8 - f * TAU / 24 + ph * 7) * (1.5 + s * 4), y - s * h, s > 0.75 ? 1 : 2]);
    }
    beads(list, 1.5);
  }
  function scene(f, t) {
    bake("handle", handle);
    bake("net", net);
    tofu(t);
    bake("rim", rim);
    steam(47, 56, 30, f, 0.1);
    steam(70, 52, 38, f, 0.6);
    steam(92, 60, 28, f, 0.35);
    twinkle(f, 6, 30, 113, 5);
    twinkle(f, 22, 101, 87, 4);
    twinkle(f, 37, 47, 82, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_tofu_skimmer_net_mono;
},
function(){
const fx_ocean_biolum_ripple_mono = (() => {
  // 夜光虫の蒼白い光輪が広がる水面波紋　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 78, CY = 90, K = 0.62;
  function sea() {
    ell(CX, CY, 66, 66 * K, (l, x, y, u, v) => {
      const d = u * u + v * v;
      let c = 0.16 - d * 0.12;
      if (Math.sin(y * 1.1 + Math.sin(x * 0.11) * 3) > 0.9 && hash(x >> 3, y) > 0.45) c += 0.4;
      if (hash(x, y) < 0.014) return "W";
      return clamp(c);
    }, 2.6);
    path(arcPts(CX, CY, 63, 63 * K, 0.25, Math.PI - 0.25, 40), 0.45, 1.6);
  }
  function ripple(phase) {
    const r = 9 + phase * 53, w = 8.5 * (1 - phase * 0.62), glow = w * 1.9;
    area(CX - r - glow, CY - (r + glow) * K, CX + r + glow, CY + (r + glow) * K, (x, y) => {
      const d = Math.hypot(x - CX, (y - CY) / K) - r;
      const a = Math.atan2((y - CY) / K, x - CX);
      const wob = d + Math.sin(a * 9 + phase * 6) * 0.9;
      if (wob > glow || wob < -glow) return null;
      if (Math.abs(wob) < w * 0.42) return phase > 0.82 && Math.sin(a * 23) > 0.2 ? null : "W";
      if (Math.abs(wob) < w * 0.75) return "K";
      return wob < 0 ? clamp((1 - (-wob - w * 0.75) / (glow - w * 0.75)) * 0.75 * (1 - phase * 0.5)) > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? "W" : null : null;
    }, "in");
  }
  function sparkDrop(f, i) {
    const s = ((f + i * 7) % 24) / 24, a = i * 2.399 + Math.floor(((f + i * 7) % 48) / 24) * 0.0;
    const r = 34 + hash(i, 3) * 26;
    const x = CX + Math.cos(a) * (r + s * 4), y = CY + Math.sin(a) * (r + s * 4) * K - Math.sin(s * Math.PI) * (8 + hash(i, 9) * 20);
    if (i % 3 === 0) spark(x, y, Math.round(Math.sin(s * Math.PI) * 4.4));
    else if (s > 0.1 && s < 0.9) beads([[x, y, s < 0.65 ? 2 : 1]], 1.8);
  }
  function core(f, t) {
    const lift = Math.sin(t * 2) * 4;
    // 中央のしずくの柱と光球
    poly([[CX - 11, CY + 2], [CX - 3, CY - 7], [CX - 1.6, CY - 24 - lift], [CX + 1.6, CY - 24 - lift], [CX + 3, CY - 7], [CX + 11, CY + 2], [CX, CY + 6]], (l, x, y) => (x < CX - 1 ? "W" : 0.62), 2);
    const y = CY - 36 - lift * 1.6;
    ell(CX, y, 13, 13, (l, X, Y, u, v) => {
      const d = u * u + v * v;
      return d > 0.62 ? (((X + Y + f) % 4) < 2 ? "W" : 0.3) : "K";
    }, 2);
    ell(CX, y, 8.4 + Math.sin(t * 4), 8.4 + Math.sin(t * 4), l => (l > 0.45 ? "W" : 0.6), 1);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + t / 2, r0 = 17, r1 = 20 + (k % 2) * 3 + Math.sin(t * 3 + k) * 2;
      seg(CX + Math.cos(a) * r0, y + Math.sin(a) * r0, CX + Math.cos(a) * r1, y + Math.sin(a) * r1, "W", 2, 1.4);
    }
  }
  function scene(f, t) {
    bake("sea", sea);
    for (let k = 0; k < 3; k++) ripple(((f + k * 16) % 48) / 48);
    core(f, t);
    for (let i = 0; i < 11; i++) sparkDrop(f, i);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_ocean_biolum_ripple_mono;
},
function(){
const seahorse_prehensile_tail_mono = (() => {
  // くるんと巻くタツノオトシゴの尾　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層

  const COUNT = 25;
  function spine(curl) {
    const pts = [];
    let x = 0, y = 0, a = Math.PI * 0.62;
    const step = [];
    for (let i = 0; i <= COUNT; i++) step.push(12.8 * Math.pow(1 - i / (COUNT + 7), 0.9));
    for (let i = 0; i <= COUNT; i++) {
      const s = i / COUNT;
      pts.push([x, y, a, 21 * Math.pow(1 - s * 0.9, 0.95)]);
      a += 0.05 + Math.pow(s, 1.7) * 0.62 * curl;
      x += Math.cos(a) * step[i]; y += Math.sin(a) * step[i];
    }
    return pts;
  }
  // 中くらいの巻き具合を基準に位置と大きさを固定する
  const FIT = (() => {
    let a = 999, b = 999, c = -999, d = -999;
    for (const curl of [0.87, 1, 1.13]) {
      for (const p of spine(curl)) {
        a = Math.min(a, p[0] - p[3] - 4); b = Math.min(b, p[1] - p[3] - 4);
        c = Math.max(c, p[0] + p[3] + 4); d = Math.max(d, p[1] + p[3] + 4);
      }
    }
    const z = 134 / Math.max(c - a, d - b);
    return [z, 78 - (a + c) / 2 * z, 78 - (b + d) / 2 * z];
  })();
  function scene(f, t) {
    const curl = 1 + Math.sin(t) * 0.12;
    const p = spine(curl).map(q => [q[0] * FIT[0] + FIT[1], q[1] * FIT[0] + FIT[2], q[2], q[3] * FIT[0]]);
    // 先端から付け根へ重ねる
    for (let i = COUNT - 1; i >= 0; i--) {
      const a = p[i], b = p[i + 1];
      const na = [-Math.sin(a[2]), Math.cos(a[2])], nb = [-Math.sin(b[2]), Math.cos(b[2])];
      const tx = Math.cos(a[2]), ty = Math.sin(a[2]);
      const P = (q, n, k) => [q[0] + n[0] * q[3] * k, q[1] + n[1] * q[3] * k];
      // 節の突起
      const s0 = P(a, na, -0.75), s1 = P(a, na, -1.34), s2 = P(b, nb, -0.8);
      if (i < COUNT - 3) poly([s0, [s1[0] - tx, s1[1] - ty], s2], mix(0.45, 1), 1.8);
      const quad = [P(a, na, -1), P(a, na, 0), P(a, na, 1), P(b, nb, 1.08), [b[0] + tx * 2, b[1] + ty * 2], P(b, nb, -1.08)];
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const glint = Math.max(0, 1 - Math.abs((i - ((f % 48) / 48) * 36 + 4)) / 3);
      poly(quad, (l, x, y) => {
        const v = ((x - mx) * na[0] + (y - my) * na[1]) / (a[3] || 1);
        const u = ((x - a[0]) * tx + (y - a[1]) * ty) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1);
        let c = 0.92 - Math.abs(v + 0.3) * 0.55 + glint * 0.4;
        if (u > 0.68) c -= 0.34;
        if (hash(x, y) < 0.06) c -= 0.3;
        return clamp(c);
      }, 2);
      const m0 = P(a, na, -0.34), m1 = P(b, nb, -0.34);
      if (a[3] > 5) {
        seg(m0[0], m0[1], m1[0], m1[1], "W", 2);
        const k0 = P(a, na, 0.42), k1 = P(b, nb, 0.42);
        seg(k0[0], k0[1], k1[0], k1[1], "K", 1.4);
        ell(k0[0], k0[1], 1.8, 1.8, "W", 1.2);
      }
    }
    // 胴へ続く切り口
    const h = p[0], nx = -Math.sin(h[2]), ny = Math.cos(h[2]);
    cap(h[0] + nx * h[3] * 0.92, h[1] + ny * h[3] * 0.92, h[0] - nx * h[3] * 0.92, h[1] - ny * h[3] * 0.92, 4, 4, mix(0.35, 1), 2);
    twinkle(f, 4, 130, 36, 5);
    twinkle(f, 20, 28, 46, 4);
    twinkle(f, 34, 122, 126, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return seahorse_prehensile_tail_mono;
},
function(){
const watch_mainspring_winder_mono = (() => {
  // 時計ぜんまいを巻き収める真鍮筒具　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const brass = l => (l > 0.82 ? "W" : l > 0.6 ? 0.75 : l > 0.42 ? 0.5 : l > 0.24 ? 0.28 : l > 0.1 ? 0.12 : 0.5);
  const DX = 48, DY = 105;
  const u = Math.cos(-0.72), v = Math.sin(-0.72);
  const P = (s, o) => [DX + u * s - v * (o || 0), DY + v * s + u * (o || 0)];
  function rod(s0, s1, r, tone, lw) {
    const a = P(s0), b = P(s1);
    cap(a[0], a[1], b[0], b[1], r, r, tone, lw);
  }
  function body() {
    rod(30, 80, 7, (l, x, y, s, side) => brass(clamp(0.55 - side * 0.55)), 2.4);
    // 握りの刻み
    rod(48, 68, 9.5, (l, x, y, s, side) => {
      const q = (x - DX) * u + (y - DY) * v, o = -(x - DX) * v + (y - DY) * u;
      return ((q + o + 200) % 5 < 1.5) || ((q - o + 200) % 5 < 1.5) ? (o < 0 ? 0.55 : 0.1) : (o < -3 ? "W" : o < 3 ? 0.7 : 0.35);
    }, 2.2);
    for (const [s, r] of [[44, 11], [70, 11], [76, 9]]) rod(s, s + 1.5, r, (l, x, y, a, side) => brass(clamp(0.55 - side * 0.55)), 2);
    // 香箱の胴
    ell(DX + 3, DY + 4, 34, 34, mix(0.05, 0.6), 2.4);
    ell(DX, DY, 34, 34, (l, x, y, a, b) => {
      const d = a * a + b * b;
      if (d > 0.9) return a + b < -0.3 ? "W" : 0.3;
      if (d > 0.7) return brass(clamp(0.5 - (a + b) * 0.42));
      return "K";
    }, 2);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.3;
      ell(DX + Math.cos(a) * 30.5, DY + Math.sin(a) * 30.5, 2, 2, "W", 1.2);
    }
  }
  function spring(f, t) {
    // 回すほど中心へ締まる銀の渦巻き
    const tight = (1 - Math.cos(t)) / 2;
    const pts = [], turns = 3.3 + tight * 0.9, inner = 8, outer = 27;
    for (let i = 0; i <= 190; i++) {
      const s = i / 190, r = inner + (outer - inner) * Math.pow(s, 1 + tight * 0.75);
      const a = t * 2 + s * turns * TAU;
      pts.push([DX + Math.cos(a) * r, DY + Math.sin(a) * r]);
    }
    path(pts, "W", 2.8);
    const e = pts[pts.length - 1];
    seg(e[0], e[1], DX + (e[0] - DX) * 1.1, DY + (e[1] - DY) * 1.1, "W", 3.4);
    ell(DX, DY, 8, 8, chrome, 2);
    const h = [DX + Math.cos(t * 2) * 9.5, DY + Math.sin(t * 2) * 9.5];
    path([[DX, DY], [DX + Math.cos(t * 2 - 0.6) * 8, DY + Math.sin(t * 2 - 0.6) * 8], h], "W", 3, 1.2);
    ell(DX, DY, 3, 3, "K", 0);
    dot(DX - 1, DY - 1, 2);
  }
  function crank(f, t) {
    const hub = P(82), a = t * 2;
    // 軸に直角な面を回るハンドル
    const at = q => [hub[0] - v * Math.cos(q) * 27 + u * Math.sin(q) * 10, hub[1] + u * Math.cos(q) * 27 + v * Math.sin(q) * 10];
    const k = at(a), tip = [k[0] + u * 17, k[1] + v * 17];
    const trail = [];
    for (let i = 0; i <= 10; i++) trail.push(at(a - 1.5 + i * 0.1));
    path(trail, "W", 2, 1.2);
    const arm = () => {
      cap(hub[0], hub[1], k[0], k[1], 5.5, 4.6, chrome, 2.4);
      cap(k[0], k[1], tip[0], tip[1], 3.6, 3.6, brass, 2);
      ell(tip[0], tip[1], 8.5, 8.5, (l, x, y) => {
        if (l > 0.82) return "W";
        return Math.sin((y + Math.sin(x * 0.5) * 2) * 1.6) > 0.5 ? l * 0.3 : l * 0.75;
      }, 2.2);
      ell(k[0], k[1], 2.4, 2.4, "W", 1.2);
    };
    if (Math.sin(a) < -0.3) arm();
    ell(hub[0], hub[1], 9, 9, brass, 2.4);
    if (Math.sin(a) >= -0.3) arm();
    ell(hub[0], hub[1], 2.6, 2.6, "W", 1.4);
  }
  function scene(f, t) {
    bake("body", body);
    spring(f, t);
    crank(f, t);
    twinkle(f, 6, 29, 71, 5);
    twinkle(f, 22, 98, 70, 4);
    twinkle(f, 38, 82, 128, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return watch_mainspring_winder_mono;
},
function(){
const char_gold_leaf_beater_mono = (() => {
  // 金箔を極薄に打ち伸ばす金箔打ち職人　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function cap(x0, y0, x1, y1, r0, r1, tone, lw) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - t * ax, ey = y - y0 - t * ay, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof tone !== "function") return tone;
      return tone(clamp(((-0.55 * ex - 0.83 * ey) / (w || 1) + 1) / 2), x, y, t, ((x - x0) * ay - (y - y0) * ax) / (len * (w || 1)));
    }, lw);
  }
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const indigo = (l, x, y) => (((x + y * 2) % 6 === 0) ? 0.5 : 0.08 + l * 0.2);
  const skin = l => (l > 0.45 ? "W" : 0.62 + l * 0.4);
  function body() {
    // 脚と胴
    ell(43, 126, 27, 15, indigo, 2.4);
    poly([[40, 62], [68, 58], [84, 68], [82, 106], [76, 128], [30, 126], [30, 90]], indigo, 2.4);
    path([[46, 63], [60, 80], [70, 63]], "W", 4, 1);
    path([[60, 80], [56, 108]], "W", 1.6);
    poly([[31, 104], [81, 102], [80, 113], [31, 116]], (l, x, y) => ((x % 4) < 2 ? 0.55 : 0.9), 1.8);
    path([[50, 114], [46, 128]], "W", 2, 1);
    path([[34, 86], [42, 98]], "W", 1.2);
    path([[20, 128], [38, 122], [52, 134]], "W", 1.4);
  }
  function head(nod) {
    const y = 40 + nod;
    cap(58, y + 14, 58, y + 24, 7, 7, mix(0.45, 0.9), 2);
    ell(58, y, 19, 20, skin, 2.4);
    // 髪
    area(36, y - 24, 80, y + 6, (x, Y) => {
      const u = (x - 57) / 21, w = (Y - y + 2) / 22;
      if (u * u + w * w > 1 || Y > y - 9 + (x < 47 ? (47 - x) * 1.4 : 0) + Math.abs((x % 7) - 3)) return null;
      return (x + Y * 2) % 7 === 0 ? 0.55 : 0.04;
    }, 1.8);
    // 鉢巻き
    poly([[37, y - 12], [57, y - 16], [78, y - 11], [78, y - 4], [57, y - 9], [37, y - 5]], (l, x, Y) => (x > 68 ? 0.7 : "W"), 1.8);
    poly([[38, y - 10], [26, y - 17], [28, y - 7]], "W", 1.6);
    poly([[38, y - 7], [25, y + 2], [32, y + 6]], 0.8, 1.6);
    ell(38, y - 8, 4, 4, "W", 1.6);
    // 顔
    path([[57, y - 2], [63, y - 1]], "K", 2.4);
    path([[70, y - 1], [75, y - 2]], "K", 2.4);
    ell(61, y + 3, 1.8, 2, "K", 0);
    ell(72, y + 3, 1.6, 2, "K", 0);
    path([[68, y + 3], [70, y + 9], [67, y + 9]], "K", 1.2);
    path([[62, y + 14], [68, y + 13], [72, y + 14]], "K", 1.6);
    ell(45, y + 4, 3.6, 5, skin, 1.4);
    dot(45, y + 4, 1);
    for (let k = 0; k < 3; k++) seg(52 + k * 2, y + 10, 54 + k * 2, y + 7, "K", 1);
  }
  function anvil() {
    // 石の台
    poly([[72, 112], [134, 112], [142, 140], [66, 140]], (l, x, y) => {
      let c = 0.55 - (x - 100) * 0.004 - (y - 112) * 0.008;
      const h = hash(x >> 1, y >> 1);
      if (h < 0.14) c -= 0.35; else if (h > 0.9) c += 0.35;
      return clamp(c);
    }, 2.4);
    poly([[76, 103], [130, 103], [138, 113], [68, 113]], (l, x, y) => (hash(x, y) < 0.08 ? 0.4 : 0.85), 2);
  }
  function leaf(f, hit) {
    const b = hit ? 2 : 0;
    for (let k = 0; k < 3; k++) box(78 - k, 105 - k * 3, 46 + k * 2, 4, 1, k % 2 ? 0.7 : "W", 1.2);
    poly([[81, 94 + b], [120, 94 + b], [125, 100], [76, 100]], (l, x, y) => {
      const d = (x + y * 2 - f * 4 + 960) % 40;
      return d < 7 ? "W" : hash(x, y) < 0.16 ? 0.3 : 0.74;
    }, 1.8);
    path([[84, 96 + b], [96, 98 + b], [106, 95 + b], [117, 98 + b]], "W", 1.2);
  }
  function mallet(a) {
    const sx = 76, sy = 70;
    const ex = sx + 17, ey = sy + 8 - a * 14;
    const hx = 103 + a * 3, hy = 77 - a * 27;
    cap(sx, sy, ex, ey, 10, 8, indigo, 2.4);
    path([[sx - 4, sy - 7], [ex - 2, ey - 7]], "W", 1.4);
    cap(ex, ey, hx, hy, 6, 4.6, skin, 2);
    // 木槌
    const ang = 0.95 - a * 1.55, dx = Math.cos(ang), dy = Math.sin(ang);
    const tx = hx + dx * 17, ty = hy + dy * 17;
    cap(hx - dx * 7, hy - dy * 7, tx, ty, 2.8, 2.8, mix(0.25, 0.8), 2);
    cap(tx + dy * 13, ty - dx * 13, tx - dy * 13, ty + dx * 13, 9, 9, (l, x, y, s, side) => {
      if (s < 0.14 || s > 0.86) return "K";
      if (Math.abs(s - 0.22) < 0.05 || Math.abs(s - 0.78) < 0.05) return "W";
      return Math.sin(side * 9 + Math.sin(s * 7) * 2) > 0.6 ? 0.2 : clamp(0.35 + l * 0.6);
    }, 2.4);
    ell(hx, hy, 6, 6, skin, 1.8);
    path([[hx - 3, hy - 1], [hx + 3, hy + 1]], "K", 1.2);
  }
  function scene(f, t) {
    const c = f % 24;
    const a = c < 14 ? Math.sin(c / 14 * Math.PI / 2) : c < 17 ? 1 : c < 20 ? 1 - Math.pow((c - 16) / 3, 2) : 0;
    const hit = c >= 19 && c < 23;
    bake("body", body);
    head(hit ? 2 : c < 14 ? -Math.round(a) : 0);
    bake("anvil", anvil);
    leaf(f, hit);
    // 紙を押さえる左手
    cap(44, 72, 52, 96, 10, 8, indigo, 2.4);
    cap(52, 96, 72, 101, 6, 5, skin, 2);
    ell(76, 102, 6, 4.6, skin, 1.8);
    for (let k = 0; k < 3; k++) seg(77 + k * 2, 100, 79 + k * 2, 105, "K", 1);
    mallet(a);
    const q = (f + 5) % 24;
    if (q < 12) {
      const list = [[72, 90, -1.2], [132, 90, 1.2], [138, 104, 1], [64, 82, -1], [124, 76, 0.7], [88, 82, -0.5]];
      list.forEach((p, i) => {
        const x = p[0] + p[2] * q * 0.45, y = p[1] - q * 1.1 + q * q * 0.06 + (i % 2) * 3;
        spark(x, y, Math.max(1, Math.round((i < 3 ? 5 : 3.4) * (1 - q / 13))));
      });
    }
    if (hit) for (const [x0, y0, x1, y1] of [[76, 90, 68, 86], [125, 90, 134, 84], [128, 97, 140, 96]]) seg(x0, y0, x1, y1, "W", 2.4, 1.4);
    twinkle(f, 2, 92, 97, 3);
    twinkle(f, 26, 110, 97, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_gold_leaf_beater_mono;
},
function(){
const chalk_flint_band_cliff_mono = (() => {
  // 白亜の崖に黒い火打石の帯が走る地形　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mix = (a, b) => l => a + (b - a) * l;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  // 黒ふち付きの白い粒 [x, y, 半径]
  function beads(list, edge) {
    for (let pass = 0; pass < 2; pass++) {
      for (const q of list) for (const o of disc(pass ? q[2] : q[2] + (edge || 1.5))) dot(Math.round(q[0]) + o[0], Math.round(q[1]) + o[1], pass ? 2 : 1);
    }
  }
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CLIFF = [[20, 40], [34, 34], [56, 37], [76, 30], [99, 33], [118, 29], [128, 35], [132, 56], [128, 74], [136, 96], [134, 122], [110, 128], [78, 122], [52, 127], [20, 121], [24, 94], [16, 74], [22, 58]];
  function cliff() {
    poly(CLIFF, (l, x, y) => {
      let c = 0.98;
      const face = x + Math.sin(y * 0.09) * 5;
      if (face > 110) c = 0.68 - (face - 110) * 0.006;
      else if (face > 52 && face < 66) c = 0.82 + (face - 52) * 0.012;
      if (x < 27) c = 0.78;
      if (hash(x, y) < 0.025) c -= 0.5;
      if (y > 110) c -= (y - 110) * 0.018;
      return clamp(c);
    }, 2.6);
    // 地層と縦の割れ目
    for (const y of [50, 61, 92, 106]) {
      const pts = [];
      for (let x = 24; x <= 130; x += 7) pts.push([x, y + Math.sin(x * 0.13 + y) * 2]);
      for (let i = 1; i < pts.length; i++) if (hash(i, y) > 0.22) seg(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "K", 1.2);
    }
    for (const c of [[[40, 37], [44, 52], [39, 64], [43, 72]], [[84, 32], [80, 48], [86, 66]], [[58, 90], [62, 104], [57, 122]], [[110, 34], [114, 58], [108, 72], [114, 94], [110, 124]], [[96, 92], [92, 112]], [[31, 94], [35, 112]]]) {
      path(c, "K", 1.6);
      path(c.map(p => [p[0] + 2, p[1]]), 0.55, 1);
    }
    // 火打石の帯
    for (let i = 0; i < 15; i++) {
      const x = 22 + i * 7.6, y = 78 + Math.sin(i * 0.7) * 2.6 + (hash(i, 1) - 0.5) * 3;
      const rx = 3.4 + hash(i, 2) * 1.8, ry = 3 + hash(i, 3) * 2;
      ell(x, y, rx, ry, l => (l > 0.86 ? "W" : l * 0.3), 1.2, (hash(i, 4) - 0.5) * 1.2);
    }
    for (let i = 0; i < 13; i++) ell(27 + i * 8.3 + hash(i, 5) * 4, 98 + Math.sin(i) * 2 + (i % 3), 1.6 + hash(i, 6), 1.5, "K", 0);
    for (let i = 0; i < 9; i++) ell(30 + i * 11 + hash(i, 8) * 5, 55 + (i % 2) * 2, 1.4, 1.2, 0.15, 0);
    // 崖裾の崩れ石
    for (let i = 0; i < 11; i++) {
      const x = 22 + i * 11 + hash(i, 9) * 4;
      ell(x, 124 + hash(i, 10) * 4, 5 + hash(i, 11) * 3, 4 + hash(i, 12) * 2, mix(0.3, 1), 1.6);
    }
  }
  function turf(t) {
    const top = [[19, 41], [34, 34], [56, 37], [76, 30], [99, 33], [118, 29], [129, 36]];
    poly(top.concat([[131, 41], [118, 37], [99, 42], [76, 39], [56, 45], [34, 42], [21, 48]]), (l, x, y) => ((x * 3 + y * 5) % 7 < 2 ? 0.75 : 0.2), 2);
    for (let i = 0; i < 24; i++) {
      const x = 22 + i * 4.55;
      let y = 40;
      for (let k = 1; k < top.length; k++) if (x >= top[k - 1][0] && x <= top[k][0]) y = top[k - 1][1] + (top[k][1] - top[k - 1][1]) * (x - top[k - 1][0]) / (top[k][0] - top[k - 1][0]);
      const bend = 2.5 + Math.sin(t * 2 - i * 0.5) * 2.6, h = 5 + hash(i, 13) * 4;
      path([[x, y + 1], [x + bend * 0.35, y - h * 0.6], [x + bend, y - h]], i % 3 === 0 ? "W" : 0.4, 1.8, 1.1);
    }
  }
  function sea(f) {
    const ph = f * TAU / 24;
    const pts = [];
    for (let x = 9; x <= 147; x += 3) pts.push([x, 128 + Math.sin(x * 0.17 - ph) * 2.2]);
    poly(pts.concat([[144, 137], [128, 142], [28, 142], [12, 137]]), (l, x, y) => {
      const w = Math.sin(y * 1.05 + Math.sin(x * 0.12 - ph) * 2.2);
      if (w > 0.72 && Math.sin(x * 0.21 + y - ph) > -0.2) return "W";
      return clamp(0.32 - (y - 128) * 0.018);
    }, 2.2);
    path(pts, "W", 2.6);
    for (let x = 18; x < 140; x += 12) {
      const y = 126 + Math.sin(x * 0.17 - ph) * 2.2;
      beads([[x + Math.sin(ph + x) * 2, y, 1.5]], 1);
    }
  }
  function gull(x, y, a) {
    path([[x - 9, y - a], [x - 4, y - 3], [x, y]], "W", 2.4, 1.6);
    path([[x, y], [x + 4, y - 3], [x + 9, y - a]], "W", 2.4, 1.6);
    ell(x, y + 1, 2.2, 1.8, "W", 1.3);
  }
  function scene(f, t) {
    bake("cliff", cliff);
    turf(t);
    sea(f);
    gull(42 + Math.sin(t) * 6, 16 + Math.cos(t) * 2, Math.sin(t * 4) * 4);
    gull(101 + Math.sin(t + 2) * 5, 13 + Math.sin(t * 2), Math.sin(t * 4 + 2) * 3.4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chalk_flint_band_cliff_mono;
},
function(){
const bg_clockmaker_attic_window_mono = (() => {
  // 大時計の裏側から夕暮れの街を望む景　1bit 12fps 48コマ
  const S = 156, N = S * S, TAU = Math.PI * 2;
  const INK = 0xff1a1010, PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const msk = new Uint8Array(N), ids = new Int32Array(N), vals = new Uint8Array(N), store = {}, discs = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白
  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const chrome = l => (l > 0.84 ? 1 : l > 0.66 ? 0.72 : l > 0.5 ? 0.95 : l > 0.28 ? 0.45 : l > 0.12 ? 0.18 : 0.45);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  const ink = (t, x, y) => (t === "K" ? 1 : t === "W" ? 2 : t * 16 > BM[(y & 3) * 4 + (x & 3)] + 0.5 ? 2 : 1);
  // lw: 外側の黒輪郭の太さ / "in": 描画済みの面の内側だけ塗る
  function area(x0, y0, x1, y1, fn, lw) {
    const clip = lw === "in";
    const w = lw === undefined ? 2 : clip ? 0 : lw;
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    let n = 0;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x;
        if (clip && !g[i]) continue;
        const c = fn(x, y);
        if (c === null) continue;
        ids[n] = i; vals[n] = ink(c, x, y); msk[i] = 1; n++;
      }
    }
    if (w > 0) {
      const r = disc(w);
      for (let k = 0; k < n; k++) {
        const i = ids[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let j = 0; j < r.length; j++) {
          const X = x + r[j][0], Y = y + r[j][1];
          if (X > 0 && Y > 0 && X < S - 1 && Y < S - 1 && !msk[Y * S + X]) g[Y * S + X] = 1;
        }
      }
    }
    for (let k = 0; k < n; k++) { g[ids[k]] = vals[k]; msk[ids[k]] = 0; }
  }
  const val = (t, a, b, c, d, e) => (typeof t === "function" ? t(a, b, c, d, e) : t);
  // tone(光量0..1, x, y, u, v)
  function ell(cx, cy, rx, ry, tone, lw, rot) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof tone !== "function") return tone;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      return tone(clamp((-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45), x, y, u, v);
    }, lw);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.013, xj = p[j][0], yj = p[j][1] - 0.013;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, tone, lw) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      if (!inside(p, x, y)) return null;
      return val(tone, clamp(1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55)), x, y);
    }, lw);
  }
  // 丸い棒。tone(光量, x, y, 長さ方向0..1, 断面-1..1)
  function box(x0, y0, w, h, r, tone, lw) {
    area(x0, y0, x0 + w, y0 + h, (x, y) => {
      if (x < x0 || y < y0 || x > x0 + w || y > y0 + h) return null;
      const ex = Math.max(x0 + r - x, 0, x - (x0 + w - r)), ey = Math.max(y0 + r - y, 0, y - (y0 + h - r));
      if (ex * ex + ey * ey > r * r + 0.5) return null;
      const u = (x - x0) / w, v = (y - y0) / h;
      return val(tone, clamp(1 - u * 0.45 - v * 0.55), x, y, u, v);
    }, lw);
  }
  // 太さ w の折れ線。edge で黒ふちを付ける
  function path(p, tone, w, edge) {
    const h = (w || 1.6) / 2;
    for (let k = 0; k < (edge ? 2 : 1); k++) {
      const half = edge && !k ? h + edge : h, t = edge && !k ? "K" : tone;
      for (let i = 1; i < p.length; i++) {
        const x0 = p[i - 1][0], y0 = p[i - 1][1], ax = p[i][0] - x0, ay = p[i][1] - y0, L = ax * ax + ay * ay || 1;
        area(Math.min(x0, x0 + ax) - half, Math.min(y0, y0 + ay) - half, Math.max(x0, x0 + ax) + half, Math.max(y0, y0 + ay) + half, (x, y) => {
          const s = clamp(((x - x0) * ax + (y - y0) * ay) / L), ex = x - x0 - s * ax, ey = y - y0 - s * ay;
          return ex * ex + ey * ey <= half * half + 0.15 ? t : null;
        }, 0);
      }
    }
  }
  const seg = (x0, y0, x1, y1, tone, w, edge) => path([[x0, y0], [x1, y1]], tone, w, edge);
  function arcPts(cx, cy, rx, ry, a0, a1, n) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return p;
  }
  function spark(x, y, r) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) { dot(x + i, y - 1, 1); dot(x + i, y + 1, 1); dot(x - 1, y + i, 1); dot(x + 1, y + i, 1); }
    dot(x - r - 2, y, 1); dot(x + r + 2, y, 1); dot(x, y - r - 2, 1); dot(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { dot(x + i, y, 2); dot(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) dot(x + a, y + b, 2);
  }
  function twinkle(f, at, x, y, R) {
    const t = (f - at + 48) % 48;
    if (t < 10) spark(x, y, Math.round((R || 5) * [0.35, 0.6, 0.85, 1, 1, 0.85, 0.65, 0.5, 0.35, 0.25][t]));
  }
  // 黒ふち付きの白い粒 [x, y, 半径]
  // 一度だけ描いて使い回す層
  function bake(key, fn, ox, oy) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      const idx = [];
      for (let i = 0; i < N; i++) if (g[i]) idx.push(i);
      L = store[key] = { i: Int32Array.from(idx), c: Uint8Array.from(idx, i => g[i]) };
      g = prev;
    }
    const mx = Math.round(ox || 0), my = Math.round(oy || 0);
    for (let k = 0; k < L.i.length; k++) {
      const i = L.i[k];
      if (mx || my) dot((i % S) + mx, ((i / S) | 0) + my, L.c[k]);
      else g[i] = L.c[k];
    }
  }

  const CX = 78, CY = 70, R = 54;
  function sky(f) {
    const drift = (f % 48) / 48 * 62;
    ell(CX, CY, R, R, (l, x, y) => {
      let c = 0.42 + clamp((y - 20) / 72) * 0.56;
      // 流れる夕雲
      for (const [cy, off, len] of [[43, 0, 17], [58, 34, 20], [30, 46, 13]]) {
        const u = ((x - drift - off) % 62 + 62) % 62 - 31, v = (y - cy) / 4.2;
        const puff = (u * u) / (len * len) + v * v - Math.abs(Math.sin(u * 0.32)) * 0.45;
        if (puff < 1) c = v > 0.2 ? 0.25 : 1;
      }
      const s = (x - 100) * (x - 100) + (y - 78) * (y - 78);
      if (s < 121) c = 1; else if (s < 196) c = 0.45;
      return clamp(c);
    }, 0);
  }
  function town() {
    const house = (x, w, top, peak, tone) => {
      poly([[x, top], [x + w / 2, top - peak], [x + w, top], [x + w, 126], [x, 126]], tone, 1.4);
      path([[x, top], [x + w / 2, top - peak], [x + w, top]], "W", 1.2);
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) if (hash(x + k, j) > 0.3) box(x + 3 + k * (w - 9), top + 4 + j * 9, 2.6, 3.6, 0, "W", 0);
    };
    house(20, 18, 96, 11, 0.2);
    house(36, 16, 88, 12, 0.06);
    box(56, 70, 9, 44, 0, 0.1, 1.4);
    poly([[54, 71], [60.5, 52], [67, 71]], 0.1, 1.4);
    ell(60.5, 78, 2.4, 2.4, "W", 0);
    house(65, 22, 100, 13, 0.4);
    house(86, 17, 93, 10, 0.05);
    house(101, 16, 101, 12, 0.3);
    house(116, 18, 95, 11, 0.08);
    box(45, 84, 4, 8, 0, 0.05, 1);
    box(110, 91, 4, 8, 0, 0.05, 1);
    box(34, 119, 90, 8, 0, "K", 0);
  }
  function dial() {
    // 透かし文字盤
    const ring = (r, tone, w) => path(arcPts(CX, CY, r, r, 0, TAU, 72), tone, w);
    ring(R - 1, "K", 5);
    ring(R - 12, "K", 2.4);
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12, c = Math.cos(a), s = Math.sin(a);
      const n = i % 3 === 0 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const o = n === 2 ? (k ? 2.4 : -2.4) : 0;
        seg(CX + c * (R - 11) - s * o, CY + s * (R - 11) + c * o, CX + c * (R - 3) - s * o, CY + s * (R - 3) + c * o, "K", 3);
      }
      if (i % 3 === 0) seg(CX + c * 14, CY + s * 14, CX + c * (R - 13), CY + s * (R - 13), "K", 2);
    }
    ring(14, "K", 2);
  }
  function wall() {
    area(11, 11, 145, 145, (x, y) => {
      if (Math.hypot(x - CX, y - CY) < R + 2) return null;
      const row = Math.floor(y / 9), bx = (x + (row % 2) * 9) % 18;
      if (y % 9 === 0 || bx === 0) return 0;
      if (y % 9 === 1) return 0.35;
      return clamp(0.16 - (y - 70) * 0.001 + (hash(x >> 2, y) < 0.1 ? 0.14 : 0));
    }, 2);
    path(arcPts(CX, CY, R + 3, R + 3, 0, TAU, 80), chrome(0.9), 3, 1.4);
    path(arcPts(CX, CY, R + 7, R + 7, 0, TAU, 80), 0.6, 2);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      ell(CX + Math.cos(a) * (R + 5), CY + Math.sin(a) * (R + 5), 1.8, 1.8, "W", 1);
    }
    // 梁と床板
    for (const s of [0, 1]) poly(s ? [[145, 11], [145, 36], [118, 11]] : [[11, 11], [38, 11], [11, 36]], (l, x, y) => (((s ? x - y : x + y) % 7) < 2 ? 0.75 : 0.35), 2);
    box(11, 131, 134, 14, 0, (l, x, y) => (y < 134 ? "W" : (x % 27 < 2) ? 0 : Math.sin(y * 1.7 + Math.sin(x * 0.08) * 3) > 0.6 ? 0.2 : 0.55), 2);
  }
  function gear(cx, cy, r, teeth, a, tone) {
    const pts = [];
    for (let i = 0; i < teeth; i++) {
      for (const [o, k] of [[0, 1], [0.34, 1.2], [0.6, 1.2], [0.94, 1]]) {
        const q = a + (i + o) * TAU / teeth;
        pts.push([cx + Math.cos(q) * r * k, cy + Math.sin(q) * r * k]);
      }
    }
    poly(pts, tone, 2.2);
    ell(cx, cy, r * 0.74, r * 0.74, "K", 0);
    for (let k = 0; k < 5; k++) {
      const q = a + k * TAU / 5;
      seg(cx, cy, cx + Math.cos(q) * r * 0.78, cy + Math.sin(q) * r * 0.78, 0.72, Math.max(3, r * 0.18));
    }
    ell(cx, cy, r * 0.28, r * 0.28, chrome, 1.5);
    ell(cx, cy, 2, 2, "K", 0);
  }
  const brass = l => (l > 0.7 ? "W" : l > 0.4 ? 0.7 : 0.45);
  function scene(f, t) {
    const p = (f % 16) / 48;
    bake("sky" + (f % 48 >> 1), () => sky(f % 48 & 62));
    bake("town", town);
    bake("dial", dial);
    // 裏返しの針
    const m = -Math.PI / 2 - t, h = -2.6 - Math.sin(t) * 0.06;
    path([[CX - Math.cos(m) * 9, CY - Math.sin(m) * 9], [CX + Math.cos(m) * 39, CY + Math.sin(m) * 39]], "K", 3.4, 1);
    path([[CX, CY], [CX + Math.cos(h) * 27, CY + Math.sin(h) * 27]], "K", 5, 1);
    ell(CX + Math.cos(h) * 23, CY + Math.sin(h) * 23, 4.5, 4.5, "K", 1);
    ell(CX, CY, 5.5, 5.5, chrome, 2);
    bake("wall", wall);
    // 歯車は16コマで一歯ぶんずつ回るので使い回す
    bake("gear" + (f % 16), () => {
      gear(29, 121, 15, 12, p * TAU / 12 * 3, brass);
      gear(51, 132, 8, 8, -p * TAU / 8 * 3 + 0.2, brass);
      gear(128, 121, 13, 10, -p * TAU / 10 * 3, brass);
      gear(134, 101, 7, 8, p * TAU / 8 * 3 + 0.3, brass);
    });
    twinkle(f, 8, 100, 78, 4);
    twinkle(f, 26, 23, 108, 4);
    twinkle(f, 40, 124, 36, 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(0);
    scene(f, f * TAU / 48);
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? PAPER : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_clockmaker_attic_window_mono;
}
]);
