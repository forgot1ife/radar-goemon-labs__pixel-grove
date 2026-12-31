window.pixelBatch("8461-hi",[
function(){
const index_tab_corner_punch_hi = (() => {
  // 紙端を見出しタブ型に抜くパンチ　12fps・48コマ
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

  const MINT = M(["#0c4a42", "#147062", "#22a086", "#46c8a4", "#80e8c4", "#c8fce4", "#ffffff"], TX.soft, 1);
  const DARK = M(["#082420", "#10403a", "#1a5c50", "#287c6a"], TX.soft);
  const STEEL = M(["#343a62", "#5a6490", "#8c98be", "#c4cee4", "#ffffff"], TX.brush, 1);
  const PAPER = M(["#a8b4d4", "#c8d2ea", "#e4eaf8", "#f8faff", "#ffffff"], (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.08);
  const KNOB = M(["#8a4c04", "#c87c0c", "#f8b41c", "#ffe05c", "#fff8c0"], null, 1);
  const TAB = M(["#9a2c50", "#d04c6c", "#ff7c8c", "#ffb0b4", "#ffe0dc"], TX.cloth);

  function paper(px0) {
    const x = Math.round(px0);
    // 紙の左端は抜かれて山型の見出しタブになる
    const tab = [[x + 2, 84], [x - 15, 93], [x - 19, 98], [x - 19, 112], [x - 15, 117], [x + 2, 126]];
    part(() => poly([[x, 78], [x + 35, 76], [x + 37, 133], [x, 134]], PAPER, 0.74, 0.3, 2), "#3a426c");
    part(() => poly(tab, PAPER, 0.82, 0.2, 2), "#3a426c", false);
    box(x, 86, 3, 38, "#f8faff");
    poly([[x - 15, 99], [x - 2, 93], [x - 2, 117], [x - 15, 111]], TAB, 0.62, 0.4, 3);
    line(x - 13, 102, x - 5, 98, "#ffe0dc", 2);
    for (let y = 88; y < 128; y += 8) line(x + 8, y, x + 30 - ((y >> 3) % 3) * 4, y - 2, "#90aae0", 2);
    line(x + 6, 82, x + 8, 130, "#ff8a94");
    poly([[x + 27, 79], [x + 35, 78], [x + 35, 86]], "#c8d2ea");
    line(x + 27, 79, x + 35, 86, "#7884ac");
  }
  function base() {
    part(() => ell(50, 138, 40, 14, DARK), "#04140f");
    part(() => poly([[13, 92], [86, 92], [88, 134], [78, 144], [23, 144], [11, 134]], MINT, 0.5, 0.45, 7), "#042820");
    line(17, 98, 17, 130, "#c8fce4", 3);
    line(22, 137, 76, 137, "#147062", 3);
    line(23, 140, 75, 140, "#46c8a4");
    // 紙の差し込み口
    part(() => slab(66, 107, 24, 9, 3, DARK, 0.2, -0.3, 0), "#c8fce4", false);
    part(() => ell(34, 124, 7, 7, STEEL), "#042820");
    ell(34, 124, 3.6, 3.6, "#5a6490");
    line(31, 126, 37, 122, "#c4cee4", 2);
  }
  function lid() {
    const dy = 0;
    part(() => { cap(28, 68 + dy, 28, 94, 5, 5, STEEL); cap(72, 68 + dy, 72, 94, 5, 5, STEEL); });
    for (let y = 80 + dy; y < 92; y += 4) { line(23, y, 33, y - 2, "#5a6490"); line(67, y, 77, y - 2, "#5a6490"); }
    part(() => {
      ell(50, 72 + dy, 38, 17, MINT);
    }, "#042820");
    part(() => ell(50, 63 + dy, 32, 22, MINT), "#0c4a42", false);
    arc(50, 63 + dy, 25, 16, 3.45, 4.5, "#ffffff", 3);
    ell(32, 57 + dy, 4, 2.4, "#ffffff", -0.5);
    arc(50, 72 + dy, 33, 13, 0.25, 2.9, "#147062", 2);
    arc(50, 72 + dy, 33, 15, 0.35, 2.8, "#80e8c4");
    part(() => ell(52, 43 + dy, 16, 8, KNOB), "#5a2e02");
    arc(52, 42 + dy, 10, 4.5, 3.4, 5.6, "#fff8c0");
    // タブ型の印
    part(() => poly([[42, 68 + dy], [58, 68 + dy], [58, 74 + dy], [54, 79 + dy], [46, 79 + dy], [42, 74 + dy]], PAPER, 0.8, 0.3, 2), "#0c4a42");
    box(46, 71 + dy, 8, 2, "#ff7c8c");
  }

  function scene(f, t) {
    const press = f < 8 ? 0 : f < 12 ? (f - 7) / 4 : f < 17 ? 1 : f < 21 ? (21 - f) / 4 : 0;
    const out = f < 20 ? 0 : f < 30 ? (f - 20) / 10 : f < 40 ? 1 : (48 - f) / 8;
    const e = out * out * (3 - 2 * out);
    const dy = Math.round(press * 10);
    keep("base", base, 0, 0, undefined, false);
    keep("paper", () => paper(94), e * 17, 0, undefined, true);
    keep("jaw", () => { part(() => slab(72, 89, 11, 50, 5, MINT, 0.56, 0.45, 4), "#042820"); line(75, 94, 75, 132, "#c8fce4", 2); });
    keep("lid", lid, 0, dy);
    outline();
    // 抜きくず
    if (f >= 14 && f < 34) {
      const k = f - 14, x = 100 + k * 1.3, y = 128 + Math.min(20, k * k * 0.09), a = k * 0.32;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      part(() => poly([P(-7, -5), P(3, -5), P(8, 0), P(3, 5), P(-7, 5)], TAB, 0.7, 0.4, 2), "#4a1028");
    }
    if (f >= 11 && f < 18) {
      const k = f - 11;
      for (const [x0, y0, x1, y1] of [[14, 56, 8, 51], [16, 70, 9, 70], [88, 54, 94, 48], [52, 30, 52, 23], [30, 34, 26, 28], [74, 34, 79, 28]]) {
        line(x0 + (x1 - x0) * k * 0.08, y0 + (y1 - y0) * k * 0.08, x1, y1, "#e89410", 2);
      }
    }
    if (f >= 30 && f < 42) spark(96, 70, Math.sin((f - 30) / 12 * Math.PI) * 9, "#ffe45c");
    twinkle(f, 40, 130, 46, "#80e8c4", 8);
    twinkle(f, 2, 134, 58, "#ffe45c", 7);
    twinkle(f, 22, 16, 40, "#80e8c4", 6);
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
return index_tab_corner_punch_hi;
},
function(){
const wooden_child_learning_tower_hi = (() => {
  // 柵付きで安全な子ども用木製踏み台　12fps・48コマ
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

  const WOOD = M(["#8a5424", "#b07634", "#cc9648", "#e4b466", "#f4d08a", "#ffe8b4", "#fff8da"], TX.woodV, 0.6);
  const PLANK = M(["#8a5424", "#b07634", "#cc9648", "#e4b466", "#f4d08a", "#ffe8b4", "#fff8da"], TX.wood, 0.4);
  const BACK = M(["#5a3214", "#784620", "#9a602e", "#b87c40", "#d29a58"], TX.woodV);
  const BACKP = M(["#5a3214", "#784620", "#9a602e", "#b87c40", "#d29a58"], TX.wood);
  const RUG = M(["#1c4a6c", "#2a6c94", "#3c94bc", "#68bcdc", "#a8e0f4"], TX.cloth);
  const PEG = M(["#6a3a14", "#96602a", "#c48c48"], null, 1);
  const INK = "#3a1c08";

  function peg(x, y) { ell(x, y, 2.4, 2.4, PEG); px(x - 1, y - 1, "#ffe8b4"); }
  function bar(x0, y0, x1, y1, r, m) { part(() => cap(x0, y0, x1, y1, r, r, m), INK); }
  function rear() {
    // 奥の柱と柵
    part(() => slab(42, 18, 10, 110, 3, BACK, 0.56, 0.3, 2), INK);
    part(() => slab(112, 18, 10, 110, 3, BACK, 0.56, 0.3, 2), INK);
    part(() => slab(42, 20, 80, 8, 3, BACKP, 0.62, 0.3, 2), INK);
    part(() => slab(48, 48, 68, 6, 2, BACKP, 0.55, 0.3, 2), INK);
    for (const x of [64, 80, 96]) part(() => slab(x, 27, 6, 22, 2, BACK, 0.55, 0.3, 1.5), INK);
  }
  function platform() {
    part(() => poly([[42, 84], [122, 84], [138, 100], [26, 100]], PLANK, 0.66, 0.3, 3), INK);
    for (const [a, b] of [[62, 54], [82, 82], [102, 110]]) line(a, 85, b, 99, "#b07634");
    part(() => poly([[26, 100], [138, 100], [138, 108], [26, 108]], BACKP, 0.66, 0.4, 2), INK);
    line(28, 101, 136, 101, "#f4d08a");
    // 敷きマット
    part(() => poly([[54, 87], [110, 87], [118, 96], [46, 96]], RUG, 0.58, 0.3, 2), "#0c2c48");
    for (let x = 56; x < 108; x += 6) box(x, 91, 3, 2, "#a8e0f4");
    // 下段の踏み板
    part(() => poly([[30, 126], [134, 126], [142, 137], [22, 137]], PLANK, 0.66, 0.3, 3), INK);
    part(() => poly([[22, 137], [142, 137], [142, 144], [22, 144]], BACKP, 0.66, 0.4, 2), INK);
    line(24, 138, 140, 138, "#f4d08a");
    for (let x = 40; x < 130; x += 12) line(x, 130, x + 7, 130, "#b07634");
  }
  function sides() {
    for (const [a, b] of [[47, 22], [117, 142]]) {
      bar(a, 24, b, 40, 3.6, WOOD);
      bar(a, 51, b, 66, 2.8, WOOD);
      bar(a, 94, b, 114, 2.8, BACK);
    }
  }
  function front() {
    part(() => slab(17, 34, 12, 117, 4, WOOD, 0.58, 0.5, 3), INK);
    part(() => slab(135, 34, 12, 117, 4, WOOD, 0.5, 0.5, 3), INK);
    part(() => ell(23, 33, 8, 8, WOOD), INK);
    part(() => ell(141, 33, 8, 8, WOOD), INK);
    part(() => slab(27, 42, 110, 10, 4, PLANK, 0.66, 0.3, 3), INK);
    part(() => slab(29, 70, 106, 8, 3, PLANK, 0.6, 0.3, 2), INK);
    for (const x of [42, 112]) part(() => slab(x, 51, 8, 20, 2, WOOD, 0.58, 0.4, 2), INK);
    // ハート抜きの前板
    part(() => slab(62, 49, 40, 33, 8, WOOD, 0.62, 0.35, 4), INK);
    const heart = (d, c) => {
      ell(76 + d, 61 + d, 6.5, 6.5, c); ell(88 + d, 61 + d, 6.5, 6.5, c);
      poly([[69.6 + d, 62.5 + d], [94.4 + d, 62.5 + d], [82 + d, 76 + d]], c);
    };
    heart(1, "#fff8da");
    heart(0, "#6a3a14");
    for (const x of [23, 141]) { peg(x, 47); peg(x, 74); peg(x, 104); peg(x, 141); }
    peg(66, 54); peg(98, 54);
    for (const [x, y] of [[40, 46], [120, 47], [55, 74]]) { arc(x, y, 5, 2, 0, TAU, "#b07634"); ell(x, y, 2, 1, "#8a5424"); }
  }

  function scene(f, t) {
    const sway = Math.sin(t) * 2.6;
    part(() => ell(82, 148, 66, 6, M(["#5c5478", "#7c749c", "#9c94b8"])), null);
    keep("rear", rear, sway, 0, undefined, false);
    keep("sides", sides, sway * 0.7, 0, undefined, false);
    keep("plat", platform, sway * 0.4, 0, undefined, true);
    keep("front", front, sway * 0.55, 0, undefined, true);
    // 木肌を渡る柔らかな光
    const g = f * 5 - 50;
    for (let y = 16; y < 148; y++) {
      for (let d = 0; d < 9; d++) {
        const x = Math.round(g + (148 - y) * 0.45) + d;
        if (x < 4 || x > 158) continue;
        const i = y * S + x, c = main[i];
        if (!c) continue;
        const r = c & 255, gr = (c >> 8) & 255, b = (c >> 16) & 255;
        if (r > 165 && gr > 110 && b < r - 30) main[i] = mix(c, "#fffbe4", d < 2 || d > 6 ? 0.25 : 0.55);
      }
    }
    outline();
    twinkle(f, 6, 82, 22, "#ffe45c", 7);
    twinkle(f, 18, 141, 62, "#ffe45c", 7);
    twinkle(f, 30, 22, 92, "#ffe45c", 7);
    twinkle(f, 42, 120, 118, "#ffd494", 6);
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
return wooden_child_learning_tower_hi;
},
function(){
const wireless_mic_charge_case_hi = (() => {
  // 二つの小型マイクが収まる充電箱　12fps・48コマ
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
  const BODY = M(["#0a0a16", "#161628", "#26263e", "#3a3a58", "#585880", "#8c8cbc", "#c8c8ee"], TX.soft, 1);
  const INNER = M(["#08080f", "#101020", "#1c1c30", "#2a2a44"], TX.felt);
  const MIC = M(["#1c1c34", "#303054", "#4c4c78", "#7474a4", "#a8a8d4", "#e8e8ff"], TX.soft, 1);
  const FOAM = M(["#0a0a14", "#1a1a2a", "#2e2e46", "#48486a"], (x, y) => (hash(x, y) - 0.5) * 0.6);
  const SIL = M(["#3c4266", "#68709a", "#a0aaca", "#d8e0f0", "#ffffff"], TX.brush, 1);
  const SCREEN = M(["#041428", "#08243c", "#0e3854", "#17506c"]);
  const INK = "#05050c";

  function shell() {
    // 開いた蓋
    part(() => slab(24, 14, 116, 66, 16, BODY, 0.52, 0.5, 5), INK);
    part(() => slab(32, 22, 100, 52, 10, INNER, 0.55, -0.3, 0), "#585880", false);
    line(40, 18, 124, 18, "#c8c8ee");
    arc(82, 44, 13, 13, 0, TAU, "#3a3a58", 2);
    part(() => { slab(79, 35, 6, 12, 3, MIC, 0.6, 0.3, 1.5); }, null, false);
    arc(82, 44, 7, 7, 0.1, 3.04, "#8c8cbc", 2);
    line(82, 51, 82, 55, "#8c8cbc", 2);
    line(78, 55, 86, 55, "#8c8cbc", 2);
    // 蝶番
    for (const x of [46, 106]) part(() => slab(x, 76, 14, 8, 2, SIL, 0.56, 0.5, 2), INK);
    // 本体
    part(() => slab(14, 86, 136, 64, 20, BODY, 0.42, 0.5, 6), INK);
    part(() => slab(14, 80, 136, 62, 20, BODY, 0.5, 0.55, 6), INK);
    part(() => slab(22, 85, 120, 25, 11, INNER, 0.4, -0.3, 0), "#585880", false);
  }
  function mic(x, y, flip) {
    part(() => slab(x - 14, y - 22, 28, 40, 9, MIC, 0.52, 0.55, 5), INK);
    part(() => ell(x, y - 9, 9, 9, FOAM), "#8c8cbc", false);
    for (let a = -6; a <= 6; a += 3) for (let b = -6; b <= 6; b += 3) if (a * a + b * b < 45) px(x + a, y - 9 + b, "#8c8cbc");
    line(x - 7, y + 5, x + 7, y + 5, "#d8e0f0", 2);
    ell(x + flip * 7, y + 11, 2, 2, "#1c1c34");
    line(x - 10, y - 17, x - 10, y - 4, "#e8e8ff", 2);
    line(x - 7, y - 20, x - 2, y - 20, "#e8e8ff");
  }
  function front() {
    part(() => slab(17, 104, 130, 35, 12, BODY, 0.5, 0.5, 5), INK);
    line(27, 107, 137, 107, "#8c8cbc", 2);
    line(22, 112, 22, 130, "#585880", 2);
    part(() => slab(59, 114, 46, 17, 7, INNER, 0.3, -0.3, 0), "#585880", false);
    part(() => slab(70, 141, 24, 6, 2, SIL, 0.5, 0.4, 1.5), INK, false);
    box(75, 143, 14, 2, "#1c1c34");
    for (let x = 30; x < 50; x += 5) for (let y = 119; y < 129; y += 5) box(x, y, 2, 2, "#161628");
    for (let x = 116; x < 136; x += 5) for (let y = 119; y < 129; y += 5) box(x, y, 2, 2, "#161628");
  }

  function scene(f, t) {
    keep("shell", shell, 0, 0, undefined, false);
    const bob = Math.round(Math.sin(t) * 2);
    keep("micL", () => mic(42, 97, 1), 0, bob);
    keep("micR", () => mic(122, 97, -1), 0, -bob);
    // 受信機
    keep("rx", () => {
      part(() => slab(62, 62, 40, 46, 7, SIL, 0.52, 0.5, 4), INK);
      part(() => slab(67, 68, 30, 22, 3, SCREEN, 0.5, 0.3, 0), INK, false);
    });
    for (let i = 0; i < 8; i++) {
      const h = 2 + Math.round(Math.abs(Math.sin(t * 3 + i * 1.3)) * (6 + (i % 3) * 2));
      box(70 + i * 3, 83 - h, 2, h, "#46f0c8");
      box(70 + i * 3, 83 - h, 2, 1, "#d8fff4");
    }
    box(70, 86, 10, 2, "#2c90c0"); box(89, 71, 5, 2, "#6cff7c");
    part(() => ell(82, 98, 5, 5, MIC), INK, false);
    box(68, 95, 6, 3, "#68709a"); box(90, 95, 6, 3, "#68709a");
    for (const x of [44, 120]) {
      const on = (f + (x > 80 ? 24 : 0)) % 48 < 24;
      ell(x + (x < 80 ? 7 : -7), 108 - 0 + (x < 80 ? bob : -bob), 2, 2, on ? "#ff6a58" : "#4cf06c");
    }
    keep("front", front, 0, 0, undefined, true);
    // 順に灯る充電ランプ
    const n = Math.floor(f / 8) % 6;
    for (let i = 0; i < 3; i++) {
      const on = n >= 3 ? n !== 5 : i <= n;
      const x = 68 + i * 14;
      if (on) {
        ell(x, 122.5, 6, 6, "#0c5c30");
        part(() => ell(x, 122.5, 4.2, 4.2, M(["#0c8c38", "#22c850", "#66ff80", "#d8ffd0", "#ffffff"])), "#0e3820", false);
        box(x - 2, 120, 2, 2, "#ffffff");
      } else {
        ell(x, 122.5, 4.2, 4.2, "#143c28");
        box(x - 2, 120, 2, 2, "#2c6c44");
      }
    }
    outline();
    twinkle(f, 24, 144, 26, "#d0ffb0", 8);
    twinkle(f, 40, 18, 56, "#c3ccdf", 7);
    twinkle(f, 8, 124, 30, "#c3ccdf", 6);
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
return wireless_mic_charge_case_hi;
},
function(){
const park_insect_hotel_post_hi = (() => {
  // 竹筒と松ぼっくりが詰まる昆虫ホテル柱　12fps・48コマ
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

  const WOOD = M(["#28120a", "#482410", "#6c3c18", "#925824", "#b87a38", "#dca458", "#f4cc84"], TX.wood);
  const POST = M(["#28120a", "#482410", "#6c3c18", "#925824", "#b87a38", "#dca458"], TX.woodV);
  const ROOF = M(["#4a0c10", "#781a18", "#a62e20", "#d0482c", "#ee6c40", "#ffa070"], TX.stone);
  const BAMBOO = M(["#5c4410", "#8a6c1c", "#bc9830", "#e4c450", "#fae880", "#fffac0"], TX.soft, 0.6);
  const CONE = M(["#241008", "#40200e", "#643418", "#8c5028", "#b87640", "#e0a868"], TX.stone);
  const LEAF = M(["#0c3a1c", "#18602c", "#2c8a38", "#54b844", "#98e060"], TX.soft);
  const BEE = M(["#7a3c04", "#c07808", "#f4ac14", "#ffd63c", "#fff6a8"], TX.felt, 1);
  const STRAW = M(["#7a5410", "#b08420", "#dcb438", "#f8dc6c"]);
  const INK = "#1c0a04";

  function bamboo(x, y, r) {
    part(() => ell(x, y, r, r, BAMBOO), "#2c1c04");
    ell(x, y, r * 0.66, r * 0.66, "#4a2c0c");
    ell(x + 0.6, y + 0.8, r * 0.52, r * 0.52, "#1c0c04");
    arc(x, y, r * 0.62, r * 0.62, 0.3, 2.0, "#a07c28");
    arc(x, y, r * 0.86, r * 0.86, 3.4, 4.6, "#fffac0");
  }
  function pinecone(x, y, s) {
    part(() => ell(x, y, 10 * s, 12.5 * s, CONE), INK);
    for (let row = 0; row < 6; row++) {
      const yy = y - 9 * s + row * 3.8 * s, w = Math.sqrt(Math.max(0, 1 - Math.pow((yy - y) / (12 * s), 2))) * 9 * s;
      for (let xx = x - w + (row % 2) * 2.5; xx <= x + w; xx += 5 * s) {
        part(() => poly([[xx - 2.8, yy - 1], [xx + 2.8, yy - 1], [xx, yy + 3.6]], CONE, 0.72 - (xx - x) / 34 - row * 0.025, 0.2, 1), "#241008", false);
        px(xx - 1, yy - 1, "#f4cc84");
      }
    }
  }
  function hotel() {
    // 支柱
    part(() => slab(70, 126, 24, 26, 4, POST, 0.5, 0.5, 4), INK);
    part(() => slab(28, 48, 108, 82, 5, WOOD, 0.58, 0.4, 5), INK);
    part(() => slab(35, 55, 94, 68, 2, M(["#120804", "#24100a", "#38200e"], TX.felt), 0.45, -0.2, 0), "#6c3c18", false);
    part(() => poly([[34, 55], [82, 24], [130, 55]], M(["#120804", "#24100a", "#38200e"], TX.felt), 0.5, 0.2, 0), INK, false);
    // わら
    for (let i = 0; i < 90; i++) {
      const x = 56 + hash(i, 1) * 52, y = 34 + hash(i, 2) * 20;
      if (y < 55 - (30 - Math.abs(x - 82) * 0.62)) continue;
      const a = hash(i, 3) * 3.14;
      line(x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 4, i % 3 ? "#dcb438" : "#f8dc6c");
      px(x, y + 1, "#7a5410");
    }
    // 竹筒の束
    for (const [x, y, r] of [[43, 97, 8], [58, 98, 8], [73, 96, 7], [50, 111, 8], [66, 112, 8.5], [39, 114, 5], [77, 113, 5]]) bamboo(x, y, r);
    // 穴あき丸太
    part(() => ell(106, 105, 20, 17, WOOD), INK);
    part(() => ell(105, 103, 17, 14, M(["#8c5028", "#b87640", "#dca458", "#f4cc84", "#ffe8b0"], TX.soft)), "#482410", false);
    for (const r of [12, 8, 4]) arc(105, 103, r * 1.12, r * 0.9, 0.2 * r, 0.2 * r + 5.4, "#b87640");
    for (const [x, y] of [[97, 98], [108, 95], [114, 106], [103, 110], [93, 108], [103, 102]]) {
      ell(x, y, 3, 2.8, "#482410"); ell(x + 0.4, y + 0.6, 2.2, 2, "#1c0a04"); arc(x, y, 3.6, 3.4, 0.4, 2.4, "#ffe8b0");
    }
    pinecone(49, 72, 1); pinecone(70, 74, 0.92);
    for (const [x, y, r] of [[92, 64, 7], [106, 63, 6.5], [119, 67, 7], [97, 78, 6.5], [112, 79, 7.5], [87, 79, 5]]) bamboo(x, y, r);
    // 仕切り板
    part(() => slab(80, 54, 5, 70, 1, WOOD, 0.66, 0.3, 1.5), INK, false);
    part(() => slab(34, 85, 96, 5, 1, WOOD, 0.66, 0.3, 1.5), INK, false);
    // 屋根
    part(() => poly([[16, 56], [82, 11], [148, 56], [139, 66], [82, 27], [25, 66]], ROOF, 0.56, 0.45, 3), "#280408");
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      line(82 - 66 * u, 11 + 45 * u, 82 - 58 * u, 27 + 38 * u, "#4a0c10", 2);
      line(82 + 66 * u, 11 + 45 * u, 82 + 58 * u, 27 + 38 * u, "#4a0c10", 2);
      line(83 - 66 * u, 11 + 45 * u, 83 - 59 * u, 25 + 38 * u, "#ffa070");
    }
    line(20, 54, 80, 13, "#ffc098", 2);
    part(() => ell(82, 36, 7, 7, WOOD), INK);
    ell(82, 36, 3, 3, "#1c0a04");
    for (const [x, y] of [[32, 52], [132, 52], [32, 126], [132, 126]]) { ell(x, y, 2, 2, "#c0cade"); px(x, y, "#3c4266"); }
  }
  function grass(t) {
    part(() => {
      for (let i = 0; i < 34; i++) {
        const x = 26 + i * 3.4, s = Math.sin(t + i * 0.7) * 2, h = 8 + hash(i, 9) * 13;
        if (x > 66 && x < 98 && h > 13) continue;
        poly([[x - 3, 153], [x + s + (hash(i, 7) - 0.5) * 7, 153 - h], [x + 3, 153]], LEAF, 0.4 + hash(i, 4) * 0.45, 0.4, 1);
      }
    }, "#06240e");
    for (const [x, y, c] of [[36, 145, "#ffffff"], [58, 149, "#ffd23f"], [112, 144, "#ff9cc6"], [130, 149, "#ffffff"]]) {
      part(() => { for (let k = 0; k < 5; k++) ell(x + Math.cos(k * TAU / 5) * 3.4, y + Math.sin(k * TAU / 5) * 3, 2.4, 2.4, c); }, "#3a2448", false);
      ell(x, y, 1.8, 1.8, "#f2a922");
    }
  }
  function bee(x, y, k, f) {
    const flap = f % 4 < 2;
    if (k > 0.6) {
      part(() => {
        ell(x + 1, y - 13, 5, flap ? 9 : 5, M(["#a8d0f0", "#d0ecff", "#f4fcff", "#ffffff"]), -0.45);
        ell(x + 11, y - 11, 5, flap ? 5 : 9, M(["#a8d0f0", "#d0ecff", "#f4fcff", "#ffffff"]), 0.65);
      }, "#4a5a88", false);
    }
    const r = 4 + k * 6;
    if (k > 0.8) {
      part(() => ell(x + 10, y + 2, 9, 7.5, BEE, 0.3), "#3a1c02");
      for (const d of [8, 13]) line(x + d + 1, y - 5, x + d - 1, y + 9, "#3a2008", 3);
      line(x + 18, y + 5, x + 22, y + 7, "#3a2008", 2);
    }
    part(() => ell(x, y, r, r * 0.92, BEE), "#3a1c02");
    if (k > 0.6) {
      curve([[x - 3, y - 8], [x - 6, y - 14], [x - 10, y - 15]], "#2a1404", 1);
      curve([[x + 2, y - 8], [x + 2, y - 15], [x - 1, y - 18]], "#2a1404", 1);
      ell(x - 10, y - 15, 1.8, 1.8, "#2a1404"); ell(x - 1, y - 18, 1.8, 1.8, "#2a1404");
    }
    for (const ex of [x - 4, x + 3]) { ell(ex, y - 1, 1.8 * k + 0.4, 2.4 * k + 0.4, "#1c0c04"); box(ex - 1, y - 3, 2, 2, "#ffffff"); }
    if (k > 0.7) { ell(x - 7, y + 3, 2, 1.4, "#ff7a48"); ell(x + 6, y + 3, 2, 1.4, "#ff7a48"); curve([[x - 3, y + 3], [x - 0.5, y + 5], [x + 2, y + 3]], "#5a2004", 1); }
  }

  function scene(f, t) {
    keep("hotel", hotel, 0, 0, undefined, false);
    grass(t);
    const k = f < 10 ? 0 : f < 18 ? (f - 10) / 8 : f < 36 ? 1 : f < 44 ? (44 - f) / 8 : 0;
    if (k > 0.05) bee(Math.round(66 + k * 2), Math.round(112 - k * 9 + (k === 1 ? Math.sin(t * 8) * 1.4 : 0)), k, f);
    outline();
    twinkle(f, 2, 140, 26, "#ffe45c", 8);
    twinkle(f, 26, 24, 28, "#ffe45c", 7);
    twinkle(f, 14, 146, 100, "#b8ee80", 6);
    twinkle(f, 40, 19, 96, "#b8ee80", 6);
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
return park_insect_hotel_post_hi;
},
function(){
const reuleaux_triangle_drill_hi = (() => {
  // おむすび型が四角を掘るルーロー三角　12fps・48コマ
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

  const BLUE = M(["#081244", "#102070", "#1a38a4", "#2c5cd4", "#4c8cf4", "#90c4ff", "#d4ecff"], TX.brush, 1);
  const PIT = M(["#060a1c", "#0c1230", "#141c46", "#1e2860"], TX.soft);
  const RED = M(["#54041c", "#8c0c28", "#c01c34", "#e8343c", "#ff5c50", "#ff9078", "#ffc8b4"], TX.soft, 1);
  const SIL = M(["#343a62", "#606a94", "#98a4c6", "#d0d8ea", "#ffffff"], TX.brush, 1);
  const GOLD = M(["#7a4404", "#c07c0c", "#f4b424", "#ffe460", "#fffbd0"], null, 1);
  const W = 104, L = 30, R = W / Math.sqrt(3);
  const poses = [];
  function pose(k) {
    if (poses[k]) return poses[k];
    const a = k / 48 * TAU / 3 - Math.PI / 2;
    const v = [0, 1, 2].map(i => [Math.cos(a + i * TAU / 3) * R, Math.sin(a + i * TAU / 3) * R]);
    // 定幅図形の端を四角の左上へ合わせる
    let mx = 999, my = 999;
    for (let i = 0; i < 3; i++) {
      const c = v[i], p = v[(i + 1) % 3], q = v[(i + 2) % 3];
      const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]);
      let d = Math.atan2(q[1] - c[1], q[0] - c[0]) - a0;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      for (let j = 0; j <= 40; j++) {
        const b = a0 + d * j / 40;
        mx = Math.min(mx, c[0] + Math.cos(b) * W); my = Math.min(my, c[1] + Math.sin(b) * W);
      }
    }
    const cx = L - mx, cy = L - my;
    return (poses[k] = { cx, cy, v: v.map(p => [p[0] + cx, p[1] + cy]) });
  }
  function frame() {
    part(() => slab(14, 14, 136, 136, 11, BLUE, 0.52, 0.45, 8), "#030824");
    part(() => slab(L - 2, L - 2, W + 4, W + 4, 3, PIT, 0.5, -0.3, 0), "#90c4ff", false);
    line(L - 1, L - 1, L + W + 1, L - 1, "#030824", 2);
    line(L - 1, L - 1, L - 1, L + W + 1, "#030824", 2);
    for (let i = L + 13; i < L + W; i += 13) {
      for (let j = L + 2; j < L + W; j += 3) { px(i, j, "#202c66"); px(j, i, "#202c66"); }
    }
    for (let i = L + 6; i < L + W; i += 6.5) {
      line(i, 20, i, 23, "#d4ecff"); line(20, i, 23, i, "#d4ecff");
    }
    for (const [x, y] of [[22, 22], [142, 22], [22, 142], [142, 142]]) {
      part(() => ell(x, y, 4.6, 4.6, SIL), "#081244");
      line(x - 2, y + 2, x + 2, y - 2, "#343a62"); line(x - 2, y - 2, x + 2, y + 2, "#606a94");
    }
    line(28, 17, 136, 17, "#d4ecff"); line(17, 28, 17, 136, "#90c4ff");
  }

  function scene(f, t) {
    keep("frame", frame, 0, 0, undefined, false);
    // 頂点がなぞる四角に近い軌跡
    for (let k = 0; k < 48; k++) {
      const p = pose(k).v;
      for (let i = 0; i < 3; i++) if (k % 2 === 0) px(p[i][0], p[i][1], "#806c3c");
    }
    const now = pose(f);
    const V = now.v;
    // 赤い定幅図形
    part(() => area(L - 1, L - 1, L + W + 1, L + W + 1, RED, (x, y) => {
      const d0 = (x - V[0][0]) * (x - V[0][0]) + (y - V[0][1]) * (y - V[0][1]);
      const d1 = (x - V[1][0]) * (x - V[1][0]) + (y - V[1][1]) * (y - V[1][1]);
      const d2 = (x - V[2][0]) * (x - V[2][0]) + (y - V[2][1]) * (y - V[2][1]);
      const far2 = Math.max(d0, d1, d2);
      if (far2 > (W + 0.3) * (W + 0.3)) return null;
      const u = (x - now.cx) / R, v = (y - now.cy) / R;
      let k = 0.58 - u * 0.2 - v * 0.3;
      if (far2 > (W - 6) * (W - 6)) k += (u + v < 0 ? 0.24 : -0.22);
      else if (far2 > (W - 9) * (W - 9)) k -= 0.08;
      return k;
    }), "#2a0210");
    arc(now.cx, now.cy, 30, 30, 3.45, 4.5, "#ffc8b4", 3);
    arc(now.cx, now.cy, 22, 22, 0, TAU, "#8c0c28");
    // 軸と三本スポーク
    const a = f / 48 * TAU / 3 - Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const b = a + i * TAU / 3;
      part(() => cap(now.cx, now.cy, now.cx + Math.cos(b) * 20, now.cy + Math.sin(b) * 20, 3, 2.2, SIL), "#3a0414");
    }
    part(() => ell(now.cx, now.cy, 10, 10, SIL), "#1c1c34");
    part(() => ell(now.cx, now.cy, 4.5, 4.5, GOLD), "#4a2002");
    for (let i = 0; i < 3; i++) {
      const p = V[i];
      const x = p[0] + (now.cx - p[0]) * 0.11, y = p[1] + (now.cy - p[1]) * 0.11;
      part(() => ell(x, y, 5, 5, GOLD), "#4a2002");
      box(x - 2, y - 2, 2, 2, "#ffffff");
    }
    // 光る軌跡
    for (let i = 0; i < 3; i++) {
      for (let k = 16; k >= 1; k--) {
        const p = pose((f - k + 48) % 48).v[i];
        ell(p[0], p[1], k < 6 ? 1.6 : k < 11 ? 1.1 : 0.6, k < 6 ? 1.6 : k < 11 ? 1.1 : 0.6, k < 6 ? "#fff6a0" : k < 11 ? "#ffcc34" : "#e08c1c");
      }
      ell(V[i][0], V[i][1], 2, 2, "#ffffff");
    }
    outline();
    twinkle(f, 10, 142, 18, "#ffe45c", 6);
    twinkle(f, 26, 20, 82, "#d4ecff", 7);
    twinkle(f, 40, 92, 144, "#ffe45c", 5);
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
return reuleaux_triangle_drill_hi;
},
function(){
const biolum_dino_tide_shore_hi = (() => {
  // 波打ち際が蒼白く光る夜光虫の砂浜　12fps・48コマ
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

  const SIDEL = M(["#0e0c28", "#18163a", "#242250", "#343066", "#48427c"], TX.stone);
  const SIDER = M(["#08081c", "#100e2a", "#18163c", "#242250"], TX.stone);
  const ROCK = M(["#16163a", "#282860", "#404084", "#6464a8", "#9c9cd4"], TX.stone, 0.6);
  const SHELL = M(["#4a2c70", "#7a4ca0", "#b07cc8", "#e4b4e8", "#fff0ff"], TX.soft, 1);
  const MOON = M(["#b89850", "#e8cc70", "#fff0a8", "#fffcdc"], TX.stone);
  const sandN = [], rip = [];
  // ひし形の上面：u は沖から浜、v は横方向
  const top = (u, v) => [82 + (v - u) * -68 + 0, 50 + (u + v) * 40];

  function island() {
    part(() => {
      poly([[14, 90], [82, 130], [82, 152], [14, 112]], SIDEL, 0.55, 0.35, 3);
      poly([[82, 130], [150, 90], [150, 112], [82, 152]], SIDER, 0.5, 0.35, 3);
    }, "#03030e");
    // 地層と小石
    for (const d of [7, 14]) {
      path([[15, 90 + d], [34, 101 + d], [50, 110 + d], [66, 121 + d], [81, 130 + d]], "#3c3870");
      path([[83, 130 + d], [104, 117 + d], [124, 107 + d], [149, 90 + d]], "#201e48");
    }
    for (let i = 0; i < 24; i++) {
      const u = hash(i, 71), x = 18 + u * 128, edge = x < 82 ? 90 + (x - 14) * 40 / 68 : 130 - (x - 82) * 40 / 68;
      ell(x, edge + 8 + hash(i, 5) * 10, 2.2, 1.6, x < 82 ? "#5a5492" : "#302c64");
    }
  }

  function scene(f, t) {
    keep("island", island, 0, 0, undefined, false);
    const push = 0.5 - 0.5 * Math.cos(t);
    const reach = v => 0.34 + 0.36 * push + Math.sin(v * 11 + t * 2) * 0.035 + Math.sin(v * 5 - t) * 0.032;
    const reachT = [];
    for (let i = 0; i <= 100; i++) reachT.push(reach(i / 100));
    // 上面（砂浜と光る波）
    part(() => {
      for (let y = 50; y <= 130; y++) {
        for (let x = 14; x <= 150; x++) {
          const a = (x - 82) / 68, b = (y - 90) / 40;
          if (Math.abs(a) + Math.abs(b) > 1.004) continue;
          const u = Math.max(0, Math.min(1, (a + b + 1) / 2)), v = Math.max(0, Math.min(1, (b - a + 1) / 2));
          const s = reachT[(v * 100) | 0], d = u - s, i = y * S + x;
          if (sandN[i] === undefined) { sandN[i] = noise(x * 0.16, y * 0.28) + (hash(x, y) - 0.5) * 0.5; rip[i] = noise(x * 0.07, y * 0.12) * 6; }
          const n = sandN[i], dt = BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
          let c;
          if (d < -0.2) {
            const w = Math.sin(u * 34 - t * 3 + v * 8 + rip[i]);
            c = w > 0.9 ? "#2c84dc" : w > 0.72 ? "#1854ac" : d + u * 0.2 + dt * 0.1 < -0.3 ? "#08123c" : "#0c1c58";
          } else if (d < -0.1) {
            c = Math.sin(v * 30 + u * 14 + rip[i] - t * 2) > 0.55 ? "#2478e0" : d + dt * 0.05 < -0.15 ? "#122a78" : "#163894";
          } else if (d < -0.055) c = dt + n > 0.6 ? "#1c68d0" : "#1854b4";
          else if (d < -0.03) c = "#24b4f8";
          else if (d < -0.012) c = "#6cecff";
          else if (d < 0.018) c = (x + y * 2 + f * 3) % 9 < 6 ? "#e4ffff" : "#a0f6ff";
          else if (d < 0.038) c = n > 0.55 ? "#8cf4ff" : "#28a8f4";
          else if (d < 0.06) c = dt + n * 0.6 > 0.35 ? "#2458c4" : "#2c3a88";
          else if (u < 0.74 + Math.sin(v * 9) * 0.03) c = n > 0.86 ? "#5870c8" : n + dt * 0.2 > 0.5 ? "#343e88" : "#2a3276";
          else c = n > 0.9 ? "#b0a8d4" : n > 0.62 + dt * 0.3 ? "#6c6498" : n + dt * 0.2 > 0.3 ? "#564e84" : "#443e72";
          put(x, y, C(c));
        }
      }
    }, "#05051a", false);
    line(14, 90, 82, 50, "#3c6cc4");
    line(15, 90, 82, 130, "#24b4f8");
    // 砂浜の小石と貝
    keep("props", () => {
      part(() => ell(112, 97, 8, 5.5, ROCK), "#08081e");
      part(() => ell(102, 102, 4, 3, ROCK), "#08081e");
      part(() => ell(94, 114, 8, 6, SHELL), "#1c0c30");
      for (let i = -2; i <= 2; i++) line(94, 119, 94 + i * 3.6, 109 + Math.abs(i), "#7a4ca0");
      part(() => {
        for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.3; cap(128, 89, 128 + Math.cos(a) * 6.5, 89 + Math.sin(a) * 4.6, 2.2, 1, M(["#8a2c58", "#d0507c", "#ff86a4", "#ffc0d0"])); }
      }, "#2a0820");
    });
    // 砂に残る青い光粒
    for (let i = 0; i < 60; i++) {
      const v = hash(i, 17) * 0.86 + 0.07, u = 0.42 + hash(i, 23) * 0.36;
      const p = top(u, v);
      const x = 82 + (u - v) * 68, y = 50 + (u + v) * 40;
      const phase = (f + i * 5) % 16;
      if (u > reach(v) + 0.06 && (f > 14 || i % 5 === 0) && phase < 11) {
        const near = u - reach(v) < 0.18;
        box(x, y, near ? 2 : 1, near ? 2 : 1, near ? "#c8fcff" : "#34b4f4");
        if (i % 5 === 0 && phase > 2 && phase < 8) { px(x - 1, y, "#2c78d8"); px(x + 2, y, "#2c78d8"); px(x, y - 1, "#2c78d8"); px(x, y + 2, "#2c78d8"); }
      }
    }
    outline();
    // 三日月
    part(() => area(114, 14, 150, 50, MOON, (x, y) => {
      const d = Math.hypot(x - 133, y - 32), e = Math.hypot(x - 125, y - 26);
      return d <= 15 && e > 13 ? 0.75 - (x - 133 + y - 32) / 46 : null;
    }), "#5c4a20", false);
    // 舞い上がる蛍光
    for (let i = 0; i < 9; i++) {
      const k = (f + i * 11) % 32;
      if (k > 24) continue;
      const x = 24 + i * 13 + Math.sin(k * 0.24 + i) * 3, y = 72 - (i % 3) * 8 - k * 0.9 + Math.abs(i - 4) * 4;
      part(() => ell(x, y, k < 16 ? 1.6 : 0.8, k < 16 ? 1.6 : 0.8, "#c8fcff"), "#1854b4", false);
    }
    twinkle(f, 0, 30, 30, "#a8f8ff", 8, "#12307a");
    twinkle(f, 12, 62, 20, "#d8fcff", 6, "#12307a");
    twinkle(f, 22, 46, 56, "#7cf0ff", 5, "#0c1c58");
    twinkle(f, 32, 102, 40, "#a8f8ff", 7, "#0c1c58");
    twinkle(f, 40, 17, 62, "#d8fcff", 6, "#12307a");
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
return biolum_dino_tide_shore_hi;
},
function(){
const bg_sky_windmill_island_hi = (() => {
  // 雲海に浮かぶ岩島で白い風車が回る景　12fps・48コマ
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
  const SKY = M(["#2c74d0", "#3c8ce0", "#56a4ee", "#74bcf6", "#98d4fa", "#bce8fc", "#e0f6ff", "#fff6e4"]);
  const CLOUD = M(["#7c9cd4", "#a4c0ec", "#c8dcf8", "#e6f2fe", "#ffffff"], TX.soft);
  const ROCK = M(["#2c1814", "#4a2a20", "#6e4230", "#946044", "#b8845c", "#e0b07c"], TX.stone);
  const GRASS = M(["#0c4424", "#187030", "#2c9c3c", "#56c448", "#96e45c", "#d4f884"], TX.felt);
  const LEAF = M(["#0a3c28", "#146034", "#24883c", "#46b044", "#86d858"], TX.felt);
  const WALL = M(["#8c6c5c", "#b89880", "#dcc4a4", "#f4e6c8", "#fffaea"], TX.stone);
  const ROOF = M(["#5c0c18", "#901c24", "#c23030", "#e85040", "#ff8460", "#ffc0a0"], TX.soft, 0.6);
  const WOOD = M(["#3a1c0c", "#603418", "#8c5428", "#bc8044"], TX.woodV);
  const SAIL = M(["#a8bce0", "#d0e0f8", "#eef6ff", "#ffffff"], TX.cloth);
  const GOLD = M(["#8a5a08", "#d89c14", "#ffd23c", "#fff6a8"], null, 1);

  function sky() {
    part(() => area(12, 12, 152, 152, SKY, (x, y) => {
      const dx = Math.max(0, Math.abs(x - 82) - 46), dy = Math.max(0, Math.abs(y - 82) - 46);
      if (dx * dx + dy * dy > 24 * 24) return null;
      return (y - 14) / 134 + (noise(x * 0.04, y * 0.09) - 0.5) * 0.09;
    }), "#14305c", false);
    arc(36, 36, 21, 21, 3.2, 4.6, "#bce8fc", 2);
    part(() => ell(34, 34, 9, 9, M(["#ffd860", "#fff0a0", "#fffbe0", "#ffffff"])), "#bce8fc", false);
  }
  function puffs(x, y, s) {
    part(() => {
      for (const [dx, dy, r] of [[-11, 2, 6.5], [-2, -3, 9.5], [9, 0, 7.5], [16, 3, 4.5]]) ell(x + dx * s, y + dy * s, r * s, r * s * 0.78, CLOUD);
      area(x - 16 * s, y + 2 * s, x + 18 * s, y + 6 * s, CLOUD, i => 0.62);
    }, "#6c90cc", false);
  }
  function islandBase() {
    // 岩の下側
    part(() => poly([[34, 101], [132, 101], [125, 110], [119, 120], [108, 122], [101, 134], [92, 141], [86, 134], [74, 132], [66, 124], [56, 126], [49, 115], [39, 110]], ROCK, 0.52, 0.55, 5), "#1c0c08");
    for (const [x, y, w, h] of [[44, 106, 16, 12], [66, 108, 14, 17], [88, 112, 17, 23], [110, 106, 13, 13]]) {
      poly([[x, y], [x + w, y + 1], [x + w * 0.62, y + h]], ROCK, 0.66, 0.5, 3);
      line(x + w, y + 1, x + w * 0.62, y + h, "#2c1814", 2);
      line(x, y, x + w * 0.6, y + h - 1, "#e0b07c");
    }
    // 垂れる蔓
    for (const [x, y, n] of [[50, 112, 14], [117, 116, 12], [72, 128, 9]]) {
      curve([[x, y], [x - 2, y + n * 0.5], [x + 1, y + n]], "#187030", 2);
      for (let i = 3; i <= n; i += 4) ell(x + (i % 8 < 4 ? -2 : 1), y + i, 2.4, 1.6, LEAF);
    }
    // 草の上面
    part(() => ell(83, 100, 51, 11, GRASS), "#08341c");
    for (let x = 36; x < 132; x += 5) {
      const h = 3 + hash(x, 3) * 6;
      poly([[x - 3, 102 + Math.sin((x - 32) / 102 * Math.PI) * 7], [x + 3, 102 + Math.sin((x - 32) / 102 * Math.PI) * 7], [x, 102 + Math.sin((x - 32) / 102 * Math.PI) * 7 + h]], GRASS, 0.35, 0.2, 0);
    }
    // 木
    part(() => cap(47, 99, 47, 84, 3, 2.4, WOOD), "#1c0c04");
    part(() => { ell(47, 77, 13, 12, LEAF); ell(39, 84, 8, 7, LEAF); ell(56, 83, 8, 7, LEAF); }, "#06241a");
    for (let i = 0; i < 26; i++) {
      const x = 36 + hash(i, 2) * 22, y = 68 + hash(i, 4) * 18;
      box(x, y, 2, 1, i % 3 ? "#86d858" : "#b8f070");
    }
    for (const [x, y] of [[42, 78], [53, 74], [49, 86]]) { ell(x, y, 2, 2, "#ff5a4c"); px(x - 1, y - 1, "#ffc8b8"); }
    // 花と柵
    for (const [x, y, c] of [[62, 104, "#ffffff"], [120, 101, "#ff9cc6"], [108, 107, "#ffd23f"], [74, 108, "#ffd23f"], [42, 101, "#ff9cc6"]]) {
      box(x - 2, y, 2, 2, c); box(x + 2, y, 2, 2, c); box(x, y - 2, 2, 2, c); box(x, y + 2, 2, 2, c); box(x, y, 2, 2, "#e89410");
    }
    for (const x of [108, 117, 126]) part(() => slab(x, 93, 3, 11, 1, WOOD, 0.7, 0.3, 1), "#1c0c04", false);
    line(108, 96, 129, 97, "#bc8044", 2);
  }
  function mill() {
    part(() => poly([[72, 60], [102, 60], [109, 101], [65, 101]], WALL, 0.62, 0.5, 6), "#2c1810");
    for (let y = 68; y < 100; y += 8) {
      const inset = (101 - y) * 0.17;
      for (let x = 68 + inset + ((y >> 3) % 2) * 5; x < 104 - inset; x += 11) { line(x, y, x + 5, y, "#b89880"); line(x, y + 1, x + 5, y + 1, "#fffaea"); }
    }
    part(() => { slab(81, 83, 12, 19, 5, WOOD, 0.55, 0.3, 2); }, "#2c1004");
    line(87, 86, 87, 100, "#3a1c0c"); px(90, 93, "#ffd23c"); px(90, 92, "#fff6a8");
    part(() => ell(95, 72, 4.6, 4.6, M(["#14386c", "#2c74c0", "#8cd0f8"])), "#3a1c0c");
    line(95, 68, 95, 76, "#603418"); line(91, 72, 99, 72, "#603418");
    part(() => poly([[64, 63], [76, 39], [87, 33], [98, 39], [110, 63], [87, 58]], ROOF, 0.58, 0.55, 4), "#2c0408");
    for (const y of [45, 52, 58]) {
      const w = (y - 30) * 0.66;
      for (let x = 87 - w; x < 87 + w; x += 7) arc(x + 3, y, 3.4, 2.6, 0.2, 2.9, "#901c24");
    }
    part(() => ell(87, 33, 3.4, 3.4, GOLD), "#4a2a02");
  }
  function blades(a, hy) {
    const hx = 88;
    for (let i = 0; i < 4; i++) {
      const b = a + i * Math.PI / 2;
      const c = Math.cos(b), s = Math.sin(b);
      const P = (r, o) => [hx + c * r - s * o, hy + s * r + c * o];
      part(() => poly([P(10, 1), P(40, 1), P(39, 13), P(12, 10)], SAIL, 0.72, 0.35, 2), "#2c3c6c");
      for (let r = 16; r < 38; r += 7) line(...P(r, 2), ...P(r, 11), "#a8bce0");
      line(...P(12, 6), ...P(38, 7), "#a8bce0");
      part(() => cap(...P(0, 0), ...P(42, 0), 1.6, 1.2, WOOD), "#2c1004", false);
    }
    part(() => ell(hx, hy, 6, 6, GOLD), "#4a2a02");
    ell(hx, hy, 2, 2, "#8a5a08");
  }

  function scene(f, t) {
    keep("sky", sky, 0, 0, undefined, false);
    const bob = Math.round(Math.sin(t) * 2.4);
    keep("c1", () => puffs(44, 54, 0.66), Math.sin(t) * 11, 0, undefined, false);
    keep("c2", () => puffs(124, 84, 0.6), -Math.sin(t) * 9, 0, undefined, false);
    keep("isle", islandBase, 0, bob, undefined, false);
    keep("mill", mill, 0, bob, undefined, true);
    blades(f / 48 * Math.PI / 2 + 0.32, 55 + bob);
    // 雲海
    part(() => {
      for (let i = 0; i < 9; i++) {
        const x = 26 + i * 14 + Math.sin(t + i * 1.4) * 2.6, r = 11 + (i % 3) * 2 - (i === 0 || i === 8 ? 3 : 0);
        ell(x, 139 + (i % 2) * 3, r, 9, CLOUD);
      }
      area(26, 140, 138, 150, CLOUD, (x, y) => 0.74 - (y - 140) * 0.03);
    }, "#6c90cc", false);
    keep("c3", () => puffs(40, 124, 0.72), Math.sin(t) * 10, 0, undefined, false);
    keep("c4", () => puffs(120, 128, 0.62), -Math.sin(t) * 8, 0, undefined, false);
    // 小鳥
    const wing = f % 12 < 6 ? 3 : -1;
    for (const [x, y] of [[122, 34], [136, 46]]) {
      const bx = x + Math.sin(t) * 5;
      line(bx - 5, y - wing, bx - 2, y - 1, "#1c2c54"); line(bx - 2, y - 1, bx, y + 1, "#1c2c54", 2);
      line(bx, y + 1, bx + 2, y - 1, "#1c2c54"); line(bx + 2, y - 1, bx + 5, y - wing, "#1c2c54");
    }
    outline();
    twinkle(f, 10, 135, 24, "#ffffff", 7, "#3c8ce0");
    twinkle(f, 28, 58, 22, "#fff1a8", 6, "#2c74d0");
    twinkle(f, 40, 140, 112, "#ffffff", 5, "#56a4ee");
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
return bg_sky_windmill_island_hi;
},
function(){
const medical_ekg_suction_bulbs_hi = (() => {
  // 胸に吸着する青い心電図吸着球　12fps・48コマ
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

  const BULB = M(["#063468", "#0c5890", "#1684bc", "#28b0e0", "#58d4f6", "#9cecff", "#e4fcff"], TX.soft, 1);
  const METAL = M(["#2c3258", "#4c547c", "#7880a4", "#a8b2cc", "#d4dcee", "#ffffff"], TX.brush, 1);
  const CHROME = M(["#20264a", "#586290", "#c4cee6", "#ffffff", "#8c96bc", "#d8e0f4"], null, 1);
  const RUBBER = M(["#16182c", "#282c48", "#404668", "#5e6690"], TX.soft, 0.6);
  const PLUG = M(["#7a4404", "#c0800c", "#f2b424", "#ffe060", "#fff8c0"], null, 1);

  function cup(x, y, s) {
    part(() => ell(x, y + 30 * s, 32 * s, 12 * s, METAL), "#10142a");
    part(() => area(x - 30 * s, y + 6 * s, x + 30 * s, y + 34 * s, CHROME, (i, j) => {
      const u = (i - x) / (24 * s), v = (j - y - 8 * s) / (21 * s);
      const w = 1 + Math.max(0, v) * 0.22;
      const bottom = y + 27 * s + Math.sqrt(Math.max(0, 1 - Math.pow((i - x) / (29 * s), 2))) * 7 * s;
      if (Math.abs(u) > w || j > bottom || j < y + 8 * s) return null;
      const q = u / w;
      return q < -0.75 ? 0.25 : q < -0.45 ? 0.95 : q < -0.2 ? 0.62 : q < 0.3 ? 0.42 - q * 0.1 : q < 0.55 ? 0.12 : q < 0.8 ? 0.66 : 0.3;
    }), "#10142a");
    arc(x, y + 27 * s, 29 * s, 8 * s, 0.25, 2.9, "#ffffff");
    arc(x, y + 30 * s, 30 * s, 9 * s, 0.3, 2.85, "#4c547c", 2);
    part(() => ell(x, y + 8 * s, 24 * s, 7 * s, METAL), "#10142a", false);
    arc(x, y + 8 * s, 19 * s, 5 * s, 3.4, 6.0, "#ffffff");
  }
  function bulb(x, y, s, q) {
    const rx = 29 * s * (1 + q * 0.15), ry = 29 * s * (1 - q * 0.27);
    part(() => slab(x - 10 * s, y - 2 * s, 20 * s, 12 * s, 3, BULB, 0.36, 0.45, 2), "#041c40");
    part(() => slab(x - 13 * s, y + 4 * s, 26 * s, 6 * s, 2, METAL, 0.6, 0.6, 2), "#10142a");
    const cy = y - ry + 3 * s;
    part(() => ell(x, cy, rx, ry, BULB), "#041c40");
    ell(x - rx * 0.42, cy - ry * 0.45, 7 * s, 4.6 * s, "#e4fcff", -0.6);
    ell(x - rx * 0.46, cy - ry * 0.49, 4 * s, 2.6 * s, "#ffffff", -0.6);
    ell(x - rx * 0.66, cy - ry * 0.02, 2.2 * s, 2.2 * s, "#9cecff");
    arc(x, cy, rx * 0.8, ry * 0.8, 0.35, 1.35, "#9cecff", 3);
    arc(x, cy, rx * 0.9, ry * 0.9, 1.7, 2.5, "#58d4f6", 2);
    if (q > 0.55) {
      arc(x, cy + ry * 0.12, rx * 0.56, ry * 0.3, 0.45, 2.7, "#0c5890", 2);
      for (const d of [-1, 1]) {
        curve([[x + d * (rx + 4), cy - 9 * s], [x + d * (rx + 7), cy], [x + d * (rx + 4), cy + 9 * s]], "#28b0e0", 2);
        curve([[x + d * (rx + 9), cy - 6 * s], [x + d * (rx + 11), cy], [x + d * (rx + 9), cy + 6 * s]], "#58d4f6", 1);
      }
    }
  }
  function unit(f, x, y, s, phase, key) {
    const k = (f + phase) % 48;
    const q = k < 5 ? k / 5 : k < 12 ? 1 : k < 19 ? (19 - k) / 7 : k < 25 ? -0.3 * Math.sin((k - 19) / 6 * Math.PI) : 0;
    keep(key, () => cup(x, y, s));
    const g = (f * 2 + phase) % 48;
    if (g < 22) {
      const gx = x - 20 * s + g * 1.9 * s;
      line(gx, y + 16 * s, gx - 3 * s, y + 30 * s, "#ffffff", 3);
      line(gx + 5, y + 16 * s, gx + 5 - 3 * s, y + 29 * s, "#ffffff", 1);
    }
    bulb(x, y + 1, s, q);
  }

  function scene(f, t) {
    // 後ろの吸着球とケーブル
    unit(f, 112, 68, 0.76, 24, "cupB");
    keep("cable", () => {
      part(() => curve([[112, 98], [134, 106], [148, 122], [136, 138], [110, 138], [92, 132], [74, 122]], RUBBER.r[3], 5), "#05060f");
      curve([[112, 97], [134, 105], [147, 121], [136, 136], [112, 137]], "#8c96bc", 1);
      part(() => slab(132, 101, 14, 11, 3, PLUG, 0.56, 0.5, 2), "#3a2002");
    });
    unit(f, 56, 81, 1, 0, "cupA");
    // 心拍の波形を表示する帯
    keep("strip", () => {
      part(() => slab(78, 122, 72, 31, 7, METAL, 0.56, 0.45, 3), "#10142a");
      part(() => slab(83, 126, 62, 23, 3, M(["#04140c", "#082a18", "#0e4024"]), 0.45, -0.3, 0), "#4c547c", false);
      for (let x = 88; x < 144; x += 9) line(x, 127, x, 147, "#10482c");
      for (let y = 132; y < 147; y += 7) line(84, y, 143, y, "#10482c");
    });
    const pts = [[84, 140], [92, 140], [96, 136], [99, 140], [104, 140], [107, 145], [112, 129], [117, 147], [121, 140], [127, 140], [131, 135], [135, 140], [144, 140]];
    path(pts, "#1c8c44", 2);
    const head = 84 + (f % 24) / 24 * 60;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      for (let x = ax; x <= bx; x++) {
        const d = head - x;
        if (d >= 0 && d < 20) {
          const y = ay + (by - ay) * (x - ax) / (bx - ax || 1);
          const next = ay + (by - ay) * (x + 1 - ax) / (bx - ax || 1);
          if (x < bx) line(x, y, x + 1, next, d < 8 ? "#d8ffc8" : "#4cf06c", 2);
        }
      }
    }
    const i = Math.max(1, pts.findIndex(p => p[0] >= head));
    const a = pts[i - 1], b = pts[i];
    spark(head, a[1] + (b[1] - a[1]) * (head - a[0]) / (b[0] - a[0] || 1), 5, "#8cff8c", null);
    outline();
    twinkle(f, 6, 140, 34, "#a8f0ff", 8);
    twinkle(f, 30, 18, 44, "#ffe45c", 7);
    twinkle(f, 18, 90, 24, "#a8f0ff", 6);
    twinkle(f, 40, 24, 140, "#c4cee6", 6);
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
return medical_ekg_suction_bulbs_hi;
},
function(){
const human_lacrimal_gland_hi = (() => {
  // 涙を育む目尻の淡紅涙腺　12fps・48コマ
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
  const SKIN = M(["#8c4444", "#b86458", "#dc8a74", "#f6b094", "#ffceb0", "#ffe4ce"], TX.skin);
  const LID = M(["#8c4444", "#b86458", "#dc8a74", "#f6b094", "#ffceb0", "#ffe4ce"], TX.skin);
  const WHITE = M(["#7c88b8", "#a8b4da", "#ccd8f2", "#ecf2fe", "#ffffff"], null, 0.6);
  const IRIS = M(["#082440", "#10486c", "#1c7090", "#30a0b0", "#68d0c8", "#b8f4e0"], (x, y) => (noise(Math.atan2(y - 94, x - 70) * 11, 3) - 0.5) * 0.35);
  const GLAND = M(["#5c102c", "#90244c", "#c4446c", "#ea6c8c", "#ff98a8", "#ffc4c8", "#ffe8e8"], TX.felt, 0.6);
  const WATER = M(["#0c4c8c", "#1c80c0", "#2cb4e8", "#70dcff", "#b8f4ff", "#ffffff"], null, 1);
  const INK = "#251020";

  function eyeball() {
    part(() => ell(73, 94, 60, 48, SKIN), "#4a1c24");
    arc(73, 94, 54, 42, 0.5, 2.5, "#ffceb0", 2);
    part(() => ell(70, 94, 49, 34, WHITE), "#6a2838", false);
  }
  function iris(dx) {
    const x = 70 + dx;
    part(() => ell(x, 94, 24, 24, IRIS), "#06182c", false);
    for (let i = 0; i < 22; i++) {
      const a = i * TAU / 22;
      line(x + Math.cos(a) * 13, 94 + Math.sin(a) * 13, x + Math.cos(a) * (18 + (i % 3) * 2), 94 + Math.sin(a) * (18 + (i % 3) * 2), i % 2 ? "#68d0c8" : "#10486c");
    }
    arc(x, 94, 18, 18, 0.4, 2.7, "#b8f4e0", 2);
    ell(x, 94, 12, 12, "#0a0c1c");
    ell(x - 9, 84, 6.5, 5, "#ffffff", -0.5);
    ell(x + 9, 103, 3, 3, "#d8f4ff");
    px(x + 14, 98, "#ffffff");
  }
  function lashes() {
    arc(70, 97, 52, 41, 3.45, 5.95, INK, 5);
    arc(70, 100, 55, 50, 3.6, 5.8, "#b86458", 2);
    for (let i = 0; i < 8; i++) {
      const a = 3.6 + i * 0.3, x = 70 + Math.cos(a) * 52, y = 97 + Math.sin(a) * 41;
      curve([[x, y], [x + Math.cos(a) * 7, y + Math.sin(a) * 7], [x + Math.cos(a - 0.2) * 12, y + Math.sin(a - 0.2) * 12]], INK, 2);
    }
    arc(70, 88, 50, 40, 0.55, 2.6, "#b86458", 2);
    for (let i = 0; i < 5; i++) {
      const a = 0.85 + i * 0.36, x = 70 + Math.cos(a) * 50, y = 88 + Math.sin(a) * 40;
      line(x, y, x + Math.cos(a) * 6, y + Math.sin(a) * 6, INK, 2);
    }
    curve([[24, 90], [30, 94], [28, 100]], "#e87c88", 3);
    px(27, 93, "#ffd0d4");
    for (const p of [[[22, 98], [30, 102], [36, 108]], [[117, 102], [108, 104], [103, 110]], [[113, 82], [106, 84], [102, 82]]]) curve(p, "#ee8c94", 1);
  }
  function gland(s) {
    part(() => { curve([[103, 62], [97, 68], [96, 76]], "#ea6c8c", 4); curve([[114, 66], [108, 72], [108, 80]], "#c4446c", 4); }, "#4a0c24");
    part(() => ell(120, 45, 30 * s, 20 * s, GLAND, -0.5), "#3c0818");
    const lobes = [[102, 56, 9], [113, 47, 10.5], [128, 37, 10], [139, 30, 7.5], [116, 59, 8.5], [130, 50, 9], [141, 42, 7.5], [103, 45, 6]];
    lobes.forEach(([x, y, r]) => {
      part(() => ell(120 + (x - 122) * s, 45 + (y - 45) * s, r, r * 0.92, GLAND), "#7c1c40", false);
      ell(120 + (x - 122) * s - r * 0.35, 45 + (y - 45) * s - r * 0.4, 1.8, 1.4, "#ffe8e8");
    });
    curve([[100, 58], [116, 52], [134, 40], [144, 34]], "#ff98a8", 1);
  }
  function drop(x, y, r, tail) {
    part(() => {
      ell(x, y, r, r, WATER);
      poly([[x - r + 0.8, y - r * 0.45], [x, y - r * (1 + tail)], [x + r - 0.8, y - r * 0.45]], WATER, 0.62, 0.3, 1.5);
    }, "#083460");
    ell(x - r * 0.35, y - r * 0.25, r * 0.28, r * 0.36, "#ffffff");
    arc(x, y, r * 0.62, r * 0.62, 0.2, 1.4, "#b8f4ff", 2);
  }

  function scene(f, t) {
    keep("eye", eyeball, 0, 0, undefined, false);
    const dx = Math.round(Math.sin(t) * 4);
    keep("iris" + dx, () => iris(dx), 0, 0, null, false);
    const blink = f >= 39 && f < 45 ? [0.5, 1, 1, 1, 0.6, 0.25][f - 39] : 0;
    if (blink) {
      part(() => area(20, 58, 120, 130, LID, (x, y) => {
        const u = (x - 70) / 50.5, v = (y - 94) / 35.5;
        if (u * u + v * v > 1) return null;
        const edge = 60 + blink * 74 - u * u * blink * 30;
        return y > edge ? null : 0.62 - u * 0.2 - v * 0.22;
      }), "#6a2838", false);
      if (blink === 1) {
        curve([[21, 92], [44, 106], [70, 111], [96, 106], [119, 92]], INK, 4);
        for (let i = 0; i < 7; i++) line(34 + i * 12, 101 + Math.sin((i + 0.5) / 7 * Math.PI) * 9, 30 + i * 13, 110 + Math.sin((i + 0.5) / 7 * Math.PI) * 10, INK, 2);
      } else {
        const e = 60 + blink * 74;
        curve([[24, e - blink * 30 - 3], [46, e - blink * 9], [70, e], [94, e - blink * 9], [116, e - blink * 30 - 3]], INK, 3);
      }
    } else keep("lash", lashes, 0, 0, undefined, false);
    const beat = f % 24 < 6 ? 1.045 : 1;
    keep("gland" + beat, () => gland(beat), 0, 0, undefined, true);
    outline();
    // 涙のしずく
    const k = f % 24;
    if (k < 10) drop(116, 74 + k * 0.4, 2.5 + k * 0.72, 0.9);
    else {
      const q = k - 10;
      drop(116 + q * 1.1, 78 + Math.pow(q, 1.6) * 1.05, 9, 1.35);
      if (q < 4) drop(116, 75, 3, 0.8);
    }
    if (k >= 21) {
      for (const [x, y] of [[120, 142], [146, 136], [142, 150]]) part(() => ell(x, y, 2.6, 2.6, WATER), "#083460", false);
      spark(132, 142, 8, "#8ce4ff", "#12406c");
    }
    twinkle(f, 4, 26, 40, "#8ce4ff", 8, "#12406c");
    twinkle(f, 18, 70, 28, "#ffd0d8", 7);
    twinkle(f, 30, 143, 104, "#8ce4ff", 7, "#12406c");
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
return human_lacrimal_gland_hi;
},
function(){
const web_sticky_header_pin_hi = (() => {
  // 上部に留まり続ける固定ヘッダーUI　12fps・48コマ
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

  const CHASSIS = M(["#3c4470", "#66709c", "#929cc0", "#c4cce4", "#eef2fc", "#ffffff"], TX.soft, 1);
  const PAGE = M(["#d0d8ee", "#e4eaf8", "#f4f7fe", "#ffffff"]);
  const HEAD = M(["#0c2c78", "#144cac", "#1c70d8", "#3894f4", "#68b8ff", "#b0dcff", "#e8f6ff"], null, 0.6);
  const PIN = M(["#540418", "#8c0c28", "#c41c38", "#f23c48", "#ff7874", "#ffc0b4", "#ffffff"], null, 1);
  const NEEDLE = M(["#4a527c", "#8c96bc", "#d4dcf0", "#ffffff"], null, 1);
  const THUMBS = [
    M(["#0c5c48", "#18906c", "#34c494", "#80ecc0"]),
    M(["#9a4808", "#e07c14", "#ffac34", "#ffd884"]),
    M(["#4c2490", "#7444c8", "#a474f0", "#d4b4ff"])
  ];

  function chrome() {
    part(() => slab(12, 24, 140, 124, 14, CHASSIS, 0.66, 0.5, 5), "#14183a");
    part(() => slab(19, 31, 126, 111, 8, PAGE, 0.55, 0.3, 0), "#66709c", false);
  }
  function row(y, i) {
    const m = THUMBS[i % 3];
    const clip = (x, yy, w, h, c) => { for (let j = 0; j < h; j++) if (yy + j >= 59 && yy + j <= 138) box(x, yy + j, w, 1, c); };
    clip(25, y, 106, 26, "#b8c2e0");
    clip(24, y - 1, 106, 26, "#ffffff");
    for (let j = 0; j < 18; j++) {
      const yy = y + 3 + j;
      if (yy < 59 || yy > 138) continue;
      for (let x = 28; x < 47; x++) {
        if ((j === 0 || j === 17) && (x === 28 || x === 46)) continue;
        put(x, yy, tone(m, 0.82 - (x - 28 + j) / 48, x, yy));
      }
    }
    // 山と太陽の絵柄
    for (let j = 0; j < 7; j++) clip(32 - j + 3, y + 11 + j, 1 + j * 2, 1, m.r[6]);
    for (let j = 0; j < 5; j++) clip(41 - j, y + 13 + j, 1 + j * 2, 1, m.r[5]);
    clip(39, y + 6, 4, 4, "#fff6d0");
    clip(52, y + 4, i % 2 ? 58 : 66, 4, "#56608c");
    clip(52, y + 4, i % 2 ? 58 : 66, 1, "#8c96bc");
    clip(52, y + 11, i % 2 ? 70 : 60, 2, "#a4aed0");
    clip(52, y + 16, i % 2 ? 44 : 52, 2, "#a4aed0");
    clip(116, y + 17, 10, 4, m.r[4]);
    clip(116, y + 17, 10, 1, m.r[6]);
  }

  function scene(f, t) {
    keep("chrome", chrome, 0, 0, undefined, false);
    // 流れる下の行
    const scroll = Math.round(f * 30 * 3 / 48);
    for (let i = 0; i < 6; i++) {
      const y = 61 + i * 30 - (scroll % 90);
      if (y > -30 && y < 139) row(y, i % 3);
    }
    // スクロールバー
    box(136, 62, 5, 72, "#dce2f4");
    const sb = 64 + Math.round((f / 48) * 46);
    box(136, sb, 5, 22, "#66709c"); box(136, sb, 2, 22, "#929cc0"); box(136, sb, 5, 1, "#c4cce4");
    // 固定ヘッダー
    keep("head", () => {
      part(() => slab(17, 30, 130, 29, 8, HEAD, 0.55, 0.35, 4), "#06184c");
      for (const [x, c, d] of [[27, "#ff6458", "#a81c24"], [37, "#ffd23c", "#a87408"], [47, "#48e468", "#107c30"]]) {
        ell(x, 40, 3.6, 3.6, d); ell(x - 0.3, 39.6, 2.8, 2.8, c); box(x - 2, 38, 2, 2, "#ffffff");
      }
      part(() => slab(57, 35, 58, 10, 4, HEAD, 0.9, 0.1, 1), "#144cac", false);
      arc(63, 39.5, 2.4, 2.4, 0, TAU, "#1c70d8"); line(65, 42, 67, 43, "#1c70d8");
      line(70, 40, 100, 40, "#3894f4", 2);
      for (const x of [26, 48, 70, 92]) line(x, 52, x + 14, 52, x === 26 ? "#ffffff" : "#68b8ff", 2);
      line(26, 55, 40, 55, "#ffd23c", 2);
      line(21, 58, 143, 58, "#0c2c78");
    }, 0, 0, undefined, false);
    box(19, 59, 116, 2, "#8c96bc");
    box(19, 61, 116, 1, "#b8c2e0");
    // 帯を走る光
    const g = f * 8 - 60;
    for (let y = 31; y < 58; y++) {
      for (let d = 0; d < 9; d++) {
        const x = Math.round(g + (58 - y) * 0.8) + d;
        if (x < 18 || x > 146) continue;
        const i = y * S + x;
        if (main[i]) main[i] = mix(main[i], "#ffffff", d < 2 ? 0.3 : d < 6 ? 0.55 : 0.2);
      }
    }
    // 赤いピン
    const b = f % 24 < 12 ? Math.round(Math.sin((f % 12) / 12 * Math.PI) * 6) : 0;
    ell(124, 46, 9 - b * 0.7, 3.2 - b * 0.25, "#0c2c78");
    part(() => cap(129, 34 - b, 122, 46 - b, 2, 0.6, NEEDLE), "#14183a", false);
    part(() => ell(131, 32 - b, 12, 6.4, PIN, 0.62), "#3c0010");
    part(() => cap(133, 29 - b, 138, 21 - b, 6, 5.4, PIN), "#3c0010", false);
    part(() => ell(140, 18 - b, 10, 8, PIN, 0.62), "#3c0010");
    ell(137, 14 - b, 3.6, 2.2, "#ffffff", -0.4);
    outline();
    if (b > 4) { line(112, 20, 108, 16, "#f23c48", 2); line(150, 42, 154, 46, "#f23c48", 2); }
    twinkle(f, 14, 88, 18, "#ffe45c", 7);
    twinkle(f, 2, 24, 16, "#68b8ff", 6);
    twinkle(f, 32, 146, 130, "#ffe45c", 6);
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
return web_sticky_header_pin_hi;
}
]);
