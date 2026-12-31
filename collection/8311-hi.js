window.pixelBatch("8311-hi",[
function(){
const raw_gold_thread_spool_hi = (() => {
  // 輝く金糸が木芯に巻かれた織物金糸　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const WOOD = ["#32160c", "#562810", "#7e4218", "#a86226", "#cc883c", "#eab060", "#ffd894"];
  const GOLD = ["#5c2c04", "#8c4c06", "#bc7a0a", "#e4a612", "#fccc2c", "#ffe866", "#fff8b4", "#ffffee"];
  const grain = (x, y) => {
    const d = Math.hypot((x - 76) * 0.9, (y - 34) * 2.8) + noise(x * 0.12, y * 0.2) * 7;
    return d % 7 < 1.6 ? -0.2 : 0.02;
  };
  function flange(y) {
    lathe(82, y, y + 12, () => 54, 17, WOOD, { tex: (x, yy, u) => (noise(x * 0.07, yy * 0.8) - 0.5) * 0.45 });
    disc(82, y, 54, 17, WOOD, { tex: (x, yy) => grain(x, yy - y + 34) + 0.14 });
    arc(82, y, 52, 15.6, 0.2, 2.94, WOOD[6]);
    arc(82, y + 12, 53, 17, 0.25, 2.89, WOOD[1]);
  }
  function scene(f, T) {
    part("bottom", () => flange(120), "#1e0a04");
    const R = (y) => 41 + Math.sin(clamp((y - 36) / 84) * Math.PI) * 3;
    part(null, () => {
      lathe(82, 40, 114, R, 13, GOLD, {
        tex: (x, ys, u) => {
          const k = Math.floor(ys), row = ((ys + Math.sin(u * 2.3) * 0.8) % 3 + 3) % 3;
          const wave = Math.sin(ys * 0.16 + u * 3.2 - T * 2);
          let v = row < 1 ? -0.26 : row < 2 ? 0.07 : -0.02;
          v += (hash(Math.floor((x + k * 3) / 7), k) - 0.5) * 0.2;
          if (wave > 0.82) v += (wave - 0.82) * 1.6;
          if (Math.abs(u + 0.42) < 0.09) v += 0.22;
          return v - 0.04;
        }
      });
    }, "#4a2000");
    part("core", () => {
      disc(82, 120, 34, 9, GOLD, { tex: () => -0.34 });
    }, null);
    part(null, () => {
      lathe(82, 115, 119, () => 42, 13, GOLD, { tex: (x, ys) => (ys % 3 < 1 ? -0.24 : 0) - 0.08 });
    }, "#4a2000");
    part("lip", () => {
      arc(82, 120, 54, 17, 3.55, 5.87, WOOD[2], 2);
    }, null);
    part("front", () => {
      for (let y = 121; y < 138; y++) for (let x = 28; x <= 136; x++) {
        const u = (x - 82) / 54;
        if (y - 120 < 17 * Math.sqrt(1 - u * u) && y - 119 > 13 * Math.sqrt(Math.max(0, 1 - ((x - 82) / 42) ** 2))) put(x, y, tone(WOOD, 0.72 - u * 0.22 + grain(x, y - 86), x, y));
      }
    }, null);
    part("top", () => flange(28), "#1e0a04");
    part("hole", () => {
      disc(82, 28, 17, 6, WOOD, { tex: () => -0.2 });
      disc(82, 29, 12, 4, "#1c0a04");
      arc(82, 28, 18, 7, 0.2, 2.94, WOOD[6]);
      arc(82, 28, 34, 11, 0, TAU, WOOD[3]);
    }, null);
    part("brand", () => {
      lathe(82, 127, 128, () => 54.5, 17, GOLD, {});
    }, null);
    const sw = Math.sin(T) * 4, sw2 = Math.sin(T * 2 + 1) * 3;
    part(null, () => {
      const pts = spline([[115, 92], [128, 104], [138 + sw * 0.5, 120], [132 + sw, 138], [142 + sw2, 146], [149 + sw2 * 0.4, 138 + sw2]], 8);
      tube(pts, 2.6, 2, GOLD, { tex: (x, y, a) => ((a - f * 1.5 + 480) % 10 < 4 ? 0.34 : -0.06) });
    }, "#4a2000");
    for (const [x, y, at] of [[64, 62, 0], [100, 86, 9], [56, 100, 18], [104, 56, 27], [76, 80, 36], [44, 28, 42]]) twinkle(f, at, x, y, "#ffe84c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return raw_gold_thread_spool_hi;
},
function(){
const mexican_guitarron_bass_hi = (() => {
  // 背中が丸く膨らむ大型の低音ギターロン　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const AMB = ["#4a1604", "#762a06", "#a2460a", "#ca6a12", "#e8901e", "#fcb83c", "#ffdc80"];
  const DARK = ["#1c0806", "#32100a", "#4e1e0e", "#6e3014", "#92481e"];
  const SPR = ["#8c4c14", "#b87020", "#dc9a38", "#f4c05c", "#ffdc8c", "#fff0bc"];
  const BONE = ["#8c7460", "#c0ac90", "#e8d8bc", "#fff8e8"];
  const METAL = ["#3c3c54", "#70728c", "#a8aec4", "#e0e4f0", "#ffffff"];
  const body = () => spline([[82, 58], [101, 61], [110, 73], [107, 86], [112, 96], [124, 108], [125, 126], [112, 143], [82, 151], [52, 143], [39, 126], [40, 108], [52, 96], [57, 86], [54, 73], [63, 61], [82, 58]], 7);
  const grain = (x, y) => (noise(x * 0.55, y * 0.04) - 0.5) * 0.24 + (noise(x * 1.3, y * 0.09) > 0.68 ? -0.1 : 0);
  function scene(f, T) {
    const hit = f % 12, bob = hit < 2 ? 2 : hit < 4 ? 1 : 0;
    off(-2, bob, () => {
      part("belly", () => {
        const b = body().map(([x, y]) => [x + 14, y - 3]);
        poly(b, DARK, { lo: 0.1, hi: 0.75, tex: grain, bevel: 0.3 });
        path(spline([[118, 76], [126, 96], [138, 114], [136, 130], [124, 141]]), DARK[4], 2);
      });
      part("front", () => {
        const b = body();
        poly(b, AMB, { lo: 0.4, hi: 0.8, tex: grain, bevel: 0 });
        const inner = b.map(([x, y]) => [82 + (x - 82) * 0.87, 108 + (y - 108) * 0.9]);
        poly(inner, SPR, { lo: 0.18, hi: 0.86, tex: (x, y) => grain(x, y) - ((x - 82) ** 2 + (y - 112) ** 2 > 1200 ? 0.12 : 0), bevel: 0 });
        path(inner, DARK[2], 2);
        for (let i = 0; i < b.length; i += 2) {
          const x = 82 + (b[i][0] - 82) * 0.935, y = 108 + (b[i][1] - 108) * 0.95;
          rect(x, y, 2, 2, i % 4 ? "#f8f0e0" : "#c2222c");
        }
        arc(72, 118, 36, 30, 2.6, 3.7, "#fff4c8", 2);
      }, "#2a0a04");
      part("hole", () => {
        for (let k = 0; k < 16; k++) { const a = k * TAU / 16; ball(82 + Math.cos(a) * 18, 101 + Math.sin(a) * 18, 2.4, 2.4, k % 2 ? ["#6c0c14", "#c2222c", "#ff7054"] : ["#0c4a3a", "#1a8c5c", "#70dc98"]); }
        ball(82, 101, 15.5, 15.5, ["#4a1e0a", "#8c4c14", "#f4c05c"]);
        ball(82, 101, 13, 13, (x, y) => tone(["#0c0404", "#1e0a06", "#3a160a", "#5c2a10"], (x - 70) / 42 + (y - 90) / 42, x, y));
        poly([[95, 102], [109, 105], [110, 122], [100, 130], [93, 118]], DARK, { lo: 0.3, hi: 0.7 });
      }, null);
      part("bridge", () => {
        poly([[65, 130], [99, 130], [103, 134], [99, 138], [65, 138], [61, 134]], DARK, { lo: 0.3, hi: 0.75 });
        box(71, 131, 22, 3, BONE, { bevel: 0 });
      });
      part("neck", () => {
        poly([[73, 32], [91, 32], [93, 80], [71, 80]], AMB, { lo: 0.2, hi: 0.6, tex: grain });
        poly([[75, 33], [89, 33], [91, 82], [73, 82]], DARK, { lo: 0.1, hi: 0.5 });
      });
      part("head", () => {
        poly([[72, 33], [66, 13], [74, 10], [82, 13], [90, 10], [98, 13], [92, 33]], AMB, { lo: 0.3, hi: 0.8, tex: grain });
        poly([[76, 30], [73, 17], [82, 19], [91, 17], [88, 30]], DARK, { lo: 0.2, hi: 0.6 });
        box(73, 31, 18, 3, BONE, { bevel: 0 });
      });
      part("pegs", () => {
        for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
          const y = 15 + i * 7, x = 82 + s * (14 - i);
          tube([[x, y], [x + s * 9, y]], 1.6, 1.6, METAL);
          ball(x + s * 11, y, 4, 3.2, BONE, { spec: W });
          dot(82 + s * 6, y + 2, 1.5, METAL);
        }
      });
      for (let i = 0; i < 6; i++) {
        const x0 = 77 + i * 2, x1 = 73 + i * 3.6;
        const amp = Math.max(0, 1 - hit / 11) * 2.4 * (i % 2 ? 1 : 0.7);
        for (let y = 33; y <= 133; y++) {
          const u = (y - 33) / 100;
          const x = x0 + (x1 - x0) * u + Math.sin(u * Math.PI) * amp * Math.sin(f * 2.3 + i * 1.7);
          put(x, y, i < 3 ? (y % 3 ? "#fff0c8" : "#c89858") : "#f4f4ff");
          if (i < 3) put(x + 1, y, "#6c3c10");
          if (amp > 1 && y > 82 && y < 126 && (y + i) % 3 === 0) put(x - Math.round(amp * Math.sin(u * Math.PI)), y, "#ffe8a0");
        }
      }
      for (let k = 0; k < 5; k++) line(75 - (k > 2 ? 1 : 0), 39 + k * 9, 89 + (k > 2 ? 1 : 0), 39 + k * 9, "#a8aec4");
      sweep(46, 62, 118, 148, f * 5 - 60, 8, 0.25);
    });
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = Math.round(i === 1 ? 30 - p * 6 : 130 + i * 4 + Math.sin(p * 7) * 5), y = Math.round((i === 1 ? 92 : 60) - p * 40 - i * 2);
      part(null, () => {
        ball(x, y + 8, 4.6, 3.6, ["#123c8c", "#2a78d0", "#60bcf4", "#d0f4ff"], { rot: -0.4 });
        line(x + 4, y - 5, x + 4, y + 8, "#2a78d0", 2);
        tube([[x + 5, y - 5], [x + 11, y - 1], [x + 11, y + 4]], 2, 1.2, ["#123c8c", "#2a78d0", "#60bcf4"]);
      }, "#10204c");
    }
    for (const s of [-1, 1]) if (hit < 5) arc(82 + (s < 0 ? -2 : 6), 118, 54 + hit * 3, 30, s < 0 ? 2.9 : -0.25, s < 0 ? 3.35 : 0.2, "#e89028", 2);
    twinkle(f, 8, 58, 88, "#ffe8a0");
    twinkle(f, 32, 104, 138, "#ffe8a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return mexican_guitarron_bass_hi;
},
function(){
const web_accordion_fold_rows_hi = (() => {
  // 矢印の回転で見出しが開閉する折畳みUI　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const CARD = ["#a8b4d0", "#c8d2e8", "#e2e9f6", "#f3f6fd", "#ffffff"];
  const BLUE = ["#0c2c7c", "#1a4cbc", "#2c72e8", "#54a0fc", "#98ccff", "#dcf0ff"];
  const GRAY = ["#6c7894", "#96a2bc", "#bcc6da", "#dce2ee"];
  const pill = (x, y, w, h, p, o) => {
    const r = h / 2;
    poly([[x + r, y], [x + w - r, y], [x + w - 1, y + r * 0.4], [x + w, y + r], [x + w - 1, y + h - r * 0.4], [x + w - r, y + h], [x + r, y + h], [x + 1, y + h - r * 0.4], [x, y + r], [x + 1, y + r * 0.4]], p, o || { lo: 0.3, hi: 0.8 });
  };
  const card = (x, y, w, h, p) => poly([[x + 5, y], [x + w - 5, y], [x + w - 2, y + 1], [x + w - 1, y + 2], [x + w, y + 5], [x + w, y + h - 5], [x + w - 2, y + h - 1], [x + w - 5, y + h], [x + 5, y + h], [x + 2, y + h - 1], [x, y + h - 5], [x, y + 5], [x + 2, y + 1]], p, { lo: 0.55, hi: 0.95, bevel: 0.2 });
  function tri(cx, cy, ang, r, p) {
    const pts = [0, 1, 2].map(i => [cx + Math.cos(ang + i * TAU / 3) * r, cy + Math.sin(ang + i * TAU / 3) * r]);
    poly(pts, p, { lo: 0.35, hi: 0.8 });
  }
  function header(y, open, ang, icon) {
    card(14, y, 136, 24, open > 0.5 ? BLUE.slice(3) : CARD);
    part(null, () => tri(29, y + 12, ang, 8, open > 0.1 ? BLUE : GRAY), "#1c2858", false);
    ball(47, y + 12, 6, 6, icon);
    pill(58, y + 6, 56, 5, open > 0.5 ? BLUE.slice(0, 3) : GRAY.slice(0, 3));
    pill(58, y + 15, 38, 3, GRAY.slice(1));
    pill(125, y + 7, 17, 10, open > 0.5 ? BLUE.slice(1, 4) : GRAY.slice(1));
    rect(130, y + 11, 7, 2, W);
  }
  function scene(f, T) {
    const open = f < 6 ? 0 : f < 18 ? ease((f - 6) / 12) : f < 34 ? 1 : f < 46 ? 1 - ease((f - 34) / 12) : 0;
    const h = Math.round(open * 58);
    const y1 = 20 + Math.round((1 - open) * 24);
    const y2 = y1 + 29, yb = y2 + 24, y3 = yb + h + 5;
    part("c1" + y1, () => header(y1, 0, 0, ["#3c1c7c", "#7c48cc", "#b48cf8", "#ecdcff"]), "#28305c");
    if (h > 3) {
      part(null, () => {
        box(17, yb - 2, 130, h + 2, CARD.slice(1), { lo: 0.55, hi: 0.95, bevel: 0 });
        rect(20, yb, 3, h - 2, BLUE[2]); rect(23, yb, 1, h - 2, BLUE[4]);
        const dots = [["#8c3c08", "#e8841c", "#ffcc60"], ["#0c5c3c", "#1cac6c", "#80f0b0"], ["#7c1c4c", "#dc4c8c", "#ffb0d0"]];
        for (let i = 0; i < 3; i++) {
          const ry = yb + 4 + i * 18;
          if (ry + 4 > yb + h) continue;
          const vis = Math.min(13, yb + h - ry - 1);
          const slide = Math.round((1 - clamp(open * 2.6 - i * 0.6)) * 30);
          pill(30 + slide, ry, 112 - slide, vis, i === 1 ? BLUE.slice(3) : ["#dce4f4", "#f0f4fc", "#ffffff"]);
          if (vis > 9) {
            ball(39 + slide, ry + 6, 4, 4, dots[i], { spec: W });
            pill(48 + slide, ry + 3, 46 - i * 7, 3, GRAY.slice(0, 3));
            pill(48 + slide, ry + 8, 62 - i * 5 - slide * 0.5, 2, GRAY.slice(1));
            if (i === 1) { line(127, ry + 6, 130, ry + 9, BLUE[1], 2); line(130, ry + 9, 136, ry + 3, BLUE[1], 2); }
            else arc(132, ry + 6, 3.4, 3.4, 0, TAU, GRAY[1], 2);
          }
        }
      }, "#28305c");
    }
    part("c2" + y2 + "_" + Math.round(open * 12), () => header(y2, open, open * Math.PI / 2, ["#0c5c3c", "#1cac6c", "#48dc94", "#d0ffe4"]), open > 0.5 ? "#12286c" : "#28305c");
    part("c3" + y3, () => header(y3, 0, 0, ["#8c3c08", "#e8841c", "#ffb438", "#ffecb0"]), "#28305c");
    const click = (f >= 4 && f < 8) || (f >= 32 && f < 36);
    const away = f < 4 ? 1 - f / 4 * 0.4 : f < 10 ? 0 : f < 18 ? ease((f - 10) / 8) : f < 28 ? 1 : f < 34 ? 1 - ease((f - 28) / 5) : f < 37 ? 0 : ease((f - 37) / 9) * 0.6;
    const mx = Math.round(34 + away * 80), my = Math.round(y2 + 14 + away * 24 + (click ? 2 : 0));
    part(null, () => {
      poly([[mx, my], [mx + 22, my + 17], [mx + 13, my + 18], [mx + 18, my + 29], [mx + 11, my + 32], [mx + 7, my + 21], [mx, my + 27]], ["#c8d0e8", "#e8ecf8", "#ffffff"], { lo: 0.4, hi: 1 });
    }, "#141838");
    if (click) over(() => {
      for (let i = 0; i < 6; i++) {
        const a = Math.PI * 0.55 + i * 0.5, r = 8 + (f % 4) * 2;
        line(mx + Math.cos(a) * r, my + Math.sin(a) * r, mx + Math.cos(a) * (r + 5), my + Math.sin(a) * (r + 5), "#2c72e8", 2);
      }
    });
    sweep(16, 20, 148, 146, f * 8 - 80, 10, 0.3);
    twinkle(f, 20, 140, 24, "#98ccff");
    twinkle(f, 42, 18, 138, "#98ccff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return web_accordion_fold_rows_hi;
},
function(){
const animal_indian_giant_squirrel_hi = (() => {
  // 紫と赤茶とクリームに彩られたオオリス　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const PLUM = ["#1c0614", "#360a22", "#541232", "#76203e", "#9a3448", "#be5254"];
  const RUST = ["#3c0e06", "#6a1e08", "#98340c", "#c45414", "#e47c24", "#f8a844"];
  const CREAM = ["#946038", "#c08c54", "#e2b474", "#f6d69c", "#fff0cc", "#fffcec"];
  const BARK = ["#22100a", "#3e2012", "#5e3418", "#804c22", "#a46a34", "#c89050"];
  const fur = (dx, dy, s) => (x, y) => (noise((x * dy - y * dx) * 0.85, (x * dx + y * dy) * 0.18) - 0.5) * (s || 0.36);
  function fringe(pts, col, len, step) {
    const r = spline(pts, 10);
    for (let i = 1; i < r.length - 1; i += step || 2) {
      const dx = r[i + 1][0] - r[i - 1][0], dy = r[i + 1][1] - r[i - 1][1], L = Math.hypot(dx, dy) || 1;
      const k = len * (0.6 + hash(i, len) * 0.7);
      line(r[i][0], r[i][1], r[i][0] + dy / L * k + dx / L * k * 0.6, r[i][1] - dx / L * k + dy / L * k * 0.6, col, 2);
    }
  }
  function scene(f, T) {
    const sw = Math.sin(T) * 4, br = Math.round(Math.sin(T * 2));
    const nib = f % 8 < 4 ? 0 : 1;
    part(null, () => {
      const pts = spline([[84, 120], [60, 129], [42, 117], [38, 92], [42, 64], [48 + sw * 0.5, 44], [62 + sw, 34], [72 + sw * 1.2, 46]], 6);
      const radius = (i) => 8 + Math.sin(clamp(i / (pts.length - 1) * 0.85 + 0.1) * Math.PI) * 14;
      for (let i = pts.length - 1; i >= 0; i -= 2) {
        const [x, y] = pts[i], r = radius(i);
        const a = pts[Math.min(pts.length - 1, i + 2)], b = pts[Math.max(0, i - 2)];
        const L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, dx = (a[0] - b[0]) / L, dy = (a[1] - b[1]) / L;
        for (let k = 0; k < 7; k++) {
          const ang = k * 0.9 + i, s = hash(i, k) * 2 - 1;
          const bx = x - dy * s * r * 0.82, by = y + dx * s * r * 0.82;
          const tip = i > pts.length - 6;
          const col = tip ? CREAM[2 + (k % 3)] : -s * dy * -0.5 + -s * dx * 0.6 > 0.25 ? PLUM[4 + (k % 2)] : PLUM[2 + (k % 3)];
          const ex = bx + dx * 5 - dy * s * 5 + Math.cos(ang), ey = by + dy * 5 + dx * s * 5 + Math.sin(ang);
          line(bx, by, ex, ey, col, 2);
        }
        ball(x, y, r * 0.8, r * 0.8, i > pts.length - 6 ? CREAM : PLUM, { tex: fur(dx, dy, 0.55) });
      }
    }, "#14040e");
    part("branch", () => {
      tube(spline([[22, 142], [54, 137], [96, 139], [143, 133]]), 9, 7.5, BARK, { tex: (x, y, a, c) => (noise(a * 0.14, c * 5) - 0.5) * 0.55 });
      tube([[122, 137], [138, 147]], 4, 2, BARK);
      for (const [x, y] of [[40, 138], [118, 136]]) { ball(x, y, 4.5, 3, BARK); arc(x, y, 3, 2, 0, TAU, BARK[1]); }
      poly(spline([[131, 129], [136, 118], [146, 114], [142, 125], [131, 129]], 6), ["#14461c", "#2a7428", "#56a834", "#a0dc5c"], { lo: 0.25, hi: 0.8 });
      line(133, 127, 143, 117, "#b8ec70");
    });
    part("haunch", () => {
      ball(80, 111, 25, 23, PLUM, { tex: fur(0.7, 0.7) });
      tube(spline([[82, 126], [96, 130], [110, 130]]), 7, 5, RUST, { tex: fur(1, 0.1) });
      for (let k = 0; k < 4; k++) { line(108 + k * 3, 129, 111 + k * 3, 134, "#f6d69c", 2); put(111 + k * 3, 135, "#3c1a10"); }
    });
    off(0, br, () => {
      part("torso", () => {
        ball(95, 92, 23, 31, RUST, { rot: 0.28, tex: fur(0.3, 0.95) });
        ball(106, 93, 12, 23, CREAM, { rot: 0.24, tex: fur(0.25, 0.97, 0.28) });
        ball(85, 80, 17, 22, PLUM, { rot: 0.5, tex: fur(0.6, 0.8) });
        fringe([[93, 68], [85, 74], [78, 86], [77, 102]], PLUM[3], 3, 3);
        fringe([[112, 76], [117, 90], [115, 104]], CREAM[3], 3, 3);
      });
    });
    off(0, br + nib, () => {
      part("head", () => {
        for (const [x, y, s] of [[92, 37, -1], [112, 34, 1]]) {
          poly([[x - 8, y + 10], [x - 4 + s * 2, y - 8], [x + 1 + s * 2, y - 9], [x + 8, y + 8]], PLUM, { lo: 0.25, hi: 0.7 });
          poly([[x - 3, y + 7], [x - 1 + s, y - 2], [x + 3, y + 7]], ["#8c3c44", "#c46c68", "#eca090"], { bevel: 0 });
          for (let k = -1; k <= 1; k++) line(x + s * 2 + k * 2, y - 8, x + s * 3 + k * 4, y - 15 + Math.abs(k) * 2, PLUM[2 + k + 1]);
        }
        ball(104, 55, 23, 21, RUST, { tex: fur(1, -0.2) });
        ball(122, 62, 13, 10, CREAM, { rot: 0.25, tex: fur(1, 0.2, 0.22) });
        ball(108, 68, 14, 8, CREAM, { rot: -0.1, tex: fur(1, 0.3, 0.22) });
        poly(spline([[82, 52], [90, 36], [108, 34], [124, 45], [130, 55], [116, 50], [104, 47], [94, 52], [86, 64], [82, 52]], 6), PLUM, { lo: 0.3, hi: 0.7, tex: fur(1, 0.4), bevel: 0 });
        fringe([[83, 58], [88, 70], [100, 76]], CREAM[2], 4, 2);
        ball(133, 58, 4, 3.4, ["#4c1420", "#8c3440", "#d86c70"], { spec: "#ffd0c8" });
        line(132, 62, 130, 66, RUST[0]); path(spline([[124, 68], [130, 66], [133, 68]]), RUST[0]);
      }, "#1c0610");
      const blink = f >= 36 && f < 39;
      part(blink ? "shut" : "eye", () => {
        ball(111, 52, 8, 8, CREAM, { tex: () => 0.08 });
        if (blink) arc(111, 51, 6, 4, 0.2, 2.9, K, 2);
        else {
          ball(112, 52, 5.6, 6, ["#08040a", "#1a0a14", "#4a2430"]);
          rect(109, 48, 3, 3, W); put(114, 55, "#e8a878");
        }
      }, null);
      part("whisk", () => {
        for (const [a, b] of [[[126, 63], [142, 58]], [[126, 66], [143, 67]], [[124, 68], [139, 76]]]) path(spline([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 2], b]), "#8c6450");
      }, null);
    });
    off(0, br + nib, () => {
      part("arms", () => {
        tube(spline([[93, 82], [98, 96], [111, 93]]), 7, 4.6, RUST, { tex: fur(0.8, 0.6) });
        ball(123, 85, 10, 11, ["#4a2006", "#7c4210", "#b4701c", "#dc9c34", "#f8cc64"], { spec: "#fff0b0" });
        poly([[113, 80], [118, 72], [127, 72], [133, 80], [123, 78]], BARK, { lo: 0.3, hi: 0.8, tex: (x, y) => ((x + y) % 3 === 0 ? -0.22 : 0.08) });
        line(123, 68, 124, 73, BARK[3], 2);
        tube(spline([[100, 90], [112, 100], [121, 93]]), 5, 4, RUST, { tex: fur(0.9, 0.4) });
        for (let k = 0; k < 3; k++) {
          tube([[112, 90 + k * 1], [119, 85 + k * 4]], 2.2, 1.6, CREAM);
          put(120, 85 + k * 4, "#3c1a10");
          tube([[121, 95], [126 + k * 3, 93 - k * 3]], 2, 1.5, CREAM);
        }
      }, "#2c0a06");
    });
    twinkle(f, 6, 134, 34, "#ffd890");
    twinkle(f, 28, 24, 50, "#ffd890");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return animal_indian_giant_squirrel_hi;
},
function(){
const food_apfelstrudel_slice_hi = (() => {
  // 煮林檎と粉砂糖のアップルシュトゥルーデル　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function steam(x, y, h, f, seed) {
    over(() => {
      for (let k = 0; k < h; k++) {
        const ph = ((k - f + seed * 7) % 24 + 24) % 24;
        if (ph >= 17) continue;
        const sx = Math.round(x + Math.sin(k * 0.2 - f * TAU / 24 + seed * 2) * (1.5 + k * 0.09));
        const w = Math.round(1 + 2.4 * Math.sin((ph + 0.5) / 17.5 * Math.PI) * (1 - k / h * 0.5));
        put(sx - w, y - k, "#aaa3c6"); put(sx + w, y - k, "#aaa3c6");
        for (let i = 1 - w; i < w; i++) put(sx + i, y - k, i < 0 ? "#ffffff" : "#dfe3f7");
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const PLATE = ["#6a7cac", "#94a8d0", "#bccce8", "#dce8f8", "#f4f9ff", "#ffffff"];
  const CRUST = ["#5c2404", "#8c4008", "#b86010", "#dc881c", "#f4ae34", "#ffd060", "#ffeca0"];
  const APPLE = ["#7c3408", "#b0580c", "#d88416", "#f4ae2c", "#ffd258", "#ffee9c"];
  const RAISIN = ["#180612", "#341028", "#56203e", "#84405a"];
  const flaky = (x, y) => {
    const n = noise(x * 0.16, y * 0.16), m = noise(x * 0.5 + 9, y * 0.5);
    return (n - 0.5) * 0.36 + (m > 0.66 ? 0.14 : m < 0.3 ? -0.14 : 0);
  };
  function scene(f, T) {
    part("plate", () => {
      disc(82, 122, 70, 27, PLATE, { tex: () => 0.14 });
      disc(82, 120, 56, 19, PLATE, { tex: (x, y) => -0.18 + (y - 120) / 70 });
      arc(82, 122, 68, 25, 0.25, 2.9, PLATE[5], 2);
      arc(82, 120, 62, 22, 0, TAU, "#3f6cc0");
      for (let i = 0; i < 36; i++) { const a = i * TAU / 36; ball(82 + Math.cos(a) * 65, 122 + Math.sin(a) * 23.6, 1.4, 1, i % 3 ? "#4a7cd0" : "#2c54a0"); }
    }, "#2c3a6c");
    part("shadow", () => disc(86, 123, 50, 12, PLATE, { tex: () => -0.4 }), null);
    part("loaf", () => {
      const top = spline([[60, 70], [72, 54], [96, 48], [122, 52], [140, 66], [146, 86], [142, 108], [128, 120], [90, 126], [66, 120], [60, 70]], 6);
      poly(top, (x, y) => {
        const u = (x - 104) / 46, v = (y - 82) / 40;
        return tone(CRUST, 0.68 - u * 0.2 - v * 0.34 - (v > 0.5 ? (v - 0.5) * 0.5 : 0) + flaky(x, y), x, y);
      }, { bevel: 0.14 });
      for (let i = 0; i < 4; i++) {
        const c = spline([[78 + i * 15, 56 - (i === 1 || i === 2 ? 3 : 0)], [90 + i * 14, 72], [92 + i * 13, 96]]);
        path(c, CRUST[1], 2);
        path(c.map(([x, y]) => [x - 2, y - 1]), CRUST[6]);
      }
    }, "#3c1402");
    const cut = () => spline([[20, 90], [28, 72], [46, 63], [66, 66], [78, 80], [79, 101], [70, 117], [50, 125], [31, 120], [20, 106], [20, 90]], 6);
    part("face", () => {
      poly(cut(), CRUST, { lo: 0.45, hi: 0.85, tex: flaky });
      const c = cut().map(([x, y]) => [49 + (x - 49) * 0.82, 95 + (y - 95) * 0.82]);
      poly(c, APPLE, { lo: 0.15, hi: 0.62, bevel: 0 });
      for (let t = 0; t < 1; t += 0.004) {
        const a = t * TAU * 2.6 + 0.6, r = 3 + t * 23;
        const x = 49 + Math.cos(a) * r * 1.06, y = 95 + Math.sin(a) * r * 0.98 + noise(t * 40, 3) * 2;
        rect(x, y, 2, 2, t * 100 % 3 < 2 ? "#ffeca0" : "#f4ae34");
        put(x, y + 2, CRUST[2]);
      }
      for (const [x, y, rx, ry, r] of [[37, 82, 7, 6, 0.3], [62, 87, 6.5, 8, -0.5], [44, 110, 9, 6, 0.2], [66, 105, 6, 5, 0.8], [33, 98, 5, 7, -0.2], [52, 76, 6, 4.5, 0.1]]) {
        ball(x, y, rx + 1, ry + 1, APPLE, { rot: r, tex: () => -0.3 });
        ball(x, y, rx, ry, APPLE, { rot: r, spec: "#fffce0", tex: () => 0.14 });
      }
      for (const [x, y, r] of [[48, 89, 0.4], [55, 100, -0.6], [36, 110, 1], [59, 115, 0], [45, 96, 1.6], [63, 75, -0.3]]) ball(x, y, 4.4, 3.2, RAISIN, { rot: r, spec: "#c890a8" });
      path(cut(), CRUST[5]);
    }, "#3c1402");
    part("sugar", () => {
      for (let i = 0; i < 420; i++) {
        const x = 62 + hash(i, 21) * 76, y = 50 + Math.pow(hash(22, i), 1.7) * 44;
        if (((x - 102) / 42) ** 2 + ((y - 76) / 30) ** 2 > 1 || noise(x * 0.14, y * 0.14) < 0.45) continue;
        put(x, y, i % 4 ? "#fff8ec" : "#f8e0b8");
        if (i % 5 === 0) { put(x + 1, y, "#ffffff"); put(x, y + 1, "#ecc488"); }
      }
      for (let i = 0; i < 50; i++) put(28 + hash(i, 31) * 48, 66 + hash(32, i) * 8, "#ffffff");
    }, null);
    part("cream", () => {
      ball(130, 122, 17, 9, ["#b8a078", "#e0cc9c", "#f8ecc4", "#fffcec", "#ffffff"]);
      ball(129, 114, 11, 7, ["#c8b088", "#f0dcb0", "#fffcec", "#ffffff"]);
      ball(127, 108, 6, 5, ["#e0cc9c", "#fffcec", "#ffffff"]);
      arc(130, 118, 12, 7, 0.3, 2.6, "#e0cc9c");
      for (const s of [-1, 1]) poly(spline([[127, 108], [127 + s * 9, 98], [127 + s * 18, 98 + s * 3], [127 + s * 9, 108], [127, 108]], 6), ["#0c4a24", "#1c7c34", "#40b044", "#98e064"], { lo: 0.3, hi: 0.85 });
      line(130, 106, 141, 101, "#b8f080");
      ball(123, 121, 3.4, 3.4, ["#6c0818", "#c8142c", "#ff7060"], { spec: W });
      for (const [x, y] of [[26, 130], [38, 136], [96, 136], [52, 133]]) ball(x, y, 2.6, 1.8, CRUST);
    }, "#4c3820");
    for (let i = 0; i < 14; i++) {
      const p = ((f + i * 7) % 48) / 48, x = Math.round(64 + hash(i, 41) * 72 + Math.sin(p * 6 + i) * 3), y = Math.round(14 + p * 40 + hash(i, 5) * 8);
      over(() => {
        put(x, y, "#ffffff"); put(x + 1, y, "#b8c4e4"); put(x, y + 1, "#b8c4e4");
        if (i % 3 === 0) { put(x - 1, y, "#ffffff"); put(x, y - 1, "#ffffff"); put(x - 2, y, "#b8c4e4"); }
      });
    }
    steam(40, 58, 34, f, 0);
    steam(58, 52, 30, f, 1);
    for (const [x, y, at] of [[92, 60, 0], [120, 74, 12], [104, 92, 26], [48, 66, 36]]) twinkle(f, at, x, y, "#fff0b0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return food_apfelstrudel_slice_hi;
},
function(){
const copper_coffee_canister_hi = (() => {
  // 計量匙が蓋に収まる赤銅の珈琲保存缶　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const CU = ["#3a0e0a", "#621a0e", "#8e2e14", "#ba4a1e", "#dc6c2c", "#f49448", "#ffc080", "#ffe8c4"];
  const BRASS = ["#4c2c06", "#7c4e0a", "#ae7812", "#daa622", "#f8d048", "#ffee94", "#fffcdc"];
  const BEAN = ["#160804", "#2e1208", "#4c2010", "#6e3418", "#96502a"];
  const hammer = (x, y, u) => {
    const phi = Math.asin(clamp(u, -1, 1)) * 46;
    const row = Math.floor(y / 9), cx = Math.floor((phi + (row % 2) * 5) / 10);
    const dx = phi + (row % 2) * 5 - cx * 10 - 5, dy = y - row * 9 - 4.5;
    const d = Math.hypot(dx, dy * 1.05);
    if (d > 5) return -0.05;
    return (dx + dy) * -0.027 + (hash(cx, row) - 0.5) * 0.14;
  };
  function bean(x, y, rot) {
    ball(x, y, 9, 6.6, BEAN, { rot, spec: "#c88858" });
    const c = Math.cos(rot), s = Math.sin(rot);
    path(spline([[x - c * 8, y - s * 8], [x - s * 1.6, y + c * 1.6], [x + s * 1.6, y - c * 1.6], [x + c * 8, y + s * 8]]), BEAN[0], 2);
  }
  function scene(f, T) {
    part("body", () => {
      lathe(66, 48, 134, () => 47, 14, CU, { tex: (x, y, u) => hammer(x, y, u) - 0.02 });
    }, "#2a0804");
    part("foot", () => {
      lathe(66, 131, 137, () => 49, 14, CU, { tex: (x, y) => (y < 133 ? 0.18 : -0.1) });
    }, "#2a0804");
    part("collar", () => {
      lathe(66, 45, 49, () => 49, 14, BRASS, {});
    }, "#2a0804");
    part("lid", () => {
      lathe(66, 32, 43, () => 48, 14, CU, { tex: (x, y) => (y > 41 ? -0.18 : y < 34 ? 0.14 : 0) });
      disc(66, 32, 48, 14, CU, { tex: (x, y) => 0.12 + Math.sin(Math.hypot(x - 66, (y - 32) * 3.4) * 0.55) * 0.06 });
      arc(66, 32, 47, 13.4, 0.15, 3.0, CU[7]);
      arc(66, 32, 36, 10, 0, TAU, CU[3]);
      arc(66, 33, 35, 10, 0.3, 2.8, CU[7]);
    }, "#2a0804");
    part("knob", () => {
      lathe(66, 24, 30, () => 8, 3, BRASS, {});
      ball(66, 19, 13, 9, BRASS, { spec: W });
      arc(66, 20, 10, 5, 0.2, 2.9, BRASS[1]);
    }, "#3a1c04");
    part("badge", () => {
      ball(56, 94, 21, 23, BRASS, { tex: () => -0.02 });
      ball(56, 94, 17, 19, ["#2c0e06", "#4c1a0a", "#6e2c12", "#8e421c"], {});
      ball(56, 94, 9, 13, BRASS, { rot: 0.5, spec: W });
      path(spline([[62, 84], [55, 91], [57, 98], [50, 104]]), "#4c1a0a", 2);
      for (let i = 0; i < 20; i++) { const a = i * TAU / 20; put(56 + Math.cos(a) * 19, 94 + Math.sin(a) * 21, i % 2 ? BRASS[6] : BRASS[1]); }
      path(spline([[60, 72], [56, 67], [61, 63]]), BRASS[4]);
    }, "#2a0804");
    const pos = ((f * 3.4) % 163) - 30;
    for (let y = 46; y < 148; y++) for (let k = 0; k < 9; k++) {
      const x = Math.round(19 + pos + k - (y - 46) * 0.12), i = y * S + x;
      if (x >= 19 && x <= 113 && fb[i] && fb[i] !== rgb("#2a0804") && !((x - 56) ** 2 / 441 + (y - 94) ** 2 / 529 < 1)) fb[i] = mix(fb[i], rgb("#ffe0b0"), k > 1 && k < 6 ? 0.5 : 0.24);
    }
    part("hook", () => {
      tube(spline([[108, 58], [116, 54], [130, 52], [136, 58]]), 3, 3, BRASS);
      dot(110, 58, 4, BRASS);
    }, "#3a1c04");
    const sw = Math.sin(T * 2) * 0.13;
    const px = 134, py = 55, at = (d, side) => [px + Math.sin(sw) * d + Math.cos(sw) * side, py + Math.cos(sw) * d - Math.sin(sw) * side];
    part(null, () => {
      const ring = [];
      for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; ring.push(at(8 + Math.sin(a) * 8, Math.cos(a) * 6)); }
      tube(ring, 2.4, 2.4, BRASS);
      tube([at(16, 0), at(44, 0), at(56, 0)], 3, 4.4, BRASS, { tex: (x, y, a) => (a > 24 && a % 4 < 1.4 ? -0.28 : 0.04) });
      const [bx, by] = at(69, 0);
      ball(bx, by, 13, 14, BRASS, { rot: -sw, spec: W });
      ball(bx, by - 1, 9.4, 10, BRASS, { tex: (x, y) => (by - y) * 0.022 - 0.24 });
      ball(bx + 1, by + 2, 6, 5, BEAN, { spec: "#c88858" });
    }, "#3a1c04");
    part("beans", () => {
      bean(108, 141, -0.5); bean(124, 144, 0.4); bean(139, 138, -1.1); bean(118, 133, 1.2);
    }, "#140402");
    for (const [x, y, at2] of [[36, 62, 0], [90, 120, 16], [58, 18, 28], [142, 122, 40]]) twinkle(f, at2, x, y, "#ffd890");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return copper_coffee_canister_hi;
},
function(){
const fx_violet_rune_chains_hi = (() => {
  // 紫の魔光鎖が交差して締まる拘束効果　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
  }
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const VI = ["#2c0860", "#4c129c", "#7020d4", "#9a44fc", "#be80ff", "#e0bcff", "#fbf0ff"];
  const HOT = ["#4c129c", "#8c2ce8", "#c060ff", "#e8a8ff", "#ffe8ff", "#ffffff"];
  function chain(x0, y0, x1, y1, f, pull, dir) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const n = 11, step = L / n, bow = (1 - pull) * 4.5 * dir;
    const at = (s, o) => {
      const b = Math.sin(s / L * TAU) * bow;
      return [x0 + ux * s - uy * (o + b), y0 + uy * s + ux * (o + b)];
    };
    const links = [];
    for (let i = 0; i < n; i++) links.push({ i, c: (i + 0.5) * step, flat: i % 2 === 0 });
    links.sort((a, b) => (a.flat ? 0 : 1) - (b.flat ? 0 : 1));
    for (const { i, c, flat } of links) {
      const lit = ((i - f / 4 * dir) % 6 + 6) % 6 < 1.2;
      part(null, () => {
        const pts = [];
        if (flat) {
          for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU; pts.push(at(c + Math.cos(a) * step * 0.66, Math.sin(a) * 7.2)); }
          tube(pts, 2.9, 2.9, lit ? HOT : VI, { tex: () => 0.06 });
        } else {
          tube([at(c - step * 0.66, 0), at(c, 0), at(c + step * 0.66, 0)], 3.6, 3.6, lit ? HOT : VI, { tex: () => 0.04 });
        }
      }, "#1c0448");
    }
  }
  function diamond(cx, cy, rx, ry, p, edge) {
    part(null, () => {
      const t = [cx, cy - ry], r = [cx + rx, cy], b = [cx, cy + ry], l = [cx - rx, cy], c = [cx, cy];
      poly([t, c, l], p, { lo: 0.72, hi: 0.98, bevel: 0 });
      poly([t, r, c], p, { lo: 0.48, hi: 0.7, bevel: 0 });
      poly([l, c, b], p, { lo: 0.34, hi: 0.55, bevel: 0 });
      poly([c, r, b], p, { lo: 0.08, hi: 0.32, bevel: 0 });
      line(cx, cy - ry, cx, cy + ry, p[p.length - 2]); line(cx - rx, cy, cx + rx, cy, p[p.length - 3]);
    }, edge);
  }
  function scene(f, T) {
    const t = f % 24;
    const pull = t < 4 ? ease(t / 4) : t < 10 ? 1 : 1 - ease((t - 10) / 14);
    const inset = Math.round(pull * 4);
    const pulse = t >= 3 && t < 12 ? Math.sin((t - 3) / 9 * Math.PI) : 0;
    const ringR = 36 + Math.round(pulse * 8);
    for (let k = 0; k < 40; k++) {
      if (k % 5 === 4) continue;
      const a = k / 40 * TAU + T / 8;
      line(82 + Math.cos(a) * 49, 82 + Math.sin(a) * 49, 82 + Math.cos(a + 0.08) * 49, 82 + Math.sin(a + 0.08) * 49, pulse > 0.4 ? VI[4] : VI[2], 2);
    }
    for (let k = 0; k < 4; k++) {
      const a = k * TAU / 4 + T / 4;
      const x = Math.round(82 + Math.cos(a) * 60), y = Math.round(82 + Math.sin(a) * 60);
      part(null, () => {
        const G = [
          [[0, -7], [0, 7]], [[0, -4], [5, -1], [0, 2]], [[-4, 4], [0, 0], [4, 4]], [[-4, -6], [0, -2], [4, -6]]
        ];
        const runes = [[G[0], G[1]], [G[0], G[2]], [G[0], G[3]], [G[0], G[1], G[2]]];
        for (const s of runes[k]) path(s.map(([u, v]) => [x + u, y + v]), VI[4], 3);
        for (const s of runes[k]) path(s.map(([u, v]) => [x + u, y + v]), VI[6]);
      }, "#3c0c8c");
    }
    chain(22 + inset, 22 + inset, 142 - inset, 142 - inset, f, pull, 1);
    chain(142 - inset, 22 + inset, 22 + inset, 142 - inset, f, pull, -1);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = 82 + sx * (60 - inset), y = 82 + sy * (60 - inset);
      part(null, () => {
        poly([[x + sx * 11, y + sy * 11], [x - sx * 4, y + sy * 8], [x - sx * 2, y - sy * 2], [x + sx * 8, y - sy * 4]], VI, { lo: 0.3, hi: 0.95 });
        ball(x, y, 6, 6, HOT, { spec: W });
      }, "#1c0448");
    }
    over(() => {
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 + TAU / 16, r0 = 22, r1 = 22 + pulse * (k % 2 ? 24 : 16);
        if (pulse > 0.2 && k % 2 === 0) continue;
        if (pulse > 0.2) line(82 + Math.cos(a) * r0, 82 + Math.sin(a) * r0, 82 + Math.cos(a) * r1, 82 + Math.sin(a) * r1, VI[5], 2);
      }
    });
    const g1 = Math.round(pulse * 6);
    diamond(82, 82, 23 + g1, 29 + g1, VI, "#1c0448");
    diamond(82, 82, 13 + Math.round(g1 * 0.8), 17 + g1, HOT, "#8c2ce8");
    ball(82, 82, 4 + pulse * 3, 4 + pulse * 3, ["#e8a8ff", "#ffffff", "#ffffff"]);
    if (pulse > 0.3) over(() => {
      for (let k = 0; k < 72; k++) {
        const a = k / 72 * TAU;
        if (k % 6 < 4) put(82 + Math.cos(a) * ringR, 82 + Math.sin(a) * ringR, k % 2 ? "#c060ff" : "#f4d8ff");
      }
    });
    for (let i = 0; i < 12; i++) {
      const p = ((f + i * 4) % 24) / 24, a = i * 2.4;
      const r = 24 + p * 42, x = 82 + Math.cos(a) * r, y = 82 + Math.sin(a) * r * 0.95;
      over(() => {
        put(x, y, p < 0.5 ? "#f4d8ff" : "#9a44fc");
        if (p < 0.6) { put(x + 1, y, "#9a44fc"); put(x - 1, y, "#9a44fc"); put(x, y + 1, "#9a44fc"); put(x, y - 1, "#9a44fc"); }
      });
    }
    twinkle(f, 4, 82, 70, "#e8a8ff");
    twinkle(f, 28, 92, 90, "#e8a8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return fx_violet_rune_chains_hi;
},
function(){
const street_solar_wifi_tree_hi = (() => {
  // 葉型パネルが開く広場の太陽光充電樹　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return (0xff000000 | (Math.round(bb + ((b >> 16 & 255) - bb) * t) << 16) | (Math.round(gg + ((b >> 8 & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function sweep(x0, y0, x1, y1, pos, width, amt = 0.5) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const b = x - x0 + (y - y0) * 0.6 - pos, i = y * S + x;
        if (b >= 0 && b < width && g[i]) g[i] = mix(g[i], 0xffffffff, b < 2 || b > width - 3 ? amt * 0.5 : amt);
      }
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const PV = ["#071238", "#0e2260", "#183a92", "#2658c0", "#4484e4", "#8cc0fc"];
  const WH = ["#646e94", "#8e9abc", "#b8c4dc", "#dce6f4", "#f4f8ff", "#ffffff"];
  const LED = ["#0c4c9c", "#1484e0", "#38c0fc", "#90ecff", "#e8ffff"];
  const LF = ["#0c3c24", "#186030", "#2c8c3c", "#54b844", "#98e064"];
  const DECK = ["#282c44", "#414662", "#5e6482", "#828aa4", "#acb4c8", "#d4dae8"];
  function leafPanel(cx, cy, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (a, b) => [cx + c * a - s * b, cy + s * a + c * b];
    const shape = spline([P(0, 0), P(len * 0.22, -wid * 0.82), P(len * 0.55, -wid), P(len * 0.84, -wid * 0.62), P(len, 0), P(len * 0.84, wid * 0.62), P(len * 0.55, wid), P(len * 0.22, wid * 0.82), P(0, 0)], 5);
    poly(shape, (x, y) => {
      const a = (x - cx) * c + (y - cy) * s, b = -(x - cx) * s + (y - cy) * c;
      const ca = ((a % 9) + 9) % 9, cb = ((b % 8) + 8) % 8;
      if (ca < 1.2 || cb < 1.2) return "#6c9cdc";
      let t = 0.5 - (x - cx) * 0.004 - (y - cy) * 0.006 + (b < 0 ? 0.14 : -0.1) - ca * 0.022 - cb * 0.018;
      return tone(PV, t, x, y);
    }, { bevel: 0 });
    path(shape, WH[3], 2);
    line(...P(0, 0), ...P(len * 0.92, 0), WH[4], 2);
  }
  function scene(f, T) {
    const hx = 82, hy = 55;
    part("deck", () => {
      lathe(82, 136, 142, () => 48, 9, DECK, {});
      disc(82, 136, 48, 9, DECK, { tex: (x, y) => 0.18 + ((x + y * 3) % 14 < 1 ? -0.24 : 0) });
      arc(82, 136, 46, 8, 0.2, 2.9, DECK[5]);
      arc(82, 143, 47, 8, 0.4, 2.7, LED[2]);
    }, "#141628");
    part("trunk", () => {
      lathe(82, 62, 134, (y) => 7 + (y > 112 ? (y - 112) * 0.38 : 0) + (y < 70 ? (70 - y) * 0.4 : 0), 4, WH, { tex: (x, y) => (y % 24 < 1 ? -0.3 : 0) });
    }, "#242c50");
    const angs = [-TAU * 0.385, -TAU * 0.115, -Math.PI + 0.02, -0.02, TAU * 0.415, TAU * 0.085];
    const lens = [53, 53, 64, 64, 56, 56];
    for (let i = 0; i < 6; i++) {
      const step = Math.round(Math.sin(T * 2 + i * 1.3)), wob = step * 0.03;
      part("p" + i + step, () => leafPanel(hx + Math.cos(angs[i]) * 8, hy + Math.sin(angs[i]) * 8, angs[i] + wob, lens[i] - (i < 2 ? 8 : 0), i < 2 ? 17 : 16), "#040a24");
    }
    part("hub", () => {
      ball(hx, hy, 14, 14, WH, { spec: W });
      ball(hx, hy, 9, 9, ["#141c40", "#283468", "#44548c"], {});
    }, "#141c40");
    const beat = (Math.sin(T * 4) + 1) / 2;
    part(null, () => ball(hx, hy, 5 + beat * 2, 5 + beat * 2, LED, { spec: W, tex: () => beat * 0.3 - 0.06 }), null);
    for (let i = 0; i < 3; i++) {
      const r = 14 + i * 7;
      if (Math.floor(f / 4) % 4 > i) arc(hx, hy - 8, r, r, Math.PI * 1.32, Math.PI * 1.68, "#38c0fc", 3);
    }
    const glow = Math.round(beat * 3);
    part("lamp" + glow, () => {
      poly([[76, 92], [88, 92], [89, 126], [75, 126]], ["#0a1440", "#182868", "#283c8c"], { lo: 0.3, hi: 0.7 });
      const c = glow > 1 ? LED[4] : glow > 0 ? LED[3] : LED[2];
      poly([[85, 96], [77, 111], [82, 111], [79, 123], [87, 107], [82, 107]], c, { bevel: 0 });
    }, "#141c40");
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 12) % 24) / 24;
      over(() => {
        for (let a = 0.05; a < 3.1; a += 0.07) put(82 + Math.cos(a) * (15 + p * 34), 137 + Math.sin(a) * (4 + p * 8), p < 0.5 ? LED[3] : LED[1]);
      });
    }
    part("bench", () => {
      for (const s of [-1, 1]) {
        const x = 82 + s * 32;
        lathe(x, 126, 136, (y) => 9 - (y - 126) * 0.18, 3, WH, {});
        for (const [dx, dy, r] of [[-7, -3, 7], [6, -4, 7], [0, -9, 8], [-2, -1, 7]]) ball(x + dx, 125 + dy, r, r, LF, { tex: (a, b) => (noise(a * 0.7, b * 0.7) - 0.5) * 0.5 });
        lathe(x, 127, 130, () => 11, 3, WH, {});
      }
    }, "#10241c");
    for (const s of [-1, 1]) {
      const x = 82 + s * 17;
      part("post" + s, () => { box(x - 2, 126, 4, 12, DECK, { lo: 0.4, hi: 0.9 }); }, "#141628");
      part(null, () => ball(x, 125, 3.6, 3.6, LED, { tex: () => (Math.floor(f / 6) % 2 === (s > 0 ? 0 : 1) ? 0.25 : -0.2), spec: W }), "#0c2860");
    }
    sweep(14, 8, 150, 92, ((f * 5) % 240) - 30, 9, 0.38);
    for (const [x, y, at] of [[42, 34, 0], [122, 36, 12], [30, 70, 24], [132, 76, 36]]) twinkle(f, at, x, y, "#90ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return street_solar_wifi_tree_hi;
},
function(){
const seebeck_thermocouple_fan_hi = (() => {
  // 湯と氷の温度差で回るゼーベック実験　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }

  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function box(x, y, w, h, p, o) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], p, o); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 2)), pts = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    path(pts, c, w);
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function lathe(cx, y0, y1, rf, ry, p, o = {}) {
    let R = 0;
    for (let y = y0; y <= y1; y++) R = Math.max(R, rf(y));
    for (let y = Math.floor(y0); y <= y1 + ry; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        let r = rf(clamp(y, y0, y1)), u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const ys = y - ry * Math.sqrt(1 - u * u);
        if (ys < y0 - 0.5 || ys > y1 + 0.5) continue;
        r = rf(clamp(ys, y0, y1)); u = (x - cx) / r;
        if (Math.abs(u) > 1) continue;
        const k = Math.sqrt(1 - u * u);
        let t = Math.max(0, -0.66 * u + 0.66 * k) * 0.82 + 0.1;
        if (u > 0.78) t += 0.18;
        if (o.tex) t += o.tex(x, ys, u);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function disc(cx, cy, rx, ry, p, o = {}) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v > 1) continue;
        let t = 0.56 - u * 0.24 - v * 0.26;
        if (o.tex) t += o.tex(x, y);
        const c = paint(p, t, x, y);
        if (c) put(x, y, c);
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function spark(x, y, r, c = "#ffe66d") {
    if (r < 1) return;
    over(() => {
      for (let i = -r - 1; i <= r + 1; i++) {
        if (Math.abs(i) > r) { put(x + i, y, "#8a5a7a"); put(x, y + i, "#8a5a7a"); continue; }
        const col = Math.abs(i) > r / 2 ? c : W;
        put(x + i, y, col); put(x, y + i, col);
      }
      if (r > 2) { rect(x - 1, y - 1, 3, 3, W); put(x - 2, y - 2, c); put(x + 2, y - 2, c); put(x - 2, y + 2, c); put(x + 2, y + 2, c); }
    });
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) spark(x, y, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 2, 1][t], c);
  }
  function dot(x, y, r, c, edge) {
    if (edge) ball(x, y, r + 1, r + 1, edge);
    ball(x, y, r, r, c);
  }
  function steam(x, y, h, f, seed) {
    over(() => {
      for (let k = 0; k < h; k++) {
        const ph = ((k - f + seed * 7) % 24 + 24) % 24;
        if (ph >= 17) continue;
        const sx = Math.round(x + Math.sin(k * 0.2 - f * TAU / 24 + seed * 2) * (1.5 + k * 0.09));
        const w = Math.round(1 + 2.4 * Math.sin((ph + 0.5) / 17.5 * Math.PI) * (1 - k / h * 0.5));
        put(sx - w, y - k, "#aaa3c6"); put(sx + w, y - k, "#aaa3c6");
        for (let i = 1 - w; i < w; i++) put(sx + i, y - k, i < 0 ? "#ffffff" : "#dfe3f7");
      }
    });
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const RED = ["#560a10", "#8a1418", "#be2820", "#e44830", "#fc7850", "#ffb490", "#ffe4d0"];
  const BLU = ["#0a2464", "#123c96", "#1c60c4", "#328cea", "#64bcfc", "#a8e4ff", "#e4faff"];
  const METAL = ["#30344c", "#545a76", "#7e88a4", "#aab4cc", "#d6deee", "#ffffff"];
  const COP = ["#4c1c08", "#843410", "#bc5818", "#e8842c", "#ffb460", "#ffe0b0"];
  const BASE = ["#2a120a", "#4a2410", "#6e3c1a", "#965a28", "#bc7c3c", "#dca25c"];
  const R = (y) => 27 - (y - 80) * 0.06;
  function beaker(cx, P, key) {
    part(key, () => {
      lathe(cx, 80, 134, R, 8, P, { tex: (x, y) => (y % 17 < 1 && x < cx - 4 ? 0.2 : 0) });
      lathe(cx, 78, 82, () => 29, 8, METAL, {});
      disc(cx, 78, 29, 8, METAL, { tex: () => 0.14 });
      disc(cx, 78, 24, 6, P, { tex: (x, y) => 0.02 + (noise(x * 0.3, y * 0.6) - 0.5) * 0.5 });
      for (let y = 92; y < 124; y += 4) line(cx - R(y) + 6, y, cx - R(y) + 8, y, "#ffffff", 2);
      line(cx + 17, 94, cx + 16, 122, P[5], 2);
    }, "#1c0c28");
  }
  function scene(f, T) {
    part("base", () => {
      poly([[16, 134], [148, 134], [153, 142], [11, 142]], BASE, { lo: 0.6, hi: 0.9, tex: (x, y) => (noise(x * 0.08, y * 0.8) - 0.5) * 0.35 });
      box(11, 142, 142, 9, BASE, { lo: 0.2, hi: 0.6, tex: (x, y) => (noise(x * 0.08, y * 0.8) - 0.5) * 0.35 });
    }, "#1c0a04");
    beaker(42, RED, "hot");
    beaker(122, BLU, "cold");
    part("badge", () => {
      ball(40, 112, 5, 7, ["#ffd8a0", "#fff4dc", "#ffffff"]);
      poly([[35, 111], [40, 99], [45, 111]], "#fff4dc", { bevel: 0 });
      ball(41, 114, 2, 3, RED);
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3;
        line(122 - Math.cos(a) * 9, 110 - Math.sin(a) * 9, 122 + Math.cos(a) * 9, 110 + Math.sin(a) * 9, "#f0fcff", 2);
        for (const s of [-1, 1]) dot(122 + s * Math.cos(a) * 9, 110 + s * Math.sin(a) * 9, 1.8, "#ffffff");
      }
    }, null);
    part("module", () => {
      tube(spline([[50, 79], [50, 66], [58, 60], [72, 60]]), 4.4, 4.4, COP);
      tube(spline([[114, 79], [114, 66], [106, 60], [92, 60]]), 4.4, 4.4, METAL);
      box(68, 62, 28, 13, ["#1c1c30", "#30304c", "#484868", "#68688c"], { lo: 0.3, hi: 0.8 });
      box(70, 59, 24, 4, ["#c8c0b0", "#ece6d8", "#ffffff"], { lo: 0.4, hi: 0.9 });
      box(70, 75, 24, 4, ["#c8c0b0", "#ece6d8", "#ffffff"], { lo: 0.2, hi: 0.7 });
      for (let x = 72; x < 93; x += 5) box(x, 65, 3, 8, COP, { lo: 0.4, hi: 0.9 });
      box(79, 40, 6, 20, METAL, { lo: 0.3, hi: 0.85 });
    }, "#1c0c28");
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 8) % 24) / 24;
      const hot = p * 2;
      const x = hot < 1 ? 50 + hot * 24 : 90 + (hot - 1) * 24;
      const y = hot < 1 ? 66 - ease(hot * 1.6) * 6 : 60 + ease((hot - 1) * 1.6 - 0.6) * 6;
      over(() => { rect(x - 1, y - 1, 3, 3, "#ffe040"); put(x, y, W); put(x - 2, y, "#c87800"); put(x + 2, y, "#c87800"); put(x, y - 2, "#c87800"); put(x, y + 2, "#c87800"); });
    }
    const spin = f / 48 * TAU * 4;
    over(() => {
      for (let k = 0; k < 3; k++) arc(82, 37, 30, 30, spin + k * TAU / 3 + 0.5, spin + k * TAU / 3 + 1.25, "#8cb4e0", 2);
    });
    for (let k = 0; k < 3; k++) {
      const a = spin + k * TAU / 3;
      const c = Math.cos(a), s = Math.sin(a);
      const P = (u, v) => [82 + c * u - s * v, 37 + s * u + c * v];
      part(null, () => {
        poly(spline([P(4, -3), P(14, -10), P(24, -9), P(27, 0), P(22, 6), P(12, 6), P(4, 3), P(4, -3)], 5), METAL, { lo: 0.4, hi: 0.95 });
        path(spline([P(7, 0), P(17, -3), P(24, -2)]), METAL[5]);
      }, "#1c2040");
    }
    part("cap", () => {
      ball(82, 37, 8, 8, METAL, { spec: W });
      ball(82, 37, 3.4, 3.4, COP, { spec: W });
    }, "#1c2040");
    const bub = [[30, 0], [44, 7], [55, 14], [36, 19]];
    for (const [x, at] of bub) {
      const p = ((f + at) % 24) / 24;
      const bx = x + Math.sin(p * 9) * 2;
      if (p < 0.8) over(() => arc(bx, 82 - p * 8, 1.6 + p, 1.4 + p * 0.6, 0, TAU, "#ffd8c0"));
    }
    for (const [x, y] of [[110, 76], [128, 79], [136, 76]]) {
      part("ice" + x, () => {
        poly([[x - 7, y - 6], [x + 4, y - 8], [x + 8, y - 4], [x + 7, y + 4], [x - 4, y + 5], [x - 8, y + 1]], BLU.slice(3), { lo: 0.35, hi: 0.95, bevel: 0.3 });
        line(x - 5, y - 4, x + 3, y - 6, W);
      }, "#123c96");
    }
    steam(32, 68, 46, f, 0);
    steam(18, 80, 34, f, 2);
    for (let i = 0; i < 7; i++) {
      const p = ((f + i * 7) % 48) / 48;
      const x = Math.round(132 + (i % 3) * 7 + Math.sin(p * 7 + i) * 4), y = Math.round(28 + p * 42 + (i % 2) * 5);
      spark(x, y, i % 2 ? 3 : 2, "#48b4f4");
    }
    for (let y = 98; y < 130; y += 1) if ((y + f) % 24 < 2) line(100, y, 103, y, "#c8f0ff");
    twinkle(f, 6, 110, 92, "#a8e4ff");
    twinkle(f, 30, 90, 30, "#ffe040");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return seebeck_thermocouple_fan_hi;
},
function(){
const alpine_krummholz_ridge_hi = (() => {
  // 強風で低く這う這松の尾根岩盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const fb = new Uint32Array(N), top = new Uint32Array(N), zb = new Float32Array(N);
  const cache = new Map(), hexes = new Map(), ramps = new Map(), pool = [];
  let g = fb, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    if (typeof h === "number") return h;
    let v = hexes.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      hexes.set(h, v);
    }
    return v;
  }
  function ramp(list) {
    let r = ramps.get(list);
    if (!r) ramps.set(list, r = list.map(rgb));
    return r;
  }
  function put(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    g[y * S + x] = rgb(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(list, t, x, y) {
    const r = ramp(list), i = Math.round(t * (r.length - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.55);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function paint(p, t, x, y) {
    if (typeof p === "string") return rgb(p);
    if (typeof p === "function") { const c = p(x, y, t); return c ? rgb(c) : 0; }
    return tone(p, t, x, y);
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
  function clamp(v, a = 0, b = 1) { return v < a ? a : v > b ? b : v; }
  function ball(cx, cy, rx, ry, p, o = {}) {
    const rot = o.rot || 0, ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
        if (d > 0.72 && nx + ny > 0.55) t += 0.17;
        if (o.tex) t += o.tex(x, y);
        let c = paint(p, t, x, y);
        if (o.spec && -0.42 * nx - 0.52 * ny + 0.74 * nz > 0.968) c = rgb(o.spec);
        if (c) put(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(pts, p, o = {}) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of pts) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.22 : o.lo, hi = o.hi === undefined ? 0.8 : o.hi, bv = o.bevel === undefined ? 0.22 : o.bevel;
    for (let y = Math.floor(b); y <= d; y++) {
      for (let x = Math.floor(a); x <= c; x++) {
        if (!inside(pts, x + 0.01, y + 0.01)) continue;
        let t = lo + (hi - lo) * (1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
        if (bv) {
          if (!inside(pts, x - 1, y - 2)) t += bv;
          else if (!inside(pts, x + 2, y + 2)) t -= bv;
        }
        if (o.tex) t += o.tex(x, y);
        const col = paint(p, t, x, y);
        if (col) put(x, y, col);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = (w - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function path(pts, c, w = 1) {
    for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c, w);
  }
  function spline(p, steps = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function tube(pts, r0, r1, p, o = {}) {
    const R = Math.max(r0, r1), len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[len.length - 1] || 1;
    let ax = S, ay = S, cx = 0, cy = 0;
    for (const q of pts) { ax = Math.min(ax, q[0]); ay = Math.min(ay, q[1]); cx = Math.max(cx, q[0]); cy = Math.max(cy, q[1]); }
    const za = Math.max(0, Math.floor(ax - R - 1)), zc = Math.min(S, Math.ceil(cx + R + 2));
    for (let y = Math.max(0, Math.floor(ay - R - 1)); y <= Math.min(S - 1, cy + R + 1); y++) zb.fill(0, y * S + za, y * S + zc);
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1], dx = pts[i][0] - x0, dy = pts[i][1] - y0, L = dx * dx + dy * dy || 1, seg = Math.sqrt(L);
      for (let y = Math.floor(Math.min(y0, y0 + dy) - R); y <= Math.max(y0, y0 + dy) + R; y++) {
        for (let x = Math.floor(Math.min(x0, x0 + dx) - R); x <= Math.max(x0, x0 + dx) + R; x++) {
          if (x < 0 || y < 0 || x >= S || y >= S) continue;
          const s = clamp(((x - x0) * dx + (y - y0) * dy) / L);
          const ex = x - x0 - s * dx, ey = y - y0 - s * dy, along = len[i - 1] + s * seg;
          const w = r0 + (r1 - r0) * along / total, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), j = y * S + x, z = nz * w + 0.001;
          if (z <= zb[j]) continue;
          zb[j] = z;
          const nx = ex / w, ny = ey / w;
          let t = Math.max(0, -0.48 * nx - 0.58 * ny + 0.66 * nz) * 0.86 + 0.1;
          if (d > 0.65 && nx + ny > 0.5) t += 0.16;
          if (o.tex) t += o.tex(x, y, along, (ex * dy - ey * dx) / seg / w);
          const c = paint(p, t, x, y);
          if (c) put(x, y, c);
        }
      }
    }
  }
  function part(key, draw, edge = K, shadow = true) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const buf = pool.pop() || new Uint32Array(N), pg = g, px = ox, py = oy;
      const ob = [bx0, by0, bx1, by1];
      g = buf; ox = 0; oy = 0; bx0 = by0 = S; bx1 = by1 = 0;
      draw();
      g = pg; ox = px; oy = py;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = by0 - 1; y <= by1 + 2; y++) {
        for (let x = bx0 - 1; x <= bx1 + 1; x++) {
          const i = y * S + x;
          if (buf[i]) { idx.push(i); col.push(buf[i]); }
          else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
          else if (buf[i - 2 * S - 1] || buf[i - S - 1]) sh.push(i);
        }
      }
      for (const i of idx) buf[i] = 0;
      pool.push(buf);
      L = { idx, col, ol, sh, x0: bx0, y0: by0, x1: bx1, y1: by1 };
      [bx0, by0, bx1, by1] = ob;
      if (key) cache.set(key, L);
    }
    const d = oy * S + ox;
    if (edge) {
      const e = rgb(edge);
      if (shadow) for (const i of L.sh) { const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (const i of L.ol) if (g[i + d]) g[i + d] = e;
    }
    for (let i = 0; i < L.idx.length; i++) g[L.idx[i] + d] = L.col[i];
    bx0 = Math.min(bx0, L.x0 + ox); by0 = Math.min(by0, L.y0 + oy); bx1 = Math.max(bx1, L.x1 + ox); by1 = Math.max(by1, L.y1 + oy);
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function over(fn) { const p = g; g = top; fn(); g = p; }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S] || fb[i - 2 * S];
          if (n) c = (0xff000000 | (30 + (n >> 16 & 255) * 0.2 | 0) << 16 | (12 + (n >> 8 & 255) * 0.15 | 0) << 8 | (24 + (n & 255) * 0.18 | 0)) >>> 0;
        }
        screen[i] = top[i] || c;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const ROCK = ["#232336", "#3a3a50", "#56566a", "#757486", "#96949e", "#bab6b8", "#dcd8d0"];
  const PINE = ["#061c18", "#0c3022", "#14482a", "#216432", "#38843a", "#60a444", "#94c45c"];
  const BARK = ["#1c0e0a", "#3a2014", "#5c361e", "#80522c", "#a67844"];
  const rocky = (x, y) => (noise(x * 0.14 + y * 0.05, y * 0.09) - 0.5) * 0.3 + (noise(x * 0.6, y * 0.6) - 0.5) * 0.18 + (hash(x, y) > 0.96 ? 0.14 : 0);
  function facet(pts, lo, hi) { poly(pts, ROCK, { lo, hi, tex: rocky, bevel: 0.16 }); }
  function clump(cx, cy, rx, ry, k) {
    ball(cx, cy, rx * 0.86, ry * 0.8, PINE, { tex: () => -0.2 });
    const n = Math.round(rx * ry * 0.34);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + k, r = Math.sqrt((i + 0.5) / n);
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const lit = -Math.sin(a) * r * 0.75 - Math.cos(a) * r * 0.35 + (hash(i, k) - 0.5) * 0.4;
      const c = lit > 0.62 ? 6 : lit > 0.3 ? 5 : lit > 0 ? 4 : lit > -0.3 ? 3 : 2;
      line(x, y, x + 3, y - 2, PINE[c]);
      line(x, y, x + 4, y, PINE[Math.max(0, c - 1)]);
      line(x, y, x + 2, y + 2, PINE[Math.max(0, c - 2)]);
    }
  }
  function scene(f, T) {
    part("rock", () => {
      const base = [[15, 148], [19, 120], [32, 103], [50, 96], [66, 82], [90, 76], [112, 82], [132, 80], [146, 98], [150, 126], [147, 148], [120, 152], [60, 151]];
      poly(base, ROCK, { lo: 0.25, hi: 0.55, tex: rocky });
      facet([[19, 120], [32, 103], [50, 96], [56, 118], [40, 130]], 0.6, 0.82);
      facet([[15, 148], [19, 120], [40, 130], [46, 150]], 0.34, 0.58);
      facet([[56, 118], [50, 96], [66, 82], [90, 76], [88, 104], [72, 122]], 0.55, 0.78);
      facet([[40, 130], [56, 118], [72, 122], [78, 150], [46, 150]], 0.4, 0.66);
      facet([[88, 104], [90, 76], [112, 82], [120, 110], [100, 122]], 0.34, 0.6);
      facet([[72, 122], [88, 104], [100, 122], [106, 151], [78, 150]], 0.26, 0.52);
      facet([[120, 110], [132, 80], [146, 98], [150, 126], [134, 130]], 0.1, 0.38);
      facet([[100, 122], [120, 110], [134, 130], [132, 150], [106, 151]], 0.2, 0.42);
      for (const c of [[[56, 118], [60, 132], [54, 140], [58, 150]], [[100, 122], [96, 134], [102, 142]], [[120, 110], [126, 122], [122, 136], [128, 150]], [[32, 103], [34, 116], [28, 124]], [[72, 122], [66, 128], [68, 138]]]) {
        path(c, ROCK[0], 2); path(c.map(([x, y]) => [x + 2, y]), ROCK[5]);
      }
      for (const [x, y, rx] of [[30, 138, 7], [88, 143, 9], [116, 138, 6], [62, 108, 5], [140, 140, 7]]) ball(x, y, rx, rx * 0.4, ["#3c4a20", "#66762c", "#98a040", "#c4c464"], { tex: (a, b) => (noise(a, b) - 0.5) * 0.6 });
    }, "#141422");
    part("trunks", () => {
      for (const [pts, r0, r1] of [
        [[[36, 106], [44, 88], [66, 74], [96, 66], [128, 62]], 7, 2.6],
        [[[52, 98], [72, 92], [94, 86], [124, 90], [142, 86]], 5.4, 2],
        [[[44, 90], [46, 72], [60, 58], [86, 46], [110, 42]], 5, 2]
      ]) tube(spline(pts), r0, r1, BARK, { tex: (x, y, a, c) => (noise(a * 0.2, c * 5) - 0.5) * 0.5 });
      tube(spline([[38, 104], [28, 112], [24, 126]]), 3.4, 1.4, BARK);
      tube(spline([[40, 106], [42, 120], [50, 128]]), 3, 1.2, BARK);
    }, "#120804");
    const wind = (i) => Math.round(Math.sin(T * 2 - i * 0.8) * 2 + Math.sin(T * 4 - i * 1.7) * 0.8);
    const C = [[50, 56, 20, 13], [76, 42, 22, 13], [106, 37, 23, 12], [130, 44, 16, 9], [34, 76, 18, 13], [66, 63, 24, 14], [97, 56, 27, 13], [127, 61, 21, 11], [142, 68, 10, 6], [86, 74, 22, 11], [116, 79, 24, 11], [140, 86, 11, 7], [50, 84, 14, 10]];
    C.forEach(([x, y, rx, ry], i) => {
      off(wind(x * 0.06 + i * 0.2), i % 3 === 0 ? Math.round(Math.sin(T * 2 + i)) : 0, () => part("c" + i, () => clump(x, y, rx, ry, i + 1), "#041410"));
    });
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      const x0 = 14 + p * 104 + (i % 2) * 6, y = [24, 112, 68, 16][i], len = Math.round(8 + Math.sin(p * Math.PI) * 30);
      over(() => {
        for (let k = 0; k < len; k++) {
          const x = x0 + k, yy = y + Math.round(Math.sin((x + i * 20) * 0.09) * 3);
          if (x > 150) break;
          const mid = k > len * 0.25 && k < len * 0.8;
          put(x, yy - 1, mid ? "#ffffff" : "#c8d0ec");
          put(x, yy, mid ? "#e4e8fa" : "#a8b0d4");
          if (mid) put(x, yy + 1, "#8c94bc");
        }
      });
    }
    for (let i = 0; i < 6; i++) {
      const p = ((f + i * 8) % 48) / 48;
      const x = 60 + p * 84, y = 30 + (i * 19) % 90 + Math.sin(p * 12 + i) * 5;
      over(() => { put(x, y, "#60a444"); put(x + 1, y, "#94c45c"); put(x + 2, y - 1, "#38843a"); put(x - 1, y + 1, "#216432"); });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); top.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return alpine_krummholz_ridge_hi;
}
]);
