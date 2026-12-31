window.pixelBatch("8451-hi",[
function(){
const fx_magnetic_field_arcs_hi = (() => {
  // 青と赤の磁力線に火花が走る磁気波　12fps・48コマ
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

  const LX = 33, RX = 131, CY = 83;
  const HEIGHTS = [62, 42, 21, -21, -42, -62];
  const RED = M(["#4a0a26", "#8c1236", "#d02444", "#ff4f5e", "#ff8f86", "#ffd2c4"], null, 1);
  const BLU = M(["#0c1650", "#16328c", "#245cc8", "#3f90f0", "#7cc8ff", "#d8f2ff"], null, 1);
  const STEEL = M(["#2c2a4a", "#54587c", "#8c94b4", "#c8d0e4", "#f6f8ff"], TX.brush, 1);
  const STOPS = ["#ff3b56", "#ff5e8c", "#e862c4", "#a672ff", "#6c8cff", "#2fa8ff"];
  function hue(u) {
    const p = Math.max(0, Math.min(0.999, u)) * (STOPS.length - 1), k = Math.floor(p);
    return mix(STOPS[k], STOPS[k + 1], Math.round((p - k) * 4) / 4);
  }
  // 蝶の羽根のように中央がくびれた磁力線
  function at(u, h) {
    const lobe = Math.pow(Math.sin(u * Math.PI), 0.62);
    const notch = 1 - 0.27 * Math.exp(-Math.pow((u - 0.5) / 0.085, 2));
    const flare = Math.sin(u * TAU) * Math.abs(h) * 0.21;
    return [LX + (RX - LX) * u - flare, CY - h * lobe * notch];
  }
  function fieldLines() {
    HEIGHTS.forEach(h => {
      const wide = Math.abs(h) > 30;
      for (let i = 0; i <= 150; i++) {
        const u = i / 150, q = at(u, h), c = hue(u);
        ell(q[0], q[1], wide ? 2.1 : 1.7, wide ? 2.1 : 1.7, c);
      }
      for (let i = 2; i <= 148; i++) {
        const q = at(i / 150, h);
        px(q[0], q[1] - 1, mix(hue(i / 150), "#ffffff", 0.55));
      }
    });
    for (const h of [52, 31, -31, -52]) {
      for (let i = 14; i < 137; i += 5) {
        const q = at(i / 150, h);
        box(q[0], q[1], 2, 2, mix(hue(i / 150), "#3a2458", 0.25));
      }
    }
  }
  function pole(x, m, plus) {
    part(() => ell(x, CY, 19, 19, STEEL));
    part(() => ell(x, CY, 14, 14, m));
    arc(x, CY, 16, 16, 3.5, 4.6, "#ffffff", 2);
    arc(x, CY, 16, 16, 0.3, 1.4, "#3c4064");
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.5;
      px(x + Math.cos(a) * 16.5, CY + Math.sin(a) * 16.5, "#2c2a4a");
    }
    part(() => {
      box(x - 6, CY - 1, 13, 3, "#ffffff");
      if (plus) box(x - 1, CY - 6, 3, 13, "#ffffff");
    }, "#3a1030", false);
    ell(x - 6, CY - 8, 3, 2, "#ffffff", -0.6);
  }

  function scene(f, t) {
    keep("lines", fieldLines, 0, 0, "#2a1848", false);
    // 線上を巡る白い火花
    HEIGHTS.forEach((h, n) => {
      for (let k = 0; k < 2; k++) {
        const u = (f / 48 + k * 0.5 + Math.abs(h) * 0.0137 + (h < 0 ? 0.25 : 0)) % 1;
        for (let j = 6; j >= 1; j--) {
          const v = u - j * 0.016;
          if (v < 0.06) continue;
          const q = at(v, h);
          ell(q[0], q[1], j > 3 ? 0.6 : 1.3, j > 3 ? 0.6 : 1.3, j > 3 ? "#ffd98a" : "#fff2bc");
        }
        const q = at(u, h);
        part(() => { ell(q[0], q[1], 2.6, 2.6, "#ffffff"); }, "#b08028", false);
        if ((f + n * 7 + k * 11) % 16 < 4) spark(q[0], q[1], 5, "#ffe45c", null);
      }
    });
    const pulse = Math.sin(t * 2);
    for (const [x, c, dir] of [[LX, "#ff8f86", 1], [RX, "#7cc8ff", -1]]) {
      const r = 21.5 + pulse;
      for (let i = 0; i < 16; i++) {
        const a = i * TAU / 16 + f * TAU / 48 / 8 * dir;
        const q = [x + Math.cos(a) * r, CY + Math.sin(a) * r];
        box(q[0], q[1], 2, 2, c);
      }
    }
    pole(LX, RED, true);
    pole(RX, BLU, false);
    // 中央の磁気の核と放電
    const s = Math.floor(f / 3) % 16;
    for (let n = 0; n < 2; n++) {
      const dir = n ? 1 : -1, pts = [[82 + dir * 8, CY]];
      for (let i = 1; i <= 4; i++) pts.push([82 + dir * (8 + i * 4), CY + (i < 4 ? (hash(i + n * 9, s) - 0.5) * 11 : 0)]);
      path(pts, "#8a5ce0", 3);
      path(pts, "#ffffff", 1);
    }
    part(() => ell(82, CY, 6.5 + pulse, 6.5 + pulse, M(["#5a2ca8", "#8a5ce0", "#c4a4ff", "#eee0ff", "#ffffff"], null, 1)), "#2a1458");
    spark(82, CY, 6 + Math.round(pulse * 2), "#d9c2ff", null);
    outline();
    twinkle(f, 2, 82, 46, "#d9c2ff", 8);
    twinkle(f, 14, 22, 36, "#ff8f86", 7);
    twinkle(f, 26, 143, 130, "#7cc8ff", 7);
    twinkle(f, 34, 82, 122, "#d9c2ff", 8);
    twinkle(f, 42, 141, 37, "#ffe45c", 6);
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
return fx_magnetic_field_arcs_hi;
},
function(){
const brazilian_pandeiro_drum_hi = (() => {
  // 金属円盤が輝くブラジルの太鼓パンデイロ　12fps・48コマ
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

  const WOOD = M(["#3a1408", "#62260c", "#8e3e10", "#bc601a", "#e48a2e", "#ffb858", "#ffdf9a"], TX.wood, 1);
  const SIDE = M(["#2a0e08", "#47180a", "#6a280e", "#8c3c14", "#ae5820"], TX.woodV, 0.5);
  const SKIN = M(["#b89a78", "#d4baa0", "#e8d6bc", "#f6ebd6", "#fffaee", "#ffffff"], (x, y) => (noise(x * 0.11, y * 0.11) - 0.5) * 0.16 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.07, 0);
  const SILVER = M(["#363a5a", "#5e6688", "#8e98b8", "#c0cade", "#e8eef8", "#ffffff"], TX.brush, 1);
  const SILVER2 = M(["#2a2c48", "#474d70", "#6c749a", "#949ec0", "#c4cce0"], TX.brush, 0.6);
  const GOLD = M(["#7a4a08", "#b87a10", "#e8ac24", "#ffd85a", "#fff4b8"], null, 1);
  const CX = 82, CY = 79, RX = 64, RY = 57;
  const SLOTS = [0, 1, 2, 3, 4].map(i => {
    const a = -Math.PI / 2 + i * TAU / 5;
    return [CX + Math.cos(a) * (RX - 9), CY + Math.sin(a) * (RY - 8.5), a];
  });

  function frameBody() {
    // 胴の厚み
    part(() => { ell(CX, CY + 11, RX, RY, SIDE); });
    for (let i = 0; i < 9; i++) {
      const a = 0.35 + i * 0.31;
      const x = CX + Math.cos(a) * (RX - 3), y = CY + Math.sin(a) * (RY - 2) + 7;
      part(() => ell(x, y, 2.4, 2.4, GOLD), "#2a0e08");
    }
    part(() => ell(CX, CY, RX, RY, WOOD), "#2a0e08");
    arc(CX, CY, RX - 3, RY - 3, 3.0, 4.6, "#ffd890", 2);
    arc(CX, CY, RX - 3, RY - 3, 0.2, 1.3, "#62260c");
    arc(CX, CY, RX - 17, RY - 15, 0, TAU, "#3a1408", 2);
    arc(CX, CY, RX - 15, RY - 13, 0.1, 2.6, "#ffc870");
  }
  function head() {
    part(() => ell(CX, CY, 45, 41, SKIN), "#4a200c");
    arc(CX, CY, 43, 39, 0.1, 2.9, "#fffaee");
    arc(CX, CY, 43, 39, 3.3, 5.9, "#b89a78");
    // 打面の幾何学縁
    const n = 28;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n, b = (i + 0.5) * TAU / n, c = (i + 1) * TAU / n;
      const P = (q, r) => [CX + Math.cos(q) * 40 * r, CY + Math.sin(q) * 36 * r];
      poly([P(a, 1), P(b, 0.86), P(c, 1)], i % 2 ? "#1d8a68" : "#c8402c");
      poly([P(b - 0.05, 0.99), P(b, 0.94), P(b + 0.05, 0.99)], "#ffd85a");
      const d = P(c, 0.9);
      box(d[0] - 1, d[1] - 1, 2, 2, "#2a3c78");
    }
    arc(CX, CY, 40.6, 36.6, 0, TAU, "#6a2410");
    arc(CX, CY, 33, 29.5, 0, TAU, "#c89850");
    arc(CX, CY, 30.5, 27, 0, TAU, "#e8c888");
    // 中央の花紋
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const tip = [CX + Math.cos(a) * 21, CY + Math.sin(a) * 19];
      const l = [CX + Math.cos(a - 0.36) * 9, CY + Math.sin(a - 0.36) * 8];
      const r = [CX + Math.cos(a + 0.36) * 9, CY + Math.sin(a + 0.36) * 8];
      poly([[CX, CY], l, tip, r], i % 2 ? "#e0a232" : "#c8402c");
      line(CX, CY, tip[0], tip[1], "#fff0b8");
    }
    part(() => ell(CX, CY, 7, 6.4, GOLD), "#7a2a10");
    part(() => ell(CX, CY, 3, 2.8, M(["#7a1020", "#d0303c", "#ff8a80"])), "#4a0814");
  }
  function jingle(x, y, a, j, shine) {
    const tx = -Math.sin(a), ty = Math.cos(a);
    part(() => ell(x, y, 14.5, 9, M(["#1c0804", "#32100a", "#4a1c0c"]), a + Math.PI / 2), "#c87430", false);
    part(() => ell(x - tx * j, y - ty * j + 3, 10, 7.6, SILVER2), "#1c1420");
    part(() => ell(x + tx * j, y + ty * j - 2, 10, 7.6, SILVER), "#1c1420");
    const ux = x + tx * j, uy = y + ty * j - 2;
    arc(ux, uy, 6.6, 4.8, 0, TAU, "#7a84a8");
    arc(ux, uy, 8, 6, 3.4, 4.7, "#ffffff");
    part(() => ell(ux, uy, 2.6, 2.2, SILVER), "#474d70", false);
    box(ux - 1, uy, 2, 2, "#2a2c48");
    if (shine) { box(ux - 6, uy - 4, 3, 2, "#ffffff"); box(ux + 4, uy + 2, 2, 2, "#ffffff"); }
  }

  function scene(f, t) {
    const dx = Math.round(Math.sin(t * 6) * 1.6), dy = Math.round(Math.sin(t * 12) * 0.8);
    keep("body", frameBody, dx, dy, "#1e0a06", false);
    keep("head", head, dx, dy);
    SLOTS.forEach((s, i) => {
      const j = Math.round(Math.sin(t * 6 + i * 2.1) * 3);
      jingle(s[0] + dx, s[1] + dy, s[2], j, (f + i * 9) % 24 < 5);
    });
    outline();
    if (f % 8 < 5) {
      const o = f % 8;
      arc(CX, CY + 4, RX + 3 + o * 0.5, RY + 6, 2.85, 3.25, "#8e98b8", 2);
      arc(CX, CY + 4, RX + 3 + o * 0.5, RY + 6, -0.1, 0.3, "#8e98b8", 2);
    }
    twinkle(f, 3, 140, 24, "#ffe45c", 8);
    twinkle(f, 15, 22, 30, "#c0cade", 7);
    twinkle(f, 27, 138, 132, "#ffe45c", 7);
    twinkle(f, 39, 26, 130, "#c0cade", 6);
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
return brazilian_pandeiro_drum_hi;
},
function(){
const climbing_wood_hangboard_hi = (() => {
  // 指の力を鍛える木製クライミング板　12fps・48コマ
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

  const WOOD = M(["#8a5428", "#b0743a", "#cc9352", "#e4b06c", "#f4ca8a", "#ffe2ae"], TX.wood, 0.4);
  const EDGE = M(["#4a240e", "#6c3a18", "#8e5426", "#ac6e34"], TX.wood);
  const HOLE = M(["#1e0c06", "#35180a", "#522a12", "#74421e"], TX.wood);
  const LIP = M(["#b0743a", "#e4b06c", "#ffe2ae", "#fff6d8"], TX.wood);
  const STEEL = M(["#363a5a", "#6c749a", "#c0cade", "#ffffff"], null, 1);
  const CHALK = M(["#c8c0c0", "#e4dede", "#f8f6f2", "#ffffff"], (x, y) => (hash(x, y) - 0.5) * 0.3);
  const OUT = [[13, 45], [22, 34], [48, 31], [57, 40], [107, 40], [116, 31], [142, 34], [151, 45], [153, 117], [144, 127], [20, 127], [11, 117]];
  const SLOTS = [
    [21, 46, 31, 17], [112, 46, 31, 17], [62, 50, 40, 11],
    [21, 74, 36, 13], [64, 74, 36, 13], [107, 74, 36, 13],
    [21, 99, 26, 9], [53, 99, 26, 9], [85, 99, 26, 9], [117, 99, 26, 9]
  ];

  function slot(x, y, w, h) {
    const r = Math.min(h / 2, 7);
    part(() => slab(x - 2, y - 2, w + 4, h + 5, r + 2, LIP, 0.62, 0.2, 3), "#9c622e", false);
    part(() => slab(x, y, w, h, r, HOLE, 0.34, -0.3, 0), "#5a2e12", false);
    // 奥の暗がりと下の指掛け面
    const deep = h > 14 ? 7 : h > 11 ? 5 : 3;
    slab(x + 2, y + 1, w - 4, deep, Math.min(r, deep / 2), "#1e0c06");
    for (let i = x + 4; i < x + w - 4; i++) {
      px(i, y + h - 3, hash(i, y) > 0.25 ? "#a0683a" : "#8a5428");
      px(i, y + h - 2, "#c48c52");
      if (hash(i, y + 7) > 0.72) px(i, y + h - 4, "#e8dccc");
    }
    line(x + r, y + h + 1, x + w - r, y + h + 1, "#fff2cc");
  }
  function screw(x, y) {
    part(() => ell(x, y, 4.6, 4.6, EDGE), "#4a240e", false);
    part(() => ell(x, y, 3, 3, STEEL), "#1c1c34", false);
    line(x - 2, y + 1, x + 2, y - 1, "#363a5a");
  }
  function smudge(x, y, rx, ry) {
    fill(x - rx, y - ry, x + rx, y + ry, (i, j) => {
      const u = (i - x) / rx, v = (j - y) / ry;
      return u * u + v * v + noise(i * 0.35, j * 0.35) * 0.9 < 1.0 && hash(i, j) > 0.34 ? "#fbf4e6" : 0;
    });
  }
  function board() {
    part(() => poly(OUT.map(p => [p[0], p[1] + 9]), EDGE, 0.4, 0.3, 4));
    part(() => poly(OUT, WOOD, 0.62, 0.34, 6), "#5a2e12");
    // 年輪の節
    for (const [x, y, r] of [[58, 116, 4], [128, 66, 3], [39, 68, 2.5]]) {
      arc(x, y, r * 2, r, 0, TAU, "#b0743a");
      ell(x, y, r * 0.8, r * 0.45, "#8a5428");
    }
    for (const s of SLOTS) slot(s[0], s[1], s[2], s[3]);
    screw(19, 66); screw(145, 66); screw(19, 118); screw(145, 118);
    // 焼き印の山
    path([[72, 119], [78, 113], [81, 117], [86, 111], [93, 119]], "#8a5428", 2);
    line(70, 121, 95, 121, "#8a5428");
    smudge(36, 65, 14, 6); smudge(128, 65, 13, 5); smudge(82, 90, 15, 5);
    smudge(34, 93, 11, 4); smudge(127, 93, 10, 4); smudge(82, 64, 12, 4);
  }
  function hanger() {
    part(() => { curve([[34, 36], [48, 18], [82, 11], [116, 18], [130, 36]], "#d8c4a0", 3); }, "#5a3c20", false);
    for (let i = 4; i < 36; i += 2) {
      const p = spline([[34, 36], [48, 18], [82, 11], [116, 18], [130, 36]], 10)[i];
      px(p[0], p[1], "#8a6c44"); px(p[0] + 1, p[1] + 1, "#8a6c44");
    }
    part(() => ell(82, 12, 5, 5, STEEL), "#1c1c34");
    ell(82, 12, 2, 2, "#363a5a");
  }

  function scene(f, t) {
    keep("rope", hanger, 0, 0, undefined, false);
    keep("board", board, 0, 0, "#351606", false);
    outline();
    // 指掛けの縁から舞うチョーク粉
    [[36, 61], [82, 60], [128, 61], [39, 86], [125, 86], [82, 86]].forEach((q, i) => {
      const k = (f + i * 8) % 24;
      if (k > 18) return;
      const x = q[0] + Math.sin(k * 0.28 + i * 2) * 4, y = q[1] - k * 1.15;
      // ふわっと散る粉の粒
      const rx = 5 + k * 0.5, ry = 3 + k * 0.3, dense = 0.94 - k * 0.04;
      fill(x - rx, y - ry, x + rx, y + ry, (i2, j2) => {
        const u = (i2 - x) / rx, v = (j2 - y) / ry, d = u * u + v * v;
        if (d > 1 || hash(i2 + i * 31, j2 + (k >> 1)) > dense * (1.25 - d)) return 0;
        return d < 0.25 ? "#ffffff" : hash(j2, i2) > 0.5 ? "#f4f0ea" : "#d8ccc4";
      });
      for (let j = 0; j < 5; j++) {
        const a = j * 1.4 + i;
        box(x + Math.cos(a) * (9 + k * 0.4), y + Math.sin(a) * (6 + k * 0.2), 2, 2, "#fffaf0");
      }
    });
    twinkle(f, 5, 142, 18, "#ffe45c", 7);
    twinkle(f, 29, 20, 142, "#ffe45c", 7);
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
return climbing_wood_hangboard_hi;
},
function(){
const bolivian_pollera_skirt_hi = (() => {
  // 幾重にも波打つ鮮やかな桃色民族衣　12fps・48コマ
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

  const PINK = M(["#4e0638", "#800a4e", "#b01664", "#dc2a7e", "#fa4c98", "#ff7cb6", "#ffaed2", "#ffdcea"], TX.cloth);
  const GOLD = M(["#6a3604", "#a86208", "#de9614", "#ffc62e", "#ffe468", "#fff8c8"], null, 1);
  const TEAL = M(["#063c36", "#0c6456", "#149078", "#34c09c", "#8cecc8"], TX.cloth, 0.6);
  memo = [];
  loop = 24;
  const CX = 82, TOP = 38;
  const half = y => 22 + 44 * Math.pow(Math.max(0, (y - TOP) / 92), 0.58);

  const ASIN = [];
  for (let i = 0; i <= 512; i++) ASIN.push(Math.asin(i / 256 - 1) * 13 / TAU * 1.9);

  function scene(f, t) {
    const sway = Math.sin(t * 2) * 4;
    const roll = f / 48;
    const hem = x => 134 + Math.sin(x * 0.17 - t * 2) * 5 - Math.pow((x - CX) / 70, 2) * 12;
    const mid = y => CX + sway * Math.pow(Math.max(0, (y - TOP) / 95), 1.4);
    // 裏地の影（裾の内側）
    part(() => ell(CX + sway, 127, 63, 13, M(["#2a0428", "#4e0638", "#800a4e"])), "#2a0428", false);
    // 本体と回る縦ひだ
    const mids = [], halves = [], hems = [];
    for (let y = TOP; y <= 144; y++) { mids[y] = mid(y); halves[y] = half(y); }
    for (let x = 8; x <= 156; x++) hems[x] = hem(x);
    part(() => area(8, TOP, 156, 144, PINK, (x, y) => {
      const c = mids[y], w = halves[y], u = (x - c) / w;
      if (u < -1 || u > 1 || y > hems[x]) return null;
      const phase = ASIN[((u + 1) * 256) | 0] + roll * 4;
      const saw = phase - Math.floor(phase);
      const depth = Math.min(1, (y - TOP) / 30);
      const fold = (saw < 0.72 ? Math.sin(saw / 0.72 * Math.PI) * 0.34 - 0.08 : -0.24 + (saw - 0.72) * 0.3) * depth;
      return 0.54 - u * 0.24 + fold - (y < TOP + 9 ? (TOP + 9 - y) * 0.028 : 0);
    }), "#3a0428");
    // 横ひだ三段
    [[68, 0], [88, 1.4], [108, 2.8]].forEach(([row, lag]) => {
      for (let x = 4; x <= 160; x++) {
        const y = Math.round(row + Math.sin(x * 0.17 - t * 2 + lag) * 2.6 - Math.pow((x - CX) / 60, 2) * 8);
        const c = mid(y), w = half(y) - 2;
        if (Math.abs(x - c) > w) continue;
        const edge = (x - c) / w;
        px(x, y - 3, "#ff7cb6");
        px(x, y - 2, edge < 0.3 ? "#ffdcea" : "#ffaed2");
        px(x, y - 1, edge < 0.45 ? "#ffaed2" : "#fa4c98");
        px(x, y, edge < 0.45 ? "#ff7cb6" : "#dc2a7e");
        px(x, y + 1, "#4e0638");
        px(x, y + 2, "#800a4e");
        px(x, y + 3, "#b01664");
      }
    });
    // 金縁レースの裾
    for (let x = 4; x <= 160; x++) {
      const y = Math.round(hem(x));
      if (Math.abs(x - mid(y)) > half(y)) continue;
      const k = (x + Math.floor(f / 3)) % 8;
      const lit = x < CX + 26;
      px(x, y - 10, "#4e0638");
      px(x, y - 9, "#ffe468"); px(x, y - 8, lit ? "#ffc62e" : "#de9614");
      px(x, y - 7, "#a86208");
      for (let j = 6; j >= 1; j--) px(x, y - j, k === 3 || k === 4 ? (j > 2 && j < 5 ? "#149078" : "#ffc62e") : (j + k) % 4 === 0 ? "#fff8c8" : lit ? "#ffc62e" : "#de9614");
      px(x, y, "#6a3604");
      const s = [2, 4, 5, 5, 4, 2, 1, 1][k];
      for (let j = 1; j <= s; j++) px(x, y + j, j === s ? "#a86208" : k < 2 ? "#ffe468" : "#ffc62e");
      if (k === 2 || k === 3) px(x, y + 2, "#800a4e");
    }
    // 腰帯
    part(() => poly([[57, 26], [107, 26], [110, 41], [54, 41]], GOLD, 0.6, 0.4, 4), "#4a2002");
    line(56, 29, 108, 29, "#a86208"); line(55, 38, 109, 38, "#a86208");
    for (let x = 60; x <= 104; x += 11) {
      poly([[x, 30], [x + 4, 34], [x, 37], [x - 4, 34]], "#c8203c");
      px(x - 1, 32, "#ffaed2"); box(x + 5, 33, 2, 2, "#149078");
    }
    // 帯の結びと垂れ
    const s = Math.sin(t * 2) * 3;
    part(() => poly([[95, 37], [103, 38], [113 + s, 72], [108 + s, 68], [101 + s, 74]], TEAL, 0.55, 0.4, 3));
    part(() => poly([[91, 37], [98, 39], [97 + s * 0.6, 66], [93 + s * 0.6, 61], [87 + s * 0.6, 65]], TEAL, 0.45, 0.4, 3));
    part(() => { ell(86, 33, 9, 6, TEAL, 0.5); ell(104, 33, 9, 6, TEAL, -0.5); });
    part(() => ell(95, 36, 5.5, 5.5, TEAL));
    line(82, 31, 90, 35, "#0c6456"); line(108, 31, 100, 35, "#0c6456");
    outline();
    // 回転の風
    const o = Math.sin(t * 2) * 2;
    curve([[18 + o, 90], [13 + o, 104], [15 + o, 116]], "#ff9cc8", 2);
    curve([[146 - o, 88], [151 - o, 100], [149 - o, 110]], "#ff9cc8", 2);
    twinkle(f, 4, 30, 40, "#ffe45c", 8);
    twinkle(f, 14, 137, 48, "#ffaed2", 7);
    twinkle(f, 10, 24, 66, "#ffaed2", 6);
    twinkle(f, 20, 132, 25, "#ffe45c", 7);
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
return bolivian_pollera_skirt_hi;
},
function(){
const greek_frappe_tall_foam_hi = (() => {
  // 背高グラスに分厚い茶泡のギリシャ珈琲　12fps・48コマ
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

  const COFFEE = M(["#1c0806", "#36130a", "#551f0c", "#773010", "#9c461a", "#be662a"], (x, y) => (noise(x * 0.09, y * 0.06) - 0.5) * 0.22);
  const FOAM = M(["#8c5220", "#b87834", "#d89c50", "#eebc70", "#fad696", "#ffeabc", "#fff8e2"], (x, y) => (noise(x * 0.33, y * 0.33) - 0.5) * 0.16 + (hash(x, y) > 0.94 ? 0.12 : hash(x, y) < 0.05 ? -0.1 : 0));
  const ICE = M(["#7a3c20", "#a4623c", "#cc9470", "#e8c4a8", "#fbeade", "#ffffff"], null, 1);
  const GLASS = M(["#5c84ac", "#8cb2d4", "#bcdaf0", "#e4f4ff", "#ffffff"]);
  const STRAW = M(["#08382c", "#0e6048", "#1a9268", "#3cc890", "#a0f4c8"], null, 1);
  const CORK = M(["#5a3214", "#8a5428", "#b47c40", "#d8a662", "#f0c888"], TX.felt);
  memo = [];
  loop = 24;
  const CX = 82;
  const inner = y => 33 - Math.max(0, y - 34) * 0.085;

  function glassBack() {
    // コースター
    part(() => ell(CX, 141, 40, 9, M(["#3c1e0c", "#5a3214", "#8a5428"], TX.felt)));
    part(() => ell(CX, 138, 40, 9, CORK), "#3c1e0c");
    arc(CX, 138, 32, 6.5, 0, TAU, "#8a5428");
    part(() => poly([[44, 32], [120, 32], [110, 136], [104, 141], [60, 141], [54, 136]], GLASS, 0.62, 0.3, 4), "#2c4c74", false);
    // 底の厚み
    ell(CX, 135, 27, 5, "#8cb2d4");
    ell(CX, 134, 25, 4, "#e4f4ff");
  }
  function cube(x, y, s, a) {
    const c = Math.cos(a), n = Math.sin(a);
    const P = (u, v) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s];
    part(() => {
      poly([P(-10, -6), P(5, -8), P(6, 7), P(-9, 9)], ICE, 0.58, 0.45, 3);
      poly([P(-10, -6), P(-5, -11), P(10, -13), P(5, -8)], ICE, 0.82, 0.2, 2);
      poly([P(5, -8), P(10, -13), P(11, 2), P(6, 7)], ICE, 0.38, 0.2, 2);
    }, "#5a2410", false);
    line(...P(-8, -4), ...P(3, -6), "#ffffff");
    line(...P(-8, -3), ...P(-7, 5), "#fbeade");
    box(...P(-1, 0), 3, 2, "#cc9470");
  }

  function scene(f, t) {
    keep("back", glassBack, 0, 0, undefined, false);
    const lvl = x => 86 + Math.sin(x * 0.16 + t * 2) * 1.8;
    area(48, 82, 116, 133, COFFEE, (x, y) => {
      const w = inner(y), u = (x - CX) / w;
      const bottom = 130 + Math.sqrt(Math.max(0, 1 - u * u)) * 5 - 3;
      if (Math.abs(u) > 1 || y < lvl(x) || y > bottom) return null;
      return 0.56 - u * 0.2 - Math.pow(Math.abs(u), 3) * 0.3 + (y < lvl(x) + 7 ? 0.3 - (y - lvl(x)) * 0.035 : 0) - (y - 90) * 0.002;
    });
    const bob = k => Math.sin(t * 2 + k) * 1.6;
    cube(68, 101 + bob(0), 1, -0.22);
    cube(96, 108 + bob(2), 0.95, 0.3);
    cube(75, 120 + bob(4), 0.85, 0.1);
    // 沈んでいく細かい泡
    for (let i = 0; i < 12; i++) {
      const y = 128 - ((f * 1.5 + i * 9) % 36);
      px(56 + (i * 17) % 52, y, "#e8c4a8");
      px(56 + (i * 17) % 52, y + 1, "#9c461a");
    }
    // ストロー
    keep("straw", () => cap(91, 90, 111, 18, 4, 4, STRAW), 0, 0, "#052a20");
    for (let i = 0; i < 5; i++) line(104 + i * 1.3, 40 - i * 4.8, 110 + i * 1.3, 43 - i * 4.8, "#ffffff");
    // 泡の層
    area(46, 34, 118, 92, FOAM, (x, y) => {
      const w = inner(y), u = (x - CX) / w;
      if (Math.abs(u) > 1 || y >= lvl(x)) return null;
      const d = lvl(x) - y;
      return 0.7 - u * 0.17 - Math.pow(Math.abs(u), 4) * 0.26 - (d < 7 ? (7 - d) * 0.045 : 0);
    });
    for (let i = 0; i < 46; i++) {
      const y = 38 + hash(i, 5) * 42, w = inner(y) - 4;
      const x = CX + (hash(i, 9) * 2 - 1) * w, r = 0.8 + hash(i, 2) * 2.2;
      const pop = (i + Math.floor(f / 2)) % 12 === 0;
      ell(x, y, r, r, pop ? "#fff8e2" : "#b87834");
      ell(x - 0.4, y - 0.4, r * 0.55, r * 0.55, pop ? "#ffffff" : "#eebc70");
    }
    // 盛り上がる泡の縁
    const wob = Math.sin(t * 2);
    part(() => {
      const bumps = [[55, 33, 11], [70, 27, 14], [90, 25, 15], [107, 32, 12], [81, 33, 16]];
      bumps.forEach(([x, y, r], i) => {
        const b = Math.sin(t * 2 + i * 1.3) * 1.3;
        ell(x, y + b, r + wob * 0.4 * (i % 2 ? 1 : -1), r * 0.72 - wob * 0.5, FOAM);
      });
      area(46, 32, 118, 40, FOAM, x => (x >= 48 && x <= 116 ? 0.68 - (x - CX) / 130 : null));
    }, "#70401a");
    for (const [x, y, r] of [[64, 24, 2.2], [84, 18, 3], [97, 24, 2], [74, 33, 1.6], [106, 34, 1.8], [54, 34, 1.4]]) {
      ell(x, y + wob, r, r, "#d89c50");
      ell(x - 0.6, y - 0.6 + wob, r * 0.55, r * 0.55, "#fff8e2");
    }
    // ガラスの縁と反射
    line(44, 40, 54, 134, "#e4f4ff", 2);
    line(120, 40, 110, 134, "#8cb2d4", 2);
    line(51, 46, 58, 118, "#ffffff", 3);
    line(58, 124, 59, 130, "#ffffff", 3);
    line(110, 48, 104, 112, "#fff4dc", 2);
    arc(CX, 40, 37, 6, 0.15, 2.99, "#e4f4ff", 2);
    arc(CX, 135, 27, 6, 0.2, 2.94, "#ffffff");
    // 水滴
    for (const [x, y] of [[50, 66], [57, 92], [112, 74], [55, 111], [106, 123], [115, 55], [64, 80]]) {
      ell(x, y, 1.8, 2.4, "#bcdaf0"); px(x - 1, y - 1, "#ffffff"); px(x + 1, y + 2, "#5c84ac");
    }
    const d = f / 24;
    const yy = 58 + d * d * 72;
    part(() => { ell(109 - d * 5, yy, 2.4, 3.2, GLASS); }, "#3c5c84", false);
    px(108 - d * 5, yy - 1, "#ffffff");
    outline();
    twinkle(f, 6, 68, 100, "#d8edfc", 7, null);
    twinkle(f, 11, 98, 110, "#d8edfc", 6, null);
    twinkle(f, 14, 38, 24, "#ffe45c", 7);
    twinkle(f, 19, 131, 58, "#bcdaf0", 6);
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
return greek_frappe_tall_foam_hi;
},
function(){
const tin_windup_ferris_wheel_hi = (() => {
  // ぜんまいで色ゴンドラが回る観覧車玩具　12fps・48コマ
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

  const TIN = M(["#6a3a04", "#a86a08", "#dc9c12", "#ffc82c", "#ffe468", "#fff6b8"], null, 1);
  const SIL = M(["#3a3e62", "#646c92", "#9ca6c4", "#d0d8ea", "#ffffff"], TX.brush, 1);
  const BASE = M(["#4a0a1e", "#86122a", "#c02034", "#ea4446", "#ff8476"], TX.soft, 1);
  const CARS = [
    M(["#6a0a24", "#a8142e", "#e02c40", "#ff6462", "#ffb4a4"], null, 1),
    M(["#084028", "#107040", "#22a454", "#56d674", "#c0f8b8"], null, 1),
    M(["#0c1c68", "#1838a4", "#2c66d8", "#58a0ff", "#c4e6ff"], null, 1)
  ];
  const CX = 82, CY = 67, R = 45;

  function stand() {
    part(() => { cap(CX, CY, 46, 136, 4.5, 5.5, TIN); cap(CX, CY, 118, 136, 4.5, 5.5, TIN); });
    part(() => cap(57, 116, 107, 116, 3, 3, TIN));
    part(() => { cap(58, 115, 100, 92, 1.8, 1.8, TIN); });
    part(() => { cap(106, 115, 64, 92, 1.8, 1.8, TIN); });
    part(() => poly([[28, 136], [136, 136], [144, 150], [20, 150]], BASE, 0.56, 0.35, 4));
    line(31, 140, 133, 140, "#ffc82c", 2);
    line(30, 146, 135, 146, "#86122a");
    for (let x = 34; x <= 130; x += 12) {
      poly([[x, 141], [x + 3, 143], [x, 146], [x - 3, 143]], "#ffe468");
    }
    for (const x of [58, 116]) part(() => ell(x, 116, 2.6, 2.6, SIL));
  }
  function gondola(x, y, m) {
    // 吊り金具
    line(x, y, x - 9, y + 10, "#9ca6c4", 2);
    line(x, y, x + 9, y + 10, "#646c92", 2);
    part(() => poly([[x - 14, y + 11], [x - 8, y + 6], [x + 8, y + 6], [x + 14, y + 11]], m, 0.72, 0.4, 2.5));
    part(() => poly([[x - 11, y + 12], [x + 11, y + 12], [x + 9, y + 25], [x + 5, y + 28], [x - 5, y + 28], [x - 9, y + 25]], m, 0.5, 0.5, 3));
    for (const wx of [x - 8, x + 2]) {
      box(wx, y + 13, 7, 7, "#3a2448");
      box(wx + 1, y + 14, 5, 5, "#fff0bc");
      box(wx + 1, y + 14, 2, 2, "#ffffff");
      box(wx + 1, y + 18, 5, 1, "#ffc870");
    }
    line(x - 10, y + 22, x + 10, y + 22, "#ffe468");
    line(x - 12, y + 11, x + 12, y + 11, "#fff6e0");
    part(() => ell(x, y, 2.6, 2.6, SIL));
  }
  function key(t) {
    const w = Math.abs(Math.cos(t * 2));
    part(() => cap(114, 126, 136, 118, 2.4, 2.4, SIL));
    part(() => {
      ell(139, 117 - 6 * w - 1, 5.5, 2 + 5 * w, TIN);
      ell(139, 117 + 6 * w + 1, 5.5, 2 + 5 * w, TIN);
    });
    if (w > 0.45) { ell(139, 117 - 6 * w - 1, 2, 2 * w, "#6a3a04"); ell(139, 117 + 6 * w + 1, 2, 2 * w, "#6a3a04"); }
    part(() => ell(139, 117, 3.2, 3.2, TIN));
  }

  function scene(f, t) {
    keep("stand", stand, 0, 0, undefined, false);
    key(t);
    const rot = f / 48 * Math.PI;
    const pt = i => [CX + Math.cos(rot + i * Math.PI / 3) * R, CY + Math.sin(rot + i * Math.PI / 3) * R];
    part(() => {
      for (let i = 0; i < 6; i++) {
        const a = pt(i), b = pt(i + 1);
        const c = pt(i + 0.5);
        line(CX, CY, a[0], a[1], "#d0d8ea", 3);
        line(CX, CY, CX + (c[0] - CX) * 0.66, CY + (c[1] - CY) * 0.66, "#9ca6c4", 1);
        line(a[0], a[1], b[0], b[1], "#d0d8ea", 4);
        line(a[0], a[1] - 1, b[0], b[1] - 1, "#ffffff", 1);
        const a2 = [CX + (a[0] - CX) * 0.58, CY + (a[1] - CY) * 0.58], b2 = [CX + (b[0] - CX) * 0.58, CY + (b[1] - CY) * 0.58];
        line(a2[0], a2[1], b2[0], b2[1], "#9ca6c4", 3);
        const l = [CX + (a[0] - CX) * 0.58, CY + (a[1] - CY) * 0.58];
        line(l[0], l[1], b[0], b[1], "#8c94b4", 1);
      }
    }, "#2a2c4c", false);
    part(() => ell(CX, CY, 12, 12, TIN), "#4a2602");
    arc(CX, CY, 8.5, 8.5, 0, TAU, "#a86a08");
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3 + 0.5;
      ell(CX + Math.cos(a) * 9.8, CY + Math.sin(a) * 9.8, 1.2, 1.2, "#fff6b8");
    }
    part(() => ell(CX, CY, 4.5, 4.5, BASE));
    box(CX - 3, CY - 3, 2, 2, "#ffd0c4");
    for (let i = 0; i < 6; i++) {
      const q = pt(i);
      gondola(Math.round(q[0]), Math.round(q[1]), CARS[i % 3]);
    }
    outline();
    twinkle(f, 5, 20, 24, "#ffe45c", 8);
    twinkle(f, 17, 146, 36, "#c4e6ff", 7);
    twinkle(f, 29, 18, 108, "#ffb4a4", 6);
    twinkle(f, 41, 136, 92, "#ffe45c", 6);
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
return tin_windup_ferris_wheel_hi;
},
function(){
const felt_mushroom_garland_hi = (() => {
  // 赤白水玉のフェルト茸が連なる飾り　12fps・48コマ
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
  const RED = M(["#54061a", "#8a0e24", "#bc1c2e", "#e6343a", "#ff5e50", "#ff927a"], TX.felt);
  const CREAM = M(["#9a7456", "#c4a07c", "#e2c8a2", "#f4e4c4", "#fff6e2", "#ffffff"], TX.felt);
  const LEAF = M(["#0c3a22", "#16582c", "#24803a", "#46aa48", "#7cd058", "#b8ee80"], TX.felt);
  const BEAD = M(["#5a2e10", "#8a4c1c", "#b87434", "#e0a45a", "#ffd494"], TX.wood, 1);
  const TWINE = M(["#6a4418", "#96682c", "#c49850", "#eac880"], TX.soft);

  function leaf(x, y, a, len) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
    const w = len * 0.34;
    part(() => poly([P(0, 0), P(len * 0.2, -w * 0.82), P(len * 0.48, -w), P(len * 0.76, -w * 0.66), P(len, 0), P(len * 0.76, w * 0.66), P(len * 0.48, w), P(len * 0.2, w * 0.82)], LEAF, 0.54, 0.4, 4), "#08281a");
    for (let u = 3; u < len - 4; u += 4) {
      line(...P(u, 0), ...P(u + 2, 0), "#d4f8a0");
    }
    for (let k = 1; k < 4; k++) {
      line(...P(len * k / 4.4, 0), ...P(len * k / 4.4 + 4, -w * 0.55), "#16582c");
      line(...P(len * k / 4.4, 0), ...P(len * k / 4.4 + 4, w * 0.55), "#16582c");
    }
  }
  function mushroom(x, y, k, shut) {
    // 軸
    part(() => poly([[x - 9, y + 4], [x + 9, y + 4], [x + 11, y + 20], [x + 9, y + 28], [x + 3, y + 30], [x - 3, y + 30], [x - 9, y + 28], [x - 11, y + 20]], CREAM, 0.6, 0.45, 6), "#5a3418");
    // ひだ
    part(() => ell(x, y + 5, 19, 5, CREAM), "#5a3418", false);
    for (let i = -16; i <= 16; i += 4) line(x + i * 0.5, y + 6, x + i, y + 8 - Math.abs(i) * 0.14, "#9a7456");
    // かさ
    const R = 22;
    part(() => area(x - R - 1, y - 22, x + R + 1, y + 7, RED, (i, j) => {
      const u = (i - x) / R, v = (j - (y + 2)) / 23;
      const low = j > y + 2 ? (j - y - 2) / 5.5 : 0;
      if (u * u + v * v > 1 || u * u + low * low > 1) return null;
      return 0.64 - u * 0.3 - (v + 0.45) * 0.55 - (u * u + v * v > 0.82 ? 0.1 : 0);
    }), "#3a0412");
    const spots = k === 1 ? [[-12, -8, 4.2, 3.6], [4, -15, 4.8, 3.6], [13, -4, 3.6, 3.4], [-1, -3, 3, 2.8], [-17, 1, 2.2, 2.6]]
      : k === 0 ? [[-10, -13, 4.4, 3.4], [8, -10, 4.2, 3.8], [-15, -2, 3, 3], [1, -2, 2.6, 2.4], [17, 0, 2.2, 2.8]]
        : [[-3, -15, 4.6, 3.4], [-14, -4, 3.6, 3.6], [11, -9, 4, 3.6], [3, -4, 2.8, 2.6], [17, 1, 2, 2.6]];
    for (const [dx, dy, rx, ry] of spots) {
      ell(x + dx + 0.8, y + dy + 1.2, rx, ry, "#8a0e24");
      ell(x + dx, y + dy, rx, ry, CREAM);
    }
    // 縫い目
    for (let i = -18; i <= 18; i += 5) line(x + i, y + 5 - (i * i) / 130, x + i + 2, y + 5 - ((i + 2) * (i + 2)) / 130, "#ffd8c4");
    // 顔
    for (const ex of [x - 5, x + 5]) {
      if (shut) { line(ex - 2, y + 16, ex, y + 17, "#3a1c14"); line(ex, y + 17, ex + 2, y + 16, "#3a1c14"); }
      else { ell(ex, y + 16, 1.8, 2.4, "#2a1014"); box(ex - 1, y + 14, 1, 2, "#ffffff"); }
    }
    curve([[x - 2.5, y + 20], [x, y + 22.5], [x + 2.5, y + 20]], "#8c2440", 1);
    ell(x - 8, y + 21, 2.4, 1.5, "#ff9aa0"); ell(x + 8, y + 21, 2.4, 1.5, "#ff9aa0");
  }

  function scene(f, t) {
    const rope = x => 24 + Math.sin((x - 10) / 144 * Math.PI) * 24 + Math.sin(x * 0.085 - t) * 3.6;
    const pts = [];
    for (let x = 17; x <= 147; x += 5) pts.push([x, rope(x)]);
    pts.push([147, rope(147)]);
    part(() => path(pts, "#c49850", 3), "#4a2c0c");
    for (let x = 19; x < 145; x += 4) {
      const y = rope(x);
      line(x, y - 1, x + 2, y + 1, "#8a5c24");
      px(x + 3, y - 1, "#f4d898");
    }
    // 端の輪と房
    for (const x of [18, 146]) {
      const y = rope(x), s = Math.sin(t + x) * 2;
      part(() => { for (let i = -2; i <= 2; i++) line(x + i * 0.6, y + 4, x + i * 2 + s, y + 18 - Math.abs(i), "#d8ac64", 1); }, "#5a3810");
      part(() => ell(x, y, 5, 5, BEAD), "#3a1c06");
    }
    // 緑の葉
    [[29, -1], [59, 1], [105, -1], [135, 1]].forEach(([x, d], i) => {
      const y = rope(x) + 1, sw = Math.sin(t + i * 1.7) * 0.16;
      leaf(x, y, Math.PI / 2 + d * 0.62 + sw, 23);
      leaf(x, y, Math.PI / 2 - d * 0.42 + sw, 18);
      part(() => ell(x, y + 1, 4, 4, BEAD), "#3a1c06");
    });
    // 三つの茸
    [[38, 26, 0], [82, 42, 1], [126, 26, 2]].forEach(([bx, len, i]) => {
      const sw = Math.sin(t - i * 1.3) * 4.5;
      const ty = rope(bx);
      const x = Math.round(bx + sw), y = Math.round(ty + len + 18);
      part(() => curve([[bx, ty], [bx + sw * 0.35, ty + (y - ty) * 0.45], [x, y - 20]], "#c49850", 2), "#4a2c0c", false);
      const shut = (f + i * 13) % 48 > 44, hy = Math.round(ty + len + 18);
      const by = [88, 110, 88][i];
      keep("m" + i + shut, () => mushroom(bx, by, i, shut), x - bx, hy - by);
      part(() => ell(x, y - 22, 3.6, 3.2, BEAD), "#3a1c06");
      part(() => ell(bx, ty, 2.6, 2.6, TWINE), "#4a2c0c", false);
    });
    // 揺れる木の実
    for (const x of [60, 104]) {
      const sw = Math.sin(t + x) * 3, y = rope(x);
      line(x, y, x + sw, y + 62, "#96682c");
      part(() => ell(x + sw * 0.5, y + 34, 3.4, 4.4, BEAD), "#3a1c06");
      part(() => ell(x + sw, y + 66, 6, 6, RED), "#3a0412");
      ell(x + sw - 2, y + 64, 1.6, 1.4, "#ffc4b0");
    }
    outline();
    twinkle(f, 8, 24, 130, "#ffe45c", 7);
    twinkle(f, 20, 141, 130, "#b8ee80", 7);
    twinkle(f, 32, 82, 24, "#ffe45c", 6);
    twinkle(f, 44, 104, 140, "#ffd494", 6);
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
return felt_mushroom_garland_hi;
},
function(){
const raw_sea_salt_pyramid_hi = (() => {
  // 中空のピラミッド形に育った海塩結晶　12fps・48コマ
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

  const grain = (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.18 + (hash(x, y) > 0.95 ? 0.2 : hash(x, y) < 0.04 ? -0.14 : 0);
  const TOP = M(["#8ca8d0", "#acc6e4", "#cadef2", "#e2f0fc", "#f4fbff", "#ffffff"], grain, 1);
  const LEFT = M(["#6482b4", "#86a4d0", "#a8c4e6", "#c8def4", "#e4f2ff"], grain);
  const RIGHT = M(["#38487c", "#4c6298", "#6680b4", "#84a0cc", "#a4bee0"], grain);
  const PIT = M(["#2c3868", "#425688", "#5c76a8", "#809cc8", "#a8c2e4"], grain);
  const SLATE = M(["#16182c", "#22263e", "#323854", "#464e6c"], TX.stone);
  const INK = "#232c58";

  function crystal(cx, cy, w, n, rise) {
    const hk = 0.5, step = w / (n + 1.5);
    for (let k = 0; k < n; k++) {
      const a = w - k * step, b = a * hk, y = cy - k * rise;
      part(() => {
        poly([[cx - a, y], [cx, y + b], [cx, y + b + rise], [cx - a, y + rise]], LEFT, 0.6, 0.3, 1.6);
        poly([[cx, y + b], [cx + a, y], [cx + a, y + rise], [cx, y + b + rise]], RIGHT, 0.5, 0.35, 1.6);
        poly([[cx - a, y], [cx, y - b], [cx + a, y], [cx, y + b]], TOP, 0.66 + k * 0.04, 0.3, 2);
      }, INK);
      line(cx - a + 1, y, cx, y + b - 1, "#ffffff");
      line(cx, y + b, cx + a - 1, y, "#cadef2");
      // 段差の欠け
      for (let i = 0; i < 5; i++) {
        const u = hash(k + i * 7, w) * 0.8 + 0.1;
        const x = cx - a + a * u * 2, yy = y + b * (1 - Math.abs(u * 2 - 1)) + rise * 0.45;
        box(x, yy, 3, 1, u < 0.5 ? "#e4f2ff" : "#84a0cc");
        box(x, yy + 1, 3, 1, u < 0.5 ? "#86a4d0" : "#4c6298");
      }
    }
    // 中空の階段くぼみ
    let a = w - n * step + step * 0.55;
    const y = cy - (n - 1) * rise;
    for (let k = 0; k < 3 && a > 3; k++) {
      const b = a * hk, o = k * rise * 0.55;
      const d = (p) => p;
      poly([[cx - a, y + o], [cx, y - b + o], [cx + a, y + o], [cx, y + b + o]].map(d), PIT, 0.68 - k * 0.24, 0.2, 0);
      line(cx - a, y + o, cx, y - b + o, "#425688");
      line(cx, y - b + o, cx + a, y + o, "#2c3868");
      line(cx - a, y + o, cx, y + b + o, "#ffffff");
      line(cx, y + b + o, cx + a, y + o, "#e2f0fc");
      a -= step * 0.6;
    }
  }
  function tray() {
    part(() => ell(82, 126, 68, 24, SLATE), "#080a16");
    part(() => ell(82, 121, 68, 24, SLATE), "#080a16");
    arc(82, 121, 62, 20, 0, TAU, "#565e80");
    arc(82, 122, 62, 20, 0.1, 3.0, "#16182c");
    for (let i = 0; i < 70; i++) {
      const a = hash(i, 1) * TAU, r = Math.sqrt(hash(i, 2)) * 0.88;
      const x = 82 + Math.cos(a) * r * 66, y = 121 + Math.sin(a) * r * 22;
      box(x, y, hash(i, 3) > 0.7 ? 3 : 2, 2, i % 3 ? "#cadef2" : "#ffffff");
      box(x, y + 2, 2, 1, "#86a4d0");
    }
  }
  function grainBit(x, y, s) {
    part(() => {
      poly([[x - s, y], [x, y - s * 0.7], [x + s, y], [x, y + s * 0.6]], TOP, 0.8, 0.3, 1);
      poly([[x - s, y], [x, y + s * 0.6], [x, y + s * 1.2], [x - s, y + s * 0.6]], LEFT, 0.6, 0.2, 0);
      poly([[x, y + s * 0.6], [x + s, y], [x + s, y + s * 0.6], [x, y + s * 1.2]], RIGHT, 0.55, 0.2, 0);
    }, INK);
  }

  function scene(f, t) {
    keep("tray", tray, 0, 0, undefined, false);
    keep("big", () => crystal(82, 72, 47, 5, 9), 0, Math.sin(t) * 2, INK, true);
    keep("left", () => crystal(45, 113, 27, 4, 7), 0, Math.sin(t + 2.1) * 2, INK, true);
    keep("right", () => crystal(120, 115, 25, 4, 6.5), 0, Math.sin(t + 4.2) * 2, INK, true);
    grainBit(81, 133, 7);
    grainBit(22, 122, 4);
    grainBit(143, 124, 4.5);
    // 結晶を横切る光の帯
    const g = f * 6 - 40;
    for (let y = 16; y < 138; y++) {
      for (let d = 0; d < 6; d++) {
        const x = Math.round(g + (138 - y) * 0.5) + d;
        if (x < 4 || x > 158) continue;
        const i = y * S + x, c = main[i];
        if (!c) continue;
        const r = c & 255, b = (c >> 16) & 255;
        if (b > 180 && r > 90) main[i] = mix(c, "#ffffff", d < 2 || d > 3 ? 0.45 : 0.9);
      }
    }
    outline();
    twinkle(f, 0, 48, 45, "#9fe4ff", 9);
    twinkle(f, 10, 126, 34, "#ffe45c", 8);
    twinkle(f, 20, 24, 90, "#9fe4ff", 7);
    twinkle(f, 30, 140, 92, "#ffe45c", 7);
    twinkle(f, 38, 88, 22, "#d8f4ff", 8);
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
return raw_sea_salt_pyramid_hi;
},
function(){
const bungee_trampoline_rig_hi = (() => {
  // ゴム紐で高く跳ぶバンジー跳躍台　12fps・48コマ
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

  const POLE = M(["#333a62", "#586290", "#8c98bc", "#c6d0e6", "#ffffff"], TX.brush, 1);
  const BLUE = M(["#0a1854", "#123088", "#1c52bc", "#2e7ce4", "#58acfa", "#aee0ff"], TX.cloth, 1);
  const MAT = M(["#0c0c1a", "#16162a", "#24243e", "#343454", "#4a4a70"], (x, y) => ((x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? 0.16 : -0.04));
  const SKIN = M(["#a85a50", "#d8887a", "#f8b498", "#ffd4ba", "#ffede0"], TX.skin);
  const SHIRT = M(["#0a5244", "#128064", "#22ac84", "#52d8a6", "#b4f8da"], TX.cloth);
  const HELM = M(["#6a0a1c", "#a8142a", "#e22e3c", "#ff6460", "#ffc0b0"], null, 1);
  const PANTS = M(["#2a1c5c", "#423094", "#644cc4", "#927cec", "#c8baff"], TX.cloth);
  const RED = M(["#6a0a1c", "#b01830", "#ee3a44", "#ff807a", "#ffd4cc"], null, 1);

  function frameBack() {
    // 脚
    for (const [x0, x1] of [[40, 34], [124, 130], [82, 82]]) {
      part(() => cap(x0, 134, x1, 150, 3, 3, POLE));
      part(() => ell(x1, 151, 5, 2.6, MAT));
    }
    part(() => ell(82, 134, 63, 17, BLUE), "#040a30");
    part(() => ell(82, 128, 63, 17, BLUE), "#040a30");
    // パッドの区切り
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8 + 0.1;
      line(82 + Math.cos(a) * 49, 128 + Math.sin(a) * 12, 82 + Math.cos(a) * 62, 128 + Math.sin(a) * 16.4, "#0a1854", 2);
      const b = a + 0.19;
      box(82 + Math.cos(b) * 56 - 1, 128 + Math.sin(b) * 14.4 - 1, 3, 2, i % 2 ? "#ffd83c" : "#ffffff");
    }
    arc(82, 128, 60, 15.4, 3.4, 5.4, "#aee0ff");
    // ばね
    for (let i = 0; i < 30; i++) {
      const a = i * TAU / 30;
      line(82 + Math.cos(a) * 48, 128 + Math.sin(a) * 11.6, 82 + Math.cos(a) * 41, 128 + Math.sin(a) * 9.4, i % 2 ? "#c6d0e6" : "#8c98bc", 2);
    }
  }
  function poles() {
    for (const [x, sgn] of [[21, 1], [143, -1]]) {
      part(() => cap(x, 24, x, 130, 3.6, 4.4, POLE));
      for (let y = 44; y < 124; y += 26) part(() => slab(x - 6, y, 12, 6, 2, RED, 0.56, 0.4, 2));
      part(() => ell(x, 130, 7, 4, POLE));
      part(() => ell(x, 20, 7, 7, RED));
      ell(x - 2.5, 17, 2, 1.6, "#ffffff");
    }
  }
  function cord(x0, y0, x1, y1, wobble) {
    const n = 56, pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      pts.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI * 7) * wobble * Math.sin(u * Math.PI)]);
    }
    part(() => path(pts, "#ffc824", 4), "#6a3a02", false);
    for (let i = 1; i < n; i++) {
      px(pts[i][0], pts[i][1] - 1, "#fff0a0");
      if (i % 4 < 2) box(pts[i][0] - 1, pts[i][1], 2, 2, "#e89410");
    }
  }
  function child(y, up, jump) {
    const X = 82;
    const leg = up ? 6 : 0;
    // 脚と靴
    part(() => { cap(X - 6, y + 22, X - 10 - leg, y + 34, 4.6, 3.6, PANTS); cap(X + 6, y + 22, X + 10 + leg, y + 34, 4.6, 3.6, PANTS); });
    part(() => { ell(X - 11 - leg, y + 37, 6, 4.2, RED); ell(X + 11 + leg, y + 37, 6, 4.2, RED); });
    box(X - 16 - leg, y + 39, 11, 2, "#ffffff"); box(X + 6 + leg, y + 39, 11, 2, "#ffffff");
    // 胴
    part(() => poly([[X - 10, y + 3], [X + 10, y + 3], [X + 12, y + 20], [X + 8, y + 25], [X - 8, y + 25], [X - 12, y + 20]], SHIRT, 0.56, 0.5, 5));
    line(X - 7, y + 4, X - 3, y + 19, "#3a2460", 3); line(X + 7, y + 4, X + 3, y + 19, "#3a2460", 3);
    part(() => slab(X - 13, y + 18, 26, 7, 3, PANTS, 0.5, 0.4, 2));
    box(X - 3, y + 18, 7, 6, "#ffd83c"); box(X - 1, y + 20, 3, 2, "#8a5204");
    // 腕
    const hy = up ? y - 6 : y + 16;
    part(() => { cap(X - 9, y + 7, X - 20, hy, 3.8, 3, SKIN); cap(X + 9, y + 7, X + 20, hy, 3.8, 3, SKIN); });
    part(() => { ell(X - 20, hy, 3.8, 3.8, SKIN); ell(X + 20, hy, 3.8, 3.8, SKIN); });
    part(() => { cap(X - 9, y + 6, X - 13, y + (up ? 3 : 10), 4.6, 4, SHIRT); cap(X + 9, y + 6, X + 13, y + (up ? 3 : 10), 4.6, 4, SHIRT); });
    // 頭
    part(() => ell(X, y - 9, 14, 13, SKIN));
    part(() => { ell(X - 12, y - 7, 4, 6, M(["#3a1808", "#6a3414", "#a06028"])); ell(X + 12, y - 7, 4, 6, M(["#3a1808", "#6a3414", "#a06028"])); }, "#2a1004", false);
    part(() => area(X - 17, y - 27, X + 17, y - 11, HELM, (i, j) => {
      const u = (i - X) / 15.5, v = (j - (y - 12)) / 14;
      if (j > y - 12 || u * u + v * v > 1) return null;
      return 0.6 - u * 0.3 - (v + 0.5) * 0.6;
    }), "#3a0410");
    box(X - 15, y - 13, 31, 3, "#ffd4cc"); box(X - 15, y - 11, 31, 1, "#b01830");
    box(X - 2, y - 26, 5, 12, "#ffe45c"); box(X - 2, y - 26, 2, 12, "#fff6b8");
    for (const ex of [X - 5, X + 6]) {
      if (jump > 0.9) { line(ex - 2, y - 5, ex, y - 7, "#2a1014", 2); line(ex, y - 7, ex + 2, y - 5, "#2a1014", 2); }
      else { ell(ex, y - 6, 2, 2.6, "#2a1014"); box(ex - 1, y - 8, 2, 2, "#ffffff"); }
    }
    ell(X - 9, y - 2, 3, 1.8, "#ff8890"); ell(X + 9, y - 2, 3, 1.8, "#ff8890");
    if (up) { ell(X, y, 3, 2.6, "#8c2440"); box(X - 1, y + 1, 3, 1, "#ff7080"); }
    else curve([[X - 3, y - 1], [X, y + 1.5], [X + 3, y - 1]], "#8c2440", 1);
  }

  function scene(f, t) {
    const jump = 0.5 + 0.5 * Math.cos(t * 2);
    const y = Math.round(84 - jump * 38);
    const low = Math.max(0, 1 - jump * 3);
    keep("back", frameBack, 0, 0, undefined, false);
    part(() => ell(82, 128 + low * 4, 41, 9.4 + low, MAT), "#0a1854", false);
    if (low > 0.2) arc(82, 128 + low * 5, 22, 4, 0.2, 2.94, "#8c8cc0", 2);
    const sh = 1 - jump * 0.45;
    ell(82, 129 + low * 4, 17 * sh, 3.6 * sh, "#06060e");
    keep("poles", poles, 0, 0, undefined, false);
    const wob = jump * 2.2;
    cord(22, 25, 69, y + 21, wob);
    cord(142, 25, 95, y + 21, wob);
    // 旗
    const fl = Math.sin(t * 3) * 2.5;
    part(() => poly([[25, 29], [40, 33 + fl], [25, 40]], M(["#a86408", "#f0a814", "#ffd83c", "#fff4a8"]), 0.6, 0.4, 2));
    part(() => poly([[139, 29], [124, 33 - fl], [139, 40]], SHIRT, 0.6, 0.4, 2));
    child(y, jump > 0.55, jump);
    outline();
    if (jump < 0.55 && jump > 0.1) {
      const d = Math.sin(t * 2) < 0 ? 1 : -1;
      for (const x of [58, 106]) line(x, y + 14 - d * 12, x, y + 26 - d * 12, "#8c98bc", 2);
    }
    if (low > 0.4) { line(30, 114, 37, 119, "#8c98bc", 2); line(134, 114, 127, 119, "#8c98bc", 2); }
    twinkle(f, 2, 52, 24, "#ffe45c", 8);
    twinkle(f, 26, 114, 18, "#aee0ff", 7);
    twinkle(f, 40, 38, 74, "#ffe45c", 5);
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
return bungee_trampoline_rig_hi;
},
function(){
const electric_smart_bird_feeder_hi = (() => {
  // 小鳥を自動で撮るカメラ付き給餌機　12fps・48コマ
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

  const WHITE = M(["#7884ac", "#a8b4d4", "#ced8ee", "#e8eefa", "#fbfdff", "#ffffff"], TX.soft, 1);
  const ROOF = M(["#0e2a48", "#17446a", "#24628e", "#3886b2", "#62b2d4", "#b4e8f8"], TX.brush, 0.6);
  const WOOD = M(["#42200c", "#6a3814", "#945424", "#be783a", "#e4a860", "#ffd898"], TX.wood);
  const POST = M(["#42200c", "#6a3814", "#945424", "#be783a", "#e4a860"], TX.woodV);
  const LENS = M(["#060a22", "#0e1a4c", "#1a348c", "#2c60c8", "#62a8f8", "#d0f0ff"], null, 1);
  const RING = M(["#24283e", "#3c4262", "#5e668a", "#8c94b4", "#c4cade"], TX.brush, 1);
  const BACKB = M(["#7a4a28", "#a8703c", "#d09c58", "#ecc47c", "#fde4a8"], TX.feather);
  const BREAST = M(["#c09870", "#e4c498", "#f8e4bc", "#fff4dc", "#ffffff"], TX.feather);
  const HEAD = M(["#8a2410", "#c04018", "#ea6420", "#ff8e38", "#ffc070"], TX.feather);
  const WING = M(["#2c1810", "#4a2c1c", "#70482c", "#9a6c44", "#c4986c"], TX.feather);
  const BEAK = M(["#8a5204", "#d8900c", "#ffc828", "#fff0a0"], null, 1);

  function house() {
    part(() => cap(54, 122, 54, 150, 8, 9, POST));
    part(() => ell(54, 151, 20, 3.6, M(["#16582c", "#2c8a3a", "#66c050", "#aee878"], TX.felt)));
    part(() => poly([[22, 54], [54, 30], [88, 54], [88, 116], [22, 116]], WHITE, 0.66, 0.26, 4), "#343c64");
    box(82, 56, 4, 58, "#a8b4d4");
    for (let y = 64; y < 112; y += 12) { line(25, y, 80, y, "#ced8ee"); line(25, y + 1, 80, y + 1, "#ffffff"); }
    // 屋根
    part(() => poly([[11, 56], [54, 20], [100, 56], [93, 64], [54, 34], [18, 64]], ROOF, 0.56, 0.45, 3), "#06182c");
    for (let i = 1; i < 7; i++) {
      const u = i / 7;
      line(54 - 43 * u + 1, 20 + 36 * u + 1, 54 - 36 * u - 1, 34 + 30 * u - 1, "#0e2a48", 2);
      line(54 + 46 * u - 1, 20 + 36 * u + 1, 54 + 39 * u + 1, 34 + 30 * u - 1, "#0e2a48", 2);
    }
    line(14, 55, 53, 22, "#b4e8f8", 2);
    part(() => ell(54, 20, 4.6, 4.6, BEAK));
    // カメラ
    part(() => ell(52, 57, 17, 17, RING), "#10142a");
    part(() => ell(52, 57, 12.5, 12.5, LENS), "#05081c");
    arc(52, 57, 8, 8, 0, TAU, "#1a348c");
    ell(53, 58, 4.6, 4.6, "#060a22");
    ell(47, 52, 3.2, 2.6, "#ffffff", -0.6);
    ell(57, 63, 1.6, 1.4, "#62a8f8");
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.4; px(52 + Math.cos(a) * 14.6, 57 + Math.sin(a) * 14.6, "#10142a"); }
    // 種の窓
    part(() => slab(30, 79, 50, 28, 5, WHITE, 0.5, -0.2, 2), "#343c64", false);
    part(() => slab(33, 82, 44, 22, 3, M(["#1c0e18", "#3a2030", "#54304a"]), 0.4, -0.2, 0), "#24102a", false);
    for (let i = 0; i < 130; i++) {
      const x = 35 + hash(i, 4) * 40, y = 89 + hash(i, 8) * 14 - Math.sin((x - 33) / 44 * Math.PI) * 3;
      const c = ["#f8bc20", "#c8840c", "#ffe050", "#8a5a08", "#e8a820"][i % 5];
      ell(x, y, 2, 1.3, c, hash(i, i) * 3);
      if (i % 4 === 0) px(x, y - 1, "#fff6b0");
    }
    line(35, 84, 45, 84, "#8c94b4"); line(35, 84, 35, 94, "#8c94b4"); line(38, 87, 41, 87, "#c4cade");
    // トレイ
    part(() => poly([[16, 110], [92, 110], [86, 124], [22, 124]], WOOD, 0.58, 0.4, 4), "#28120a");
    line(19, 113, 89, 113, "#ffd898");
    for (let i = 0; i < 28; i++) {
      const x = 22 + hash(i, 21) * 62;
      ell(x, 108.5 - hash(i, 5) * 3, 2.2, 1.6, i % 2 ? "#f8bc20" : "#c8840c");
      px(x, 107 - hash(i, 5) * 3, "#fff0a0");
    }
    part(() => cap(86, 119, 145, 119, 3.6, 3.2, WOOD), "#28120a");
    part(() => ell(146, 119, 3, 4, WOOD), "#28120a");
  }
  function bird(f) {
    const peck = (f >= 8 && f < 13) || (f >= 19 && f < 24) ? 1 : 0;
    const hop = f >= 34 && f < 42 ? [3, 7, 9, 10, 9, 7, 4, 1][f - 34] : 0;
    const bx = 118 - peck * 4, by = 95 - hop;
    for (const x of [bx - 4, bx + 8]) {
      line(x, by + 12, x, 116 - hop, "#b8702c", 2);
      line(x - 4, 116 - hop, x + 4, 116 - hop, "#8a4c1c", 2);
    }
    const wag = Math.sin(f / 48 * TAU * 4) * 2;
    part(() => poly([[bx + 11, by - 2], [bx + 28, by - 17 + wag], [bx + 33, by - 14 + wag], [bx + 30, by - 9 + wag], [bx + 15, by + 8]], WING, 0.5, 0.45, 2.5));
    line(bx + 14, by, bx + 29, by - 13 + wag, "#c4986c");
    part(() => ell(bx + 2, by + 2, 17, 13.5, BACKB, -0.2));
    part(() => ell(bx - 3, by + 6, 11, 9, BREAST), "#c09870", false);
    const flap = hop > 2 ? (f % 4 < 2 ? -9 : 0) : 0;
    part(() => {
      ell(bx + 8, by + 1 + flap * 0.5, 11, 7, WING, 0.35 + flap * 0.07);
    });
    for (let i = 0; i < 3; i++) line(bx + 7 + i * 3, by + 1 + i * 2 + flap * 0.5, bx + 17 + i, by + 5 + i * 2 + flap * 0.3, i % 2 ? "#2c1810" : "#c4986c");
    const hx = bx - 8 - peck * 2, hy = by - 12 + peck * 8;
    part(() => ell(hx, hy, 12, 11.5, HEAD));
    part(() => ell(hx + 1, hy + 5, 6, 4, BREAST), "#c09870", false);
    part(() => poly([[hx - 10, hy - 3], [hx - 20, hy + 1 + peck * 3], [hx - 10, hy + 2]], BEAK, 0.75, 0.3, 1.5), "#4a2a02");
    part(() => poly([[hx - 10, hy + 2], [hx - 16, hy + 4 + peck * 2], [hx - 9, hy + 5]], BEAK, 0.45, 0.3, 1), "#4a2a02", false);
    ell(hx - 4, hy - 2, 2.8, 3.2, "#1c0c10");
    box(hx - 6, hy - 4, 2, 2, "#ffffff");
    ell(hx - 1, hy + 3, 2.6, 1.6, "#ff7a70");
    line(hx + 1, hy - 11, hx + 7, hy - 15, "#c04018", 2);
  }

  function scene(f, t) {
    keep("house", house, 0, 0, undefined, false);
    const g = (f % 16) < 9;
    part(() => ell(72, 42, 4, 4, g ? M(["#0c6a2c", "#22c04c", "#6cff7c", "#e4ffd4"]) : M(["#0a2e1c", "#14482a", "#24643a"])), "#24283e");
    if (g) {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        line(72 + Math.cos(a) * 7, 42 + Math.sin(a) * 7, 72 + Math.cos(a) * 9, 42 + Math.sin(a) * 9, "#4ce06a", 2);
      }
    }
    for (const [at, x, y] of [[0, 40, 93], [12, 63, 97], [24, 52, 90], [36, 70, 92]]) {
      const k = (f - at + 48) % 48;
      if (k < 8) spark(x, y, [2, 4, 5, 6, 5, 4, 3, 2][k], "#fff2a0", null);
    }
    bird(f);
    outline();
    // 通信の波
    const w = Math.floor(f / 4) % 4;
    for (let i = 0; i < 3; i++) if (i < w) arc(100, 38, 9 + i * 7, 9 + i * 7, -0.95, 0.05, "#3c94e4", 3);
    if (w > 0) ell(100, 38, 2.4, 2.4, "#3c94e4");
    twinkle(f, 4, 140, 58, "#ffe45c", 7);
    twinkle(f, 28, 22, 28, "#7cc4ff", 7);
    twinkle(f, 40, 136, 141, "#ffe45c", 6);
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
return electric_smart_bird_feeder_hi;
}
]);
