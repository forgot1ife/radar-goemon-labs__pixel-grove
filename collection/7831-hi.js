window.pixelBatch("7831-hi",[
function(){
const butterfly_proboscis_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const FUZZ = M("#0c0912 #1a1522 #2c2536 #443a50 #655870 #8e8098", TX.fur);
  const EYE = M("#10070c #2a0f16 #4a1a20 #74302a #a85438 #e0965c", TX.none, 1.2);
  const GOLD = M("#4a2408 #7a420c #ae6a14 #d89420 #f4bc3c #ffe27c", TX.none, 0.8);
  const WING = M("#0a0812 #141022 #201a34 #322a4c #4c426c", TX.fur);
  const BLUE = M("#14306c #2060b4 #3898e4 #7cd0ff #d4f4ff", TX.none);
  const WHITE = M("#8a86a8 #c4c0dc #f0eefa #ffffff", TX.plain);
  const wing = layer(() => {
    const p = spline([[36, 84], [18, 66], [10, 44], [20, 30], [34, 40], [44, 62], [48, 82]], 6);
    poly(p, WING, { t: 0.7, gr: 0.3 });
    for (const v of [[[40, 80], [26, 60], [16, 40]], [[42, 78], [32, 58], [28, 38]], [[43, 76], [40, 60], [38, 50]]]) curve(v, "#6a5c8c", 1);
    for (const s of [[16, 44, 4, 6], [23, 37, 4, 5], [30, 45, 3, 4], [24, 56, 3, 5]]) ell(s[0], s[1], s[2], s[3], BLUE, { a: -0.5 });
    for (const s of [[14, 54], [19, 63], [26, 71], [33, 78]]) ell(s[0], s[1], 1.8, 1.8, WHITE);
  });
  const thorax = layer(() => {
    ell(38, 100, 27, 24, FUZZ, { a: -0.4 });
    for (let i = 0; i < 170; i++) {
      const t = i * 2.39996, r = Math.sqrt((i + 0.5) / 170);
      const x = 38 + Math.cos(t) * r * 27, y = 100 + Math.sin(t) * r * 23;
      seg(x, y, x + Math.cos(t) * r * 4 - 1, y + Math.sin(t) * r * 3 + 2, y < 96 && x < 46 ? "#8e7ea4" : y > 108 ? "#181220" : "#4a3e58", 1);
    }
  });
  const legs = layer(() => {
    tube([[46, 114], [52, 132], [46, 146], [52, 151]], 3.4, 1.8, FUZZ, 0.14);
    tube([[30, 116], [24, 132], [28, 146], [22, 151]], 3.4, 1.8, FUZZ, 0.06);
  });
  const head = layer(() => {
    ell(68, 76, 26, 25, FUZZ, { add: 0.04 });
    for (let i = 0; i < 110; i++) {
      const t = i * 2.39996, r = Math.sqrt((i + 0.5) / 110);
      const x = 68 + Math.cos(t) * r * 26, y = 76 + Math.sin(t) * r * 25;
      seg(x, y, x + Math.cos(t) * r * 5, y + Math.sin(t) * r * 5 - 1, y < 72 ? "#7a6a8c" : "#3a3048", 1);
    }
  });
  const eye = layer(() => {
    ell(74, 72, 17, 18, EYE, { a: -0.3 });
    for (let y = 56; y <= 90; y++) {
      for (let x = 58; x <= 91; x++) {
        const row = Math.floor(y / 4), cx = (x + (row & 1) * 2) % 5, cy = y % 4;
        const u = (x - 74) / 15, v = (y - 72) / 16;
        if (u * u + v * v < 0.92 && (cy === 0 || (cx === 0 && cy < 3))) {
          const i = y * N + x;
          if (g[i]) g[i] = mix(g[i], C("#14060a"), 0.45);
        }
      }
    }
    ell(68, 64, 5, 4, M("#c87858 #f4c49c #fff2e0 #ffffff"), { a: -0.5 });
    disc(80, 80, 2, "#ffb078");
    disc(64, 73, 1.2, "#ffe0c8");
  });
  const palp = layer(() => {
    tube(spline([[80, 92], [94, 96], [104, 90], [108, 82]], 6), 6, 2.4, FUZZ, 0.1);
    for (let i = 0; i < 26; i++) {
      const x = 82 + i, y = 95 - Math.max(0, i - 12) * 0.8;
      seg(x, y, x + 2, y + 4 + hash(i, 1) * 3, i % 2 ? "#5a4c6a" : "#8a7a9c", 1);
    }
  });
  function antenna(pts, sway) {
    const p = pts.map((q, i) => [q[0] + sway * i * i / 6, q[1]]);
    dyn(() => {
      const s = spline(p, 8);
      tube(s, 2.2, 1.6, FUZZ, 0.14);
      for (let i = 3; i < s.length - 3; i += 4) disc(s[i][0], s[i][1], 1, "#c89c5c");
      const e = s[s.length - 1], d = s[s.length - 4], ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
      ell(e[0] + Math.cos(ang) * 4, e[1] + Math.sin(ang) * 4, 8, 4.4, FUZZ, { a: ang, add: 0.16 });
      ell(e[0] + Math.cos(ang) * 8, e[1] + Math.sin(ang) * 8, 3.4, 3, GOLD, { a: ang });
    });
  }
  // 曲率を先へ行くほど強めて、ぜんまい巻きと直線を連続で行き来する
  function proboscis(u) {
    const pts = [[84, 92]], n = 56, len = 68;
    let ang = 0.76 + (1 - u) * 0.16, x = 84, y = 92;
    for (let i = 1; i <= n; i++) {
      const s = i / n;
      const coil = (1 - u) * (0.7 + 17 * s * s);
      const sag = u * 0.55 * (0.5 - s);
      ang += (coil + sag) / n;
      x += Math.cos(ang) * len / n;
      y += Math.sin(ang) * len / n;
      pts.push([x, y]);
    }
    dyn(() => {
      tube(pts, 4.8, 1.8, GOLD, 0.04);
      for (let i = 3; i < n - 2; i += 3) {
        const p = pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
        const r = 4.8 - 3 * i / n - 1;
        seg(p[0] - dy / L * r, p[1] + dx / L * r, p[0] + dy / L * r * 0.3, p[1] - dx / L * r * 0.3, "#8a5010", 1);
      }
    }, "#2a1206");
    return pts[n];
  }
  function ease(t) { return t * t * (3 - 2 * t); }
  function scene(f, a) {
    const u = f < 6 ? 0 : f < 22 ? ease((f - 6) / 16) : f < 30 ? 1 : f < 46 ? 1 - ease((f - 30) / 16) : 0;
    const sway = Math.sin(a) * 0.5;
    blit(wing);
    antenna([[64, 56], [58, 36], [48, 22], [36, 16]], sway);
    blit(legs);
    blit(thorax);
    blit(head);
    antenna([[78, 54], [88, 34], [104, 20], [122, 16]], -sway);
    blit(eye);
    const tip = proboscis(u);
    blit(palp);
    if (f >= 22 && f < 30) spark(tip[0] + 2, tip[1] + 2, 7 - Math.abs(f - 25) * 1.4, "#ffe27a");
    twinkle(f, 40, 68, 63, "#ffd8c0", 6);
    for (let i = 0; i < 6; i++) {
      const p = (f / 48 + i / 6) % 1;
      const x = 108 + hash(i, 3) * 26 + Math.sin(p * TAU + i) * 3, y = 70 - p * 34 + i * 3;
      if (p > 0.15 && p < 0.85) spark(x, y, Math.sin(p * Math.PI) * 3.4, i % 2 ? "#7cd0ff" : "#ffe27a");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return butterfly_proboscis_hi;
},
function(){
const herb_decoction_pot_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const CLAY = M("#2c1008 #4e1e0e #763016 #9e4a22 #c26c34 #e49c58", TX.clay, 0.35);
  const DEEP = M("#200a06 #3a150a #5a220f #7c3417", TX.clay);
  const BAMBOO = M("#4a3810 #7c6420 #ae9436 #d8c25c #f4e490 #fff8c4", TX.grainV, 0.6);
  const STRAW = M("#4a2e10 #7a541e #ac8034 #d4ac54 #f0d488", (x, y) => ((((x >> 2) + (y >> 2)) & 1) ? (x % 4 === 0 ? -0.2 : 0.07) : (y % 4 === 0 ? -0.22 : -0.04)));
  const PAPER = M("#b0a080 #dccda8 #f4ead0 #fffaec", TX.clay);
  const CORD = M("#6a1410 #a82a1c #d85434 #f89064", TX.none);
  const mat = layer(() => {
    ell(80, 141, 62, 14, STRAW, { add: -0.08 });
    ell(80, 138, 60, 12, STRAW, { add: 0.08 });
  });
  const spout = layer(() => {
    tube(spline([[113, 108], [128, 100], [134, 86], [143, 76]], 8), 11, 5.4, CLAY);
    ell(144, 75, 6, 3.6, CLAY, { a: 0.75, add: 0.14 });
    ell(144, 75, 3.6, 1.8, DEEP, { a: 0.75, add: -0.4 });
  });
  const body = layer(() => {
    ell(78, 135, 30, 6, DEEP);
    ell(78, 105, 47, 33, CLAY);
    for (let i = 0; i <= 90; i++) {
      const u = -1 + i / 45, x = Math.round(78 + u * 45), s = Math.sqrt(1 - u * u * 0.9);
      put(x, Math.round(93 + s * 8), C("#4a1c0c")); put(x, Math.round(94 + s * 8), C(u < 0 ? "#e8a864" : "#b05c2c"));
      put(x, Math.round(120 + s * 7), C("#5a220f")); put(x, Math.round(121 + s * 7), C(u < 0 ? "#d88c4c" : "#9e4a22"));
    }
    for (let k = -3; k <= 3; k++) {
      const x = 78 + k * 12, y = 113 + Math.round(7 * Math.sqrt(1 - (k / 4) ** 2));
      path([[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], "#5a220f", 1);
      put(x, y, C("#f0b470"));
    }
    curve([[42, 95], [48, 86], [60, 80]], "#f4c48c", 2);
  });
  const neck = layer(() => {
    ell(78, 79, 31, 9, CLAY, { add: -0.06 });
    ell(78, 76, 31, 8, CLAY, { add: 0.16 });
    ell(78, 76, 27, 6, DEEP);
  });
  const lid = layer(() => {
    area(48, 56, 108, 82, CLAY, (x, y) => {
      const u = (x - 78) / 28;
      if (Math.abs(u) > 1) return null;
      const top = 75 - 15 * Math.sqrt(1 - u * u), bot = 73 + 5 * Math.sqrt(1 - u * u);
      if (y < top || y > bot) return null;
      let t = 0.72 - 0.34 * (u + 0.35) ** 2 - (y - top) / 60;
      if (y > bot - 3) t += 0.14;
      return t;
    });
    ell(78, 59, 9, 5, DEEP, { add: 0.1 });
    ell(78, 55, 8, 6, CLAY, { add: 0.1 });
    disc(75, 52, 1.6, "#fcd8a0");
    disc(92, 68, 2.2, "#2c1008");
    disc(92.5, 68.5, 1, "#5a220f");
  });
  const handle = layer(() => {
    const p = spline([[44, 86], [34, 60], [44, 36], [78, 25], [112, 36], [122, 60], [112, 86]], 10);
    tube(p, 5.4, 5.4, BAMBOO);
    for (const i of [8, 20, 40, 52]) {
      const q = p[i], r = p[i + 1], dx = r[0] - q[0], dy = r[1] - q[1], L = Math.hypot(dx, dy) || 1;
      seg(q[0] - dy / L * 5, q[1] + dx / L * 5, q[0] + dy / L * 5, q[1] - dx / L * 5, "#6a5018", 2);
    }
    for (let k = -8; k <= 8; k += 3) tube([[78 + k, 20], [78 + k + 1, 31]], 1.7, 1.7, STRAW, 0.08);
  });
  const ears = layer(() => {
    for (const x of [44, 112]) { ell(x, 88, 8, 7, CLAY, { add: 0.1 }); disc(x, 86, 3, "#3a150a"); disc(x, 85, 1.6, "#e0c060"); }
  });
  const tag = layer(() => {
    tube(spline([[58, 82], [56, 92], [62, 100]], 6), 1.4, 1.4, CORD);
    poly([[50, 99], [72, 97], [75, 122], [53, 124]], PAPER, { t: 0.9, gr: 0.24, bv: 1 });
    disc(61, 102, 2, "#7a4a20");
    // 薬草の葉の印
    curve([[64, 120], [62, 112], [65, 105]], "#3a6420", 1);
    for (const l of [[59, 111, -0.6], [67, 109, 0.7], [59, 117, -0.5], [68, 116, 0.6]]) ell(l[0], l[1], 4.4, 2.2, M("#2a4a14 #4a7a24 #80ac3c #b8d868"), { a: l[2] });
  });
  function steam(x0, y0, drift, f, seed, count, rise) {
    dyn(() => {
      for (let i = 0; i < count; i++) {
        const p = (f / 48 * 2 + i / count + seed) % 1;
        const x = x0 + drift * p + Math.sin(p * 7 + seed * 9) * 5 * p, y = y0 - p * rise;
        const r = 1 + Math.sin(Math.min(1, p * 1.1) * Math.PI) * 5.6;
        disc(x, y, r, "#e4e4f4");
        disc(x - r * 0.2, y - r * 0.25, r * 0.68, "#ffffff");
      }
    }, "#9c96bc", false);
  }
  function scene(f, a) {
    blit(mat, 0, 0, false);
    blit(spout);
    blit(body);
    blit(neck);
    const jig = f % 24 < 8 && f % 4 < 2 ? -1 : 0;
    blit(handle);
    blit(lid, 0, jig);
    blit(ears);
    blit(tag);
    steam(147, 70, 4, f, 0.1, 7, 56);
    steam(106, 72, 6, f, 0.55, 5, 24);
    steam(46, 68, -18, f, 0.3, 6, 52);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return herb_decoction_pot_hi;
},
function(){
const ui_game_warp_waystone_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const STONE = M("#1c1e2c #30344a #494f68 #676e86 #8b91a6 #b4b8c8", TX.stone);
  const FACE = M("#171a2a #262b40 #394058 #525a74 #707890", TX.stone);
  const MOSS = M("#122a14 #224a1c #3c7026 #649a30 #9cc444 #d4e674", (x, y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.5);
  const CRY = M("#062a6c #0a54b4 #0c8ee4 #34c8ff #94eeff #eaffff", TX.none, 1);
  const GOLD = M("#4a3008 #86600c #c09418 #eccb42 #fff096", TX.metalH, 1);
  const platform = layer(() => {
    ell(82, 142, 60, 13, STONE, { add: -0.16 });
    ell(82, 136, 58, 12, STONE, { add: 0.08 });
    ell(82, 134, 46, 8, FACE);
    for (let i = 0; i < 14; i++) {
      const t = i / 14 * TAU;
      seg(82 + Math.cos(t) * 46, 134 + Math.sin(t) * 8, 82 + Math.cos(t) * 57, 136 + Math.sin(t) * 11.5, "#2a2e42", 1);
    }
  });
  const slabShape = [[42, 136], [42, 62], [45, 48], [53, 36], [66, 28], [82, 25], [98, 28], [111, 36], [119, 48], [122, 62], [122, 136]];
  const slab = layer(() => {
    poly(slabShape, STONE, { t: 0.72, gr: 0.34, bv: 3 });
    poly([[51, 128], [51, 63], [56, 48], [68, 38], [82, 35], [96, 38], [108, 48], [113, 63], [113, 128]], FACE, { t: 0.5, gr: 0.2, bv: 0 });
    path([[51, 128], [51, 63], [56, 48], [68, 38], [82, 35], [96, 38], [108, 48], [113, 63], [113, 128], [51, 128]], "#14162a", 2);
    path([[53, 130], [115, 130], [115, 63], [110, 47]], "#a4aac0", 1);
    for (const c of [[[45, 92], [50, 96], [47, 104]], [[118, 74], [114, 82], [119, 88]], [[60, 130], [64, 122], [61, 118]]]) curve(c, "#1c1e2c", 1);
    for (const y of [74, 108]) { seg(42, y, 50, y, "#262a3e", 1); seg(114, y + 6, 121, y + 6, "#262a3e", 1); }
  });
  const moss = layer(() => {
    for (const m of [[66, 29, 13, 6], [80, 26, 12, 5], [54, 36, 9, 7], [47, 47, 6, 9], [44, 60, 4, 7], [96, 29, 8, 4], [117, 118, 7, 10], [112, 130, 12, 8], [46, 132, 9, 6], [58, 134, 8, 4]]) {
      ell(m[0], m[1], m[2], m[3], MOSS);
      for (let i = 0; i < 6; i++) disc(m[0] + (hash(i, m[0]) - 0.5) * m[2] * 2, m[1] + m[3] * 0.6 + hash(m[1], i) * 4, 1.6, "#3c7026");
    }
    for (let i = 0; i < 40; i++) {
      const x = 46 + (hash(i, 31) * 46 | 0), y = 25 + (hash(i, 32) * 12 | 0);
      if (g[y * N + x]) rect(x, y, 2, 1, i % 3 ? "#b8d856" : "#eef49a");
    }
    for (const t of [[40, 136], [124, 136], [70, 138]]) for (let k = -2; k <= 2; k++) curve([[t[0] + k * 2, t[1] + 4], [t[0] + k * 3, t[1] - 3], [t[0] + k * 5, t[1] - 7 + Math.abs(k) * 2]], k < 1 ? "#9cc444" : "#649a30", 2);
  });
  const GEM = [[82, 57], [101, 82], [82, 107], [63, 82]];
  const studs = layer(() => {
    poly([[82, 51], [106, 82], [82, 113], [58, 82]], GOLD, { t: 0.8, gr: 0.4, bv: 2 });
    poly([[82, 55], [103, 82], [82, 109], [61, 82]], FACE, { t: 0.2, gr: 0.1, bv: 0 });
  });
  const RUNES = [
    [[82, 41], [82, 49]], [[78, 44], [82, 41], [86, 44]],
    [[82, 115], [82, 124]], [[77, 119], [87, 119]],
    [[54, 68], [60, 72], [54, 76]], [[110, 68], [104, 72], [110, 76]],
    [[54, 92], [60, 96], [54, 102]], [[110, 92], [104, 96], [110, 102]],
    [[64, 56], [70, 50]], [[94, 50], [100, 56]], [[64, 112], [72, 120]], [[100, 112], [92, 120]]
  ];
  function scene(f, a) {
    const pulse = 0.5 - 0.5 * Math.cos(a * 2);
    blit(platform);
    blit(slab);
    blit(moss);
    blit(studs);
    const rune = mix(C("#1668c8"), C("#8cf4ff"), pulse);
    const hex = "#" + [rune & 255, rune >> 8 & 255, rune >> 16 & 255].map(v => (v >> 2 << 2).toString(16).padStart(2, "0")).join("");
    for (const r of RUNES) path(r, hex, 2);
    const s = 0.9 + pulse * 0.1;
    const pt = p => [82 + (p[0] - 82) * s, 82 + (p[1] - 82) * s];
    const T = pt(GEM[0]), R = pt(GEM[1]), B = pt(GEM[2]), L = pt(GEM[3]), O = [82, 82];
    dyn(() => {
      poly([T, O, L], CRY, { t: 0.72 + pulse * 0.24, gr: 0.1, bv: 0 });
      poly([T, R, O], CRY, { t: 0.56 + pulse * 0.24, gr: 0.1, bv: 0 });
      poly([L, O, B], CRY, { t: 0.42 + pulse * 0.26, gr: 0.1, bv: 0 });
      poly([O, R, B], CRY, { t: 0.24 + pulse * 0.26, gr: 0.1, bv: 0 });
      path([T, R, B, L, T], "#bff6ff", 1);
      path([T, B], "#6cdcff", 1); path([L, R], "#6cdcff", 1);
      poly([[82, 72], [90, 82], [82, 92], [74, 82]], CRY, { t: 0.82 + pulse * 0.2, gr: 0.3, bv: 1 });
    }, "#d8fbff", false);
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      const rx = 24 + p * 40, ry = 4 + p * 7;
      for (let i = 0; i < 90; i++) {
        const t = i / 90 * TAU;
        if (p > 0.6 && i % 2) continue;
        rect(Math.round(82 + Math.cos(t) * rx), Math.round(135 + Math.sin(t) * ry), 2, 1, p < 0.5 ? "#9cf4ff" : "#38a8ec");
      }
    }
    for (let i = 0; i < 18; i++) {
      const p = (f / 48 + hash(i, 41)) % 1;
      const side = i % 2 ? 1 : -1;
      const x = Math.round(82 + side * (24 + hash(i, 42) * 40) + Math.sin(p * TAU + i) * 3);
      const y = Math.round(132 - p * (60 + hash(i, 43) * 60));
      const size = Math.sin(p * Math.PI);
      if (i % 3 === 0) spark(x, y, size * 4.4, "#5cd8ff");
      else if (size > 0.3) { disc(x, y, 1.6, "#2ca4f0"); put(x, y, C("#eaffff")); seg(x, y + 3, x, y + 3 + size * 4, "#1668c8", 1); }
    }
    twinkle(f, 9, 74, 72, "#9cf4ff", 7);
    twinkle(f, 33, 92, 94, "#9cf4ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_game_warp_waystone_hi;
},
function(){
const velomobile_streamline_trike_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const YEL = M("#6a3404 #a86004 #e09400 #fcbc08 #ffd92c #fff07c #fffcd0", TX.none, 1.4);
  const UNDER = M("#2c1a08 #54340a #82560c #ae7a10", TX.plain);
  const TIRE = M("#0c0a10 #1c1a24 #302e3c #4c4a5c", TX.plain, 0.4);
  const RIM = M("#3e465c #6e7a94 #a4b0c8 #dce4f2 #ffffff", TX.none, 1);
  const DARK = M("#07060c #12101a #221e30", TX.none);
  const SKIN = M("#8a4a34 #c07a54 #eaa878 #ffd0a4", TX.plain);
  const HELM = M("#5a0c14 #9a1620 #d42a2c #f85c44 #ffac8c", TX.none, 1.3);
  const VISOR = M("#0c1830 #1c3c68 #3a78b0 #8cc8ec #e8faff", TX.none, 1.5);
  const SHIRT = M("#10304a #1c5878 #2c88a4 #54bcc8", TX.cloth);
  const GLASS = M("#2a4a6a #4c7c9c #84b4cc #c4e4f0 #ffffff", TX.gloss, 1);
  function wheel(x, y, rx, ry, turn) {
    dyn(() => {
      ell(x, y, rx, ry, TIRE, { add: 0.02 });
      ell(x, y, rx - 4, ry - 4, RIM, { add: -0.05 });
      ell(x, y, rx - 6.4, ry - 6.4, DARK);
      for (let k = 0; k < 8; k++) {
        const t = turn + k * TAU / 8;
        seg(x, y, x + Math.cos(t) * (rx - 6), y + Math.sin(t) * (ry - 6), k % 2 ? "#7884a0" : "#dce4f2", 1);
      }
      ell(x, y, 3.6, 3.6, RIM);
      disc(x, y, 1, "#3e465c");
      const t = turn * 1;
      disc(x + Math.cos(t) * (rx - 2), y + Math.sin(t) * (ry - 2), 1.1, "#e8e8f4");
    });
  }
  const rider = layer(() => {
    ell(82, 68, 17, 10, SHIRT);
    ell(86, 57, 8, 8, SKIN);
    ell(83, 49, 14, 12, HELM);
    curve([[72, 46], [80, 40], [90, 40]], "#ffffff", 2);
    curve([[71, 52], [78, 46], [92, 45]], "#fff07c", 1);
    ell(92, 52, 7.6, 5, VISOR, { a: 0.2 });
    disc(90, 50, 1.4, "#ffffff");
    seg(88, 63, 92, 62, "#8a3a2c", 1);
  });
  const hull = [[10, 102], [24, 92], [44, 80], [64, 70], [84, 66], [106, 68], [128, 76], [144, 88], [153, 102], [150, 113], [138, 122], [112, 128], [78, 128], [46, 120], [22, 110]];
  const shape = spline(hull.concat([hull[0]]), 6);
  const body = layer(() => {
    area(8, 62, 156, 132, YEL, (x, y) => {
      if (!inside(shape, x, y)) return null;
      const top = x < 84 ? 66 + Math.pow((84 - x) / 74, 1.3) * 36 : 66 + Math.pow((x - 84) / 69, 2.2) * 36;
      const bot = 128 - Math.pow(Math.abs(x - 96) / 86, 2.2) * 26;
      const v = (y - top) / Math.max(8, bot - top);
      let t = v < 0.22 ? 0.66 + v : v < 0.55 ? 0.88 - (v - 0.22) * 0.75 : 0.63 - (v - 0.55) * 0.75;
      if (v > 0.13 && v < 0.2 && x > 44 && x < 138) t += 0.22;
      if (v > 0.9) t += 0.1;
      return t - Math.max(0, x - 132) / 120 - Math.max(0, 40 - x) / 130;
    });
    curve([[12, 102], [50, 100], [96, 104], [130, 101], [151, 101]], "#a86004", 1);
    curve([[12, 103], [50, 101], [96, 105], [130, 102], [151, 102]], "#fff07c", 1);
    curve([[22, 108], [56, 112], [100, 115], [146, 109]], "#1c5878", 3);
    curve([[22, 106], [56, 110], [100, 113], [146, 107]], "#dce4f2", 1);
    curve([[104, 72], [112, 90], [110, 108]], "#c87c04", 1);
    ell(143, 100, 4.6, 3.4, GLASS, { a: 0.5 });
    disc(142, 99, 1.2, "#ffffff");
    ell(17, 101, 4, 2.6, HELM, { a: -0.6 });
    for (const x of [30, 34, 38]) seg(x, 102, x + 5, 98, "#82560c", 1);
  });
  const rim = layer(() => {
    ell(82, 72, 25, 7, DARK);
  });
  const cowlFront = layer(() => {
    for (let i = 0; i <= 50; i++) {
      const t = i / 50 * Math.PI;
      disc(82 - Math.cos(t) * 24, 72 + Math.sin(t) * 6.4, 2.4, i < 25 ? "#ffd92c" : "#e09400");
    }
    curve([[60, 72], [68, 76], [80, 77]], "#fffcd0", 1);
    poly([[102, 66], [112, 64], [110, 76], [102, 78]], GLASS, { t: 0.82, gr: 0.3, bv: 1 });
  });
  const wells = layer(() => {
    for (const w of [[118, 123, 21], [46, 116, 18]]) {
      area(w[0] - w[2], w[1] - w[2], w[0] + w[2], w[1] + 4, UNDER, (x, y) => {
        const d = Math.hypot(x - w[0], y - w[1]);
        return d <= w[2] && d > w[2] - 6 && y <= w[1] - 3 && inside(shape, x, y) ? 0.3 : null;
      });
    }
  }, false);
  function scene(f, a) {
    const turn = f * TAU / 8 / 3;
    const bob = f % 12 < 6 ? 0 : 1;
    wheel(137, 122, 12, 17, turn + 0.3);
    blit(rim, 0, bob);
    blit(rider, 0, bob);
    blit(body, 0, bob);
    blit(cowlFront, 0, bob);
    blit(wells, 0, bob, false);
    wheel(46, 128, 17, 19, turn);
    wheel(112, 130, 20, 22, turn + 0.2);
    const sweep = (f * 6) % 288 - 40;
    for (let y = 68; y < 122; y++) {
      for (let i = 0; i < 9; i++) {
        const x = sweep + Math.round((120 - y) * 0.5) + i;
        if (x < 3 || x > 160 || !inside(shape, x, y - bob)) continue;
        const j = y * N + x, c = g[j];
        if (c && (c & 255) > 150 && (c >> 8 & 255) > 90 && (c >> 16 & 255) < 140) g[j] = mix(c, C("#ffffff"), i > 2 && i < 7 ? 0.62 : 0.3);
      }
    }
    for (let k = 0; k < 6; k++) {
      const p = (f / 16 + hash(k, 51)) % 1;
      const y = [62, 76, 88, 118, 136, 148][k], x = 52 - p * 46 - (k < 2 ? 0 : 20), len = 6 + Math.sin(p * Math.PI) * 16;
      const xa = Math.max(12, k > 2 ? 30 - p * 18 : x);
      seg(xa, y, Math.min(k < 2 ? 56 : k === 2 ? 30 : 26, xa + len), y, k % 2 ? "#9cc4ec" : "#6c94cc", 2);
    }
    for (let k = 0; k < 5; k++) {
      const x = 30 + ((k * 22 - f * 22 * 5 / 48) % 110 + 110) % 110;
      seg(x, 154, x + 12, 154, "#8a90a8", 2);
    }
    twinkle(f, 8, 122, 80, "#fff07c", 7);
    twinkle(f, 30, 58, 82, "#fff07c", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return velomobile_streamline_trike_hi;
},
function(){
const sundial_plaza_pedestal_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const MARBLE = M("#4c4658 #756e80 #a29ca8 #c9c4c8 #e8e4de #fffcf2", TX.stone);
  const BRONZE = M("#0c2c2a #165044 #26785e #46a280 #7cccA4 #c4f0cc".toLowerCase(), (x, y) => (noise(x * 0.2, y * 0.2) - 0.5) * 0.4 + (hash(x, y) > 0.94 ? 0.2 : 0), 0.7);
  const METAL = M("#3a1e08 #66380e #985a18 #c4842a #e8b450 #ffe494", TX.clay, 1);
  const PAVE = M("#38323e #56505c #7a747c #9e989a", TX.stone);
  const LEAF = M("#163a14 #2c641c #52902a #88bc3c", TX.plain);
  function column(cx, y0, y1, rx, ry, m, flute) {
    area(cx - rx, y0 - ry, cx + rx, y1 + ry, m, (x, y) => {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) return null;
      const s = Math.sqrt(1 - u * u) * ry;
      if (y < y0 + s || y > y1 + s) return null;
      let t = 0.82 - 0.46 * (u + 0.36) ** 2;
      if (flute) {
        const p = (Math.asin(u) * 3.6 + 10) % 1;
        t += p < 0.16 ? -0.24 : p < 0.32 ? 0.12 : 0;
      }
      return t + (u > 0.9 ? 0.1 : 0);
    });
  }
  const steps = layer(() => {
    dyn(() => { column(82, 138, 147, 58, 10, PAVE); ell(82, 138, 58, 10, PAVE, { add: 0.2 }); });
    dyn(() => { column(82, 129, 137, 45, 8, MARBLE); ell(82, 129, 45, 8, MARBLE, { add: 0.14 }); });
    for (let i = 0; i < 9; i++) { const x = 34 + i * 12, y = 146 + Math.round(9 * Math.sqrt(1 - ((x - 82) / 58) ** 2)); seg(x, y - 8, x, y - 1, "#2c2832", 1); }
  }, false);
  const shaft = layer(() => {
    dyn(() => { column(82, 121, 126, 32, 6, MARBLE); ell(82, 121, 32, 6, MARBLE, { add: 0.1 }); });
    dyn(() => column(82, 78, 118, 23, 4, MARBLE, true));
    dyn(() => { column(82, 74, 79, 29, 6, MARBLE); });
    dyn(() => {
      ell(82, 99, 12, 13, MARBLE, { add: 0.12 });
      for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; seg(82 + Math.cos(t) * 5, 99 + Math.sin(t) * 5, 82 + Math.cos(t) * 9, 99 + Math.sin(t) * 10, "#6a6274", 1); }
      disc(82, 99, 3.6, "#756e80"); disc(81, 98, 1.6, "#fffcf2");
    });
  });
  const top = layer(() => {
    column(82, 66, 73, 55, 17, MARBLE);
    ell(82, 66, 55, 17, MARBLE, { add: 0.2 });
    for (let i = 0; i < 46; i++) {
      const x = 30 + i * 2.3, u = (x - 82) / 55;
      if (Math.abs(u) < 0.97) put(Math.round(x), Math.round(72 + 17 * Math.sqrt(1 - u * u)), C(i % 3 ? "#756e80" : "#4c4658"));
    }
  });
  const dial = layer(() => {
    ell(82, 66, 48, 14, BRONZE, { add: 0.02 });
    ell(82, 66, 42, 11.6, BRONZE, { add: 0.24 });
    for (let i = 0; i < 24; i++) {
      const t = i / 24 * TAU, c = Math.cos(t), s = Math.sin(t), k = i % 2 ? 0.93 : 0.83;
      seg(82 + c * 42 * k, 66 + s * 11.6 * k, 82 + c * 41, 66 + s * 11.2, "#0c3830", 1);
      if (i % 2 === 0) put(Math.round(82 + c * 45), Math.round(66 + s * 13), C("#d8fce0"));
    }
  }, "#082420");
  const vine = layer(() => {
    curve([[52, 143], [60, 130], [56, 118], [60, 108]], "#2c541c", 2);
    for (const l of [[55, 137, -0.6], [63, 130, 0.6], [53, 121, -0.4], [61, 113, 0.7], [58, 106, -0.8], [45, 148, 0.3], [112, 146, -0.4], [119, 149, 0.5]]) ell(l[0], l[1], 5, 3, LEAF, { a: l[2] });
    for (const p of [[61, 104], [117, 143]]) { disc(p[0], p[1], 2.4, "#fff6c0"); disc(p[0], p[1], 1, "#f0a020"); }
  });
  function scene(f, a) {
    blit(steps);
    blit(shaft);
    blit(top);
    blit(dial);
    // 太陽の位置に合わせて影が文字盤を一周する
    const ang = a + 0.5;
    const tip = [82 + Math.cos(ang) * 40, 66 + Math.sin(ang) * 11];
    const shadowPts = [[75, 66], tip, [89, 66]];
    for (let y = 53; y <= 79; y++) {
      for (let x = 40; x <= 124; x++) {
        if (inside(shadowPts, x, y)) { const j = y * N + x; g[j] = mix(g[j], C("#06241e"), 0.58); }
      }
    }
    seg(82, 66, tip[0], tip[1], "#062c24", 2);
    const glow = Math.cos(a) * 0.14;
    dyn(() => {
      poly([[62, 68], [92, 20], [95, 66]], METAL, { t: 0.78 + glow, gr: 0.34, bv: 2 });
      poly([[92, 20], [100, 26], [102, 64], [95, 66]], METAL, { t: 0.4 - glow, gr: 0.2, bv: 1 });
      poly([[76, 60], [89, 39], [90, 59]], BRONZE, { t: 0.46, gr: 0.2, bv: 1 });
      curve([[82, 55], [86, 50], [87, 55], [84, 56]], "#e8b450", 1);
      seg(63, 67, 92, 21, "#fff0b0", 1);
    });
    const sa = Math.PI + (f / 48) * Math.PI;
    const sx = 82 + Math.cos(sa) * 62, sy = 56 + Math.sin(sa) * 32;
    dyn(() => {
      disc(sx, sy, 6, "#ffc428"); disc(sx - 1, sy - 1, 4, "#ffe878"); disc(sx - 2, sy - 2, 1.6, "#fffef0");
    }, "#b86a10", false);
    for (let k = 0; k < 8; k++) {
      const t = k / 8 * TAU + a / 4;
      seg(sx + Math.cos(t) * 8, sy + Math.sin(t) * 8, sx + Math.cos(t) * (k % 2 ? 10 : 12), sy + Math.sin(t) * (k % 2 ? 10 : 12), "#ffb414", 1);
    }
    twinkle(f, 14, 91, 23, "#ffe494", 6);
    twinkle(f, 36, 47, 63, "#c4f0cc", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sundial_plaza_pedestal_hi;
},
function(){
const tide_gate_stone_sluice_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const STONE = M("#24222c #423e48 #625e66 #85807e #aaa498 #d0c8b4", TX.stone);
  const PLANK = M("#2a1208 #4c230c #743a14 #9c5620 #c07a34 #e0a458", TX.grainH);
  const IRON = M("#14121c #2a2836 #464456 #6e6c84 #a4a2bc", TX.clay, 1);
  const MOSS = M("#14300f #2a5418 #4a7c22 #7aa82e #b4d24a", (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.5);
  const DEEP = M("#06224a #0a3c74 #1060a0 #1c88c4 #44b0dc #8cd8f0", TX.none);
  function block(x, y, w, h, add) {
    dyn(() => {
      const r = k => (hash(x + k, y) - 0.5) * 3;
      poly([[x + 2, y + r(1)], [x + w - 3, y + r(2)], [x + w, y + 3], [x + w + r(3) * 0.4, y + h - 2], [x + w - 3, y + h], [x + 3, y + h + r(4) * 0.4], [x, y + h - 3], [x + r(5) * 0.4, y + 2]], STONE, { t: 0.7 + add, gr: 0.34, bv: 2 });
    }, "#141218");
  }
  function pillar(x0, flip) {
    const rows = [[44, 17], [61, 19], [80, 18], [98, 20], [118, 17], [135, 15]];
    for (let i = 0; i < rows.length; i++) {
      const y = rows[i][0], h = rows[i][1];
      if (i % 2) { block(x0, y, 20, h, flip ? -0.08 : 0.04); block(x0 + 20, y, 17, h, flip ? -0.14 : -0.02); }
      else { block(x0, y, 13, h, flip ? -0.04 : 0.06); block(x0 + 13, y, 24, h, flip ? -0.12 : 0); }
    }
    block(x0 - 3, 33, 43, 11, 0.16);
  }
  const walls = layer(() => {
    pillar(15, false);
    pillar(112, true);
    for (const m of [[20, 34, 11, 4], [32, 33, 8, 3.4], [47, 37, 5, 3], [119, 34, 7, 3.4], [140, 34, 9, 4], [16, 96, 3, 8], [144, 112, 4, 9], [20, 143, 10, 6], [141, 146, 11, 5]]) ell(m[0], m[1], m[2], m[3], MOSS);
    for (const t of [[21, 31], [30, 30], [141, 31], [121, 31]]) for (let k = -2; k <= 2; k++) seg(t[0] + k * 2, t[1] + 2, t[0] + k * 4, t[1] - 6 + Math.abs(k) * 2, k < 1 ? "#b4d24a" : "#4a7c22", 1);
  }, false);
  const gate = layer(() => {
    for (let i = 0; i < 5; i++) {
      dyn(() => poly([[47, 68 + i * 15], [117, 68 + i * 15], [117, 82 + i * 15], [47, 82 + i * 15]], PLANK, { t: 0.72 - i * 0.05, gr: 0.2, bv: 2 }), "#1c0a04");
    }
    for (const x of [53, 111]) {
      dyn(() => poly([[x - 4, 60], [x + 4, 60], [x + 4, 146], [x - 4, 146]], IRON, { t: 0.6, gr: 0.3, bv: 1 }));
      for (let y = 66; y < 146; y += 15) { disc(x, y + 8, 2, "#14121c"); disc(x - 0.5, y + 7.5, 1, "#c4c2dc"); }
    }
    dyn(() => ell(53, 59, 7, 7, IRON, { add: 0.1 }));
    dyn(() => ell(111, 59, 7, 7, IRON, { add: 0.1 }));
  }, false);
  function water(f) {
    // 堰の上流側の水面
    area(48, 52, 116, 69, DEEP, (x, y) => {
      const top = 57 + Math.sin(x * 0.17 + f * TAU / 24) * 1.4;
      if (y < top || y > 69) return null;
      let t = 0.5 + (y - top) / 40;
      const r = Math.sin(x * 0.3 - f * TAU / 12 + y * 1.3);
      if (r > 0.82) t += 0.34;
      if (y < top + 2) t = 0.96;
      return t;
    });
    // 越流する滝
    area(58, 66, 106, 136, DEEP, (x, y) => {
      const d = (y - 66) / 70;
      const left = 61 - d * 3 + Math.sin(y * 0.21 - f * TAU / 8) * 1.2, right = 103 + d * 3 + Math.sin(y * 0.19 - f * TAU / 8 + 2) * 1.2;
      if (x < left || x > right) return null;
      const col = x >> 1;
      const p = ((y - f * 3 + hash(col, 7) * 48) % 24 + 24) % 24;
      let t = 0.56 + (hash(col, 3) - 0.5) * 0.28;
      if (p < 9) t += 0.4; else if (p < 13) t += 0.18;
      if (y < 72) t = 0.98 - (y - 66) * 0.03;
      if (x < left + 2 || x > right - 2) t += 0.3;
      return t;
    });
    seg(61, 68, 103, 68, "#ffffff", 2);
  }
  const rocks = layer(() => {
    ell(52, 147, 9, 7, STONE, { add: -0.04 });
    ell(114, 148, 10, 7, STONE, { add: -0.1 });
    ell(50, 142, 6, 3, MOSS);
  });
  function scene(f, a) {
    blit(gate);
    water(f);
    area(47, 134, 117, 153, DEEP, (x, y) => {
      const u = (x - 82) / 35, v = (y - 143) / 10;
      if (u * u + v * v > 1) return null;
      const ring = Math.sin(Math.hypot(x - 82, (y - 135) * 2.4) * 0.45 - f * TAU / 12);
      return 0.4 + (ring > 0.6 ? 0.36 : 0) + v * 0.1;
    });
    blit(walls);
    blit(rocks);
    dyn(() => {
      for (let i = 0; i < 17; i++) {
        const x = 59 + i * 2.9, p = (f / 16 + hash(i, 61)) % 1;
        const r = 2.4 + Math.sin(p * Math.PI) * 3.6;
        disc(x, 135 + Math.sin(i * 1.9) * 2.4 - Math.sin(p * Math.PI) * 2, r, "#c4ecfc");
      }
      for (let i = 0; i < 15; i++) {
        const x = 61 + i * 3, p = (f / 16 + hash(i, 62)) % 1;
        disc(x, 133 - Math.sin(p * Math.PI) * 3, 1.6 + Math.sin(p * Math.PI) * 2.4, "#ffffff");
      }
    }, "#2874ac", false);
    for (let i = 0; i < 14; i++) {
      const p = (f / 16 + hash(i, 63)) % 1;
      const dir = i % 2 ? 1 : -1;
      const x = 82 + dir * (16 + hash(i, 64) * 12 + p * 12), y = 134 - Math.sin(p * Math.PI) * (8 + hash(i, 65) * 14);
      rect(Math.round(x), Math.round(y), 2, 2, p < 0.6 ? "#ffffff" : "#8cd8f0");
    }
    twinkle(f, 6, 70, 59, "#c4ecfc", 4);
    twinkle(f, 28, 96, 60, "#c4ecfc", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tide_gate_stone_sluice_hi;
},
function(){
const bg_kelp_forest_sunbeams_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const SEA = M("#04141f #06273a #093e54 #0f5a6c #197a80 #2c9c90 #5cc4a4 #a8ecc4", TX.none);
  const KELP = M("#2a2406 #4c400a #756210 #a08818 #c8b02c #ecd850 #fff49c", (x, y) => (noise(x * 0.5, y * 0.14) - 0.5) * 0.32);
  const FAR = M("#08303c #0c4450 #13585c #1f6c64", TX.none);
  const SAND = M("#1c2a2c #384640 #5c6450 #84845c #aca870", TX.clay);
  const ROCK = M("#0c141c #1a262e #2c3c40 #465854 #6a7c6c", TX.stone);
  const X0 = 11, X1 = 152, Y0 = 11, Y1 = 152;
  function inFrame(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const cx = x < X0 + 9 ? X0 + 9 : x > X1 - 9 ? X1 - 9 : x, cy = y < Y0 + 9 ? Y0 + 9 : y > Y1 - 9 ? Y1 - 9 : y;
    return (x - cx) ** 2 + (y - cy) ** 2 <= 90;
  }
  const sea = new Float32Array(A), mask = new Uint8Array(A), rim = [];
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    if (inFrame(x, y)) mask[y * N + x] = 1;
    if (inFrame(x, y) && !(inFrame(x - 2, y) && inFrame(x + 2, y) && inFrame(x, y - 2) && inFrame(x, y + 2))) rim.push(y * N + x);
    sea[y * N + x] = 0.84 - (y - Y0) / 170 - Math.abs(x - 70) / 500 + (noise(x * 0.05, y * 0.05) - 0.5) * 0.1;
  }
  function frond(x, y, ang, len, w, m) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const at = (k, off) => [x + c * len * k - s * off, y + s * len * k + c * off];
    const p = spline([at(0, 0), at(0.3, w * 0.9), at(0.65, w * 0.5), at(1, w * 1.1), at(0.7, -w * 0.5), at(0.35, -w * 0.5), at(0, 0)], 3);
    poly(p, m, { t: c > 0 ? 0.68 : 0.82, gr: 0.3, bv: 0 });
    curve([at(0.04, 0), at(0.35, w * 0.15), at(0.66, 0), at(0.94, w * 0.9)], "#4c400a", 1);
  }
  function stalk(bx, top, sway, phase, m, leafLen, step) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      pts.push([bx + Math.sin(phase + k * 3.4) * sway * k, 146 - (146 - top) * k]);
    }
    tube(pts, 2.6, 1.3, m, -0.08);
    for (let i = 1; i <= 11; i += step) {
      const p = pts[i], side = i % 2 ? -1 : 1;
      const ang = -Math.PI / 2 + side * 0.66 + Math.sin(phase + i * 0.55) * 0.3;
      const len = leafLen * (1 - i / 30);
      frond(p[0], p[1], ang, len, 5.4 * (1 - i / 30), m);
      ell(p[0] + side * 2, p[1] - 1, 2.2, 2.8, m, { add: 0.16 });
    }
  }
  const beams = new Float32Array(220);
  const floor = layer(() => {
    area(X0, 136, X1, Y1, SAND, (x, y) => {
      if (!inFrame(x, y) || y < 140 + Math.sin(x * 0.07) * 3 + noise(x * 0.12, 2) * 3) return null;
      const r = Math.sin(y * 0.9 + Math.sin(x * 0.13) * 2.4);
      return 0.62 - (y - 140) / 40 + (r > 0.7 ? 0.18 : 0);
    });
    for (const r of [[30, 143, 13, 8], [44, 147, 7, 5], [130, 144, 14, 9], [116, 148, 8, 4]]) dyn(() => ell(r[0], r[1], r[2], r[3], ROCK));
    for (const c of [[124, 136], [135, 138]]) for (let k = -2; k <= 2; k++) tube([[c[0], c[1] + 4], [c[0] + k * 3, c[1] - 4 - (k & 1) * 2]], 1.6, 1.2, M("#5c1c28 #a83c40 #e47060 #ffac88"));
  }, false);
  // 昆布は24姿勢を使い回して軽くする
  const poses = [];
  function sway(q) {
    if (poses[q]) return poses[q];
    const a = q * TAU / 24;
    return (poses[q] = {
      far: layer(() => {
        stalk(46, 40, 5, a + 1, FAR, 16, 2);
        stalk(82, 56, 6, a + 3, FAR, 15, 2);
        stalk(112, 34, 5, a + 5, FAR, 17, 2);
      }, false),
      near: [[29, 28, 8, 0, 22, 1], [132, 22, 9, 2.2, 21, 1], [100, 62, 7, 4, 21, 2], [58, 84, 6, 5.3, 18, 2]].map(k =>
        layer(() => stalk(k[0], k[1], k[2], a + k[3], KELP, k[4], k[5]), "#141004"))
    });
  }
  function scene(f, a) {
    for (let u = 0; u < 220; u++) {
      const b = Math.sin((u - 60) * 0.115 + Math.sin(a) * 0.9) + Math.sin((u - 60) * 0.047 - Math.sin(a + 1) * 0.7 + 2);
      beams[u] = b > 0.5 ? (b - 0.5) * 0.3 : 0;
    }
    const r = SEA.r, last = r.length - 1;
    for (let y = Y0; y <= Y1; y++) {
      const fade = 1 - (y - Y0) / 165, skew = Math.round(60 - (y - Y0) * 0.34);
      for (let x = X0; x <= X1; x++) {
        const j = y * N + x;
        if (!mask[j]) continue;
        const k = ((sea[j] + beams[x + skew] * fade + BAYER[(y & 3) * 4 + (x & 3)] * 0.0045 - 0.035) * r.length) | 0;
        g[j] = r[k < 0 ? 0 : k > last ? last : k];
      }
    }
    // 水面の揺らぎ
    for (let x = X0 + 2; x <= X1 - 2; x++) {
      for (let k = 0; k < 2; k++) {
        const y = Math.round(16 + k * 6 + Math.sin(x * 0.19 + a * (k ? -1 : 1) + k * 2) * 2.4 + Math.sin(x * 0.07 - a) * 1.6);
        if (Math.sin(x * 0.13 + k * 3 + a) > 0.2) rect(x, y, 1, k ? 1 : 2, k ? "#5cc4a4" : "#d4fcd8");
      }
    }
    const pose = sway(f >> 1);
    blit(pose.far, 0, 0, false);
    blit(floor, 0, 0, false);
    for (const s of pose.near) blit(s);
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k / 3) % 1;
      const x = Math.round(130 - p * 112), y = Math.round(66 + k * 17 + Math.sin(p * TAU * 2) * 3);
      if (x > 22 && x < 136) {
        dyn(() => {
          ell(x, y, 6, 3.4, M("#8a3c10 #d46c18 #ffa42c #ffdc6c"));
          poly([[x + 5, y], [x + 11, y - 4], [x + 11, y + 4]], M("#8a3c10 #d46c18 #ffa42c"), { t: 0.6, gr: 0.2, bv: 0 });
          put(x - 3, y - 1, C("#0c0810"));
        }, "#10202c", false);
      }
    }
    for (let i = 0; i < 16; i++) {
      const p = (f / 48 + hash(i, 71)) % 1;
      const bx = [52, 90, 118, 72][i % 4];
      const x = Math.round(bx + Math.sin(p * 16 + i) * 3), y = Math.round(142 - p * 122);
      const r = 1 + (i % 3);
      if (!inFrame(x, y)) continue;
      if (r < 2) rect(x, y, 2, 2, "#a8ecc4");
      else {
        for (let t = 0; t < 14; t++) put(Math.round(x + Math.cos(t / 14 * TAU) * r), Math.round(y + Math.sin(t / 14 * TAU) * r), C("#a8ecc4"));
        put(x - 1, y - 1, C("#ffffff"));
      }
    }
    // 額縁
    const edge = C("#02101a");
    for (const j of rim) g[j] = edge;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bg_kelp_forest_sunbeams_hi;
},
function(){
const floating_boathouse_veranda_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const WALL = M("#1c3c5c #2c6084 #468aa8 #6cb0c4 #9cd4da #d0f2ee", TX.grainV);
  const ROOF = M("#4a0c14 #7c161c #ac2824 #d44430 #f0704a #ffa874", TX.clay);
  const WOOD = M("#2a1408 #4c260e #763e16 #a05c22 #c88438 #eab060", TX.grainH, 0.4);
  const TRIM = M("#7a7690 #aca8b8 #d8d4d8 #f6f2ec #ffffff", TX.plain);
  const DARK = M("#060c1a #0e1a30 #182a46 #243c5c", TX.plain);
  const GLASS = M("#8a5408 #d4901c #ffc43c #ffe47c #fff8c8", TX.none);
  const SEA = M("#08305c #0d4a80 #1668a4 #2a8cc4 #54b4dc #a4e0f0", TX.none);
  const house = layer(() => {
    dyn(() => poly([[30, 70], [82, 34], [134, 70], [134, 126], [30, 126]], WALL, { t: 0.76, gr: 0.26, bv: 2 }));
    for (let x = 38; x < 132; x += 9) { seg(x, x < 82 ? 70 - (x - 30) * 0.66 : 70 - (134 - x) * 0.66, x, 125, "#2c6084", 1); seg(x + 1, x < 82 ? 71 - (x - 30) * 0.66 : 71 - (134 - x) * 0.66, x + 1, 125, "#a8dce0", 1); }
    for (const x of [30, 134]) dyn(() => poly([[x - 3, 68], [x + 3, 68], [x + 3, 126], [x - 3, 126]], TRIM, { t: 0.82, gr: 0.3, bv: 1 }));
    // 水門のアーチ
    dyn(() => { ell(82, 100, 34, 28, TRIM); poly([[48, 100], [116, 100], [116, 128], [48, 128]], TRIM, { t: 0.7, gr: 0.2, bv: 1 }); });
    area(52, 76, 112, 130, DARK, (x, y) => {
      const inArch = y < 100 ? ((x - 82) / 29) ** 2 + ((y - 100) / 23) ** 2 <= 1 : Math.abs(x - 82) <= 29 && y <= 130;
      if (!inArch) return null;
      return (x % 11 === 0 ? 0.62 : 0.24) + (y - 76) / 180;
    });
    for (let i = 0; i < 9; i++) {
      const t = Math.PI * (1.06 + i * 0.11);
      seg(82 + Math.cos(t) * 29, 100 + Math.sin(t) * 23, 82 + Math.cos(t) * 34, 100 + Math.sin(t) * 28, "#8a86a0", 1);
    }
    dyn(() => { ell(82, 61, 11, 11, TRIM); ell(82, 61, 8, 8, GLASS, { add: 0.1 }); seg(82, 53, 82, 69, "#f6f2ec", 2); seg(74, 61, 90, 61, "#f6f2ec", 2); });
    for (const x of [39, 125]) {
      dyn(() => poly([[x - 6, 80], [x + 6, 80], [x + 6, 96], [x - 6, 96]], TRIM, { t: 0.86, gr: 0.2, bv: 1 }));
      poly([[x - 4, 82], [x + 4, 82], [x + 4, 94], [x - 4, 94]], GLASS, { t: 0.86, gr: 0.4, bv: 0 });
      seg(x, 82, x, 94, "#8a5408", 1); seg(x - 4, 88, x + 4, 88, "#8a5408", 1);
      dyn(() => poly([[x - 8, 96], [x + 8, 96], [x + 8, 100], [x - 8, 100]], WOOD, { t: 0.8, gr: 0.2, bv: 1 }));
      for (let k = -5; k <= 5; k += 3) { disc(x + k, 96, 2, "#3c8028"); disc(x + k, 94.6, 1.2, k % 2 ? "#ff7890" : "#ffd848"); }
    }
    dyn(() => { ell(38, 110, 7, 7, TRIM); for (let y = 103; y <= 117; y++) for (let x = 31; x <= 45; x++) { const d = Math.hypot(x - 38, y - 110); if (d <= 7 && d >= 3.4 && (Math.abs(x - 38) < 3 || Math.abs(y - 110) < 3)) put(x, y, C("#d44430")); if (d < 3.4) put(x, y, C("#2c6084")); } });
  }, false);
  const roof = layer(() => {
    dyn(() => poly([[107, 32], [118, 32], [118, 56], [107, 49]], WALL, { t: 0.5, gr: 0.2, bv: 1 }));
    dyn(() => poly([[104, 27], [121, 27], [121, 33], [104, 33]], TRIM, { t: 0.7, gr: 0.3, bv: 1 }));
    for (const side of [-1, 1]) {
      const p = side < 0 ? [[82, 19], [82, 34], [27, 74], [17, 72], [18, 66]] : [[82, 19], [146, 66], [147, 72], [137, 74], [82, 34]];
      dyn(() => {
        area(14, 16, 150, 76, ROOF, (x, y) => {
          if (!inside(p, x, y)) return null;
          const d = Math.abs(x - 82), v = y - d * 0.72;
          let t = side < 0 ? 0.78 : 0.56;
          const row = Math.floor(v / 6), off = ((d + row * 4) % 9 + 9) % 9;
          if (((v % 6) + 6) % 6 < 1.4) t -= 0.3;
          else if (((v % 6) + 6) % 6 < 2.8) t += 0.14;
          if (off < 1.2) t -= 0.18;
          return t;
        });
      }, "#24040a");
    }
    seg(82, 20, 18, 66, "#ffd0b4", 1);
    dyn(() => { disc(82, 18, 4, "#d8d4d8"); disc(81, 17, 1.6, "#ffffff"); seg(82, 18, 82, 8, "#763e16", 2); }, true);
  }, false);
  const deck = layer(() => {
    for (const x of [22, 45, 119, 142]) dyn(() => tube([[x, 126], [x, 143]], 4, 4, WOOD, -0.12));
    for (const s of [[18, 50], [114, 146]]) {
      dyn(() => poly([[s[0], 122], [s[1], 122], [s[1], 130], [s[0], 130]], WOOD, { t: 0.82, gr: 0.2, bv: 2 }));
      for (let x = s[0] + 6; x < s[1]; x += 7) seg(x, 123, x, 129, "#4c260e", 1);
    }
    for (const x of [18, 32, 132, 146]) dyn(() => { tube([[x, 108], [x, 122]], 2, 2, TRIM); disc(x, 107, 2.4, "#f6f2ec"); });
    for (const s of [[18, 32], [132, 146]]) { seg(s[0], 112, s[1], 112, "#f6f2ec", 2); seg(s[0], 114, s[1], 114, "#7a7690", 1); }
  }, false);
  const boat = layer(() => {
    dyn(() => poly([[60, 112], [68, 108], [96, 108], [104, 112], [99, 126], [82, 134], [65, 126]], WOOD, { t: 0.82, gr: 0.32, bv: 2 }), "#1c0a04");
    dyn(() => poly([[64, 112], [71, 109], [93, 109], [100, 112], [82, 118]], WOOD, { t: 0.3, gr: 0.1, bv: 0 }), "#2a1408");
    curve([[60, 112], [72, 118], [82, 120], [92, 118], [104, 112]], "#f4c474", 2);
    seg(82, 120, 82, 133, "#4c260e", 2); seg(83, 121, 83, 132, "#eab060", 1);
    curve([[65, 121], [74, 126], [81, 127]], "#4c260e", 1); curve([[99, 121], [90, 126], [83, 127]], "#4c260e", 1);
    dyn(() => tube([[70, 106], [94, 115]], 1.8, 1.8, WOOD, 0.2));
  }, false);
  function scene(f, a) {
    blit(roof, 0, 0, false);
    blit(house, 0, 0, false);
    blit(roof);
    const wave = x => 128 + Math.sin(x * 0.13 + a) * 1.8 + Math.sin(x * 0.29 - a * 2) * 0.8;
    area(12, 124, 152, 156, SEA, (x, y) => {
      const u = (x - 82) / 70;
      if (Math.abs(u) > 1 || y < wave(x) || y > 134 + 20 * Math.sqrt(1 - u * u)) return null;
      const d = (y - 128) / 26;
      let t = 0.64 - d * 0.42;
      const r = Math.sin(x * 0.16 + Math.sin(y * 0.55 + a) * 2.2) * Math.sin(y * 0.85 - a * 2);
      if (r > 0.55) t += 0.34;
      else if (r < -0.7) t -= 0.14;
      if (y < wave(x) + 2) t = 0.94;
      if (Math.abs(x - 82) < 27 && y > 134 && y < 146 && Math.sin(y * 1.6 + a * 2 + x * 0.1) > 0) t -= 0.24;
      return t;
    });
    blit(deck);
    const bob = Math.round(Math.sin(a) * 2.6);
    blit(boat, 0, bob);
    const line = 129 + bob;
    for (let x = 58; x <= 106; x++) {
      const y = Math.round(line + Math.sin(x * 0.3 + a * 2) * 1.2 + (x < 70 ? (70 - x) * -0.2 : x > 94 ? (x - 94) * -0.2 : 4 - Math.abs(x - 82) * 0.3));
      if (x > 62 && x < 102) { rect(x, y + 1, 1, 2, "#a4e0f0"); if (x % 5) put(x, y + 3, C("#54b4dc")); }
    }
    twinkle(f, 5, 36, 142, "#a4e0f0", 5);
    twinkle(f, 21, 126, 146, "#a4e0f0", 4);
    twinkle(f, 34, 82, 59, "#fff8c8", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_boathouse_veranda_hi;
},
function(){
const bamboo_leaf_boomerang_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const CANE = M("#10340e #1f5c14 #36881c #5cb428 #8edc40 #c8f470 #f0ffb8", (x, y) => (noise((x - y) * 0.6, (x + y) * 0.05) - 0.5) * 0.18, 0.9);
  const NODE = M("#3a4a10 #6c7c1c #a4b034 #d8dc68 #f8f8ac", TX.plain);
  const LEAF = M("#0a3018 #115426 #1c7c30 #34a83a #66d044 #aaf060", TX.none);
  const TWINE = M("#3c2010 #6c3c18 #a46828 #d49c48 #f4cc7c", (x, y) => ((x + y * 2) % 4 === 0 ? -0.24 : 0.04));
  const RED = M("#6a0c14 #b01e22 #e44030 #ff8060", TX.plain);
  const edge = spline([[30, 141], [27, 112], [33, 79], [50, 53], [76, 36], [108, 28], [141, 30]], 10);
  function crescent(dx, dy) {
    const n = edge.length;
    const outer = [], inner = [], mid = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), p = edge[Math.max(0, i - 1)], q = edge[Math.min(n - 1, i + 1)];
      const tx = q[0] - p[0], ty = q[1] - p[1], L = Math.hypot(tx, ty) || 1;
      const nx = -ty / L, ny = tx / L;
      const w = Math.pow(Math.sin(Math.PI * (0.05 + k * 0.9)), 0.7) * 13;
      outer.push([edge[i][0] - nx * w + dx, edge[i][1] - ny * w + dy]);
      inner.push([edge[i][0] + nx * w + dx, edge[i][1] + ny * w + dy]);
      mid.push([edge[i][0] + dx, edge[i][1] + dy, nx, ny, w, tx / L, ty / L]);
    }
    return { shape: outer.concat(inner.slice().reverse()), mid };
  }
  const C0 = crescent(0, 0);
  const ring = layer(() => {
    const mid = C0.mid;
    const radii = mid.map(m => m[4]);
    for (let i = 0; i < mid.length - 1; i += 2) {
      const j = Math.min(mid.length - 1, i + 2);
      tube([[mid[i][0], mid[i][1]], [mid[j][0], mid[j][1]]], radii[i], radii[j], CANE);
    }
    for (const i of [12, 24, 38, 50]) {
      const m = mid[i], w = m[4];
      tube([[m[0] - m[2] * w, m[1] - m[3] * w], [m[0] + m[2] * w, m[1] + m[3] * w]], 3, 3, NODE);
      seg(m[0] - m[2] * w + m[5] * 3, m[1] - m[3] * w + m[6] * 3, m[0] + m[2] * w + m[5] * 3, m[1] + m[3] * w + m[6] * 3, "#1f5c14", 1);
    }
    for (let i = 3; i < mid.length - 3; i++) {
      const m = mid[i];
      put(Math.round(m[0] - m[2] * m[4] * 0.45), Math.round(m[1] - m[3] * m[4] * 0.45), C("#e8ff9c"));
    }
    for (const e of [mid[0], mid[mid.length - 1]]) {
      const ang = Math.atan2(e[6], e[5]);
      ell(e[0], e[1], e[4] * 0.45, e[4], NODE, { a: ang, add: 0.14 });
      ell(e[0], e[1], e[4] * 0.2, e[4] * 0.5, M("#1c2808 #3a4a10 #5c6c18"), { a: ang });
    }
  });
  const wrap = layer(() => {
    for (const i of [29, 31, 33]) {
      const m = C0.mid[i], w = m[4] + 1;
      tube([[m[0] - m[2] * w, m[1] - m[3] * w], [m[0] + m[2] * w, m[1] + m[3] * w]], 2.4, 2.4, TWINE);
    }
  });
  const KNOT = [C0.mid[31][0] + 9, C0.mid[31][1] + 11];
  function leaf(x, y, ang, len, w) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const at = (k, off) => [x + c * len * k - s * off, y + s * len * k + c * off];
    dyn(() => {
      const up = spline([at(0.06, 0), at(0.25, -w), at(0.55, -w * 0.82), at(0.8, -w * 0.4), at(1, 0)], 4);
      const down = spline([at(1, 0), at(0.75, w * 0.6), at(0.46, w), at(0.2, w * 0.72), at(0.06, 0)], 4);
      poly(up.concat(down), LEAF, { t: 0.82, gr: 0.3, bv: 1 });
      poly(down.concat([at(0.06, 0), at(0.5, 0), at(1, 0)]), LEAF, { t: 0.56, gr: 0.2, bv: 0 });
      curve([at(0, 0), at(0.45, -1), at(1, 0)], "#c8f470", 1);
      for (let k = 0.2; k < 0.8; k += 0.14) {
        const a0 = at(k, -0.5), a1 = at(k + 0.15, -w * 0.62), a2 = at(k + 0.15, w * 0.56);
        seg(a0[0], a0[1], a1[0], a1[1], "#34a83a", 1);
        seg(a0[0], a0[1], a2[0], a2[1], "#115426", 1);
      }
    }, "#041c0c");
  }
  const knot = layer(() => {
    ell(KNOT[0], KNOT[1], 5.4, 5, TWINE);
    curve([[C0.mid[31][0] + 4, C0.mid[31][1] + 6], [KNOT[0], KNOT[1]]], "#a46828", 2);
    ell(KNOT[0] - 1, KNOT[1] - 1, 2.4, 2.4, RED, { add: 0.1 });
  });
  const leaves = [];
  function scene(f, a) {
    const jx = [0, 1, 0, -1][f % 4] * (f % 24 < 12 ? 1 : 0), jy = Math.round(Math.sin(a) * 2);
    // 風の筋
    for (let k = 0; k < 7; k++) {
      const p = (f / 24 + hash(k, 81)) % 1;
      const r = 40 + k * 9;
      const cx = 98, cy = 98;
      const from = -0.2 + p * 2.2 + k * 0.35, span = Math.sin(p * Math.PI) * 0.75;
      for (let t = 0; t < span; t += 0.016) {
        const th = from + t;
        const x = Math.round(cx + Math.cos(th) * Math.min(r, 52)), y = Math.round(cy + Math.sin(th) * Math.min(r, 50));
        if (x > 12 && y > 12 && x < 152 && y < 152) rect(x, y, t > span * 0.6 ? 2 : 1, t > span * 0.6 ? 2 : 1, k % 2 ? "#4cc8a0" : "#a4f4d0");
      }
    }
    blit(ring, jx, jy);
    blit(wrap, jx, jy);
    const sway = Math.sin(a * 2) * 0.13;
    dyn(() => {
      curve([[KNOT[0] + jx, KNOT[1] + jy], [KNOT[0] + 9 + jx, KNOT[1] + 2 + jy], [KNOT[0] + 13 + jx, KNOT[1] + 8 + jy]], "#e44030", 2);
      curve([[KNOT[0] + jx, KNOT[1] + jy], [KNOT[0] + 2 + jx, KNOT[1] + 10 + jy], [KNOT[0] - 1 + jx, KNOT[1] + 18 + jy]], "#e44030", 2);
    });
    // 葉の揺れは24コマ周期なので姿勢を使い回す
    const q = f % 24;
    if (!leaves[q]) leaves[q] = layer(() => {
      leaf(KNOT[0], KNOT[1], 0.42 + sway, 62, 13);
      leaf(KNOT[0], KNOT[1], 1.34 - sway * 1.3, 56, 11);
    }, false);
    blit(leaves[q], jx, jy, false);
    blit(knot, jx, jy);
    for (let i = 0; i < 4; i++) {
      const p = (f / 48 + i / 4) % 1;
      const x = 138 - p * 80 + Math.sin(p * 9 + i) * 6, y = 74 + i * 14 + p * 22;
      const ang = p * TAU * 2 + i;
      if (p > 0.08 && p < 0.9 && x > 70 && y > 60) dyn(() => ell(x, y, 5, 2.2, LEAF, { a: ang, add: 0.2 }), "#0a3018", false);
    }
    twinkle(f, 7, 52 + jx, 50 + jy, "#e8ff9c", 7);
    twinkle(f, 31, 124 + jx, 25 + jy, "#c8fce4", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_boomerang_hi;
},
function(){
const volcanic_peles_hair_hi = (() => {
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const data = new Uint32Array(img.data.buffer);
  const pool = [], sd = new Float32Array(A).fill(9), snx = new Float32Array(A), sny = new Float32Array(A), colors = {};
  let g = data, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function C(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gr = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(gr + ((b >> 8 & 255) - gr) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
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
  const TX = {
    plain: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    grainH: (x, y) => { const w = y * 0.34 + noise(x * 0.04, y * 0.09) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.12, y * 0.8) - 0.5) * 0.14; },
    grainV: (x, y) => { const w = x * 0.34 + noise(x * 0.09, y * 0.04) * 5; return (w - Math.floor(w) < 0.2 ? -0.17 : 0.02) + (noise(x * 0.8, y * 0.12) - 0.5) * 0.14; },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - 0.5) * 0.26 + (noise(x * 0.45, y * 0.45) - 0.5) * 0.16 + (hash(x, y) > 0.955 ? 0.14 : hash(x, y) < 0.045 ? -0.16 : 0),
    clay: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.11 + (hash(x, y) > 0.95 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    metalV: (x, y) => (noise(x * 0.7, y * 0.05) - 0.5) * 0.2,
    metalH: (x, y) => (noise(x * 0.05, y * 0.7) - 0.5) * 0.2,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.07 : (x - y + 600) % 3 === 0 ? 0.05 : 0) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 0.75 + y * 0.3, y * 0.24) - 0.5) * 0.26 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    gloss: (x, y) => { const w = noise(x * 0.07 + 5, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.55 : 0; }
  };
  function M(list, tex, spec) {
    const src = list.split(" ").map(C);
    const n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, Math.floor(i / 3));
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, tex: tex || TX.plain, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    const k = Math.floor((t + m.tex(x, y) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * n);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(m, nx, ny, nz, x, y, add) {
    let t = 0.2 + 0.74 * Math.max(0, -0.46 * nx - 0.6 * ny + 0.65 * nz) + add;
    if (nx * 0.5 + ny * 0.8 > 0.7) t += 0.12;
    if (m.spec) { const h = -0.27 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.spec; }
    return shade(m, t, x, y);
  }
  // m は材質、または (x,y)=>材質
  function area(x0, y0, x1, y1, m, fn) {
    const dyn = typeof m === "function";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, shade(dyn ? m(x, y) : m, t, x, y));
      }
    }
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const ca = Math.cos(o.a || 0), sa = Math.sin(o.a || 0), R = Math.max(rx, ry), add = o.add || 0, dyn = typeof m === "function";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        put(x, y, lit(dyn ? m(x, y) : m, u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), x, y, add));
      }
    }
  }
  // 太さが変わる管。pts は点列、r0→r1
  function tube(pts, r0, r1, m, add) {
    const n = pts.length - 1, hit = [], dyn = typeof m === "function";
    for (let i = 0; i < n; i++) {
      const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay, L = dx * dx + dy * dy || 1;
      const wa = r0 + (r1 - r0) * i / n, wb = r0 + (r1 - r0) * (i + 1) / n, R = Math.max(wa, wb);
      const ex1 = Math.min(N - 3, Math.ceil(Math.max(ax, ax + dx) + R)), ey1 = Math.min(N - 3, Math.ceil(Math.max(ay, ay + dy) + R));
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - R)); y <= ey1; y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - R)); x <= ex1; x++) {
          let s = ((x - ax) * dx + (y - ay) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const ex = x - ax - s * dx, ey = y - ay - s * dy, w = wa + (wb - wa) * s, d = (ex * ex + ey * ey) / (w * w);
          const j = y * N + x;
          if (d <= 1 && d < sd[j]) { if (sd[j] === 9) hit.push(j); sd[j] = d; snx[j] = ex / w; sny[j] = ey / w; }
        }
      }
    }
    for (const j of hit) {
      const x = j % N, y = j / N | 0;
      put(x, y, lit(dyn ? m(x, y) : m, snx[j], sny[j], Math.sqrt(1 - sd[j]), x, y, add || 0));
      sd[j] = 9;
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  // 面。t=基本の明るさ, gr=勾配, bv=縁の面取り幅
  function poly(p, m, o) {
    o = o || {};
    const t0 = o.t === undefined ? 0.74 : o.t, gr = o.gr === undefined ? 0.34 : o.gr, bv = o.bv === undefined ? 2 : o.bv;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, m, (x, y) => {
      if (!inside(p, x, y)) return null;
      let t = t0 - gr * ((x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6);
      if (bv) { if (!inside(p, x - bv, y - bv)) t += 0.18; else if (!inside(p, x + bv, y + bv)) t -= 0.2; }
      return t;
    });
  }
  function rect(x, y, w, h, c) {
    const col = C(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, col);
  }
  function seg(x0, y0, x1, y1, c, w) {
    const col = C(c), k = w || 1, h = k >> 1;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, steps) {
    const out = [], s = steps || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < s; k++) {
        const t = k / s, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  function disc(cx, cy, r, c) {
    const col = C(c);
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) put(x, y, col);
  }
  function oval(cx, cy, rx, ry, c) {
    const col = C(c);
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, col);
  }
  // line: true=素材色から作る輪郭 / false=なし / "#rrggbb"
  function layer(fn, line) {
    const prev = g, old = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(A);
    g = buf; bx0 = N; by0 = N; bx1 = 0; by1 = 0;
    fn();
    const idx = [], col = [], oi = [], oc = [];
    const fixed = typeof line === "string" ? C(line) : 0;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
        const i = y * N + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (line === false) continue;
        const c = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
        if (c) {
          oi.push(i);
          oc.push(fixed || (0xff000000 | (((c >> 16 & 255) * 0.26 + 30) << 16) | (((c >> 8 & 255) * 0.2 + 10) << 8) | ((c & 255) * 0.25 + 20)) >>> 0);
        }
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = old[0]; by0 = old[1]; bx1 = old[2]; by1 = old[3];
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const list of [idx, oi]) for (const i of list) {
      const x = i % N, y = i / N | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { idx, col, oi, oc, x0, y0, x1, y1 };
  }
  function blit(s, dx, dy, shadow) {
    const o = (dy || 0) * N + (dx || 0), idx = s.idx, col = s.col;
    if (shadow !== false && s.oi.length) {
      for (let i = 0; i < idx.length; i++) {
        const j = idx[i] + o + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (((c >> 16 & 255) * 0.76 + 12) << 16) | (((c >> 8 & 255) * 0.68) << 8) | ((c & 255) * 0.7)) >>> 0;
      }
    }
    if (idx.length) {
      bx0 = Math.min(bx0, s.x0 + (dx || 0)); bx1 = Math.max(bx1, s.x1 + (dx || 0));
      by0 = Math.min(by0, s.y0 + (dy || 0)); by1 = Math.max(by1, s.y1 + (dy || 0));
    }
    for (let i = 0; i < s.oi.length; i++) g[s.oi[i] + o] = s.oc[i];
    for (let i = 0; i < idx.length; i++) g[idx[i] + o] = col[i];
  }
  function dyn(fn, line, shadow) { blit(layer(fn, line), 0, 0, shadow); }
  function spark(x, y, r, c) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const W = C("#ffffff"), K = C(c || "#ffe27a");
    for (let k = 1; k <= r; k++) {
      const col = k > r / 2 ? K : W;
      put(x - k, y, col); put(x + k, y, col); put(x, y - k, col); put(x, y + k, col);
    }
    put(x, y, W);
    if (r > 2) { put(x - 1, y - 1, K); put(x + 1, y - 1, K); put(x - 1, y + 1, K); put(x + 1, y + 1, K); }
  }
  function twinkle(f, at, x, y, c, r) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, (r || 5) * Math.sin((t + 0.5) / 12 * Math.PI), c);
  }

  const LAVA = M("#09070b #151119 #241e29 #38303d #554a56 #82747c", TX.stone, 0.9);
  const GLASS = M("#09070b #17121e #2c2436 #524668 #9c8cb8", TX.none, 1.6);
  const HOT = M("#5a1004 #a82c06 #ec640c #ffa81c #ffe04c", TX.clay);
  const rock = layer(() => {
    dyn(() => poly([[12, 146], [15, 122], [26, 106], [34, 94], [50, 90], [60, 100], [72, 108], [74, 124], [86, 136], [88, 148], [66, 154], [28, 153]], LAVA, { t: 0.7, gr: 0.36, bv: 2 }));
    dyn(() => poly([[34, 96], [50, 92], [59, 101], [52, 114], [38, 112]], GLASS, { t: 0.8, gr: 0.6, bv: 1 }));
    dyn(() => poly([[52, 114], [59, 101], [71, 109], [73, 124], [62, 134]], LAVA, { t: 0.38, gr: 0.16, bv: 1 }));
    dyn(() => poly([[15, 123], [27, 108], [36, 114], [34, 134], [18, 140]], LAVA, { t: 0.82, gr: 0.3, bv: 1 }));
    dyn(() => poly([[36, 115], [52, 115], [62, 135], [50, 148], [35, 135]], LAVA, { t: 0.56, gr: 0.2, bv: 1 }));
    for (let i = 0; i < 46; i++) {
      const x = 18 + (hash(i, 91) * 62 | 0), y = 100 + (hash(i, 92) * 46 | 0);
      if (g[y * N + x]) { disc(x, y, 1 + hash(i, 93), "#0c090e"); put(x + 1, y + 1, C("#8a7c84")); }
    }
    for (const c of [[[40, 146], [46, 134], [56, 130], [60, 118]], [[20, 140], [28, 136], [32, 124]], [[64, 148], [70, 138], [80, 140]]]) {
      curve(c, "#c43c08", 2); curve(c, "#ffc030", 1);
    }
    for (const s of [[40, 98], [44, 96]]) rect(s[0], s[1], 3, 2, "#e8dcf8");
  });
  const tip = layer(() => {
    ell(51, 93, 9, 6.4, HOT, { a: -0.6 });
    ell(61, 104, 6, 4.4, HOT, { a: -0.5, add: -0.1 });
  });
  const COLORS = ["#6a4406", "#9c6a0a", "#d09a14", "#f0c430", "#ffe468", "#fff8b4"];
  const FIBERS = [];
  for (let i = 0; i < 54; i++) {
    const k = i / 53;
    FIBERS.push({
      x: 46 + hash(i, 1) * 18, y: 90 + hash(i, 2) * 6 + k * 14,
      ang: -1.5 + k * 1.34 + (hash(i, 3) - 0.5) * 0.16,
      len: 56 + hash(i, 4) * 30 + Math.sin(k * Math.PI) * 24,
      bend: 0.5 + hash(i, 5) * 0.55,
      ph: hash(i, 6) * 1.6,
      col: (hash(i, 7) * 6) | 0
    });
  }
  FIBERS.sort((p, q) => p.col - q.col);
  const CLIP = (x, y) => x > 8 && y > 9 && x < 153 && y < 153;
  function strand(s, a) {
    const pts = [];
    let x = s.x, y = s.y;
    const n = 14, step = s.len / n;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      pts.push([x, y]);
      const th = s.ang + s.bend * k * k * 1.3 + Math.sin(a - k * 4.2 + s.ph) * 0.24 * k;
      x += Math.cos(th) * step; y += Math.sin(th) * step;
      if (!CLIP(x, y)) break;
    }
    return pts;
  }
  function scene(f, a) {
    const all = FIBERS.map(s => strand(s, a));
    dyn(() => {
      for (let i = 0; i < all.length; i++) {
        const p = all[i], s = FIBERS[i], half = p.length >> 1;
        path(p, COLORS[s.col], 1);
        if (i % 3 === 0) path(p.slice(0, half + 1), COLORS[s.col], 2);
      }
    }, "#4a2c08");
    // 糸の上を光が走る
    for (let i = 0; i < all.length; i += 3) {
      const p = all[i], pos = Math.floor((f / 48 + FIBERS[i].ph) % 1 * p.length);
      if (pos < p.length - 1) seg(p[pos][0], p[pos][1], p[pos + 1][0], p[pos + 1][1], "#ffffff", 1);
      const e = p[p.length - 1];
      if (i % 2 === 0) disc(e[0], e[1], 1.4, "#fff8b4");
    }
    blit(rock);
    blit(tip);
    for (let i = 0; i < 20; i += 4) {
      const p = all[i * 2 + 3];
      const e = p[p.length - 3] || p[0];
      twinkle(f, i * 2 + 2, e[0], e[1], "#ffe468", 5);
    }
    for (let i = 0; i < 9; i++) {
      const p = (f / 48 + hash(i, 95)) % 1;
      const x = 92 + hash(i, 96) * 44 + p * 14, y = 56 + hash(i, 97) * 60 - p * 14;
      const r = Math.sin(p * Math.PI);
      if (r > 0.4) rect(Math.round(x), Math.round(y), 2, 2, i % 2 ? "#ffe468" : "#d09a14");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    data.fill(0);
    g = data;
    scene(f, f * TAU / 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return volcanic_peles_hair_hi;
}
]);
