window.pixelBatch("8471-hi",[
function(){
const animal_superb_fairywren_hi = (() => {
  // 瑠璃色の頭羽が輝く極小の青い小鳥　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const hexCache = {}, store = new Map(), pool = [];
  let memo = null, loop = 48; // 重い絵だけ描いたコマを覚えておく
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, k) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * k), Math.round(g + (((b >> 8) & 255) - g) * k), Math.round(bl + (((b >> 16) & 255) - bl) * k));
  }
  function ink(c) { return pack((c & 255) * 0.3 + 14 | 0, ((c >> 8) & 255) * 0.22 + 7 | 0, ((c >> 16) & 255) * 0.3 + 26 | 0); }
  // 暗い色から明るい色への並び。間の色を1段ずつ足す
  function M(list, tex, spec) {
    const r = [];
    for (let i = 0; i < list.length; i++) {
      r.push(C(list[i]));
      if (i < list.length - 1) r.push(mix(list[i], list[i + 1], 0.5));
    }
    return { r, tex: tex || null, spec: spec || 0 };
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
  // 質感（明るさの増減）
  const TX = {
    wood: (x, y) => { const w = (y + noise(x * 0.045, y * 0.09) * 16) * 0.95; const s = Math.sin(w); return (s > 0.86 ? -0.16 : s < -0.93 ? 0.09 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.14; },
    woodV: (x, y) => { const w = (x + noise(x * 0.09, y * 0.045) * 14) * 1.05; const s = Math.sin(w); return (s > 0.86 ? -0.15 : s < -0.93 ? 0.08 : 0) + (noise(x * 0.7, y * 0.09) - 0.5) * 0.13; },
    cloth: (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    felt: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.17 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.11 : 0),
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.15,
    skin: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.05,
    feather: (x, y) => { const w = (x * 0.35 + y + noise(x * 0.14, y * 0.14) * 7) % 5; return w < 1.1 ? -0.12 : w > 4.1 ? 0.07 : 0; },
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  function tone(m, k, x, y) {
    if (m.tex) {
      const i = y * S + x, T = m.c || (m.c = new Float32Array(N).fill(9));
      if (T[i] === 9) T[i] = m.tex(x, y);
      k += T[i] || 0;
    }
    const r = m.r;
    let i = Math.floor(k * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) {
      buf[y * S + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function box(x, y, w, h, c) {
    const col = C(c), X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, col);
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const k = fn(x, y);
        if (k !== null) put(x, y, tone(m, k, x, y));
      }
    }
  }
  function light(nx, ny, d, m) {
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let k = 0.1 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (d > 0.68 && nx * 0.5 + ny > 0.45) k += 0.14;
    if (m.spec) { const h = -0.27 * nx - 0.34 * ny + 0.9 * nz; if (h > 0.95) k += (h - 0.95) * 9 * m.spec; }
    return k;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.25), v = (dy * ca - dx * sa) / (ry + 0.25);
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(u * ca - v * sa, u * sa + v * ca, d, m), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(ex / w, ey / w, d, m), x, y));
      }
    }
  }
  // 多角形。面の明るさ base、左上への勾配 grad、縁の面取り幅 bev
  function poly(p, m, base, grad, bev) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, flat = m.r ? 0 : C(m);
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad, bv = bev === undefined ? 2.6 : bev;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], ex = n[0] - q[0], ey = n[1] - q[1], L = Math.hypot(ex, ey) || 1;
      return [q[0], q[1], ex, ey, L * L, (ey / L) * sg, (-ex / L) * sg];
    });
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const sy = y + 0.013, xs = [];
      for (let i = 0; i < E.length; i++) {
        const e = E[i], yb = e[1] + e[3];
        if ((e[1] <= sy) !== (yb <= sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        for (let x = Math.ceil(xs[s] - 0.3); x <= Math.floor(xs[s + 1] + 0.3); x++) {
          if (flat) { put(x, y, flat); continue; }
          let k = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
          if (bv) {
            let best = bv, lit = 0;
            for (let i = 0; i < E.length; i++) {
              const e = E[i];
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const h = Math.hypot(x - e[0] - t * e[2], y - e[1] - t * e[3]);
              if (h < best) { best = h; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            if (best < bv) k += lit * 0.3 * (1 - best / bv * 0.5);
          }
          put(x, y, tone(m, k, x, y));
        }
      }
    }
  }
  // 角丸長方形
  function slab(x, y, w, h, r, m, base, grad, bev) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const q of cs) for (let i = 0; i <= 4; i++) {
      const a = (q[2] + i / 4) * Math.PI / 2;
      p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
    }
    poly(p, m, base, grad, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [], s = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(px0, py0, x, y, c, w);
      px0 = x; py0 = y;
    }
  }
  // 部品を別レイヤーに描き、輪郭（自動色・指定色・なし）と落ち影を付けて重ねる
  function render(fn) {
    const prev = buf, save = [bx0, by0, bx1, by1], t = pool.pop() || new Uint32Array(N);
    buf = t; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = save[0]; by0 = save[1]; bx1 = save[2]; by1 = save[3];
    return L;
  }
  function pack2(L, edge, shadow) {
    const idx = [], col = [], sh = [], t = L.t;
    const fixed = edge ? C(edge) : 0;
    for (let y = L.y0 - 1; y <= L.y1 + 3; y++) {
      for (let x = L.x0 - 1; x <= L.x1 + 3; x++) {
        const i = y * S + x;
        if (i < 0 || i >= N) continue;
        if (t[i]) { idx.push(i); col.push(t[i]); continue; }
        const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
        if (n && edge !== null) { idx.push(i); col.push(fixed || ink(n)); }
        else if (shadow && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) sh.push(i);
      }
    }
    if (L.x1 >= L.x0) for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(t);
    return { idx, col, sh };
  }
  function stamp(P, dx, dy) {
    const sh = P.sh;
    for (let i = 0; i < sh.length; i++) {
      const j = sh[i] + dy * S + dx, c = buf[j];
      if (c) buf[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const idx = P.idx, col = P.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + dy * S + dx, x = j % S;
      const y = (j / S) | 0;
      if (x > 2 && x < S - 3 && y > 2 && y < S - 3) {
        buf[j] = col[i];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 毎フレーム描く部品は配列を作らずに直接合成する
  function part(fn, edge, shadow) {
    const L = render(fn), t = L.t, shade = shadow !== false;
    if (L.x1 >= L.x0) {
      const fixed = edge ? C(edge) : 0, x0 = L.x0 - 1, x1 = Math.min(S - 1, L.x1 + 3), y1 = Math.min(S - 1, L.y1 + 3);
      for (let y = L.y0 - 1; y <= y1; y++) {
        for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
          const c = t[i];
          if (c) { buf[i] = c; continue; }
          const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
          if (n && edge !== null) buf[i] = fixed || ink(n);
          else if (shade && buf[i] && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) buf[i] = (buf[i] - ((buf[i] >>> 2) & 0x003f3f3f)) >>> 0;
        }
      }
      if (x0 < bx0) bx0 = x0;
      if (L.x1 + 1 > bx1) bx1 = L.x1 + 1;
      if (L.y0 - 1 < by0) by0 = L.y0 - 1;
      if (L.y1 + 1 > by1) by1 = L.y1 + 1;
      for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    pool.push(t);
  }
  // 動かない部品は1回だけ描いて使い回す
  function keep(key, fn, dx, dy, edge, shadow) {
    let P = store.get(key);
    if (!P) store.set(key, P = pack2(render(fn), edge, shadow !== false));
    stamp(P, Math.round(dx || 0), Math.round(dy || 0));
  }
  function outline() {
    const src = main.slice();
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (src[i]) continue;
      const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
      if (n) main[i] = ink(n);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const col = C(c || "#ffe45c");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? col : C("#ffffff");
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.floor(r / 3);
      for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) put(x + a, y + b, C("#ffffff"));
      if (r > 3) { put(x - q - 1, y - q - 1, col); put(x + q + 1, y - q - 1, col); put(x - q - 1, y + q + 1, col); put(x + q + 1, y + q + 1, col); }
    }, edge === undefined ? "#3a2448" : edge, false);
  }
  function twinkle(f, at, x, y, c, size, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, Math.sin((k + 0.5) / 12 * Math.PI) * (size || 6), c, edge);
  }

  memo = [];
  const BLUE = M(["#060c46", "#0e1c80", "#1a34b8", "#2860e8", "#3894ff", "#6cc8ff", "#c4f0ff"], TX.feather, 0.6);
  const CHEEK = M(["#1e6cd8", "#3894ff", "#6cc8ff", "#a4e6ff", "#dcfaff"], TX.feather);
  const BLACK = M(["#04040f", "#0a0c28", "#161a48", "#2c3474"], TX.feather);
  const BROWN = M(["#321c1c", "#543230", "#784c3c", "#a06c4c", "#c89468"], TX.feather);
  const BELLY = M(["#7c84a8", "#a8b0cc", "#d0d8ec", "#eef2fc", "#ffffff"], TX.feather);
  const BRANCH = M(["#28120a", "#482410", "#6c3c18", "#925a28", "#bc8440", "#e4b468"], TX.wood);
  const LEAF = M(["#0c3c20", "#166030", "#288c38", "#50b844", "#94dc5c"], TX.soft, 0.5);
  const INK = "#080818";

  function leaf(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a), w = len * 0.3;
    const P = (u, v) => [x + c * u - s * v, y + s * u + c * v];
    part(() => poly([P(0, 0), P(len * 0.3, -w), P(len * 0.65, -w * 0.85), P(len, 0), P(len * 0.65, w * 0.85), P(len * 0.3, w)], LEAF, 0.56, 0.4, 3), "#06241a");
    line(...P(2, 0), ...P(len - 4, 0), "#b8ee78");
    for (let k = 1; k < 4; k++) { line(...P(len * k * 0.22, 0), ...P(len * k * 0.22 + 4, -w * 0.6), "#166030"); line(...P(len * k * 0.22, 0), ...P(len * k * 0.22 + 4, w * 0.6), "#166030"); }
  }
  function branch() {
    leaf(38, 140, 2.55, 20);
    leaf(125, 136, 0.55, 21);
    leaf(132, 134, -0.35, 18);
    part(() => cap(21, 139.7, 145, 132.3, 6.5, 4.5, BRANCH), "#1c0a04");
    part(() => cap(112, 134, 132, 148, 3.4, 2, BRANCH), "#1c0a04");
    for (const [x, y] of [[42, 139], [96, 134], [126, 134]]) { arc(x, y, 4, 2.4, 0, TAU, "#482410"); ell(x, y, 1.6, 1, "#28120a"); }
    for (let x = 25; x < 140; x += 9) line(x, 136 - (x - 16) * 0.055, x + 6, 135.6 - (x - 16) * 0.055, "#e4b468");
  }
  function tail(a, y) {
    const bx = 94, by = 95 + y;
    const c = Math.cos(a), s = Math.sin(a);
    const P = (r, o) => [bx + c * r - s * o, by + s * r + c * o];
    part(() => poly([P(0, -9), P(34, -9), P(64, -8), P(75, -3), P(77, 2), P(68, 8), P(36, 10), P(0, 11)], BLUE, 0.46, 0.5, 4), INK);
    for (const [o, col] of [[-4.5, "#6cc8ff"], [1, "#0e1c80"], [5.5, "#060c46"]]) curve([P(6, o), P(38, o * 1.05), P(68, o * 0.6)], col, 1);
    for (let r = 20; r < 68; r += 12) { line(...P(r, -8), ...P(r + 7, -3), "#3894ff"); line(...P(r + 3, 8), ...P(r + 10, 3), "#1a34b8"); }
    line(...P(62, -7), ...P(73, -1), "#c4f0ff", 2);
  }
  function legs(y) {
    for (const x of [62, 82]) {
      line(x, 116 + y, x - 1, 132, "#2c1810", 4);
      line(x - 1, 117 + y, x - 2, 131, "#8c5c40", 1);
      for (const d of [-7, 0, 6]) curve([[x, 132], [x + d * 0.6, 133], [x + d, 137]], "#3c2014", 3);
      px(x - 7, 138, "#e8d0b0"); px(x + 6, 138, "#e8d0b0");
    }
  }
  function body() {
    part(() => ell(72, 98, 34, 27, BELLY, -0.12), INK);
    part(() => ell(86, 90, 25, 18, BROWN, 0.3), "#1c0c0c");
    // 翼の風切羽
    for (let i = 0; i < 4; i++) {
      part(() => cap(80 + i * 3, 87 + i * 6, 108 + i * 1.5, 99 + i * 5, 5 - i * 0.4, 1.6, BROWN), "#24100c", false);
      line(82 + i * 3, 85 + i * 6, 104 + i * 2, 95 + i * 5, "#c89468");
    }
    part(() => ell(88, 80, 15, 9, BLUE, 0.38), INK);
    for (let i = 0; i < 16; i++) {
      const x = 48 + hash(i, 8) * 34, y = 104 + hash(i, 9) * 16;
      line(x, y, x + 2, y + 3, "#a8b0cc");
    }
  }
  function head(shut, chirp) {
    part(() => ell(52, 90, 22, 19, BLACK), null, false);
    part(() => ell(55, 61, 31, 28, BLUE), INK);
    part(() => ell(46, 88, 18, 11, BLACK, 0.15), null, false);
    // 瑠璃色の冠羽と頬
    part(() => poly([[52, 36], [58, 27], [66, 22], [64, 31], [74, 28], [70, 37], [78, 40], [62, 41]], BLUE, 0.7, 0.3, 2), INK, false);
    part(() => ell(66, 73, 16, 9.5, CHEEK, 0.18), "#1a34b8", false);
    part(() => { poly([[25, 66], [46, 60], [48, 67], [30, 71]], BLACK, 0.3, 0.2, 0); poly([[44, 58], [66, 53], [88, 52], [86, 57], [66, 61], [46, 68]], BLACK, 0.4, 0.3, 1.5); }, "#0e1c80", false);
    for (let i = 0; i < 24; i++) {
      const x = 40 + hash(i, 31) * 34, y = 36 + hash(i, 33) * 15;
      line(x, y, x + 3, y - 1, i % 3 ? "#6cc8ff" : "#c4f0ff");
    }
    for (const [x, y] of [[62, 74], [70, 76], [76, 72], [68, 70]]) line(x, y, x + 5, y + 1, "#dcfaff");
    if (shut) {
      curve([[39, 63], [45, 67], [52, 63]], "#8cb8ff", 2);
    } else {
      ell(45, 63, 9, 9, "#a4e6ff");
      ell(45, 63, 7.6, 7.6, "#04040f");
      ell(45, 65, 5, 4.6, "#241838");
      ell(42, 60, 2.8, 2.8, "#ffffff");
      box(48, 66, 2, 2, "#8cd8ff");
    }
    ell(52, 78, 5, 2.8, "#ff7a98");
    const open = chirp ? 4 : 0;
    part(() => poly([[29, 67], [13, 72 - open], [29, 75]], M(["#06060c", "#181620", "#34303e", "#605a70", "#968ea8"]), 0.6, 0.4, 2), "#04040a");
    part(() => poly([[29, 74], [15, 76 + open * 0.8], [30, 80]], M(["#06060c", "#181620", "#34303e", "#605a70"]), 0.45, 0.3, 1.5), "#04040a", false);
    line(17, 71 - open * 0.7, 27, 68, "#968ea8");
  }

  function scene(f, t) {
    const hop = Math.round(Math.max(0, Math.sin(t * 2)) * 9);
    const y = -hop;
    keep("branch", branch, 0, 0, undefined, false);
    tail(-1.02 + Math.sin(t * 4) * 0.13, y);
    legs(y);
    keep("body", body, 0, y, undefined, true);
    const shut = f >= 30 && f < 34, chirp = f % 24 >= 2 && f % 24 < 8;
    keep("head" + shut + chirp, () => head(shut, chirp), 0, y, undefined, true);
    outline();
    // さえずりの音符
    if (f % 24 < 16) {
      const k = f % 24;
      const nx = 16 + Math.sin(k * 0.45) * 3, ny = 40 - k * 1.3;
      part(() => {
        ell(nx, ny + 12, 4.6, 3.6, "#ffcc2c", -0.4);
        box(nx + 3, ny - 2, 3, 14, "#ffcc2c");
        poly([[nx + 5, ny - 2], [nx + 11, ny + 2], [nx + 11, ny + 7], [nx + 5, ny + 3]], "#ffcc2c");
      }, "#6a3a04", false);
      box(nx - 2, ny + 10, 2, 2, "#fff6b0");
    }
    if (hop < 1 && f % 24 >= 12) {
      line(36, 146, 30, 148, "#a8b0cc", 2); line(108, 144, 115, 147, "#a8b0cc", 2);
    }
    twinkle(f, 20, 90, 25, "#c4f0ff", 7);
    twinkle(f, 40, 144, 102, "#ffe45c", 7);
    twinkle(f, 8, 118, 62, "#c4f0ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % loop) + loop) % loop;
    if (memo && memo[f]) screen.set(memo[f]);
    else {
      main.fill(0);
      buf = main;
      scene(f, f * TAU / 48);
      screen.set(main);
      if (memo) memo[f] = main.slice();
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return animal_superb_fairywren_hi;
},
function(){
const food_greek_loukoumades_hi = (() => {
  // 蜂蜜と胡桃が輝く黄金の丸揚げ菓子　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const hexCache = {}, store = new Map(), pool = [];
  let memo = null, loop = 48; // 重い絵だけ描いたコマを覚えておく
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, k) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * k), Math.round(g + (((b >> 8) & 255) - g) * k), Math.round(bl + (((b >> 16) & 255) - bl) * k));
  }
  function ink(c) { return pack((c & 255) * 0.3 + 14 | 0, ((c >> 8) & 255) * 0.22 + 7 | 0, ((c >> 16) & 255) * 0.3 + 26 | 0); }
  // 暗い色から明るい色への並び。間の色を1段ずつ足す
  function M(list, tex, spec) {
    const r = [];
    for (let i = 0; i < list.length; i++) {
      r.push(C(list[i]));
      if (i < list.length - 1) r.push(mix(list[i], list[i + 1], 0.5));
    }
    return { r, tex: tex || null, spec: spec || 0 };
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
  // 質感（明るさの増減）
  const TX = {
    wood: (x, y) => { const w = (y + noise(x * 0.045, y * 0.09) * 16) * 0.95; const s = Math.sin(w); return (s > 0.86 ? -0.16 : s < -0.93 ? 0.09 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.14; },
    woodV: (x, y) => { const w = (x + noise(x * 0.09, y * 0.045) * 14) * 1.05; const s = Math.sin(w); return (s > 0.86 ? -0.15 : s < -0.93 ? 0.08 : 0) + (noise(x * 0.7, y * 0.09) - 0.5) * 0.13; },
    cloth: (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    felt: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.17 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.11 : 0),
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.15,
    skin: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.05,
    feather: (x, y) => { const w = (x * 0.35 + y + noise(x * 0.14, y * 0.14) * 7) % 5; return w < 1.1 ? -0.12 : w > 4.1 ? 0.07 : 0; },
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  function tone(m, k, x, y) {
    if (m.tex) {
      const i = y * S + x, T = m.c || (m.c = new Float32Array(N).fill(9));
      if (T[i] === 9) T[i] = m.tex(x, y);
      k += T[i] || 0;
    }
    const r = m.r;
    let i = Math.floor(k * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) {
      buf[y * S + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function box(x, y, w, h, c) {
    const col = C(c), X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, col);
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const k = fn(x, y);
        if (k !== null) put(x, y, tone(m, k, x, y));
      }
    }
  }
  function light(nx, ny, d, m) {
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let k = 0.1 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (d > 0.68 && nx * 0.5 + ny > 0.45) k += 0.14;
    if (m.spec) { const h = -0.27 * nx - 0.34 * ny + 0.9 * nz; if (h > 0.95) k += (h - 0.95) * 9 * m.spec; }
    return k;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.25), v = (dy * ca - dx * sa) / (ry + 0.25);
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(u * ca - v * sa, u * sa + v * ca, d, m), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(ex / w, ey / w, d, m), x, y));
      }
    }
  }
  // 多角形。面の明るさ base、左上への勾配 grad、縁の面取り幅 bev
  function poly(p, m, base, grad, bev) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, flat = m.r ? 0 : C(m);
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad, bv = bev === undefined ? 2.6 : bev;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], ex = n[0] - q[0], ey = n[1] - q[1], L = Math.hypot(ex, ey) || 1;
      return [q[0], q[1], ex, ey, L * L, (ey / L) * sg, (-ex / L) * sg];
    });
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const sy = y + 0.013, xs = [];
      for (let i = 0; i < E.length; i++) {
        const e = E[i], yb = e[1] + e[3];
        if ((e[1] <= sy) !== (yb <= sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        for (let x = Math.ceil(xs[s] - 0.3); x <= Math.floor(xs[s + 1] + 0.3); x++) {
          if (flat) { put(x, y, flat); continue; }
          let k = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
          if (bv) {
            let best = bv, lit = 0;
            for (let i = 0; i < E.length; i++) {
              const e = E[i];
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const h = Math.hypot(x - e[0] - t * e[2], y - e[1] - t * e[3]);
              if (h < best) { best = h; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            if (best < bv) k += lit * 0.3 * (1 - best / bv * 0.5);
          }
          put(x, y, tone(m, k, x, y));
        }
      }
    }
  }
  // 角丸長方形
  function slab(x, y, w, h, r, m, base, grad, bev) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const q of cs) for (let i = 0; i <= 4; i++) {
      const a = (q[2] + i / 4) * Math.PI / 2;
      p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
    }
    poly(p, m, base, grad, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [], s = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(px0, py0, x, y, c, w);
      px0 = x; py0 = y;
    }
  }
  // 部品を別レイヤーに描き、輪郭（自動色・指定色・なし）と落ち影を付けて重ねる
  function render(fn) {
    const prev = buf, save = [bx0, by0, bx1, by1], t = pool.pop() || new Uint32Array(N);
    buf = t; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = save[0]; by0 = save[1]; bx1 = save[2]; by1 = save[3];
    return L;
  }
  function pack2(L, edge, shadow) {
    const idx = [], col = [], sh = [], t = L.t;
    const fixed = edge ? C(edge) : 0;
    for (let y = L.y0 - 1; y <= L.y1 + 3; y++) {
      for (let x = L.x0 - 1; x <= L.x1 + 3; x++) {
        const i = y * S + x;
        if (i < 0 || i >= N) continue;
        if (t[i]) { idx.push(i); col.push(t[i]); continue; }
        const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
        if (n && edge !== null) { idx.push(i); col.push(fixed || ink(n)); }
        else if (shadow && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) sh.push(i);
      }
    }
    if (L.x1 >= L.x0) for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(t);
    return { idx, col, sh };
  }
  function stamp(P, dx, dy) {
    const sh = P.sh;
    for (let i = 0; i < sh.length; i++) {
      const j = sh[i] + dy * S + dx, c = buf[j];
      if (c) buf[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const idx = P.idx, col = P.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + dy * S + dx, x = j % S;
      const y = (j / S) | 0;
      if (x > 2 && x < S - 3 && y > 2 && y < S - 3) {
        buf[j] = col[i];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 毎フレーム描く部品は配列を作らずに直接合成する
  function part(fn, edge, shadow) {
    const L = render(fn), t = L.t, shade = shadow !== false;
    if (L.x1 >= L.x0) {
      const fixed = edge ? C(edge) : 0, x0 = L.x0 - 1, x1 = Math.min(S - 1, L.x1 + 3), y1 = Math.min(S - 1, L.y1 + 3);
      for (let y = L.y0 - 1; y <= y1; y++) {
        for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
          const c = t[i];
          if (c) { buf[i] = c; continue; }
          const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
          if (n && edge !== null) buf[i] = fixed || ink(n);
          else if (shade && buf[i] && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) buf[i] = (buf[i] - ((buf[i] >>> 2) & 0x003f3f3f)) >>> 0;
        }
      }
      if (x0 < bx0) bx0 = x0;
      if (L.x1 + 1 > bx1) bx1 = L.x1 + 1;
      if (L.y0 - 1 < by0) by0 = L.y0 - 1;
      if (L.y1 + 1 > by1) by1 = L.y1 + 1;
      for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    pool.push(t);
  }
  // 動かない部品は1回だけ描いて使い回す
  function keep(key, fn, dx, dy, edge, shadow) {
    let P = store.get(key);
    if (!P) store.set(key, P = pack2(render(fn), edge, shadow !== false));
    stamp(P, Math.round(dx || 0), Math.round(dy || 0));
  }
  function outline() {
    const src = main.slice();
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (src[i]) continue;
      const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
      if (n) main[i] = ink(n);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const col = C(c || "#ffe45c");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? col : C("#ffffff");
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.floor(r / 3);
      for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) put(x + a, y + b, C("#ffffff"));
      if (r > 3) { put(x - q - 1, y - q - 1, col); put(x + q + 1, y - q - 1, col); put(x - q - 1, y + q + 1, col); put(x + q + 1, y + q + 1, col); }
    }, edge === undefined ? "#3a2448" : edge, false);
  }
  function twinkle(f, at, x, y, c, size, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, Math.sin((k + 0.5) / 12 * Math.PI) * (size || 6), c, edge);
  }

  const DOUGH = M(["#5c2004", "#8c3808", "#ba5c0c", "#e08418", "#f8a82c", "#ffcc54", "#ffec98"], (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.28 + (hash(x, y) > 0.95 ? 0.14 : hash(x, y) < 0.04 ? -0.12 : 0), 0.8);
  const WHITE = M(["#8c94bc", "#b8c0de", "#dce2f4", "#f2f5fe", "#ffffff"], TX.soft, 1);
  const BLUE = M(["#0c1854", "#14308c", "#2054c0", "#3884ea", "#68b4ff", "#c0e4ff"], TX.soft, 1);
  const HONEY = M(["#7c3000", "#b85400", "#e88000", "#ffa810", "#ffcc30", "#ffee80", "#fffbd8"], null, 1);
  const NUT = M(["#4a2408", "#7c4418", "#ac7030", "#d4a058", "#f0cc88"], TX.stone);
  const LEAF = M(["#0c4020", "#1c6c30", "#38a040", "#78cc50"], TX.soft);

  function plate() {
    part(() => ell(82, 132, 62, 17, WHITE), "#1c2250");
    part(() => ell(82, 121, 71, 27, WHITE), "#1c2250");
    part(() => ell(82, 120, 69, 25.5, BLUE), "#0c1854", false);
    part(() => ell(82, 120, 56, 19.5, WHITE), "#0c1854", false);
    for (let i = 0; i < 26; i++) {
      const a = i * TAU / 26;
      const x = 82 + Math.cos(a) * 62.5, y = 120 + Math.sin(a) * 22.5;
      box(x - 1, y - 1, 3, 3, "#ffffff"); px(x + 2, y, "#c0e4ff"); px(x - 2, y, "#c0e4ff");
    }
    arc(82, 122, 50, 15, 0.2, 2.9, "#ffffff", 2);
    ell(82, 129, 44, 8, "#e08418");
    ell(82, 128, 36, 6, "#ffa810");
  }
  function ball(x, y, r, seed) {
    part(() => ell(x, y, r, r * 0.95, DOUGH), "#2c0c00");
    // 揚げ色のむら
    for (let i = 0; i < 7; i++) {
      const a = hash(i, seed) * TAU, d = Math.sqrt(hash(seed, i)) * r * 0.66;
      const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d;
      ell(sx, sy, 2.4, 1.8, sy > y ? "#ba5c0c" : "#f8a82c");
      px(sx - 1, sy - 1, "#ffec98");
    }
    arc(x, y, r * 0.78, r * 0.74, 0.35, 2.0, "#8c3808", 2);
    arc(x, y, r * 0.72, r * 0.68, 3.55, 4.4, "#fff0b0", 2);
  }
  function walnut(x, y, s, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    part(() => poly([P(-5, -1), P(-3, -4), P(0, -3), P(2, -5), P(5, -2), P(4, 2), P(1, 4), P(-4, 3)], NUT, 0.62, 0.45, 2.5), "#2c1002");
    line(...P(-3, 0), ...P(0, -1), "#7c4418"); line(...P(0, -1), ...P(3, 1), "#7c4418"); line(...P(1, -3), ...P(1, 2), "#f0cc88");
  }
  function drip(pts, w) {
    const s = spline(pts, 10);
    part(() => {
      for (let i = 0; i < s.length; i++) {
        const u = i / (s.length - 1);
        ell(s[i][0], s[i][1], w * (1 - u * 0.35), w * (1 - u * 0.35), "#ffa810");
      }
      const e = s[s.length - 1];
      ell(e[0], e[1] + 1, w * 1.05, w * 1.25, "#ffa810");
    }, "#8c3800", false);
    for (let i = 1; i < s.length; i++) line(s[i - 1][0] - 1, s[i - 1][1], s[i][0] - 1, s[i][1], "#ffcc30", 2);
    const e = s[s.length - 1];
    ell(e[0] - 1, e[1], 1.5, 2, "#ffee80");
  }
  function pile() {
    ball(56, 93, 20, 1); ball(108, 93, 20, 2);
    ball(82, 66, 21, 3);
    ball(41, 112, 21, 4); ball(123, 112, 21, 5);
    ball(82, 112, 23, 6);
    // 蜂蜜の冠
    part(() => {
      ell(82, 50, 17, 7.5, HONEY);
      ell(70, 54, 8, 5, HONEY); ell(95, 54, 9, 5.5, HONEY);
    }, "#8c3800", false);
    drip([[69, 54], [65, 62], [66, 72], [65, 78]], 3.6);
    drip([[93, 53], [100, 61], [99, 72], [103, 80], [101, 90]], 4);
    drip([[80, 55], [83, 64], [81, 70]], 3);
    drip([[57, 76], [49, 82], [46, 92], [47, 98]], 3.4);
    drip([[108, 78], [119, 88], [121, 97], [125, 103]], 3.4);
    drip([[76, 92], [72, 102], [75, 112], [73, 122]], 3.8);
    drip([[86, 92], [95, 100], [94, 107]], 3);
    drip([[36, 97], [33, 108], [35, 116]], 2.8);
    ell(76, 47, 6, 2.4, "#ffee80", -0.15); ell(73, 46, 2.4, 1.4, "#fffbd8");
    for (const [x, y, s, a] of [[84, 44, 1.2, 0.4], [96, 52, 0.9, 1.6], [69, 52, 0.85, -0.7], [58, 79, 1, 0.9], [106, 76, 1.05, -0.4], [83, 93, 1.1, 2.2], [37, 101, 0.85, 0.2], [128, 100, 0.9, 1.1], [63, 125, 0.85, -0.3], [103, 126, 0.95, 0.8], [89, 49, 0.7, -1.4]]) walnut(x, y, s, a);
    // ミントの葉
    part(() => poly([[76, 45], [64, 36], [62, 28], [72, 31], [79, 40]], LEAF, 0.6, 0.4, 2.5), "#06241a");
    part(() => poly([[80, 43], [82, 30], [90, 24], [92, 34], [85, 43]], LEAF, 0.55, 0.4, 2.5), "#06241a");
    line(78, 42, 67, 33, "#b8ee78"); line(82, 41, 88, 29, "#b8ee78");
  }

  function scene(f, t) {
    keep("plate", plate, 0, 0, undefined, false);
    keep("pile", pile, 0, 0, undefined, true);
    // 蜂蜜の筋を滑るつや
    const gloss = [[65, 62], [66, 70], [100, 62], [99, 71], [102, 82], [101, 89], [49, 82], [46, 92], [119, 89], [124, 100], [72, 102], [74, 112], [95, 100], [82, 64], [33, 108], [82, 48], [94, 53], [70, 55]];
    gloss.forEach(([x, y], i) => {
      const k = (f + i * 7) % 24;
      if (k < 7) { box(x - 1, y - 1 + k * 0.5, 2, 3, "#fffbd8"); px(x, y + 3 + k * 0.5, "#ffee80"); }
    });
    // 滴り落ちる一滴
    const d = f % 24;
    if (d > 8) {
      const yy = 122 + (d - 8) * (d - 8) * 0.1;
      part(() => { ell(73, yy, 2.6, 3.4, HONEY); }, "#8c3800", false);
    }
    outline();
    // 湯気
    for (const [x, base, top, s] of [[46, 74, 30, 0], [119, 76, 32, 2.2], [102, 40, 14, 4.1]]) {
      const n = base - top;
      part(() => {
        for (let k = 0; k < n; k++) {
          const ph = ((k - f * 1.5 + s * 9) % 24 + 24) % 24;
          if (ph >= 17) continue;
          const r = (0.6 + Math.sin(ph / 17 * Math.PI) * 1.9) * (1 - k / n * 0.45);
          ell(x + Math.sin(k * 0.16 - t * 2 + s) * 5, base - k, r, r, "#ffffff");
        }
      }, "#a49cc4", false);
    }
    twinkle(f, 8, 140, 72, "#ffe45c", 8);
    twinkle(f, 22, 24, 86, "#ffe45c", 7);
    twinkle(f, 36, 132, 46, "#ffee80", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % loop) + loop) % loop;
    if (memo && memo[f]) screen.set(memo[f]);
    else {
      main.fill(0);
      buf = main;
      scene(f, f * TAU / 48);
      screen.set(main);
      if (memo) memo[f] = main.slice();
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_greek_loukoumades_hi;
},
function(){
const saw_sharpening_taper_file_hi = (() => {
  // のこぎりの歯を目立てする三角ヤスリ　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const hexCache = {}, store = new Map(), pool = [];
  let memo = null, loop = 48; // 重い絵だけ描いたコマを覚えておく
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, k) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * k), Math.round(g + (((b >> 8) & 255) - g) * k), Math.round(bl + (((b >> 16) & 255) - bl) * k));
  }
  function ink(c) { return pack((c & 255) * 0.3 + 14 | 0, ((c >> 8) & 255) * 0.22 + 7 | 0, ((c >> 16) & 255) * 0.3 + 26 | 0); }
  // 暗い色から明るい色への並び。間の色を1段ずつ足す
  function M(list, tex, spec) {
    const r = [];
    for (let i = 0; i < list.length; i++) {
      r.push(C(list[i]));
      if (i < list.length - 1) r.push(mix(list[i], list[i + 1], 0.5));
    }
    return { r, tex: tex || null, spec: spec || 0 };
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
  // 質感（明るさの増減）
  const TX = {
    wood: (x, y) => { const w = (y + noise(x * 0.045, y * 0.09) * 16) * 0.95; const s = Math.sin(w); return (s > 0.86 ? -0.16 : s < -0.93 ? 0.09 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.14; },
    woodV: (x, y) => { const w = (x + noise(x * 0.09, y * 0.045) * 14) * 1.05; const s = Math.sin(w); return (s > 0.86 ? -0.15 : s < -0.93 ? 0.08 : 0) + (noise(x * 0.7, y * 0.09) - 0.5) * 0.13; },
    cloth: (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    felt: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.17 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.11 : 0),
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.15,
    skin: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.05,
    feather: (x, y) => { const w = (x * 0.35 + y + noise(x * 0.14, y * 0.14) * 7) % 5; return w < 1.1 ? -0.12 : w > 4.1 ? 0.07 : 0; },
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  function tone(m, k, x, y) {
    if (m.tex) {
      const i = y * S + x, T = m.c || (m.c = new Float32Array(N).fill(9));
      if (T[i] === 9) T[i] = m.tex(x, y);
      k += T[i] || 0;
    }
    const r = m.r;
    let i = Math.floor(k * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) {
      buf[y * S + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function box(x, y, w, h, c) {
    const col = C(c), X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, col);
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const k = fn(x, y);
        if (k !== null) put(x, y, tone(m, k, x, y));
      }
    }
  }
  function light(nx, ny, d, m) {
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let k = 0.1 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (d > 0.68 && nx * 0.5 + ny > 0.45) k += 0.14;
    if (m.spec) { const h = -0.27 * nx - 0.34 * ny + 0.9 * nz; if (h > 0.95) k += (h - 0.95) * 9 * m.spec; }
    return k;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.25), v = (dy * ca - dx * sa) / (ry + 0.25);
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(u * ca - v * sa, u * sa + v * ca, d, m), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(ex / w, ey / w, d, m), x, y));
      }
    }
  }
  // 多角形。面の明るさ base、左上への勾配 grad、縁の面取り幅 bev
  function poly(p, m, base, grad, bev) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, flat = m.r ? 0 : C(m);
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad, bv = bev === undefined ? 2.6 : bev;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], ex = n[0] - q[0], ey = n[1] - q[1], L = Math.hypot(ex, ey) || 1;
      return [q[0], q[1], ex, ey, L * L, (ey / L) * sg, (-ex / L) * sg];
    });
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const sy = y + 0.013, xs = [];
      for (let i = 0; i < E.length; i++) {
        const e = E[i], yb = e[1] + e[3];
        if ((e[1] <= sy) !== (yb <= sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        for (let x = Math.ceil(xs[s] - 0.3); x <= Math.floor(xs[s + 1] + 0.3); x++) {
          if (flat) { put(x, y, flat); continue; }
          let k = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
          if (bv) {
            let best = bv, lit = 0;
            for (let i = 0; i < E.length; i++) {
              const e = E[i];
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const h = Math.hypot(x - e[0] - t * e[2], y - e[1] - t * e[3]);
              if (h < best) { best = h; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            if (best < bv) k += lit * 0.3 * (1 - best / bv * 0.5);
          }
          put(x, y, tone(m, k, x, y));
        }
      }
    }
  }
  // 角丸長方形
  function slab(x, y, w, h, r, m, base, grad, bev) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const q of cs) for (let i = 0; i <= 4; i++) {
      const a = (q[2] + i / 4) * Math.PI / 2;
      p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
    }
    poly(p, m, base, grad, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [], s = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(px0, py0, x, y, c, w);
      px0 = x; py0 = y;
    }
  }
  // 部品を別レイヤーに描き、輪郭（自動色・指定色・なし）と落ち影を付けて重ねる
  function render(fn) {
    const prev = buf, save = [bx0, by0, bx1, by1], t = pool.pop() || new Uint32Array(N);
    buf = t; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = save[0]; by0 = save[1]; bx1 = save[2]; by1 = save[3];
    return L;
  }
  function pack2(L, edge, shadow) {
    const idx = [], col = [], sh = [], t = L.t;
    const fixed = edge ? C(edge) : 0;
    for (let y = L.y0 - 1; y <= L.y1 + 3; y++) {
      for (let x = L.x0 - 1; x <= L.x1 + 3; x++) {
        const i = y * S + x;
        if (i < 0 || i >= N) continue;
        if (t[i]) { idx.push(i); col.push(t[i]); continue; }
        const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
        if (n && edge !== null) { idx.push(i); col.push(fixed || ink(n)); }
        else if (shadow && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) sh.push(i);
      }
    }
    if (L.x1 >= L.x0) for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(t);
    return { idx, col, sh };
  }
  function stamp(P, dx, dy) {
    const sh = P.sh;
    for (let i = 0; i < sh.length; i++) {
      const j = sh[i] + dy * S + dx, c = buf[j];
      if (c) buf[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const idx = P.idx, col = P.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + dy * S + dx, x = j % S;
      const y = (j / S) | 0;
      if (x > 2 && x < S - 3 && y > 2 && y < S - 3) {
        buf[j] = col[i];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 毎フレーム描く部品は配列を作らずに直接合成する
  function part(fn, edge, shadow) {
    const L = render(fn), t = L.t, shade = shadow !== false;
    if (L.x1 >= L.x0) {
      const fixed = edge ? C(edge) : 0, x0 = L.x0 - 1, x1 = Math.min(S - 1, L.x1 + 3), y1 = Math.min(S - 1, L.y1 + 3);
      for (let y = L.y0 - 1; y <= y1; y++) {
        for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
          const c = t[i];
          if (c) { buf[i] = c; continue; }
          const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
          if (n && edge !== null) buf[i] = fixed || ink(n);
          else if (shade && buf[i] && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) buf[i] = (buf[i] - ((buf[i] >>> 2) & 0x003f3f3f)) >>> 0;
        }
      }
      if (x0 < bx0) bx0 = x0;
      if (L.x1 + 1 > bx1) bx1 = L.x1 + 1;
      if (L.y0 - 1 < by0) by0 = L.y0 - 1;
      if (L.y1 + 1 > by1) by1 = L.y1 + 1;
      for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    pool.push(t);
  }
  // 動かない部品は1回だけ描いて使い回す
  function keep(key, fn, dx, dy, edge, shadow) {
    let P = store.get(key);
    if (!P) store.set(key, P = pack2(render(fn), edge, shadow !== false));
    stamp(P, Math.round(dx || 0), Math.round(dy || 0));
  }
  function outline() {
    const src = main.slice();
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (src[i]) continue;
      const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
      if (n) main[i] = ink(n);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const col = C(c || "#ffe45c");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? col : C("#ffffff");
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.floor(r / 3);
      for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) put(x + a, y + b, C("#ffffff"));
      if (r > 3) { put(x - q - 1, y - q - 1, col); put(x + q + 1, y - q - 1, col); put(x - q - 1, y + q + 1, col); put(x + q + 1, y + q + 1, col); }
    }, edge === undefined ? "#3a2448" : edge, false);
  }
  function twinkle(f, at, x, y, c, size, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, Math.sin((k + 0.5) / 12 * Math.PI) * (size || 6), c, edge);
  }

  memo = [];
  const STEEL = M(["#2c3454", "#465074", "#6a749a", "#929cbc", "#bcc6de", "#e4eafa", "#ffffff"], TX.brush, 1);
  const PLATE = M(["#3a4264", "#545e84", "#747ea4", "#98a2c2", "#c0cae0", "#eef2fc"], (x, y) => (noise((x + y * 0.3) * 0.05, y * 0.8) - 0.5) * 0.2, 0.5);
  const WOOD = M(["#321408", "#54260c", "#7a3e16", "#a45c24", "#cc8438", "#eeb060"], TX.wood);
  const RED = M(["#46041a", "#7c0c26", "#b41c30", "#e03840", "#fc6458", "#ff9c84", "#ffd4c0"], TX.woodV, 1);
  const BRASS = M(["#5c3a04", "#946408", "#ca9414", "#f4c430", "#ffe470", "#fff8c4"], TX.brush, 1);
  const ANG = -0.56, UX = Math.cos(ANG), UY = Math.sin(ANG), NX = -UY, NY = UX;
  const at = (d, o) => [37 + d * UX + o * NX, 101 + d * UY + o * NY];

  function saw() {
    // のこぎりの身と歯
    const teeth = [[12, 108]];
    for (let i = 0; i < 10; i++) {
      const x = 12 + i * 14;
      teeth.push([x + 10, 90 + (i % 2) * 2], [x + 14, 108]);
    }
    teeth.push([152, 126], [12, 126]);
    part(() => poly(teeth, PLATE, 0.56, 0.3, 2), "#14183a");
    for (let i = 0; i < 10; i++) {
      const x = 12 + i * 14;
      line(x + 1, 107, x + 9, 91 + (i % 2) * 2, "#ffffff");
      line(x + 11, 93 + (i % 2) * 2, x + 13, 106, "#465074", 2);
      poly([[x + 4, 108], [x + 10, 97 + (i % 2) * 2], [x + 11, 108]], PLATE, i % 2 ? 0.82 : 0.34, 0.2, 0);
    }
    line(14, 112, 150, 112, "#e4eafa");
  }
  function vise() {
    part(() => slab(12, 117, 140, 32, 6, WOOD, 0.5, 0.45, 5), "#1c0a02");
    part(() => slab(14, 113, 136, 13, 4, WOOD, 0.7, 0.3, 3), "#1c0a02");
    line(17, 128, 147, 128, "#321408", 2);
    line(18, 131, 145, 131, "#cc8438");
    for (const x of [30, 134]) {
      part(() => ell(x, 138, 8.5, 8.5, STEEL), "#1c0a02");
      line(x - 5, 141, x + 5, 135, "#2c3454", 2); line(x - 4, 139, x + 4, 134, "#e4eafa");
    }
    for (const [x, y, rx] of [[62, 141, 10], [104, 137, 8]]) { arc(x, y, rx, 3.4, 0, TAU, "#54260c"); ell(x, y, 3.6, 1.6, "#321408"); }
  }
  function file() {
    // 三角断面の銀ヤスリ（上面と側面）
    part(() => {
      poly([at(38, -10), at(100, -6), at(122, -1), at(38, -1)], STEEL, 0.76, 0.2, 2);
      poly([at(38, -1), at(122, -1), at(122, 1), at(100, 7), at(38, 10)], STEEL, 0.42, 0.3, 2);
    }, "#141834");
    for (let d = 42; d < 114; d += 4) {
      const w = 9 - Math.max(0, d - 70) * 0.13;
      line(...at(d, -w + 1.4), ...at(d + 5, -2), "#465074");
      line(...at(d + 1.3, -w + 1.4), ...at(d + 6, -2), "#e4eafa");
      line(...at(d + 5, 0.5), ...at(d, w - 1.4), "#2c3454");
      line(...at(d + 6, 1), ...at(d + 1.3, w - 1.6), "#929cbc");
    }
    line(...at(39, -1), ...at(121, -1), "#ffffff", 2);
    // 口金
    part(() => poly([at(24, -11), at(40, -11.5), at(40, 11.5), at(24, 11)], BRASS, 0.6, 0.6, 4), "#3a2002");
    for (const d of [28, 36]) line(...at(d, -10), ...at(d, 10), "#946408");
    line(...at(26, -7), ...at(38, -7.5), "#fff8c4", 2);
    // 赤い木柄
    part(() => { cap(...at(-4, 0), ...at(22, 0), 14, 10.5, RED); }, "#24020c");
    for (const d of [4, 12]) curve([at(d, -12), at(d + 3, 0), at(d, 12)], "#7c0c26", 2);
    line(...at(-8, -8), ...at(19, -6), "#ffd4c0", 2);
    ell(...at(-9, 2), 3.6, 3.6, "#46041a"); ell(...at(-9, 2), 2, 2, "#e03840");
  }

  function scene(f, t) {
    keep("saw", saw, 0, 0, undefined, false);
    const s = Math.sin(t * 2) * 6;
    keep("file", file, s * UX, s * UY, undefined, true);
    keep("vise", vise, 0, 0, undefined, true);
    outline();
    // 銀の研ぎ粉
    const moving = Math.cos(t * 2) > 0 ? 1 : -1;
    for (let i = 0; i < 16; i++) {
      const k = (f + i * 5) % 16;
      if (k > 11) continue;
      const side = i % 2 ? 1 : -1;
      const x = 100 + side * (4 + k * (1.6 + (i % 3) * 0.4)) + moving * 4;
      const y = 76 - k * (1.5 - (i % 4) * 0.25) + k * k * 0.16 + (i % 3) * 4;
      const c = i % 3 ? "#e4eafa" : "#ffe45c";
      part(() => { box(x, y, k < 6 ? 3 : 2, k < 6 ? 3 : 2, c); }, "#3a4264", false);
    }
    if (f % 12 < 5) spark(97, 84, [4, 6, 8, 6, 4][f % 12], "#ffe45c", null);
    // 往復の向きを示す風切り線
    const o = moving * 4;
    for (const [d, n] of [[66, -20], [88, -18]]) line(...at(d + o, n), ...at(d + o + 16, n), "#8c94bc", 2);
    twinkle(f, 2, 126, 36, "#c4cee6", 8);
    twinkle(f, 14, 40, 44, "#ffe45c", 7);
    twinkle(f, 28, 144, 72, "#c4cee6", 7);
    twinkle(f, 40, 68, 38, "#ffe45c", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % loop) + loop) % loop;
    if (memo && memo[f]) screen.set(memo[f]);
    else {
      main.fill(0);
      buf = main;
      scene(f, f * TAU / 48);
      screen.set(main);
      if (memo) memo[f] = main.slice();
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return saw_sharpening_taper_file_hi;
},
function(){
const char_soap_wire_cutter_hi = (() => {
  // 香り石鹸の塊を弦で切る手作り石鹸職人　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const hexCache = {}, store = new Map(), pool = [];
  let memo = null, loop = 48; // 重い絵だけ描いたコマを覚えておく
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, k) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * k), Math.round(g + (((b >> 8) & 255) - g) * k), Math.round(bl + (((b >> 16) & 255) - bl) * k));
  }
  function ink(c) { return pack((c & 255) * 0.3 + 14 | 0, ((c >> 8) & 255) * 0.22 + 7 | 0, ((c >> 16) & 255) * 0.3 + 26 | 0); }
  // 暗い色から明るい色への並び。間の色を1段ずつ足す
  function M(list, tex, spec) {
    const r = [];
    for (let i = 0; i < list.length; i++) {
      r.push(C(list[i]));
      if (i < list.length - 1) r.push(mix(list[i], list[i + 1], 0.5));
    }
    return { r, tex: tex || null, spec: spec || 0 };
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
  // 質感（明るさの増減）
  const TX = {
    wood: (x, y) => { const w = (y + noise(x * 0.045, y * 0.09) * 16) * 0.95; const s = Math.sin(w); return (s > 0.86 ? -0.16 : s < -0.93 ? 0.09 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.14; },
    woodV: (x, y) => { const w = (x + noise(x * 0.09, y * 0.045) * 14) * 1.05; const s = Math.sin(w); return (s > 0.86 ? -0.15 : s < -0.93 ? 0.08 : 0) + (noise(x * 0.7, y * 0.09) - 0.5) * 0.13; },
    cloth: (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    felt: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.17 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.11 : 0),
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.15,
    skin: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.05,
    feather: (x, y) => { const w = (x * 0.35 + y + noise(x * 0.14, y * 0.14) * 7) % 5; return w < 1.1 ? -0.12 : w > 4.1 ? 0.07 : 0; },
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  function tone(m, k, x, y) {
    if (m.tex) {
      const i = y * S + x, T = m.c || (m.c = new Float32Array(N).fill(9));
      if (T[i] === 9) T[i] = m.tex(x, y);
      k += T[i] || 0;
    }
    const r = m.r;
    let i = Math.floor(k * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) {
      buf[y * S + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function box(x, y, w, h, c) {
    const col = C(c), X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, col);
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const k = fn(x, y);
        if (k !== null) put(x, y, tone(m, k, x, y));
      }
    }
  }
  function light(nx, ny, d, m) {
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let k = 0.1 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (d > 0.68 && nx * 0.5 + ny > 0.45) k += 0.14;
    if (m.spec) { const h = -0.27 * nx - 0.34 * ny + 0.9 * nz; if (h > 0.95) k += (h - 0.95) * 9 * m.spec; }
    return k;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.25), v = (dy * ca - dx * sa) / (ry + 0.25);
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(u * ca - v * sa, u * sa + v * ca, d, m), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(ex / w, ey / w, d, m), x, y));
      }
    }
  }
  // 多角形。面の明るさ base、左上への勾配 grad、縁の面取り幅 bev
  function poly(p, m, base, grad, bev) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, flat = m.r ? 0 : C(m);
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad, bv = bev === undefined ? 2.6 : bev;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], ex = n[0] - q[0], ey = n[1] - q[1], L = Math.hypot(ex, ey) || 1;
      return [q[0], q[1], ex, ey, L * L, (ey / L) * sg, (-ex / L) * sg];
    });
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const sy = y + 0.013, xs = [];
      for (let i = 0; i < E.length; i++) {
        const e = E[i], yb = e[1] + e[3];
        if ((e[1] <= sy) !== (yb <= sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        for (let x = Math.ceil(xs[s] - 0.3); x <= Math.floor(xs[s + 1] + 0.3); x++) {
          if (flat) { put(x, y, flat); continue; }
          let k = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
          if (bv) {
            let best = bv, lit = 0;
            for (let i = 0; i < E.length; i++) {
              const e = E[i];
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const h = Math.hypot(x - e[0] - t * e[2], y - e[1] - t * e[3]);
              if (h < best) { best = h; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            if (best < bv) k += lit * 0.3 * (1 - best / bv * 0.5);
          }
          put(x, y, tone(m, k, x, y));
        }
      }
    }
  }
  // 角丸長方形
  function slab(x, y, w, h, r, m, base, grad, bev) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const q of cs) for (let i = 0; i <= 4; i++) {
      const a = (q[2] + i / 4) * Math.PI / 2;
      p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
    }
    poly(p, m, base, grad, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [], s = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(px0, py0, x, y, c, w);
      px0 = x; py0 = y;
    }
  }
  // 部品を別レイヤーに描き、輪郭（自動色・指定色・なし）と落ち影を付けて重ねる
  function render(fn) {
    const prev = buf, save = [bx0, by0, bx1, by1], t = pool.pop() || new Uint32Array(N);
    buf = t; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = save[0]; by0 = save[1]; bx1 = save[2]; by1 = save[3];
    return L;
  }
  function pack2(L, edge, shadow) {
    const idx = [], col = [], sh = [], t = L.t;
    const fixed = edge ? C(edge) : 0;
    for (let y = L.y0 - 1; y <= L.y1 + 3; y++) {
      for (let x = L.x0 - 1; x <= L.x1 + 3; x++) {
        const i = y * S + x;
        if (i < 0 || i >= N) continue;
        if (t[i]) { idx.push(i); col.push(t[i]); continue; }
        const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
        if (n && edge !== null) { idx.push(i); col.push(fixed || ink(n)); }
        else if (shadow && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) sh.push(i);
      }
    }
    if (L.x1 >= L.x0) for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(t);
    return { idx, col, sh };
  }
  function stamp(P, dx, dy) {
    const sh = P.sh;
    for (let i = 0; i < sh.length; i++) {
      const j = sh[i] + dy * S + dx, c = buf[j];
      if (c) buf[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const idx = P.idx, col = P.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + dy * S + dx, x = j % S;
      const y = (j / S) | 0;
      if (x > 2 && x < S - 3 && y > 2 && y < S - 3) {
        buf[j] = col[i];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 毎フレーム描く部品は配列を作らずに直接合成する
  function part(fn, edge, shadow) {
    const L = render(fn), t = L.t, shade = shadow !== false;
    if (L.x1 >= L.x0) {
      const fixed = edge ? C(edge) : 0, x0 = L.x0 - 1, x1 = Math.min(S - 1, L.x1 + 3), y1 = Math.min(S - 1, L.y1 + 3);
      for (let y = L.y0 - 1; y <= y1; y++) {
        for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
          const c = t[i];
          if (c) { buf[i] = c; continue; }
          const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
          if (n && edge !== null) buf[i] = fixed || ink(n);
          else if (shade && buf[i] && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) buf[i] = (buf[i] - ((buf[i] >>> 2) & 0x003f3f3f)) >>> 0;
        }
      }
      if (x0 < bx0) bx0 = x0;
      if (L.x1 + 1 > bx1) bx1 = L.x1 + 1;
      if (L.y0 - 1 < by0) by0 = L.y0 - 1;
      if (L.y1 + 1 > by1) by1 = L.y1 + 1;
      for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    pool.push(t);
  }
  // 動かない部品は1回だけ描いて使い回す
  function keep(key, fn, dx, dy, edge, shadow) {
    let P = store.get(key);
    if (!P) store.set(key, P = pack2(render(fn), edge, shadow !== false));
    stamp(P, Math.round(dx || 0), Math.round(dy || 0));
  }
  function outline() {
    const src = main.slice();
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (src[i]) continue;
      const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
      if (n) main[i] = ink(n);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const col = C(c || "#ffe45c");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? col : C("#ffffff");
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.floor(r / 3);
      for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) put(x + a, y + b, C("#ffffff"));
      if (r > 3) { put(x - q - 1, y - q - 1, col); put(x + q + 1, y - q - 1, col); put(x - q - 1, y + q + 1, col); put(x + q + 1, y + q + 1, col); }
    }, edge === undefined ? "#3a2448" : edge, false);
  }
  function twinkle(f, at, x, y, c, size, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, Math.sin((k + 0.5) / 12 * Math.PI) * (size || 6), c, edge);
  }

  memo = [];
  const SKIN = M(["#9c5450", "#c87c6c", "#eca48c", "#ffc8ac", "#ffdfc8", "#fff0e2"], TX.skin);
  const HAIR = M(["#2c100c", "#4c2014", "#743420", "#a05030", "#cc7c48", "#f0b070"], (x, y) => (noise(x * 0.55 + Math.sin(y * 0.1) * 2, y * 0.09) - 0.5) * 0.34, 0.6);
  const SHIRT = M(["#0c3c40", "#145c5c", "#22847c", "#3cac9c", "#70d0bc", "#b4f0dc"], TX.cloth);
  const APRON = M(["#a88458", "#c8a874", "#e4cc9c", "#f8e8c4", "#fff8e4"], TX.cloth);
  const SOAP = M(["#40246c", "#5c3c94", "#7c5cbc", "#9c80dc", "#bca4f0", "#dcccfc", "#f6f0ff"], (x, y) => { const w = Math.sin((y + noise(x * 0.07, y * 0.07) * 20 + x * 0.25) * 0.55); return (w > 0.84 ? 0.26 : w < -0.9 ? -0.18 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08; }, 0.6);
  const WOOD = M(["#3a1c0a", "#5e3012", "#884c1e", "#b47030", "#dc9c4c", "#f8c878"], TX.wood);
  const STEEL = M(["#3c4266", "#68709a", "#a0aaca", "#d8e0f0", "#ffffff"], null, 1);
  const INK = "#2a0c10";

  function person() {
    // まとめ髪と後ろ髪
    part(() => ell(82, 20, 13, 9, HAIR), INK);
    arc(82, 20, 8, 6, 3.3, 5.6, "#f0b070");
    part(() => ell(82, 46, 34, 30, HAIR), INK);
    // 胴
    part(() => poly([[64, 70], [100, 70], [118, 80], [124, 104], [122, 124], [42, 124], [40, 104], [46, 80]], SHIRT, 0.54, 0.5, 7), INK);
    part(() => poly([[66, 85], [98, 85], [104, 124], [60, 124]], APRON, 0.66, 0.35, 3), "#5c3c1c");
    line(67, 85, 71, 71, "#c8a874", 4); line(97, 85, 93, 71, "#c8a874", 4);
    part(() => slab(70, 96, 24, 13, 4, APRON, 0.5, 0.3, 2), "#8c6c44", false);
    for (let x = 73; x < 92; x += 4) px(x, 99, "#8c6c44");
    // 胸のラベンダー刺繍
    line(82, 95, 82, 89, "#2c8a44", 2);
    for (const [x, y] of [[82, 87], [80, 89], [84, 89], [82, 91]]) ell(x, y, 1.6, 1.6, "#9c80dc");
    part(() => slab(74, 64, 16, 12, 4, SKIN, 0.42, 0.3, 0), INK, false);
    part(() => { poly([[68, 70], [82, 79], [76, 83], [66, 74]], APRON, 0.76, 0.3, 1.5); poly([[96, 70], [82, 79], [88, 83], [98, 74]], APRON, 0.66, 0.3, 1.5); }, "#5c3c1c", false);
  }
  function face(mode) {
    part(() => ell(82, 48, 26, 24, SKIN), INK);
    part(() => { ell(56, 51, 4.6, 6, SKIN); ell(108, 51, 4.6, 6, SKIN); }, INK, false);
    px(56, 51, "#c87c6c"); px(108, 51, "#c87c6c");
    ell(56, 58, 2, 2, "#bca4f0"); ell(108, 58, 2, 2, "#bca4f0");
    // 前髪
    part(() => poly([[54, 48], [55, 33], [64, 23], [80, 19], [96, 22], [108, 33], [111, 49], [104, 41], [100, 33], [94, 39], [88, 31], [84, 40], [72, 34], [70, 42], [62, 39], [58, 50]], HAIR, 0.58, 0.45, 3), INK);
    curve([[64, 30], [72, 25], [82, 24]], "#f0b070", 2);
    part(() => curve([[56, 40], [52, 56], [55, 68]], "#743420", 4), INK, false);
    part(() => curve([[108, 40], [112, 56], [108, 68]], "#743420", 4), INK, false);
    // 三角巾
    part(() => poly([[58, 30], [66, 22], [82, 18], [98, 22], [106, 30], [94, 28], [82, 26], [70, 28]], APRON, 0.74, 0.35, 2), "#5c3c1c");
    for (let x = 70; x <= 94; x += 8) ell(x, 23, 1.6, 1.6, "#9c80dc");
    // 目と口
    for (const x of [71, 93]) {
      if (mode === 2) curve([[x - 5, 52], [x, 47], [x + 5, 52]], "#2a0c10", 2);
      else if (mode === 1) curve([[x - 5, 50], [x, 52], [x + 5, 50]], "#2a0c10", 2);
      else {
        ell(x, 51, 4.2, 5.4, "#2a0c10");
        ell(x, 53, 3, 2.8, "#7c3c34");
        ell(x - 1.4, 48.6, 1.8, 1.8, "#ffffff");
        px(x + 2, 54, "#ffd4c0");
      }
      line(x - 4, 43, x + 3, 42, "#4c2014", 2);
    }
    ell(63, 59, 5.4, 3, "#ff8c94"); ell(101, 59, 5.4, 3, "#ff8c94");
    line(60, 60, 62, 58, "#ffc0c0"); line(99, 60, 101, 58, "#ffc0c0");
    px(82, 56, "#c87c6c"); px(83, 56, "#c87c6c");
    if (mode === 2) { part(() => ell(82, 62, 5, 4, "#8c2038"), "#2a0c10", false); box(79, 59, 7, 2, "#ffffff"); box(80, 64, 5, 2, "#ff7884"); }
    else curve([[76, 60], [82, 64], [88, 60]], "#8c2038", 2);
  }
  function table() {
    part(() => poly([[24, 118], [140, 118], [150, 135], [14, 135]], WOOD, 0.68, 0.3, 3), "#1c0a02");
    part(() => slab(14, 135, 136, 15, 4, WOOD, 0.42, 0.4, 3), "#1c0a02");
    line(16, 136, 148, 136, "#f8c878");
    // まな板
    part(() => poly([[38, 122], [120, 122], [125, 133], [33, 133]], WOOD, 0.9, 0.2, 2), "#3a1c0a", false);
  }
  function soap(x0, x1) {
    part(() => {
      poly([[x0, 104], [x1, 104], [x1, 130], [x0, 130]], SOAP, 0.52, 0.45, 3);
      poly([[x0, 104], [x0 + 7, 96], [x1 + 7, 96], [x1, 104]], SOAP, 0.82, 0.2, 2);
      poly([[x1, 104], [x1 + 7, 96], [x1 + 7, 122], [x1, 130]], SOAP, 0.3, 0.3, 2);
    }, "#24104c");
    line(x0 + 2, 105, x1 - 2, 105, "#f6f0ff");
    for (let x = x0 + 8; x < x1; x += 11) { ell(x, 99, 1.6, 1.2, "#5c3c94"); px(x + 2, 98, "#f6f0ff"); }
  }
  function lavender(x, y, a) {
    const tx = x + Math.sin(a) * 26, ty = y - Math.cos(a) * 26;
    line(x, y, tx, ty, "#2c8a44", 2);
    for (let i = 0; i < 6; i++) {
      const u = 0.5 + i * 0.1;
      part(() => ell(x + (tx - x) * u + (i % 2 ? 2.4 : -2.4), y + (ty - y) * u, 2.6, 2.2, SOAP), "#24104c", false);
    }
    part(() => ell(tx, ty - 1, 2.2, 3, SOAP), "#24104c", false);
  }

  function scene(f, t) {
    const press = f < 6 ? 0 : f < 22 ? (f - 6) / 16 : f < 30 ? 1 : f < 40 ? (40 - f) / 10 : 0;
    const bob = f % 24 < 12 ? 0 : 2;
    const wy = Math.round(90 + press * 34);
    keep("person", person, 0, 0, undefined, false);
    const mode = f >= 24 && f < 40 ? 2 : f >= 44 && f < 47 ? 1 : 0;
    keep("face" + mode, () => face(mode), 0, bob, undefined, true);
    keep("table", table, 0, 0, undefined, true);
    const slide = f < 22 ? 0 : f < 28 ? (f - 22) / 6 : f < 40 ? 1 : (48 - f) / 8;
    keep("soapL", () => soap(42, 89), 0, 0, undefined, true);
    keep("soapR", () => soap(89, 109), slide * 9, 0, undefined, true);
    // 弦カッターの弓
    part(() => {
      cap(32, wy - 17, 32, wy + 2, 3.2, 3.2, WOOD);
      cap(130, wy - 17, 130, wy + 2, 3.2, 3.2, WOOD);
      cap(32, wy - 17, 130, wy - 17, 2.6, 2.6, WOOD);
    }, "#1c0a02");
    // 弦（石鹸に沈んだ部分は隠れる）
    for (let x = 35; x < 128; x++) {
      const buried = wy > 106 && x >= 43 && x <= 108 + slide * 9;
      if (buried) continue;
      px(x, wy - 1, (x + f * 3) % 24 < 3 ? "#ffffff" : "#a0aaca");
      px(x, wy, "#3c4266");
    }
    if (wy > 106 && press > 0.05) line(43, wy, 89, wy, "#40246c");
    for (const x of [32, 130]) part(() => ell(x, wy, 3, 3, STEEL), "#14183a", false);
    // 腕と手
    part(() => { cap(52, 82, 33, wy - 13, 8.5, 6.5, SHIRT); cap(112, 82, 131, wy - 13, 8.5, 6.5, SHIRT); }, INK);
    part(() => { ell(31, wy - 10, 8, 7.5, SKIN); ell(133, wy - 10, 8, 7.5, SKIN); }, INK);
    for (const [x, d] of [[31, 1], [133, -1]]) {
      for (let k = 0; k < 3; k++) line(x + d * 2, wy - 13 + k * 3.4, x + d * 7, wy - 13 + k * 3.4, "#c87c6c");
    }
    keep("lav", () => { lavender(23, 133, -0.22); lavender(27, 134, 0.14); part(() => slab(131, 123, 17, 10, 4, SOAP, 0.62, 0.4, 3), "#24104c"); line(134, 126, 144, 126, "#f6f0ff"); }, 0, 0, undefined, true);
    outline();
    // 舞い上がる香り粒
    if (press > 0.3 || f >= 30) {
      for (let i = 0; i < 9; i++) {
        const k = (f + i * 7) % 24;
        if (k > 19) continue;
        const x = [24, 40, 140, 134, 24, 116, 56, 142, 30][i] + Math.sin(k * 0.35 + i) * 4;
        const y = [96, 116, 98, 116, 70, 112, 118, 70, 58][i] - k * 1.5;
        const r = k < 6 ? 2.6 : k < 13 ? 3.4 : 2;
        part(() => ell(x, y, r, r, SOAP), "#40246c", false);
        px(x - 1, y - 1, "#ffffff");
      }
    }
    twinkle(f, 24, 134, 34, "#d0b4f8", 8, "#3a2460");
    twinkle(f, 36, 28, 30, "#ffe45c", 7);
    twinkle(f, 12, 122, 19, "#ffe45c", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % loop) + loop) % loop;
    if (memo && memo[f]) screen.set(memo[f]);
    else {
      main.fill(0);
      buf = main;
      scene(f, f * TAU / 48);
      screen.set(main);
      if (memo) memo[f] = main.slice();
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_soap_wire_cutter_hi;
},
function(){
const ui_photo_pose_frame_hi = (() => {
  // 撮影演出の枠と星が光るフォトUI　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const hexCache = {}, store = new Map(), pool = [];
  let memo = null, loop = 48; // 重い絵だけ描いたコマを覚えておく
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  const TAU = Math.PI * 2;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    if (typeof h === "number") return h;
    let v = hexCache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = hexCache[h] = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    }
    return v;
  }
  function mix(a, b, k) {
    a = C(a); b = C(b);
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * k), Math.round(g + (((b >> 8) & 255) - g) * k), Math.round(bl + (((b >> 16) & 255) - bl) * k));
  }
  function ink(c) { return pack((c & 255) * 0.3 + 14 | 0, ((c >> 8) & 255) * 0.22 + 7 | 0, ((c >> 16) & 255) * 0.3 + 26 | 0); }
  // 暗い色から明るい色への並び。間の色を1段ずつ足す
  function M(list, tex, spec) {
    const r = [];
    for (let i = 0; i < list.length; i++) {
      r.push(C(list[i]));
      if (i < list.length - 1) r.push(mix(list[i], list[i + 1], 0.5));
    }
    return { r, tex: tex || null, spec: spec || 0 };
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
  // 質感（明るさの増減）
  const TX = {
    wood: (x, y) => { const w = (y + noise(x * 0.045, y * 0.09) * 16) * 0.95; const s = Math.sin(w); return (s > 0.86 ? -0.16 : s < -0.93 ? 0.09 : 0) + (noise(x * 0.09, y * 0.7) - 0.5) * 0.14; },
    woodV: (x, y) => { const w = (x + noise(x * 0.09, y * 0.045) * 14) * 1.05; const s = Math.sin(w); return (s > 0.86 ? -0.15 : s < -0.93 ? 0.08 : 0) + (noise(x * 0.7, y * 0.09) - 0.5) * 0.13; },
    cloth: (x, y) => (((x + y * 2) % 4 === 0) ? -0.07 : ((x * 2 - y + 400) % 5 === 0) ? 0.05 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    felt: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.17 + (hash(x, y) > 0.93 ? 0.12 : hash(x, y) < 0.06 ? -0.11 : 0),
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.26 + (hash(x, y) > 0.95 ? 0.13 : hash(x, y) < 0.05 ? -0.13 : 0),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.15,
    skin: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.05,
    feather: (x, y) => { const w = (x * 0.35 + y + noise(x * 0.14, y * 0.14) * 7) % 5; return w < 1.1 ? -0.12 : w > 4.1 ? 0.07 : 0; },
    soft: (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.07
  };
  function tone(m, k, x, y) {
    if (m.tex) {
      const i = y * S + x, T = m.c || (m.c = new Float32Array(N).fill(9));
      if (T[i] === 9) T[i] = m.tex(x, y);
      k += T[i] || 0;
    }
    const r = m.r;
    let i = Math.floor(k * (r.length - 1) + 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.75);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function put(x, y, c) {
    if (x > 2 && y > 2 && x < S - 3 && y < S - 3) {
      buf[y * S + x] = c;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    }
  }
  function px(x, y, c) { put(Math.round(x), Math.round(y), C(c)); }
  function box(x, y, w, h, c) {
    const col = C(c), X = Math.round(x), Y = Math.round(y), W = Math.round(w), H = Math.round(h);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, col);
  }
  function fill(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, C(c));
      }
    }
  }
  function area(x0, y0, x1, y1, m, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const k = fn(x, y);
        if (k !== null) put(x, y, tone(m, k, x, y));
      }
    }
  }
  function light(nx, ny, d, m) {
    const nz = Math.sqrt(Math.max(0, 1 - d));
    let k = 0.1 + 0.86 * Math.max(0, -0.46 * nx - 0.58 * ny + 0.67 * nz);
    if (d > 0.68 && nx * 0.5 + ny > 0.45) k += 0.14;
    if (m.spec) { const h = -0.27 * nx - 0.34 * ny + 0.9 * nz; if (h > 0.95) k += (h - 0.95) * 9 * m.spec; }
    return k;
  }
  function ell(cx, cy, rx, ry, m, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.25), v = (dy * ca - dx * sa) / (ry + 0.25);
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(u * ca - v * sa, u * sa + v * ca, d, m), x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = m.r ? 0 : C(m);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.25;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        put(x, y, flat || tone(m, light(ex / w, ey / w, d, m), x, y));
      }
    }
  }
  // 多角形。面の明るさ base、左上への勾配 grad、縁の面取り幅 bev
  function poly(p, m, base, grad, bev) {
    let a = 999, b = 999, c = -999, d = -999, area2 = 0;
    for (let i = 0; i < p.length; i++) {
      const q = p[i], n = p[(i + 1) % p.length];
      a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]);
      area2 += q[0] * n[1] - n[0] * q[1];
    }
    const sg = area2 > 0 ? 1 : -1, flat = m.r ? 0 : C(m);
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.35 : grad, bv = bev === undefined ? 2.6 : bev;
    const E = p.map((q, i) => {
      const n = p[(i + 1) % p.length], ex = n[0] - q[0], ey = n[1] - q[1], L = Math.hypot(ex, ey) || 1;
      return [q[0], q[1], ex, ey, L * L, (ey / L) * sg, (-ex / L) * sg];
    });
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      const sy = y + 0.013, xs = [];
      for (let i = 0; i < E.length; i++) {
        const e = E[i], yb = e[1] + e[3];
        if ((e[1] <= sy) !== (yb <= sy)) xs.push(e[0] + (sy - e[1]) * e[2] / e[3]);
      }
      xs.sort((m1, m2) => m1 - m2);
      for (let s = 0; s + 1 < xs.length; s += 2) {
        for (let x = Math.ceil(xs[s] - 0.3); x <= Math.floor(xs[s + 1] + 0.3); x++) {
          if (flat) { put(x, y, flat); continue; }
          let k = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
          if (bv) {
            let best = bv, lit = 0;
            for (let i = 0; i < E.length; i++) {
              const e = E[i];
              let t = ((x - e[0]) * e[2] + (y - e[1]) * e[3]) / e[4];
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const h = Math.hypot(x - e[0] - t * e[2], y - e[1] - t * e[3]);
              if (h < best) { best = h; lit = -0.6 * e[5] - 0.8 * e[6]; }
            }
            if (best < bv) k += lit * 0.3 * (1 - best / bv * 0.5);
          }
          put(x, y, tone(m, k, x, y));
        }
      }
    }
  }
  // 角丸長方形
  function slab(x, y, w, h, r, m, base, grad, bev) {
    const p = [], cs = [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]];
    for (const q of cs) for (let i = 0; i <= 4; i++) {
      const a = (q[2] + i / 4) * Math.PI / 2;
      p.push([q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]);
    }
    poly(p, m, base, grad, bev);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = C(c), W = w || 1, h = (W - 1) / 2;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < W; a++) for (let b = 0; b < W; b++) {
        if (W > 2 && (a === 0 || a === W - 1) && (b === 0 || b === W - 1)) continue;
        put(x + a, y + b, col);
      }
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, n) {
    const out = [], s = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < s; j++) {
        const t = j / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      line(px0, py0, x, y, c, w);
      px0 = x; py0 = y;
    }
  }
  // 部品を別レイヤーに描き、輪郭（自動色・指定色・なし）と落ち影を付けて重ねる
  function render(fn) {
    const prev = buf, save = [bx0, by0, bx1, by1], t = pool.pop() || new Uint32Array(N);
    buf = t; bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    fn();
    const L = { t, x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = save[0]; by0 = save[1]; bx1 = save[2]; by1 = save[3];
    return L;
  }
  function pack2(L, edge, shadow) {
    const idx = [], col = [], sh = [], t = L.t;
    const fixed = edge ? C(edge) : 0;
    for (let y = L.y0 - 1; y <= L.y1 + 3; y++) {
      for (let x = L.x0 - 1; x <= L.x1 + 3; x++) {
        const i = y * S + x;
        if (i < 0 || i >= N) continue;
        if (t[i]) { idx.push(i); col.push(t[i]); continue; }
        const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
        if (n && edge !== null) { idx.push(i); col.push(fixed || ink(n)); }
        else if (shadow && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) sh.push(i);
      }
    }
    if (L.x1 >= L.x0) for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    pool.push(t);
    return { idx, col, sh };
  }
  function stamp(P, dx, dy) {
    const sh = P.sh;
    for (let i = 0; i < sh.length; i++) {
      const j = sh[i] + dy * S + dx, c = buf[j];
      if (c) buf[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0;
    }
    const idx = P.idx, col = P.col;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + dy * S + dx, x = j % S;
      const y = (j / S) | 0;
      if (x > 2 && x < S - 3 && y > 2 && y < S - 3) {
        buf[j] = col[i];
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  // 毎フレーム描く部品は配列を作らずに直接合成する
  function part(fn, edge, shadow) {
    const L = render(fn), t = L.t, shade = shadow !== false;
    if (L.x1 >= L.x0) {
      const fixed = edge ? C(edge) : 0, x0 = L.x0 - 1, x1 = Math.min(S - 1, L.x1 + 3), y1 = Math.min(S - 1, L.y1 + 3);
      for (let y = L.y0 - 1; y <= y1; y++) {
        for (let x = x0, i = y * S + x0; x <= x1; x++, i++) {
          const c = t[i];
          if (c) { buf[i] = c; continue; }
          const n = t[i - S] || t[i - 1] || t[i + 1] || t[i + S];
          if (n && edge !== null) buf[i] = fixed || ink(n);
          else if (shade && buf[i] && (t[i - 2 * S - 1] || t[i - 3 * S - 2])) buf[i] = (buf[i] - ((buf[i] >>> 2) & 0x003f3f3f)) >>> 0;
        }
      }
      if (x0 < bx0) bx0 = x0;
      if (L.x1 + 1 > bx1) bx1 = L.x1 + 1;
      if (L.y0 - 1 < by0) by0 = L.y0 - 1;
      if (L.y1 + 1 > by1) by1 = L.y1 + 1;
      for (let y = L.y0; y <= L.y1; y++) t.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    }
    pool.push(t);
  }
  // 動かない部品は1回だけ描いて使い回す
  function keep(key, fn, dx, dy, edge, shadow) {
    let P = store.get(key);
    if (!P) store.set(key, P = pack2(render(fn), edge, shadow !== false));
    stamp(P, Math.round(dx || 0), Math.round(dy || 0));
  }
  function outline() {
    const src = main.slice();
    for (let i = 2 * S; i < N - 2 * S; i++) {
      if (src[i]) continue;
      const n = src[i - S] || src[i - 1] || src[i + 1] || src[i + S];
      if (n) main[i] = ink(n);
    }
  }
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const col = C(c || "#ffe45c");
    part(() => {
      for (let i = -r; i <= r; i++) {
        const k = Math.abs(i) > r * 0.5 ? col : C("#ffffff");
        put(x + i, y, k); put(x, y + i, k);
      }
      const q = Math.floor(r / 3);
      for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) put(x + a, y + b, C("#ffffff"));
      if (r > 3) { put(x - q - 1, y - q - 1, col); put(x + q + 1, y - q - 1, col); put(x - q - 1, y + q + 1, col); put(x + q + 1, y + q + 1, col); }
    }, edge === undefined ? "#3a2448" : edge, false);
  }
  function twinkle(f, at, x, y, c, size, edge) {
    const k = (f - at + 48) % 48;
    if (k < 12) spark(x, y, Math.sin((k + 0.5) / 12 * Math.PI) * (size || 6), c, edge);
  }

  const WHITE = M(["#8c96c0", "#b4bedc", "#d8e0f4", "#f0f4fe", "#ffffff"], TX.soft, 1);
  const CYAN = M(["#0c5c8c", "#1c90c4", "#3cc4ec", "#88ecff", "#e0fcff"], null, 1);
  const STAR = M(["#b85400", "#e48000", "#ffa810", "#ffcc28", "#ffe458", "#fff6a8", "#fffde4"], TX.soft, 0.8);
  const RED = M(["#540418", "#8c0c28", "#c81c38", "#f4404c", "#ff807c", "#ffc4b8", "#ffffff"], null, 1);
  const GLOW = M(["#e48000", "#ffcc28", "#fff6a8", "#ffffff"]);

  function corner(x, y, sx, sy) {
    const P = (u, v) => [x + u * sx, y + v * sy];
    const shape = [P(0, 8), P(3, 3), P(8, 0), P(40, 0), P(44, 4), P(44, 9), P(40, 13), P(13, 13), P(13, 40), P(9, 44), P(4, 44), P(0, 40)];
    part(() => poly(shape, WHITE, 0.66, 0.35, 4), "#242a5c");
    line(...P(14, 10), ...P(39, 10), "#8c96c0", 2);
    line(...P(10, 14), ...P(10, 39), "#8c96c0", 2);
    part(() => poly([P(4, 9), P(5, 5), P(9, 4), P(24, 4), P(24, 8), P(8, 8), P(8, 24), P(4, 24)], CYAN, 0.62, 0.4, 1.5), "#0c3c6c", false);
    for (const u of [29, 35]) {
      part(() => { ell(...P(u, 6), 1.8, 1.8, CYAN); ell(...P(6, u), 1.8, 1.8, CYAN); }, "#0c3c6c", false);
    }
  }
  function shutter(x, y, pressed) {
    part(() => ell(x, y, 17, 17, WHITE), "#242a5c");
    arc(x, y, 13.6, 13.6, 0, TAU, "#8c96c0", 2);
    const r = pressed ? 9 : 11.5;
    part(() => ell(x, y, r, r, RED), "#3c0010");
    ell(x - r * 0.38, y - r * 0.42, r * 0.3, r * 0.22, "#ffffff", -0.6);
    arc(x, y, r * 0.68, r * 0.68, 0.3, 1.5, "#ff807c", 2);
  }

  function face(R, smile, glow) {
    const cx = 82, cy = 86;
    const pts = [], inner = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.57 : R;
      pts.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]);
      inner.push([cx + Math.cos(a) * q * 0.7, cy + Math.sin(a) * q * 0.7]);
    }
    part(() => poly(pts, glow ? GLOW : STAR, 0.56, 0.45, 6), "#6a2c00");
    part(() => poly(inner, glow ? GLOW : STAR, 0.7, 0.4, 3), null, false);
    for (let i = 0; i < 10; i += 2) line(inner[i][0], inner[i][1], pts[i][0], pts[i][1], i === 0 || i === 8 ? "#fffde4" : "#ffcc28");
    const ey = cy - 2;
    if (smile) {
      for (const x of [cx - 10, cx + 10]) curve([[x - 5, ey + 2], [x, ey - 4], [x + 5, ey + 2]], "#3a1404", 3);
      part(() => area(cx - 8, ey + 7, cx + 8, ey + 17, RED, (x, y) => {
        const u = (x - cx) / 8, v = (y - ey - 8) / 8.5;
        return y >= ey + 8 && u * u + v * v <= 1 ? 0.2 + v * 0.45 : null;
      }), "#3a1404", false);
    } else {
      for (const x of [cx - 10, cx + 10]) {
        ell(x, ey, 4, 5.6, "#3a1404");
        ell(x - 1.4, ey - 2.2, 1.8, 2, "#ffffff");
        px(x + 2, ey + 3, "#ffc870");
      }
      curve([[cx - 7, ey + 9], [cx, ey + 14], [cx + 7, ey + 9]], "#3a1404", 2);
    }
    ell(cx - 18, ey + 8, 5, 3, "#ff8468"); ell(cx + 18, ey + 8, 5, 3, "#ff8468");
  }

  function scene(f, t) {
    const k = f < 16 ? 0 : f < 22 ? (f - 16) / 6 : f < 28 ? 1 : f < 36 ? (36 - f) / 8 : 0;
    const idle = f < 16 || f >= 36 ? Math.round(Math.sin(t * 3) * 1.4) : 0;
    const d = Math.round(k * 12) + idle;
    const flash = f >= 22 && f < 29;
    keep("c0", () => corner(15, 15, 1, 1), d, d, undefined, false);
    keep("c1", () => corner(149, 15, -1, 1), -d, d, undefined, false);
    keep("c2", () => corner(15, 149, 1, -1), d, -d, undefined, false);
    keep("c3", () => corner(149, 149, -1, -1), -d, -d, undefined, false);
    // 中央の笑顔星
    const smile = f >= 20 && f < 34, glow = f >= 22 && f < 26;
    const bounce = flash ? 0 : Math.round(Math.sin(t * 2) * 2);
    if (flash) {
      const n = f - 22;
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5 + 0.31;
        const r0 = 46 + n * 1.6, r1 = 55 + n * 1.2;
        part(() => line(82 + Math.cos(a) * r0, 86 + Math.sin(a) * r0, 82 + Math.cos(a) * r1, 86 + Math.sin(a) * r1, "#ffffff", 4), "#f2a922", false);
      }
    }
    keep("star" + smile + glow + flash, () => face(flash ? 44 : 39, smile, glow), 0, bounce, undefined, true);
    // 右上のシャッター丸
    keep("shut" + (k > 0.8), () => shutter(126, 39, k > 0.8), -Math.round(d * 0.4), Math.round(d * 0.4), undefined, true);
    outline();
    twinkle(f, 0, 126, 16, "#ff807c", 8);
    twinkle(f, 8, 40, 46, "#ffe45c", 9);
    twinkle(f, 34, 34, 122, "#88ecff", 8);
    twinkle(f, 40, 130, 118, "#ff807c", 7);
    twinkle(f, 22, 46, 34, "#ffffff", 7, "#3cc4ec");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % loop) + loop) % loop;
    if (memo && memo[f]) screen.set(memo[f]);
    else {
      main.fill(0);
      buf = main;
      scene(f, f * TAU / 48);
      screen.set(main);
      if (memo) memo[f] = main.slice();
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return ui_photo_pose_frame_hi;
},
function(){
const orchard_slope_monorail_hi = (() => {
  // みかん山の急斜面を登る農園モノレール　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const CS = 0.857, SN = 0.515;
  // レール座標(u:斜面沿い, v:レールから上)
  const at = (u, v) => [18 + (u * CS - v * SN) * 0.93, 127 - (u * SN + v * CS) * 0.93];
  const quad = (u0, v0, u1, v1, p, tex) => poly([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], p, tex);
  const seg = (u0, v0, u1, v1, c, w) => { const a = at(u0, v0), b = at(u1, v1); line(a[0], a[1], b[0], b[1], c, w); };
  const METAL = R("464a63 6d7391 9aa1bd cfd5e8 f4f7ff");
  const RED = R("5a0f22 8c1824 c4262a ee4a35 ff8a5c");
  const CRATE = R("8a3a0c b85410 e8791a ff9e30 ffc666");
  const MIKAN = R("8c2e0c c4500e f07814 ffa024 ffc648 ffe88a");
  const LEAF = R("14402a 23662f 3d8c38 6cb844 aadc5c");
  const WOOD = R("3c1e18 62341e 8a5228 b47838 d8a258");
  const skin = (x, y) => (hash(x, y) > 0.86 ? -0.13 : 0) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.08;

  function ground(u) {
    const p = at(u, -2), x = p[0], y = p[1];
    part(() => cap(x, y, x, y + 16, 2, 2, METAL));
    part(() => {
      ell(x - 4, y + 18, 6, 4, LEAF); ell(x + 4, y + 17, 6, 5, LEAF); ell(x, y + 20, 8, 3, WOOD);
    }, undefined);
    for (let i = 0; i < 9; i++) dot(x - 8 + hash(i, u) * 16, y + 14 + hash(u, i) * 6, C(i % 2 ? "#aadc5c" : "#23662f"));
    if (u % 2 === 0) { ell(x + 6, y + 16, 1.6, 1.6, C("#ff9420")); dot(x + 5, y + 15, C("#ffe88a")); }
  }
  function rail() {
    for (const u of [8, 56, 104, 148]) ground(u);
    part(() => {
      quad(-2, -7, 158, -2, METAL, (x, y) => (noise(x * 0.9, y * 0.12) - 0.5) * 0.16);
      seg(-1, -2, 157, -2, C("#f4f7ff"));
      for (let u = 2; u < 156; u += 6) quad(u, -2, u + 3, 1, METAL);
    });
    for (let u = 6; u < 156; u += 12) { const p = at(u, -5); dot(p[0], p[1], C("#2c2a44")); dot(p[0], p[1] - 1, C("#f4f7ff")); }
  }
  function wheel(u, a) {
    const p = at(u, 6);
    part(() => ell(p[0], p[1], 5.6, 5.6, METAL));
    ell(p[0], p[1], 2.6, 2.6, C("#3a3550"));
    for (let k = 0; k < 3; k++) {
      const t = a + k * TAU / 3;
      line(p[0], p[1], p[0] + Math.cos(t) * 4, p[1] + Math.sin(t) * 4, C("#2c2a44"));
    }
    dot(p[0], p[1], C("#f4f7ff"));
  }
  function mikan(u, v, r) {
    const p = at(u, v);
    part(() => ell(p[0], p[1], r, r, MIKAN, 0, skin), C("#5c230c"));
    dot(p[0] - r * 0.4, p[1] - r * 0.45, C("#fff6cc")); dot(p[0] - r * 0.4 + 1, p[1] - r * 0.45, C("#ffe88a"));
    dot(p[0] + 1, p[1] - r + 1, C("#3d8c38"));
    if ((u | 0) % 3 === 0) part(() => ell(p[0] + 3, p[1] - r - 1, 3.6, 1.8, LEAF, -0.6));
  }
  function engine(e, f, a) {
    wheel(e + 8, f / 48 * TAU * 4); wheel(e + 34, f / 48 * TAU * 4);
    part(() => quad(e, 9, e + 43, 15, R("241428 3a2438 5a3a52 806078")));
    part(() => {
      poly([at(e + 2, 15), at(e + 41, 15), at(e + 41, 29), at(e + 36, 33), at(e + 2, 33)], RED);
    });
    seg(e + 4, 31, e + 35, 31, C("#ffb09a"));
    seg(e + 3, 18, e + 40, 18, C("#ffd34a"));
    seg(e + 3, 17, e + 40, 17, C("#8c1824"));
    for (let k = 0; k < 4; k++) { seg(e + 24 + k * 4, 21, e + 24 + k * 4, 28, C("#5a0f22"), 2); seg(e + 26 + k * 4, 21, e + 26 + k * 4, 28, C("#ff8a5c")); }
    for (const u of [5, 19, 39]) { const p = at(u, 22); dot(p[0], p[1], C("#ffd7b0")); dot(p[0] + 1, p[1] + 1, C("#5a0f22")); }
    // 運転席と屋根
    part(() => { seg(e + 4, 33, e + 4, 52, C("#cfd5e8"), 2); seg(e + 19, 33, e + 19, 52, C("#9aa1bd"), 2); });
    part(() => quad(e + 6, 33, e + 17, 39, WOOD));
    part(() => quad(e + 6, 39, e + 9, 47, WOOD));
    part(() => {
      const q = at(e + 12, 38);
      seg(e + 14, 33, e + 17, 41, C("#44465c"), 2); ell(q[0] + 6, q[1] - 6, 3.4, 2.2, C("#2c2a44"), -0.5);
    }, 0);
    part(() => poly([at(e - 2, 52), at(e + 25, 52), at(e + 22, 57), at(e + 1, 57)], R("a86a10 d89618 ffc832 ffe46a fff6b8")));
    for (let u = e + 3; u < e + 24; u += 5) seg(u, 52.5, u, 56, C("#d89618"));
    // ヘッドライトと排気管
    const h = at(e + 43, 26);
    part(() => ell(h[0], h[1], 3.4, 3.4, R("b07818 ffd34a fff6b8 ffffff")));
    part(() => seg(e + 26, 33, e + 26, 46, C("#6d7391"), 3));
    seg(e + 25, 34, e + 25, 45, C("#cfd5e8"));
    part(() => quad(e + 23.5, 45, e + 29.5, 49, METAL));
    const s = at(e + 27, 52);
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const r = 2 + t * 4.4 * (1 - t * 0.4);
      part(() => ell(s[0] - t * 20, s[1] - t * 22 - 1, r, r * 0.85, R("9aa0bc c4cadf e6eaf7 ffffff")), C("#80849f"));
    }
  }
  function wagon(c, f) {
    const hop = (f % 6) < 3 ? 0 : 1;
    wheel(c + 9, f / 48 * TAU * 4); wheel(c + 40, f / 48 * TAU * 4);
    part(() => quad(c, 9, c + 50, 16, WOOD, (x, y) => (noise(x * 0.2 + y * 0.3, y - x * 0.6) - 0.5) * 0.3));
    for (const u of [3, 25, 47]) { const p = at(c + u, 12.5); dot(p[0], p[1], C("#f4f7ff")); dot(p[0] + 1, p[1] + 1, C("#3c1e18")); }
    const v = 16 + hop;
    for (const [u, h, r] of [[8, 22, 5.6], [17, 24, 6], [27, 22, 5.6], [35, 24, 6], [44, 22, 5.4], [13, 30, 5.6], [24, 31, 6], [39, 30, 5.6], [31, 36, 5]]) mikan(c + u, v + h - 3, r);
    part(() => quad(c + 2, v, c + 49, v + 18, CRATE, skin), undefined, true);
    quad(c + 2, v + 15, c + 49, v + 18, CRATE);
    seg(c + 3, v + 18, c + 48, v + 18, C("#ffe0a0"));
    seg(c + 3, v + 14, c + 48, v + 14, C("#8a3a0c"));
    for (let u = c + 6; u < c + 47; u += 8) {
      quad(u, v + 4, u + 4, v + 11, C("#8a3a0c"));
      const p = at(u + 2, v + 6); ell(p[0], p[1], 1.6, 1.6, C("#f07814"));
      seg(u, v + 3, u + 4, v + 3, C("#ffc666"));
    }
  }
  function scene(f, a) {
    still("rail", rail);
    const go = 9 * Math.sin(a);
    const e = 16 + go, c = 72 + go;
    const p = at(e + 40, 12), q = at(c + 3, 12);
    part(() => line(p[0], p[1], q[0], q[1], C("#565a76"), 3));
    engine(e, f, a);
    wagon(c, f);
    twinkle(f, 6, 134, 92, 5, C("#ffe46a"), C("#a86a10"));
    twinkle(f, 30, 36, 46, 4, C("#ffe46a"), C("#a86a10"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return orchard_slope_monorail_hi;
},
function(){
const moroccan_tannery_vats_hi = (() => {
  // 色とりどりの染色壺が並ぶ中庭革染め場　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WALL = R("8a5a40 b4825a d6a874 ecc994 f8e2b4 fff4d6");
  const STONE = R("5e4a4a 866a60 ae9078 d0b694 ead6b2 f9ecd0");
  const WOOD = R("3c1c18 5e3020 82482a a86838");
  const DYE = {
    r: R("5c0a20 92102a c8222e ee4a38 ff8a66"), y: R("8a4a06 c87808 f0a810 ffd22c fff07a"),
    b: R("10164e 1c2a7c 2a46b0 4470da 7ca6f4"), g: R("0a3a30 10603c 1e8a48 46b454 92dc70")
  };
  const HIDE = R("6e2a14 9c4418 c86a22 e89838 f8c060");
  const plaster = (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.2 + (hash(x, y) > 0.93 ? -0.11 : 0);
  const VATS = [];
  [["r", "y", "b"], ["g", "r", "y"], ["b", "g", "r"]].forEach((row, j) => row.forEach((k, i) => {
    VATS.push([82 + (i - 1) * (32 + j * 4), 77 + j * 21 + j * j, 14 + j * 1.4, 8.6 + j * 1.1, DYE[k], j * 3 + i]);
  }));

  function arch(x, y, w, h, c) {
    ell(x, y - h + w, w, w, c);
    box(x - w, y - h + w, w * 2 + 1, h - w + 1, c);
  }
  function court() {
    part(() => {
      poly([[28, 20], [136, 20], [136, 66], [28, 66]], WALL, plaster);
      for (let x = 28; x < 134; x += 14) poly([[x, 20], [x, 15], [x + 4, 15], [x + 4, 13], [x + 4, 15], [x + 8, 15], [x + 8, 20]], WALL);
    });
    box(29, 25, 107, 2, C("#b4825a")); box(29, 27, 107, 1, C("#fff4d6"));
    for (let x = 32; x < 132; x += 8) { box(x, 21, 3, 3, C("#2a46b0")); box(x + 1, 20, 1, 1, C("#7ca6f4")); box(x + 4, 22, 2, 2, C("#1e8a48")); }
    part(() => { arch(82, 64, 13, 34, C("#f8e2b4")); }, C("#8a5a40"));
    arch(82, 64, 10, 30, C("#3a1c2c"));
    part(() => { box(73, 44, 9, 20, (x, y) => tone(WOOD, 0.7 - (x % 4 === 0 ? 0.4 : 0), x, y)); }, 0);
    dot(79, 54, C("#ffd22c")); dot(79, 55, C("#c87808"));
    for (const x of [41, 123]) {
      part(() => arch(x, 46, 7, 17, C("#f8e2b4")), C("#8a5a40"));
      arch(x, 45, 5, 14, C("#3a2444"));
      box(x, 32, 1, 14, C("#a86838")); box(x - 5, 39, 11, 1, C("#a86838"));
      box(x - 8, 47, 17, 3, C("#d6a874")); box(x - 8, 47, 17, 1, C("#fff4d6"));
    }
    part(() => line(48, 29, 68, 33, C("#5e3020")), 0);
    for (const [x, y, p] of [[50, 30, DYE.r], [60, 32, DYE.y]]) {
      part(() => poly([[x, y], [x + 8, y + 1], [x + 9, y + 14], [x + 11, y + 20], [x + 6, y + 17], [x + 3, y + 22], [x + 1, y + 16], [x - 2, y + 18], [x, y + 12]], p, plaster), undefined, true);
    }
    part(() => line(95, 33, 117, 28, C("#5e3020")), 0);
    for (const [x, y, p] of [[96, 33, HIDE], [107, 30, DYE.g]]) {
      part(() => poly([[x, y], [x + 8, y - 1], [x + 9, y + 12], [x + 10, y + 19], [x + 6, y + 15], [x + 3, y + 21], [x + 1, y + 14], [x - 1, y + 17], [x, y + 11]], p, plaster), undefined, true);
    }
    // 床と両脇の壁
    part(() => poly([[28, 66], [136, 66], [146, 146], [18, 146]], STONE, (x, y) => {
      const row = Math.floor((y - 66) / 9), col = (x + row * 7 + 200) % 17;
      return ((y - 66) % 9 === 0 || col === 0 ? -0.22 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.18 - 0.08;
    }));
    part(() => poly([[28, 42], [28, 66], [18, 146], [13, 140], [16, 54]], WALL, plaster));
    part(() => poly([[136, 42], [150, 54], [151, 140], [146, 146], [136, 66]], R("7a4a38 a0704c c49464 deb482"), plaster));
    part(() => { line(16, 54, 28, 42, C("#fff4d6"), 3); line(136, 42, 149, 54, C("#f8e2b4"), 3); }, undefined);
  }
  function vat(v, f) {
    const [x, y, rx, ry, ramp, i] = v;
    part(() => {
      ell(x, y + 6, rx, ry, STONE, 0, plaster);
      box(x - rx, y, rx * 2 + 1, 6, (px, py) => tone(STONE, 0.72 - (px - x + rx) / (rx * 2) * 0.55 - ((px - x + 90) % 9 === 0 ? 0.2 : 0), px, py));
      ell(x, y, rx, ry, (px, py, u, q) => tone(STONE, 0.86 - u * 0.14 - q * 0.14 + plaster(px, py), px, py));
    }, undefined, true);
    const irx = rx - 3.4, iry = ry - 2.4;
    ell(x, y, irx + 1, iry + 1, C("#5e4a4a"));
    ell(x, y + 1, irx, iry, (px, py, u, q) => {
      const d = Math.hypot(u, q);
      const wave = Math.sin(d * 9 - f / 48 * TAU * 2 + i * 1.7);
      let t = 0.5 - u * 0.12 - q * 0.04;
      if (q < -0.55) t -= 0.35;
      if (wave > 0.82 && d > 0.25) t += 0.3; else if (wave < -0.86) t -= 0.16;
      return tone(ramp, t, px, py);
    });
    const s = Math.sin(f / 48 * TAU + i * 2.1);
    const gx = Math.round(x - irx * 0.45 + s * 2), gy = Math.round(y - 0.5);
    box(gx, gy, 4, 1, C("#fff8e8")); box(gx + 1, gy + 2, 2, 1, ramp[ramp.length - 1]);
    twinkle(f, i * 11 % 48, x + irx * 0.35, y + 1, 4, ramp[ramp.length - 1], 0);
  }
  function scene(f) {
    still("court", court);
    for (const v of VATS) vat(v, f);
    // かき混ぜ棒
    const a = f / 48 * TAU, tx = 82 + Math.cos(a) * 7, ty = 78 + Math.sin(a) * 3;
    part(() => { line(tx, ty, tx + 9, ty - 20, C("#a86838"), 2); ell(tx + 9, ty - 21, 2, 2, C("#d0b694")); });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moroccan_tannery_vats_hi;
},
function(){
const dragonfly_glider_cape_hi = (() => {
  // 透き通る四枚翅が広がる昆虫騎士外套　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const WING = R("4a9a84 6cc09c 94dcb4 bef0cc e2fbe4 fafff6");
  const GOLD = R("6e3c0c a0640e d69a1e ffcc3c fff09a");
  const BRASS = R("4a2410 7c4a16 b47c22 e4b040 ffe07c fff6c4");
  const CLOTH = R("0c2e30 14484a 1f6a5c 33906c 5cb884");
  const EM = R("04382c 0a7050 18b070 68e8a8 e0fff0");
  const IRIS = [C("#8ae8f8"), C("#b8b4ff"), C("#ffb4e4"), C("#fff0a8")];

  function wing(rx, ry, ang, len, wid, side, f) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let tab = cache["w" + wid];
    if (!tab) {
      tab = cache["w" + wid] = [];
      for (let i = 0; i <= 64; i++) {
        const s = i / 64;
        tab.push(wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, s * 0.9 + 0.06))), 0.7) * (0.45 + 0.55 * Math.min(1, s * 2.2)));
      }
    }
    const width = s => tab[(s * 64 + 0.5) | 0];
    const pts = [], low = [];
    for (let i = 0; i <= 16; i++) {
      const s = i / 16, w = i === 16 ? 0 : width(s);
      for (const [list, q] of [[pts, -0.42 * w * side], [low, 0.58 * w * side]]) {
        const l = s * len;
        list.push([rx + ca * l - sa * q, ry + sa * l + ca * q]);
      }
    }
    part(() => {
      poly(pts.concat(low.reverse()), (x, y) => {
        const dx = x - rx, dy = y - ry, l = dx * ca + dy * sa, q = (dy * ca - dx * sa) * side;
        const s = Math.max(0, Math.min(1, l / len)), w = width(s) || 1;
        const v = q / w;
        // 翅脈
        for (const k of [-0.3, 0.02, 0.3]) if (Math.abs(q - w * k * Math.min(1, s * 1.5)) < 0.65) return GOLD[k < 0 ? 6 : 4];
        const row = Math.floor((v + 0.5) * 3.4), cell = l + row * 4.3 + q * 0.5;
        if (((cell % 8.5) + 8.5) % 8.5 < 1.15) return GOLD[s > 0.6 ? 5 : 3];
        const band = (l * 0.9 + q * 1.6) / 17 - f / 12;
        const b = ((band % 4) + 4) % 4;
        if (b - Math.floor(b) < 0.3 && BY[((y & 3) << 2) | (x & 3)] < 0.62) return IRIS[Math.floor(b)];
        return tone(WING, 0.82 - s * 0.26 - v * 0.5, x, y);
      });
      // 前縁と翅先の紋
      path(pts, GOLD[2], 2);
      const t = len * 0.82;
      line(rx + ca * t + sa * wid * 0.26 * side, ry + sa * t - ca * wid * 0.26 * side, rx + ca * (t + 7) + sa * wid * 0.2 * side, ry + sa * (t + 7) - ca * wid * 0.2 * side, C("#a0640e"), 3);
    }, C("#1c4a48"));
  }
  function tail(f, a) {
    const s = Math.sin(a * 2) * 2;
    part(() => poly([[66, 66], [98, 66], [101, 96], [106 + s, 128], [95 + s, 119], [91 + s, 146], [82 + s, 128], [73 + s, 146], [69 + s, 119], [58 + s, 128], [63, 96]], CLOTH, (x, y) => Math.sin((x - 82 - s * (y - 66) / 60) * 0.42) * 0.17 + ((x + y) % 3 === 0 ? -0.07 : 0)), undefined, true);
    curve([[68, 68], [67, 96], [61 + s, 123]], GOLD[5], 1);
    curve([[96, 68], [97, 96], [103 + s, 123]], GOLD[3], 1);
    for (let k = 0; k < 4; k++) {
      const y = 92 + k * 10, x = 82 + s * k / 3;
      poly([[x, y - 4], [x + 3, y], [x, y + 4], [x - 3, y]], GOLD);
    }
  }
  function clasp() {
    part(() => poly([[60, 58], [72, 54], [82, 62], [92, 54], [104, 58], [100, 74], [82, 84], [64, 74]], CLOTH), undefined, true);
    path([[63, 72], [82, 81], [101, 72]], GOLD[6], 1);
    for (const x of [65, 99]) {
      part(() => ell(x, 62, 10, 10, BRASS), undefined, true);
      part(() => ell(x, 62, 6.4, 6.4, BRASS, 3.14), 0);
      for (let k = 0; k < 8; k++) dot(x + Math.cos(k * TAU / 8) * 8.4, 62 + Math.sin(k * TAU / 8) * 8.4, C(k > 2 && k < 7 ? "#fff6c4" : "#4a2410"));
      ell(x, 62, 2.6, 2.6, EM);
    }
    curve([[72, 65], [82, 71], [92, 65]], C("#7c4a16"), 4);
    curve([[72, 64], [82, 70], [92, 64]], C("#ffe07c"), 2);
    part(() => ell(82, 68, 7, 9, BRASS), undefined, true);
    part(() => ell(82, 68, 4.6, 6.6, EM), C("#4a2410"));
    box(79, 64, 2, 3, C("#ffffff"));
  }
  function scene(f, a) {
    const buzz = Math.sin(a * 8) * 0.028 + Math.sin(a) * 0.045;
    wing(73, 70, Math.PI * 0.72 - buzz, 63, 25, -1, f);
    wing(91, 70, Math.PI * 0.28 + buzz, 63, 25, 1, f + 12);
    tail(f, a);
    wing(70, 60, Math.PI * 1.215 + buzz, 71, 29, 1, f + 6);
    wing(94, 60, -Math.PI * 0.215 - buzz, 71, 29, -1, f + 18);
    still("clasp", clasp);
    twinkle(f, 10, 80, 65, 7, C("#aaffe0"), C("#0a7050"));
    twinkle(f, 2, 30, 82, 5, C("#8ae8f8"), C("#2a6a90"));
    twinkle(f, 26, 134, 86, 5, C("#ffb4e4"), C("#8a3a78"));
    twinkle(f, 38, 82, 30, 4, C("#fff0a8"), C("#a0640e"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dragonfly_glider_cape_hi;
},
function(){
const moon_pillar_halo_hi = (() => {
  // 満月を垂直の光柱が貫く幻想の月柱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  function still(key, fn, dx, dy) {
    let L = cache[key];
    if (!L) {
      const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
      const buf = new Uint32Array(N * N);
      cur = buf; fn(); cur = prev;
      bx0 = a; by0 = b; bx1 = c; by1 = d;
      const idx = [], col = [];
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (let i = 0; i < N * N; i++) {
        if (!buf[i]) continue;
        idx.push(i); col.push(buf[i]);
        x0 = Math.min(x0, i % N); x1 = Math.max(x1, i % N); y0 = Math.min(y0, i / N | 0); y1 = Math.max(y1, i / N | 0);
      }
      L = cache[key] = { idx: Int32Array.from(idx), col: Uint32Array.from(col), x0, y0, x1, y1 };
    }
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const o = dy * N + dx;
    for (let i = 0; i < L.idx.length; i++) cur[L.idx[i] + o] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + dx); bx1 = Math.max(bx1, L.x1 + dx); by0 = Math.min(by0, L.y0 + dy); by1 = Math.max(by1, L.y1 + dy);
  }
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const SKY = R("0c0e32 141a4a 1d2866 2a3a84 3c52a0 5a74bc");
  const CLOUD = R("232a68 39448c 5660a8 7a86c4 a8b4e0");
  const MOON = R("8a5210 b87a14 e0a41c f8cc34 ffe46a fff4ac fffde4");
  const BEAM = [C("#7a6434"), C("#b89440"), C("#e8c65a"), C("#ffe690"), C("#fff6c8"), C("#fffef2")];

  function sky() {
    part(() => {
      ell(82, 82, 56, 56, (x, y, u, v) => tone(SKY, 0.16 + (v + 1) * 0.3 + Math.max(0, 1 - Math.hypot(u, v) * 1.7) * 0.5 + (noise(x * 0.07, y * 0.12) - 0.5) * 0.18, x, y));
    }, C("#0a0a26"));
    for (let i = 0; i < 70; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 70) * 52;
      if (r > 33) dot(82 + Math.cos(a) * r, 82 + Math.sin(a) * r, C(i % 5 === 0 ? "#fff6c8" : i % 3 === 0 ? "#a8b4e0" : "#5a74bc"));
    }
    // 雪をかぶった稜線
    part(() => poly([[40, 123], [52, 113], [59, 118], [70, 108], [80, 120], [92, 112], [101, 119], [111, 110], [125, 121], [112, 131], [97, 137], [82, 139], [66, 137], [50, 131]], R("0a0c2a 141640 20245a 2e3672"), (x, y) => (noise(x * 0.2, y * 0.3) - 0.5) * 0.3), 0);
    for (const [x, y] of [[52, 113], [70, 108], [92, 112], [111, 110]]) {
      line(x, y, x - 6, y + 5, C("#a8b4e0"), 2); line(x, y, x + 5, y + 6, C("#5660a8"), 2); dot(x, y - 1, C("#e8efff"));
    }
  }
  function cloud(x, y, w) {
    part(() => {
      cap(x - w, y, x + w, y, 3.4, 3.4, CLOUD);
      ell(x - w * 0.35, y - 3, w * 0.45, 4, CLOUD); ell(x + w * 0.3, y - 2, w * 0.35, 3, CLOUD);
    }, C("#141a4a"));
  }
  function pillar(f, a) {
    const pulse = Math.sin(a * 2);
    for (let y = 8; y <= 156; y++) {
      const d = Math.abs(y - 82) / 74;
      const w = (9.5 + pulse * 1.4) * Math.pow(Math.max(0, 1 - d * d), 0.75) + Math.sin(y * 0.3 - a * 4) * 0.5;
      for (let x = Math.ceil(82 - w - 3); x <= 82 + w + 3; x++) {
        const q = Math.abs(x - 82) / Math.max(0.6, w);
        if (q > 1) {
          if (q < 1.4 && BY[((y & 3) << 2) | (x & 3)] < 0.45 - d * 0.3) put(x, y, BEAM[1]);
          continue;
        }
        let t = (1 - q * q) * 0.78 + (1 - d) * 0.24 + pulse * 0.05;
        t += (hash(x, ((y + f * 2) % 96) >> 2) - 0.5) * 0.16;
        put(x, y, tone(BEAM, t, x, y));
      }
    }
  }
  function moon() {
    part(() => ell(82, 82, 29, 29, MOON, 0, (x, y) => {
      const m = noise(x * 0.09 + 3, y * 0.09);
      return (m > 0.55 ? -(m - 0.55) * 0.9 : 0) + (noise(x * 0.35, y * 0.35) - 0.5) * 0.14 + 0.05;
    }), C("#8a5210"));
    for (const [x, y, r] of [[70, 72, 5], [92, 91, 6.4], [73, 95, 3.6], [96, 70, 3], [83, 62, 2], [66, 84, 2.2], [87, 80, 2]]) {
      ell(x, y, r, r * 0.9, (px, py, u, v) => tone(MOON, 0.46 + (u + v) * 0.24, px, py));
      for (let k = 0; k < 8; k++) { const t = 0.1 + k * 0.2; dot(x + Math.cos(t) * r, y + Math.sin(t) * r * 0.9, C("#fff4ac")); }
    }
  }
  function crystal(x, y, r, c) {
    for (let k = 0; k < 6; k++) {
      const t = k * TAU / 6 - Math.PI / 2;
      line(x, y, x + Math.cos(t) * r, y + Math.sin(t) * r, c);
      const mx = x + Math.cos(t) * r * 0.62, my = y + Math.sin(t) * r * 0.62;
      dot(mx + Math.cos(t + 1.3) * 1.6, my + Math.sin(t + 1.3) * 1.6, c);
      dot(mx + Math.cos(t - 1.3) * 1.6, my + Math.sin(t - 1.3) * 1.6, c);
    }
    dot(x, y, 0xffffffff);
  }
  function scene(f, a) {
    still("sky", sky);
    pillar(f, a);
    ell(82, 82, 34 + Math.sin(a * 2), 34 + Math.sin(a * 2), (x, y, u, v) => u * u + v * v > 0.76 && BY[((y & 3) << 2) | (x & 3)] < 0.42 ? C("#e8c65a") : 0);
    still("moon", moon);
    const d = Math.sin(a) * 5;
    cloud(42 + d, 100, 17); cloud(122 - d, 66, 15); cloud(114 - d * 0.6, 110, 10);
    for (const [x, y, r, at] of [[30, 48, 8, 0], [134, 44, 7, 16], [136, 116, 8, 30], [28, 120, 6, 40], [58, 24, 5, 10], [112, 144, 5, 22]]) {
      const s = (Math.sin((f - at) / 48 * TAU) + 1) / 2;
      part(() => crystal(x, y, r * (0.5 + s * 0.5), C(s > 0.5 ? "#e8f6ff" : "#8ab8f0")), C("#25367a"));
      twinkle(f, at, x, y, r + 1, C("#fff6c8"), C("#8a6a20"));
    }
    for (let k = 0; k < 8; k++) {
      const y = 148 - ((f * 2 + k * 24) % 96) * 1.4;
      dot(82 + Math.sin(k * 2.4 + a) * 13, y, C(k % 2 ? "#ffffff" : "#ffe690"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return moon_pillar_halo_hi;
},
function(){
const mon_abacus_centipede_hi = (() => {
  // 木のそろばん玉が連なる計算ムカデ魔物　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = {}, memo = {}, ramps = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = (a >> 8 & 255) + ((b >> 8 & 255) - (a >> 8 & 255)) * t;
    const u = (a >> 16 & 255) + ((b >> 16 & 255) - (a >> 16 & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  // 暗い順の色の並びを中間色で細かくする
  function R(s) {
    let r = ramps[s];
    if (!r) {
      const a = s.split(" ").map(h => C("#" + h));
      r = ramps[s] = [];
      for (let i = 0; i < a.length - 1; i++) r.push(a[i], mix(a[i], a[i + 1], 0.5));
      r.push(a[a.length - 1]);
    }
    return r;
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  function tone(r, t, x, y) {
    const n = r.length, i = Math.floor(t * (n - 1) + BY[((y & 3) << 2) | (x & 3)]);
    return r[i < 0 ? 0 : i >= n ? n - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, c) { put(Math.round(x), Math.round(y), c); }
  function box(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const v = typeof c === "function" ? c(x + i, y + j) : c;
      if (v) put(x + i, y + j, v);
    }
  }
  // p: 単色 / 色を返す関数 / 色の並び(自動で立体陰影)
  function ell(cx, cy, rx, ry, p, ang, tex) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), m = Math.max(rx, ry) + 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        const d = u * u + v * v;
        if (d > 1) continue;
        if (shaded) {
          const nx = u * ca - v * sa, ny = u * sa + v * ca;
          let t = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d) + 0.45) / 1.45;
          if (nx + ny > 0.65 && d > 0.7) t += 0.13;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, u, v) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, p, tex) {
    const m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const shaded = Array.isArray(p), fn = typeof p === "function";
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3;
        const d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (shaded) {
          let t = (-0.45 * ex / w - 0.55 * ey / w + 0.7 * Math.sqrt(1 - d) + 0.42) / 1.42;
          if (ex + ey > 0 && d > 0.68) t += 0.11;
          if (tex) t += tex(x, y);
          put(x, y, tone(p, t, x, y));
        } else {
          const c = fn ? p(x, y, s) : p;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(pts, p, tex) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const shaded = Array.isArray(p), fn = typeof p === "function", xs = [];
    for (let y = Math.round(b); y <= Math.round(d); y++) {
      const s = Math.min(d - 0.02, Math.max(b + 0.02, y));
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const q = pts[i], r = pts[j];
        if ((q[1] > s) !== (r[1] > s)) xs.push(q[0] + (s - q[1]) * (r[0] - q[0]) / (r[1] - q[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          if (shaded) {
            let t = 0.12 + 0.72 * (1 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
            if (!inside(pts, x - 1.2, y - 1.4)) t += 0.22;
            else if (!inside(pts, x + 1.4, y + 1.6)) t -= 0.2;
            if (tex) t += tex(x, y);
            put(x, y, tone(p, t, x, y));
          } else {
            const v = fn ? p(x, y) : p;
            if (v) put(x, y, v);
          }
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    w = w || 1;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) {
        if (w > 2 && (a === 0 || a === w - 1) && (b === 0 || b === w - 1)) continue;
        put(x + a, y + b, c);
      }
    }
  }
  function path(pts, c, w) { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w); }
  function spline(p, n) {
    const out = [];
    n = n || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function ink(c) {
    return (0xff000000 | ((28 + (c >> 16 & 255) * 0.2) << 16) | ((10 + (c >> 8 & 255) * 0.15) << 8) | (20 + (c & 255) * 0.22)) >>> 0;
  }
  // 部品を別の層に描き、輪郭(省略時は色味に合わせた濃色、0でなし)と落ち影を付けて重ねる
  function part(fn, edge, shadow) {
    const prev = cur, a = bx0, b = by0, c = bx1, d = by1;
    const layer = pool.pop() || new Uint32Array(N * N);
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = prev;
    const x0 = bx0, y0 = by0, x1 = bx1, y1 = by1;
    bx0 = Math.min(a, x0); by0 = Math.min(b, y0); bx1 = Math.max(c, x1); by1 = Math.max(d, y1);
    if (x1 >= x0) {
      const e = shadow ? 3 : 1;
      for (let y = Math.max(1, y0 - 1); y <= Math.min(N - 2, y1 + e); y++) {
        for (let x = Math.max(1, x0 - 1); x <= Math.min(N - 2, x1 + e); x++) {
          const i = y * N + x, v = layer[i];
          if (v) { cur[i] = v; continue; }
          if (edge === 0) continue;
          const n = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
          if (n) cur[i] = edge === undefined ? ink(n) : edge;
          else if (shadow && cur[i] && (layer[i - N * 3] || layer[i - N * 2 - 2])) cur[i] = mix(cur[i], 0xff301428, 0.28);
        }
      }
      for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
    }
    pool.push(layer);
  }
  // 動かない部分は一度だけ描いて使い回す
  // 斜めの光沢帯を通す(明るい素材だけ持ち上げる)
  // 十字のきらめき
  function spark(x, y, r, col, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const W = 0xffffffff;
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) > r * 0.5 ? col : W;
        put(x + i, y, c); put(x, y + i, c);
      }
      const k = Math.floor(r / 3);
      for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) if (Math.abs(i) + Math.abs(j) <= k + 1) put(x + i, y + j, W);
    }, edge);
  }
  function twinkle(f, at, x, y, r, col, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 12) spark(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), col, edge);
  }

  const BEAD = R("4a1a10 7a300e a84e10 d27418 ee9c2a ffc250 ffe394");
  const ROD = R("2a1214 48241a 6a3a22 8c5830");
  const LEG = R("321418 5c2a18 8a4420 b86a2c");
  const RED = R("6a0a1e a8142a e0303a ff6a56 ffc0a8");
  const grain = (x, y) => {
    const w = y * 0.55 + noise(x * 0.09, y * 0.05) * 9;
    return (((w % 3) + 3) % 3 < 0.7 ? -0.13 : 0.02) + (noise(x * 0.5, y * 0.2) - 0.5) * 0.1;
  };
  function bead(x, y, w, h, tilt) {
    part(() => {
      const top = y - h, bot = y + h;
      const L = [[x - w, y - 3], [x - w, y + 3]], Rr = [[x + w, y + 3], [x + w, y - 3]];
      const pts = [[x - 2.5 + tilt, top], [x + 2.5 + tilt, top], Rr[1], Rr[0], [x + 2.5 - tilt, bot], [x - 2.5 - tilt, bot], L[1], L[0]];
      poly(pts, (px, py) => {
        const v = (py - y) / h, hw = 2.5 + (w - 2.5) * Math.max(0, 1 - Math.abs(v));
        const u = (px - x - tilt * -v) / Math.max(1, hw);
        let t = 0.6 - u * 0.3 + grain(px, py);
        t += v < -0.08 ? 0.16 : v > 0.08 ? -0.14 : 0;
        if (Math.abs(py - y + 2) < 1.2) t += 0.2;
        else if (Math.abs(py - y - 1) < 1.3) t -= 0.34;
        if (Math.abs(u + 0.45) < 0.16 && v < -0.1 && v > -0.75) t += 0.34;
        if (u > 0.78) t += 0.12;
        return tone(BEAD, t, px, py);
      });
    }, C("#3a1410"), true);
  }
  function leg(x, y, phase, far) {
    const s = Math.sin(phase), lift = Math.max(0, Math.cos(phase)) * 4;
    const kx = x + s * 3 + (far ? 4 : -4), ky = y + 7 - lift * 0.5;
    const fx = x + s * 7 + (far ? 4 : -5), fy = y + 16 - lift;
    const ramp = far ? ROD : LEG;
    part(() => { cap(x, y, kx, ky, 2.4, 1.8, ramp); cap(kx, ky, fx, fy, 1.8, 1.4, ramp); ell(fx + 1.5, fy + 0.5, 2.8, 1.8, ramp); });
  }
  function scene(f, a) {
    const yy = i => 83 + Math.sin(a * 2 - i * 0.85) * 7;
    const xx = i => 24 + i * 12;
    const hy = yy(8.3) - 3, hx = 128;
    for (let i = 0; i < 8; i++) leg(xx(i), yy(i) + 16, a * 4 - i * 0.9 + 2.2, true);
    part(() => curve([[13, yy(-0.6) + 3], [xx(0), yy(0)], [xx(2), yy(2)], [xx(4), yy(4)], [xx(6), yy(6)], [xx(8), yy(8)], [hx, hy]], ROD[4], 5));
    part(() => ell(14, yy(-0.7) + 3, 4, 4, RED), undefined);
    for (let i = 0; i < 8; i++) {
      const h = 17 + Math.sin(i / 7 * Math.PI) * 6;
      bead(xx(i), yy(i), 8.6, h, Math.cos(a * 2 - i * 0.85) * 2.2);
    }
    for (let i = 0; i < 8; i++) leg(xx(i) + 1, yy(i) + 17, a * 4 - i * 0.9 - 0.9, false);
    // 触角
    const sw = Math.sin(a * 2 + 1) * 3;
    for (const [dx, tip] of [[-7, 116], [8, 143]]) {
      part(() => curve([[hx + dx, hy - 16], [hx + dx * 1.4, hy - 28], [tip + sw, hy - 36]], ROD[3], 2), 0);
      part(() => ell(tip + sw, hy - 37, 5.6, 4.6, RED), undefined);
      dot(tip + sw - 2, hy - 39, 0xffffffff);
    }
    leg(hx - 6, hy + 18, a * 4, false); leg(hx + 8, hy + 17, a * 4 + 2.6, false);
    part(() => ell(hx, hy, 21, 20, BEAD, 0, grain), C("#3a1410"), true);
    ell(hx - 9, hy - 11, 5, 3, BEAD[10], -0.6);
    dot(hx - 11, hy - 12, 0xffffffff); dot(hx - 10, hy - 13, 0xffffffff);
    const blink = f === 20 || f === 21;
    for (const ex of [hx - 4, hx + 11]) {
      if (blink) curve([[ex - 5, hy - 2], [ex, hy + 1], [ex + 5, hy - 2]], C("#2a1018"), 2);
      else {
        part(() => ell(ex, hy - 3, 5.6, 6.8, 0xffffffff), C("#3a1410"));
        ell(ex + 1, hy - 2, 3.8, 5, C("#2a1228"));
        ell(ex + 1, hy, 2.4, 2.2, C("#7a3a5a"));
        box(ex - 1, hy - 6, 2, 3, 0xffffffff); dot(ex + 3, hy + 1, C("#ffd8c8"));
      }
    }
    curve([[hx, hy + 8], [hx + 4, hy + 12], [hx + 9, hy + 8]], C("#3a1410"), 2);
    dot(hx + 4, hy + 10, C("#ff6a56")); dot(hx + 5, hy + 10, C("#ff6a56"));
    ell(hx - 9, hy + 7, 4, 2.4, C("#ff7a5c"));
    ell(hx + 16, hy + 6, 3, 2.4, C("#ff7a5c"));
    // ぱちぱち音の火花
    for (let k = 0; k < 4; k++) twinkle(f, k * 12, xx(k * 2 + 0.5), yy(k * 2 + 0.5) - 33, 5, C("#ffd23c"), C("#8a4a10"));
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 6) % 24) / 24;
      part(() => ell(30 + k * 8 - t * 14, 127 - t * 6, 3.4 * (1 - t), 2.4 * (1 - t), C("#e8d8c0")), C("#9a7a68"));
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_abacus_centipede_hi;
}
]);
