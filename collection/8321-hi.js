window.pixelBatch("8321-hi",[
function(){
const bg_herb_drying_loft_hi = (() => {
  // 梁から色とりどりの薬草束が下がる景　12fps・48コマ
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

  const WOOD = ["#1c0a06", "#341408", "#50220e", "#703416", "#945022", "#b87434", "#dca054"];
  const PLANK = ["#28120e", "#3c1c12", "#542a18", "#6c3a20", "#86502c"];
  const LAV = ["#2c1250", "#4c2484", "#7040b4", "#9a68dc", "#c49cf4", "#e8d4ff"];
  const YEL = ["#7c4404", "#b4700a", "#e4a414", "#fcd034", "#fff088", "#fffcd0"];
  const ROSE = ["#5c0c28", "#98163c", "#d02c54", "#f45c74", "#ffa0a8"];
  const SAGE = ["#163020", "#285034", "#427448", "#66985c", "#98bc7c", "#c8dca4"];
  const WHT = ["#8c8468", "#bcb498", "#e4dec4", "#fffcec"];
  const woody = (x, y) => (noise(x * 0.08, y * 0.9) - 0.5) * 0.45;
  function herb(x, y, kind, len, amp) {
    const flower = kind === 0 ? LAV : kind === 1 ? YEL : kind === 2 ? ROSE : kind === 3 ? WHT : SAGE;
    const tie = y + 9;
    for (let i = -4; i <= 4; i++) {
      const ex = x + i * 2.6 + (hash(i, x) - 0.5) * 3 + amp * len, ey = y + len - Math.abs(i) * 2.4 - hash(x, i) * 4;
      const pts = spline([[x + i * 0.4, y + 4], [x + i * 0.7 + amp * 8, tie + 2], [ex, ey]], 6);
      path(pts, SAGE[1 + ((i + 6) % 3)], 1);
      if (kind === 4) {
        for (let k = 5; k < pts.length; k += 2) ball(pts[k][0] + (k % 4 ? 2 : -2), pts[k][1], 2.8, 1.8, SAGE, { rot: k % 4 ? 0.7 : -0.7 });
      } else {
        if (i % 2 === 0) ball(pts[8][0] + 2, pts[8][1], 2.4, 1.4, SAGE, { rot: 0.8 });
        if (kind === 0) for (let k = 0; k < 6; k++) ball(ex + (k % 2 ? 1 : -1), ey - k * 2.2 + 3, 2, 1.8, LAV, { tex: () => (k < 2 ? 0.12 : -0.04) });
        else {
          ball(ex, ey, 3.4, 3.2, flower, { tex: (a, b) => (hash(a, b) - 0.5) * 0.4 });
          if (kind === 2) arc(ex, ey, 1.6, 1.4, 0, 4.4, ROSE[1]);
        }
      }
    }
    poly([[x - 4, tie - 2], [x + 4, tie - 2], [x + 3, tie + 3], [x - 3, tie + 3]], ["#a8843c", "#d8b464", "#f8dc98"], { lo: 0.3, hi: 0.9 });
    line(x - 2, tie + 3, x - 5, tie + 9, "#d8b464"); line(x + 2, tie + 3, x + 4, tie + 10, "#f8dc98");
    line(x, y - 4, x, y + 6, "#d8b464", 2);
  }
  function scene(f, T) {
    part("room", () => {
      poly([[15, 47], [82, 13], [149, 47], [149, 149], [15, 149]], PLANK, { lo: 0.3, hi: 0.7, bevel: 0, tex: (x, y) => (noise(x * 0.9, y * 0.06) - 0.5) * 0.35 - (x % 13 === 0 ? 0.3 : 0) });
    });
    part("skylight", () => {
      poly([[96, 27], [128, 42], [128, 68], [96, 55]], WOOD, { lo: 0.4, hi: 0.8 });
      poly([[100, 33], [124, 45], [124, 63], [100, 52]], (x, y) => tone(["#5c9cdc", "#8cc4f4", "#c4e8fc", "#f4fcff"], 1 - (y - 33) / 34 + (noise(x * 0.12, y * 0.2) > 0.62 ? 0.3 : 0), x, y), { bevel: 0 });
      line(112, 39, 112, 58, WOOD[4], 2); line(100, 42, 124, 54, WOOD[4], 2);
    }, "#140604");
    const beam = (x, y) => {
      const d = x + (y - 46) * 0.78;
      return y > 44 && ((d > 98 && d < 124) || (d > 129 && d < 142));
    };
    part("floor", () => {
      box(15, 130, 135, 19, WOOD, { lo: 0.3, hi: 0.66, tex: woody });
      line(16, 131, 148, 131, WOOD[6]);
      for (let x = 30; x < 150; x += 34) line(x, 132, x - 6, 148, WOOD[1]);
    }, "#140604");
    for (let y = 40; y < 150; y++) {
      for (let x = 14; x < 150; x++) {
        const i = y * S + x;
        if (fb[i] && beam(x, y) && (x + y) % 2 === 0) fb[i] = mix(fb[i], rgb("#ffd890"), 0.3);
        else if (fb[i] && beam(x, y)) fb[i] = mix(fb[i], rgb("#ffe4a8"), 0.14);
      }
    }
    part("frame", () => {
      for (const x of [15, 141]) box(x, 46, 9, 103, WOOD, { lo: 0.25, hi: 0.66, tex: (a, b) => woody(b, a) });
      tube([[18, 48], [82, 15], [146, 48]], 4.6, 4.6, WOOD, { tex: (x, y, a) => woody(a, y) });
      tube([[24, 76], [40, 58]], 3.4, 3.4, WOOD);
      tube([[140, 76], [124, 58]], 3.4, 3.4, WOOD);
    }, "#140604");
    part("stock", () => {
      box(26, 122, 34, 20, WOOD, { lo: 0.35, hi: 0.8, tex: woody });
      for (let y = 127; y < 140; y += 6) line(27, y, 58, y, WOOD[1]);
      for (let i = 0; i < 14; i++) ball(30 + hash(i, 1) * 26, 120 + hash(2, i) * 4, 4, 2.4, i % 3 === 0 ? LAV : SAGE, { rot: hash(i, i) * 3 });
      ball(80, 133, 11, 10, ["#4c1c0c", "#8c3c18", "#c46028", "#ec9450", "#ffc890"], { spec: "#ffe8c8" });
      lathe(80, 119, 123, () => 6, 2, ["#4c1c0c", "#8c3c18", "#c46028", "#ec9450"], {});
      lathe(103, 125, 138, () => 8, 3, ["#284864", "#4478a0", "#78b0d0", "#b8e0f0", "#ffffff"], {});
      box(98, 121, 10, 4, WOOD, { lo: 0.5, hi: 0.9 });
      for (let i = 0; i < 16; i++) put(97 + hash(i, 4) * 12, 130 + hash(5, i) * 10, i % 2 ? "#fcd034" : "#66985c");
      ball(128, 138, 14, 5, ["#5c3410", "#94601c", "#c8922c", "#f0c054"]);
      for (let i = 0; i < 20; i++) ball(118 + hash(i, 6) * 20, 133 + hash(7, i) * 5, 2.4, 2, i % 2 ? YEL : ROSE);
      lathe(128, 138, 143, (y) => 14 - (y - 138) * 0.8, 3, ["#5c3410", "#94601c", "#c8922c", "#f0c054"], { tex: (x, y) => ((Math.floor(x / 3) + Math.floor(y / 2)) % 2 ? -0.18 : 0.12) });
    }, "#140604");
    part("beam", () => {
      box(14, 55, 136, 9, WOOD, { lo: 0.36, hi: 0.76, tex: woody });
      for (const x of [18, 144]) dot(x, 59, 2, ["#1c1420", "#50404c", "#a89ca0"]);
      ball(62, 59, 3, 2, WOOD[1]); ball(120, 60, 2.4, 1.6, WOOD[1]);
    }, "#140604");
    const H = [[34, 0, 46], [58, 1, 38], [82, 2, 50], [106, 4, 40], [130, 3, 45]];
    H.forEach(([x, kind, len], i) => {
      const amp = Math.round(Math.sin(T * 2 + i * 1.4) * 4) / 4 * 0.07;
      part("h" + i + "_" + amp, () => herb(x, 64, kind, len, amp), "#140a14", false);
    });
    for (let i = 0; i < 22; i++) {
      const p = ((f + i * 11) % 48) / 48;
      const y = 50 + hash(i, 17) * 66 + p * 10, x = 104 - (y - 46) * 0.78 + hash(18, i) * 30 + Math.sin(p * TAU + i) * 2;
      if (p > 0.1 && p < 0.85) over(() => { put(x, y, "#fff8d0"); if (i % 4 === 0) { put(x + 1, y, "#ffd880"); put(x, y + 1, "#ffd880"); } });
    }
    twinkle(f, 8, 104, 38, "#c4e8fc");
    twinkle(f, 30, 74, 128, "#ffe8c8");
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
return bg_herb_drying_loft_hi;
},
function(){
const carnival_ring_bottle_pole_hi = (() => {
  // 傾く瓶に輪を掛ける瓶釣り棒遊び　12fps・48コマ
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

  const GLASS = ["#04281c", "#0a442a", "#106838", "#1c9048", "#40bc60", "#88e488", "#d8ffd0"];
  const RED = ["#540a14", "#880e1c", "#c01c24", "#ea3c2c", "#ff7450", "#ffbc9c"];
  const CRM = ["#a8906c", "#cfbc94", "#ece0bc", "#fff8e0", "#ffffff"];
  const WOOD = ["#341608", "#5c2a0e", "#88461a", "#b46a2c", "#dc9446", "#fcc474"];
  function scene(f, T) {
    const t = f / 48;
    const hook = t < 0.3 ? ease(t / 0.3) : t < 0.82 ? 1 : 1 - ease((t - 0.82) / 0.18);
    const lift = t < 0.36 ? 0 : t < 0.56 ? ease((t - 0.36) / 0.2) : t < 0.7 ? 1 : t < 0.82 ? 1 - ease((t - 0.7) / 0.12) : 0;
    part("mat", () => {
      poly([[20, 126], [144, 126], [154, 141], [10, 141]], CRM, { lo: 0.45, hi: 0.9 });
      for (let k = 0; k < 9; k += 2) {
        const x0 = 20 + k * 13.8, x1 = x0 + 13.8, u0 = 10 + k * 16, u1 = u0 + 16;
        poly([[x0, 126], [x1, 126], [u1, 141], [u0, 141]], RED, { lo: 0.45, hi: 0.8, bevel: 0 });
      }
      box(10, 141, 145, 10, CRM, { lo: 0.3, hi: 0.7, bevel: 0 });
      for (let x = 10; x < 154; x += 32) box(x, 141, Math.min(16, 155 - x), 10, RED, { lo: 0.2, hi: 0.55, bevel: 0 });
      line(11, 142, 153, 142, "#fff8e0");
    }, "#2a0a10");
    part("shade", () => disc(86, 133, 62, 5, RED, { tex: () => -0.44 }), null);
    const pivx = 140, pivy = 121, th = lift * 0.26;
    const B = (u, v) => [pivx - u * Math.cos(th) + v * Math.sin(th), pivy - u * Math.sin(th) - v * Math.cos(th)];
    part(null, () => {
      const half = (u) => u < 0 || u > 106 ? 0 : u < 6 ? 13 + u * 0.66 : u < 58 ? 17 : u < 78 ? 7 + 10 * (0.5 + 0.5 * Math.cos((u - 58) / 20 * Math.PI)) : u < 98 ? 7 : 9;
      const ca = Math.cos(th), sa = Math.sin(th);
      for (let y = 30; y < 148; y++) for (let x = 20; x < 156; x++) {
        const u = (pivx - x) * ca + (pivy - y) * sa, v = (x - pivx) * sa - (y - pivy) * ca, w = half(u);
        if (!w || Math.abs(v) > w) continue;
        const k = v / w;
        let l = 0.36 + k * 0.26 + Math.sqrt(1 - k * k) * 0.2 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
        if (Math.abs(k - 0.5) < 0.1) l += 0.3;
        if (k < -0.8) l += 0.14;
        if (u >= 98) l += u < 100 ? -0.3 : 0.1;
        put(x, y, tone(GLASS, l, x, y));
      }
      path([B(12, 10), B(58, 10)], GLASS[6], 2);
      path([B(62, 10), B(78, 4), B(95, 4)], GLASS[6]);
      const lab = [B(22, 13), B(52, 13), B(52, -13), B(22, -13)];
      poly(lab, CRM, { lo: 0.45, hi: 0.95 });
      path([B(25, 10), B(49, 10), B(49, -10), B(25, -10), B(25, 10)], RED[2]);
      const [sx, sy] = B(37, 0);
      const star = [];
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, r = i % 2 ? 4 : 9; star.push([sx + Math.cos(a) * r, sy + Math.sin(a) * r]); }
      poly(star, ["#a8600c", "#e8a018", "#ffd03c", "#fff098"], { lo: 0.4, hi: 0.95, bevel: 0.2 });
      for (const u of [10, 60]) path([B(u, 15), B(u, -15)], GLASS[1]);
    }, "#02160e");
    const [mx, my] = B(92, 0);
    const rx = Math.round(46 + (mx - 46) * hook + Math.sin(T * 2) * 5 * (1 - hook));
    const ry = Math.round(62 + (my - 62) * hook - Math.sin(hook * Math.PI) * 14);
    const tipx = Math.round(78 - (78 - mx - 8) * hook * 0.4), tipy = Math.round(20 + (1 - hook) * 3 + hook * 8 - lift * 9);
    part(null, () => {
      tube([[149, 58], [133, 47]], 5.6, 4.8, RED, { tex: (x, y, a) => (a % 5 < 1.3 ? -0.22 : 0.06) });
      tube([[133, 47], [105, 34], [tipx, tipy]], 3.8, 1.8, WOOD, { tex: (x, y, a) => (a % 17 < 1.6 ? -0.34 : 0) });
      dot(133, 47, 4.6, ["#4c3404", "#a87c10", "#f0c030", "#fff0a0"]);
      dot(tipx, tipy, 3, ["#4c3404", "#a87c10", "#f0c030", "#fff0a0"]);
    }, "#1c0804");
    part(null, () => {
      const sag = (1 - lift) * hook * 5 + (1 - hook) * 2;
      path(spline([[tipx, tipy], [(tipx + rx) / 2 - sag, (tipy + ry - 8) / 2 + sag], [rx, ry - 10]]), "#5c4c40", 2);
    }, null);
    part(null, () => {
      const c = Math.cos(hook * (0.9 - th)), s = Math.sin(hook * (0.9 - th));
      const rw = 15 - hook * 6, rh = 8 + hook * 7;
      const ring = [];
      for (let i = 0; i <= 32; i++) {
        const a = i / 32 * TAU, u = Math.cos(a) * rw, v = Math.sin(a) * rh;
        ring.push([rx + u * c - v * s, ry + u * s + v * c]);
      }
      tube(ring, 3.8, 3.8, RED, { tex: (x, y, a) => (a % 12 < 3 ? 0.16 : -0.02) });
      dot(rx, ry - rh - 1, 3, CRM);
    }, "#2e0610");
    if (t > 0.3 && t < 0.42) for (let i = 0; i < 5; i++) {
      const a = -2.8 + i * 0.55, r = 17 + (f % 6) * 2;
      over(() => line(mx + Math.cos(a) * r, my + Math.sin(a) * r, mx + Math.cos(a) * (r + 6), my + Math.sin(a) * (r + 6), "#f0a010", 2));
    }
    if (lift > 0.9) { spark(30, 66, 4 + (f % 4 < 2 ? 1 : 0)); spark(62, 56, 3); spark(20, 94, 3, "#88e488"); }
    part("rings", () => {
      for (const [x, y] of [[26, 130], [32, 126]]) {
        const ring = [];
        for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU; ring.push([x + Math.cos(a) * 14, y + Math.sin(a) * 5]); }
        tube(ring, 3, 3, x > 28 ? ["#0c2c6c", "#1c58bc", "#3c8cec", "#8cc8ff"] : RED);
      }
    }, "#140a20");
    twinkle(f, 4, 104, 108, "#d8ffd0");
    twinkle(f, 26, 128, 110, "#d8ffd0");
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
return carnival_ring_bottle_pole_hi;
},
function(){
const electric_spice_grinder_cup_hi = (() => {
  // 透明ドームで香辛料を挽く粉砕機　12fps・48コマ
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

  const STEEL = ["#2c3048", "#4a5270", "#6e7896", "#98a2bc", "#c4ccde", "#e8eef8", "#ffffff"];
  const DARK = ["#10121e", "#1e2234", "#323850", "#4c5470"];
  const DOME = ["#8cb4d8", "#acd0ea", "#cce6f6", "#e4f4fc", "#ffffff"];
  const PEP = ["#48080c", "#80101a", "#b82024", "#e44030", "#ff7c58"];
  const ANIS = ["#2c0e06", "#54200c", "#803814", "#ac5820", "#d88438", "#f4b064"];
  const brushed = (x, y, u) => (noise(x * 2.2, y * 0.04) - 0.5) * 0.16 + (Math.abs(u + 0.4) < 0.1 ? 0.3 : 0) + (Math.abs(u - 0.45) < 0.05 ? 0.16 : 0);
  function anise(x, y, r, rot) {
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8;
      tube([[x, y], [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55], [x + Math.cos(a) * r, y + Math.sin(a) * r]], r * 0.27, 1, ANIS);
      ball(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, 1.6, 1.6, ["#8c5418", "#d8a040", "#ffe098"]);
    }
    dot(x, y, 2.2, ANIS);
  }
  const corn = (x, y, r) => ball(x, y, r, r, PEP, { spec: "#ffb8a0", tex: (a, b) => (noise(a * 0.9, b * 0.9) - 0.5) * 0.3 });
  function scene(f, T) {
    const shake = f % 4 < 2 ? 0 : 1;
    off(shake, 0, () => {
      part("glassback", () => {
        lathe(82, 30, 90, () => 44, 11, DOME, { tex: () => 0.04 });
        ball(82, 42, 44, 27, (x, y, t) => (y <= 44 ? tone(DOME, t * 0.6 + 0.4, x, y) : 0));
      }, "#3c5c90");
      part("cup", () => {
        lathe(82, 80, 90, () => 36, 9, STEEL, { tex: (x, y, u) => brushed(x, y, u) - 0.14 });
        disc(82, 80, 36, 9, STEEL, { tex: () => -0.2 });
        disc(82, 81, 30, 7, DARK);
        for (let i = 0; i < 26; i++) ball(56 + hash(i, 2) * 52, 79 + hash(3, i) * 6, 2.6, 2, i % 3 ? PEP : ANIS);
      }, "#141830");
    });
    const spin = f / 48 * TAU * 6;
    over(() => {
      for (let k = 0; k < 2; k++) {
        const a = spin * 0.5 + k * Math.PI;
        arc(82, 77, 30, 8, a, a + 0.9, "#ffffff", 2);
        arc(82, 77, 25, 6, a + 1.2, a + 1.8, "#c4ccde");
      }
    });
    off(shake, 0, () => {
      part(null, () => {
        for (let k = 0; k < 2; k++) {
          const a = spin + k * Math.PI, c = Math.cos(a), s = Math.sin(a);
          poly([[82 - c * 4 + s * 3, 74 - s * 1], [82 + c * 27, 74 + s * 7 - 5], [82 + c * 29, 74 + s * 7 - 1], [82 + c * 5, 79 + s * 2]], STEEL, { lo: 0.55, hi: 1, bevel: 0.2 });
        }
        lathe(82, 70, 79, () => 5, 2, STEEL, {});
        ball(82, 69, 5, 4, STEEL, { spec: W });
      }, "#141830");
    });
    const orbit = f / 48 * TAU;
    for (let i = 0; i < 9; i++) {
      const a = orbit * (i % 2 ? 2 : 1) + i * TAU / 9;
      const x = 82 + Math.cos(a) * (18 + (i % 3) * 8), y = 48 + (i % 4) * 7 + Math.sin(a * 2 + i) * 6;
      if (i === 0 || i === 4) part(null, () => anise(x, y, 10, spin / 8 + i), "#240a02", false);
      else part(null, () => corn(x, y, 3.6 + (i % 2)), "#30040a", false);
    }
    for (let i = 0; i < 46; i++) {
      const a = orbit * 3 + i * 2.4, r = 8 + hash(i, 6) * 30, p = ((f + i * 5) % 24) / 24;
      const x = 82 + Math.cos(a) * r, y = 72 - p * 46 + Math.sin(a) * 4;
      over(() => {
        put(x, y, i % 4 === 0 ? "#f4b064" : i % 4 === 1 ? "#4c1c0c" : "#c82c24");
        if (i % 3 === 0) put(x + 1, y, "#803814");
      });
    }
    off(shake, 0, () => {
      part("glassfront", () => {
        arc(82, 42, 44, 27, Math.PI, TAU, "#f4fcff", 2);
        line(38, 42, 38, 88, "#f4fcff", 2); line(125, 42, 125, 88, "#8cb4d8", 2);
        arc(82, 42, 37, 22, 3.4, 4.2, "#ffffff", 3);
        line(45, 46, 45, 76, "#ffffff", 2); line(50, 50, 50, 62, "#ffffff");
        line(117, 52, 117, 80, "#e4f4fc", 2);
        arc(82, 42, 44, 11, 0, Math.PI, "#acd0ea");
      }, null);
      part("knob", () => {
        lathe(82, 13, 17, () => 10, 3, STEEL, { tex: brushed });
        disc(82, 13, 10, 3, STEEL, { tex: () => 0.25 });
      }, "#141830");
      part("body", () => {
        lathe(82, 94, 134, (y) => 43 + (y > 124 ? (y - 124) * 0.3 : 0), 11, STEEL, { tex: brushed });
        lathe(82, 89, 93, () => 46, 11, STEEL, { tex: (x, y, u) => brushed(x, y, u) + 0.1 });
        arc(82, 89, 45, 10.4, 0.1, 3.04, "#ffffff");
        lathe(82, 135, 140, () => 45, 11, DARK, {});
        ball(82, 120, 15, 14, STEEL, { tex: () => -0.08 });
        ball(82, 120, 11, 10, PEP, { spec: "#ffd8c8" });
        arc(82, 120, 6, 5.4, -0.9, 4.04, "#fff4e8", 2); line(82, 112, 82, 118, "#fff4e8", 2);
      }, "#10142a");
    });
    part(null, () => {
      const led = f % 16 < 8;
      ball(108 + shake, 126, 3.4, 3.4, led ? ["#0c6c2c", "#28d454", "#a0ffb0", "#ffffff"] : ["#0c3c1c", "#1c7c34", "#48b060"]);
    }, "#04200c");
    if (f % 4 < 2) for (const s of [-1, 1]) {
      arc(82, 116, 58, 34, s < 0 ? 2.85 : -0.15, s < 0 ? 3.3 : 0.3, "#8c94bc", 2);
      arc(82, 116, 65, 40, s < 0 ? 2.95 : -0.08, s < 0 ? 3.2 : 0.18, "#8c94bc", 2);
    }
    part("spill", () => {
      corn(32, 143, 5); corn(42, 147, 4); anise(132, 141, 12, 0.3); corn(144, 147, 3.4);
    }, "#24060a");
    sweep(36, 14, 128, 140, ((f * 6) % 288) - 40, 8, 0.3);
    twinkle(f, 8, 52, 28, "#c8f0ff");
    twinkle(f, 30, 112, 104, "#c8f0ff");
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
return electric_spice_grinder_cup_hi;
},
function(){
const aluminum_safety_cut_ruler_hi = (() => {
  // 指を守る段差付きの赤いアルミ定規　12fps・48コマ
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

  const RED = ["#46040e", "#740818", "#a41020", "#cc1c28", "#ea3834", "#fc6c54", "#ffac94", "#ffe4d8"];
  const STEEL = ["#363a52", "#5c6280", "#8a92ae", "#bac2d8", "#e2e8f6", "#ffffff"];
  const ANG = -0.5, C = Math.cos(ANG), Sn = Math.sin(ANG);
  const brushed = (x, y) => (noise((x * C + y * Sn) * 0.05, (-x * Sn + y * C) * 1.6) - 0.5) * 0.2;
  const P = (u, v, z) => [80 + u * C - v * Sn, 92 + u * Sn + v * C - (z || 0)];
  const L = 66;
  const H = (u) => 17 + Math.sin((u + L) / (L * 2) * TAU * 3 - Math.PI / 2) * 4.5;
  const curve = (v, zf, a = -L + 4, b = L - 4) => {
    const out = [];
    for (let u = a; u <= b; u += 4) out.push(P(u, v, zf(u)));
    out.push(P(b, v, zf(b)));
    return out;
  };
  function slab(u0, u1, v0, v1, z, th, pal, lo, hi) {
    poly([P(u0, v1, z), P(u1, v1, z), P(u1, v1, z - th), P(u0, v1, z - th)], pal, { lo: lo - 0.3, hi: hi - 0.3, tex: brushed, bevel: 0 });
    poly([P(u1, v0, z), P(u1, v1, z), P(u1, v1, z - th), P(u1, v0, z - th)], pal, { lo: 0.05, hi: 0.25, bevel: 0 });
    poly([P(u0, v0, z), P(u1, v0, z), P(u1, v1, z), P(u0, v1, z)], pal, { lo, hi, tex: brushed, bevel: 0 });
  }
  function scene(f, T) {
    part("base", () => {
      slab(-L, L, -18, 26, 8, 8, RED, 0.46, 0.68);
      path([P(-L + 1, 26, 8), P(L - 1, 26, 8)], RED[6], 2);
      slab(-L, L, 26, 31, 5, 4, STEEL, 0.5, 0.92);
    }, "#1c0208");
    part("scale", () => {
      for (let i = 0, u = -L + 6; u <= L - 6; u += 4, i++) {
        const len = i % 5 === 0 ? 10 : 5;
        path([P(u, 25, 8), P(u, 25 - len, 8)], "#ffe4d8");
        if (i % 5 === 0) path([P(u + 1, 25, 8), P(u + 1, 16, 8)], "#ffac94");
      }
      for (const u of [-L + 7, L - 7]) {
        const [x, y] = P(u, 6, 8);
        ball(x, y, 5, 4.4, STEEL, { spec: W });
        ball(x, y, 2.4, 2, "#1c0208");
      }
    }, null);
    part("wall", () => {
      const front = curve(2, H).concat(curve(2, () => 6).reverse());
      const top = curve(-7, H).concat(curve(2, H).reverse());
      poly([P(L - 4, -7, H(L - 4)), P(L - 4, 2, H(L - 4)), P(L - 4, 2, 6), P(L - 4, -7, 8)], RED, { lo: 0.05, hi: 0.25 });
      poly(front, RED, { lo: 0.26, hi: 0.52, tex: brushed, bevel: 0 });
      poly(top, RED, { lo: 0.62, hi: 0.86, tex: brushed, bevel: 0 });
      path(curve(2, H), RED[7], 2);
      path(curve(-7, H), RED[5]);
      path(curve(3, () => 8), RED[1], 2);
      for (let u = -L + 14; u < L - 10; u += 7) path([P(u, 2, 11), P(u + 3, 2, H(u + 3) - 4)], RED[2], 2);
    }, "#1c0208");
    const t = f / 48;
    const s = Math.round(-L - 16 + t * (2 * L + 32));
    for (let k = -12; k <= 6; k++) {
      const u = s + k;
      if (u < -L + 4 || u > L - 4) continue;
      const hot = k > -5 && k < 3;
      const [x, y] = P(u, 2, H(u));
      put(x, y, W); put(x, y + 1, hot ? "#ffffff" : RED[6]);
      if (hot) { put(x, y - 1, "#ffffff"); put(x, y + 2, RED[7]); }
      const [a, b] = P(u, 26, 8);
      put(a, b, W); if (hot) put(a, b + 1, W);
    }
    for (let y = 8; y < 156; y++) for (let x = 6; x < 158; x++) {
      const i = y * S + x, d = (x - 80) * C + (y - 92) * Sn - s;
      if (fb[i] && d > -7 && d < 2) fb[i] = mix(fb[i], 0xffffffff, d > -3 ? 0.34 : 0.16);
    }
    const hx = P(clamp(s, -L + 6, L - 6), 2, H(clamp(s, -L + 6, L - 6)));
    if (s > -L + 2 && s < L - 2) spark(Math.round(hx[0]), Math.round(hx[1]), 5 + (f % 4 < 2 ? 1 : 0), "#ffd0b0");
    const cut = Math.round(Math.sin(T) * 20) - 4;
    part(null, () => {
      const Q = (u, v, z) => P(u + cut, v, z);
      poly([Q(4, 33, 6), Q(13, 33, 2), Q(22, 39, 4), Q(15, 46, 8)], STEEL, { lo: 0.6, hi: 1 });
      path([Q(9, 36, 5), Q(17, 43, 7)], STEEL[1]);
      poly([Q(16, 37, 9), Q(52, 38, 14), Q(58, 43, 14), Q(54, 50, 12), Q(18, 49, 9)], ["#7c4c04", "#c4860c", "#f4bc20", "#ffdc50", "#fff4a8"], { lo: 0.3, hi: 0.85 });
      for (let k = 0; k < 4; k++) path([Q(34 + k * 4, 40, 12), Q(33 + k * 4, 47, 11)], "#7c4c04", 2);
      const [x, y] = Q(26, 43, 11);
      ball(x, y, 3.4, 3.4, STEEL, { spec: W });
    }, "#201004");
    path([P(-L + 2, 36, 0), P(Math.min(L - 8, cut + 4), 36, 0)], "#8c94bc", 2);
    twinkle(f, 6, 30, 108, "#ffd0b0");
    twinkle(f, 28, 132, 38, "#ffd0b0");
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
return aluminum_safety_cut_ruler_hi;
},
function(){
const folding_canvas_camp_cot_hi = (() => {
  // X字木脚に帆布を張った野外寝台　12fps・48コマ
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

  const WOOD = ["#2c1206", "#50240c", "#7a3e14", "#a65e22", "#cc8438", "#ecac5a", "#ffd68c"];
  const CV = ["#7c6444", "#a48c64", "#c6b084", "#e0cca0", "#f2e2ba", "#fff4d4", "#fffcee"];
  const BRASS = ["#5c3804", "#a87010", "#e4ac24", "#ffdc5c", "#fff8c0"];
  const OLIVE = ["#1c2c10", "#32481a", "#4c6826", "#6c8a34", "#94ac4c", "#c0d074"];
  const linen = (x, y) => ((x % 3 === 0 ? -0.08 : 0) + (y % 3 === 0 ? -0.06 : 0) + (noise(x * 0.45, y * 0.45) - 0.5) * 0.12);
  const grain = (x, y, a, c) => (noise(a * 0.08, c * 4) - 0.5) * 0.45;
  const beamW = (pts, r) => tube(pts, r, r, WOOD, { tex: grain });
  function legs(x0, y0, x1, y1, r) {
    beamW([[x0, y0], [x1, y1]], r);
    beamW([[x1, y0], [x0, y1]], r);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    ball(cx, cy, 4.2, 4.2, BRASS, { spec: W });
    line(cx - 2, cy, cx + 2, cy, BRASS[0]);
  }
  function scene(f, T) {
    const sag = 4 + (Math.sin(T * 2) + 1) * 2.4;
    const bow = (x) => Math.round(sag * Math.sin(clamp((x - 16) / 126) * Math.PI));
    part("farlegs", () => {
      for (const x of [34, 77, 120]) legs(x, 80, x + 30, 124, 3);
      beamW([[34, 123], [152, 123]], 2.6);
    }, "#1c0a02");
    part("shade", () => {
      for (let i = 0; i < 3; i++) disc(40 + i * 42, 143, 27, 5, ["#8c96b4", "#a4aec8"]);
    }, null);
    part("nearlegs", () => {
      for (const x of [17, 62, 107]) legs(x, 101, x + 31, 143, 4.2);
      for (const x of [17, 48, 62, 93, 107, 138]) {
        ball(x, 145, 5, 3.6, WOOD, { tex: () => -0.12 });
        line(x - 3, 143, x + 3, 143, BRASS[2], 2);
      }
    }, "#1c0a02");
    part("farrail", () => { beamW([[34, 72], [152, 72]], 4); }, "#1c0a02");
    part(null, () => {
      for (let x = 16; x <= 152; x++) {
        const front = 97 + bow(x), back = 73 + Math.round(bow(x - 12) * 0.45);
        const y0 = x < 34 ? Math.round(97 - (x - 16) * 1.33) : back;
        const y1 = x > 140 ? Math.round(97 - (x - 140) * 2) : front;
        for (let y = y0; y <= y1; y++) {
          const v = (y - y0) / Math.max(1, y1 - y0);
          let t = 0.8 - Math.sin(v * Math.PI) * 0.16 * (sag / 8) - (x - 16) / 640 - v * 0.06;
          t += Math.cos(clamp((x - 16) / 126) * Math.PI) * 0.1 * sag / 8;
          const fold = Math.sin((x * 0.13 + y * 0.3)) * 0.05 * Math.sin(v * Math.PI);
          put(x, y, tone(CV, t + fold + linen(x, y), x, y));
        }
      }
      const edge = [], stripe = [], stripe2 = [];
      for (let x = 17; x <= 139; x += 2) {
        edge.push([x, 97 + bow(x)]);
        stripe.push([x, 90 + Math.round(bow(x) * 0.85)]);
      }
      for (let x = 34; x <= 150; x += 2) stripe2.push([x, 78 + Math.round(bow(x - 12) * 0.5)]);
      path(stripe, "#3c6c5c", 3); path(stripe2, "#3c6c5c", 3);
      path(stripe.map(([x, y]) => [x, y - 3]), "#b4442c");
      for (let i = 0; i < edge.length; i += 3) rect(edge[i][0], edge[i][1] - 3, 2, 1, CV[0]);
    }, "#3c2410");
    part(null, () => {
      beamW([[16, 101], [141, 101]], 2.2);
      for (let x = 17; x <= 139; x += 2) {
        line(x, 97 + bow(x), x, 100 + bow(x), CV[1], 2);
        put(x, 101 + bow(x), CV[0]);
      }
    }, "#2c1a08");
    part("ends", () => {
      for (const [a, b] of [[[16, 100], [34, 72]], [[141, 100], [153, 74]]]) beamW([a, b], 3.4);
      for (const [x, y] of [[16, 100], [34, 72], [141, 100], [152, 73]]) {
        ball(x, y, 5, 5, BRASS, { spec: W });
        ball(x, y, 1.8, 1.8, BRASS[0]);
      }
    }, "#1c0a02");
    const d = bow(50);
    off(0, d - 6, () => {
      part("pillow", () => {
        poly(spline([[36, 70], [44, 65], [56, 66], [68, 64], [76, 69], [77, 80], [72, 87], [58, 85], [42, 88], [34, 83], [33, 75], [36, 70]], 6), OLIVE, { lo: 0.3, hi: 0.9, tex: linen });
        for (const k of [0, 1, 2]) path(spline([[44 + k * 11, 68], [43 + k * 11, 76], [45 + k * 11, 85]]), "#e0cca0", 2);
        path(spline([[37, 73], [55, 71], [73, 70]]), OLIVE[5]);
        path(spline([[37, 83], [56, 80], [73, 83]]), OLIVE[1]);
      }, "#101c08");
    });
    off(0, bow(112) - 7, () => {
      part("blanket", () => {
        box(100, 72, 32, 19, ["#5c1810", "#8c2c18", "#b84424", "#dc6838", "#f49460"], { lo: 0.3, hi: 0.8, tex: (x, y) => (x % 9 < 2 ? 0.25 : 0) + (y % 7 < 2 ? -0.2 : 0) });
        tube([[102, 72], [130, 72]], 5, 5, ["#8c2c18", "#b84424", "#dc6838", "#f49460", "#ffc090"], { tex: (x) => (x % 9 < 2 ? 0.2 : 0) });
        for (const x of [106, 124]) box(x, 68, 4, 24, WOOD, { lo: 0.3, hi: 0.7 });
        for (const x of [106, 124]) rect(x, 80, 4, 4, BRASS[3]);
      }, "#240804");
    });
    for (const [x, y, at] of [[17, 99, 0], [141, 99, 14], [77, 123, 26], [34, 71, 36]]) twinkle(f, at, x, y, "#ffe88c");
    sweep(30, 64, 140, 106, ((f * 4) % 192) - 30, 10, 0.2);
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
return folding_canvas_camp_cot_hi;
},
function(){
const portable_spectrum_meter_hi = (() => {
  // 緑の棒グラフが踊る携帯電波解析機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  function grad(x0, y0, x1, y1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => tone(ramp, ((x - x0) * dx + (y - y0) * dy) / L + (tex ? tex(x, y) : 0), x, y, 1);
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const navy = R("#141533", "#1f2556", "#2b3678", "#3a4a9c", "#516abf", "#7c97de", "#b3c8f5");
  const rubber = R("#100d18", "#1d1a2a", "#2d2a3f", "#46425c", "#6a6684");
  const metal = R("#3b3f55", "#5e6580", "#8b93ac", "#bcc3d6", "#e8ecf5", "#ffffff");
  const speck = (x, y) => (hash(x, y) - 0.5) * 0.07;
  const body = bake(() => {
    part(() => { rod(56, 40, 54, 16, 5, 4, rubber); ell(54, 14, 5, 5, ball(54, 14, 5, 5, rubber)); });
    part(() => { rect(48, 30, 16, 10, cylX(48, 64, metal)); for (let y = 32; y < 40; y += 3) rect(48, y, 16, 1, "#5e6580"); });
    part(() => { rect(100, 26, 16, 14, cylX(100, 116, rubber)); for (let x = 102; x < 115; x += 3) rect(x, 28, 1, 12, "#6a6684"); });
    part(() => { rect(32, 62, 12, 56, cylX(32, 48, rubber)); for (let y = 68; y < 114; y += 6) rect(32, y, 10, 2, "#100d18"); });
    part(() => { rect(122, 62, 12, 56, cylX(116, 134, rubber)); for (let y = 68; y < 114; y += 6) rect(124, y, 10, 2, "#100d18"); });
    part(() => slab([[46, 36], [120, 36], [127, 43], [127, 145], [120, 152], [46, 152], [39, 145], [39, 43]], navy, 0.52, 4, speck), "#14102a", 2);
    part(() => slab([[47, 43], [119, 43], [119, 108], [47, 108]], navy, 0.34, 2), "#14102a");
    part(() => rect(51, 47, 64, 57, grad(51, 47, 115, 104, R("#06140f", "#0a1f18", "#0e2a21"))), "#03090a");
    for (let y = 60; y < 100; y += 10) for (let x = 52; x < 115; x += 2) px(x, y, "#1c4a39");
    for (let x = 55; x < 115; x += 12) for (let y = 62; y < 101; y += 2) px(x, y, "#1c4a39");
    rect(54, 50, 10, 2, "#66e6a0"); rect(67, 50, 5, 2, "#2f8a5c"); rect(103, 49, 9, 5, "#2f8a5c"); rect(104, 50, 6, 3, "#b4ffc0"); rect(112, 50, 1, 3, "#2f8a5c");
    // ダイヤルとキー
    part(() => ell(59, 129, 12, 12, ball(59, 129, 12, 12, rubber)));
    part(() => ell(59, 129, 8, 8, ball(59, 129, 8, 8, metal)));
    line(59, 129, 55, 123, "#3b3f55", 2);
    for (let a = 0; a < 12; a++) px(59 + Math.cos(a * TAU / 12) * 10, 129 + Math.sin(a * TAU / 12) * 10, "#8b93ac");
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = 78 + c * 14, y = 119 + r * 13, hot = r === 0 && c === 0;
      part(() => slab([[x, y], [x + 10, y], [x + 10, y + 8], [x, y + 8]], hot ? R("#7a3a0c", "#b8620f", "#f09a20", "#ffc44a", "#ffe699") : metal, 0.56, 2));
    }
    for (let x = 62; x < 106; x += 5) rect(x, 147, 3, 2, "#141533");
    line(44, 45, 44, 138, "#7c97de");
    for (const [x, y] of [[44, 41], [121, 41], [44, 146], [121, 146]]) { ell(x, y, 2, 2, "#141533"); px(x - 1, y - 1, "#b3c8f5"); }
  });
  const bar = R("#0f6b35", "#15963f", "#24c24a", "#55e256", "#a6f75a", "#eaff8a");
  function level(i, t) {
    const v = 0.52 + 0.22 * wave(t, 24, i * 0.75) + 0.16 * wave(t, 16, -i * 1.3 + 1) + 0.1 * wave(t, 12, i * 2.4);
    return Math.max(2, Math.min(11, Math.round(v * 11)));
  }
  function scene(t) {
    stamp(body);
    for (let i = 0; i < 10; i++) {
      const x = 54 + i * 6, n = level(i, t);
      for (let k = 0; k < n; k++) {
        const y = 98 - k * 4;
        rect(x, y, 4, 3, bar[Math.min(5, Math.floor(k / 2))]);
        px(x, y, bar[Math.min(5, Math.floor(k / 2) + 1)]);
      }
      let peak = n;
      for (let k = 1; k < 7; k++) peak = Math.max(peak, level(i, (t - k + 48) % 48) - Math.floor(k / 3));
      rect(x, 98 - peak * 4, 4, 1, "#f2fff0");
    }
    // 画面の反射
    for (let k = 0; k < 9; k++) { px(53 + k, 68 - k, "#3f7d6b"); px(53 + k, 72 - k, "#265a4b"); }
    const on = t % 24 < 14;
    part(() => ell(118, 114, 3, 3, on ? "#7dff8a" : "#1f6b3a"));
    if (on) px(117, 113, "#ffffff");
    glint(54, 14, 7 * flash(t, 20, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_spectrum_meter_hi;
},
function(){
const surgical_skin_marker_hi = (() => {
  // 術前の印を描く紫の医療ペン　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const white = R("#7d7f9e", "#a4a8c4", "#c9cde0", "#e6e9f4", "#f7f8fd", "#ffffff");
  const violet = R("#2a0a48", "#46127a", "#681eae", "#8c36d8", "#b566f0", "#dcabff");
  const steel = R("#4a4e66", "#767c96", "#a8aec4", "#d4d9e8", "#f8faff");
  const ux = 0.64, uy = -0.768, nx = -uy, ny = ux;
  const pen = bake(() => {
    // ペン先を (40,112) に置いて組み立てる
    const at = (d, o = 0) => [40 + ux * d + nx * o, 112 + uy * d + ny * o];
    const bar = (d0, d1, r0, r1, ramp, tex) => rod(...at(d0), ...at(d1), r0, r1, ramp, tex);
    const quad = (d0, d1, h0, h1, ramp) => {
      const mid = at((d0 + d1) / 2);
      poly([at(d0, -h0), at(d1, -h1), at(d1, h1), at(d0, h0)], (x, y) => {
        const o = ((x - mid[0]) * nx + (y - mid[1]) * ny) / Math.max(h0, h1);
        return tone(ramp, 0.14 + 0.84 * Math.max(0, Math.cos((o + 0.42) * 1.25)) + (o > 0.78 ? 0.18 : 0), x, y);
      });
    };
    part(() => { quad(0, 5, 0.6, 2, violet); quad(5, 12, 2.4, 3, violet); }, "#1c0730");
    part(() => quad(12, 24, 4, 8, white), "#3b3552");
    part(() => quad(24, 30, 10, 10, violet), "#2a0a48");
    part(() => quad(30, 76, 10, 10, white), "#3b3552");
    for (let d = 38; d <= 66; d += 4) line(...at(d, 3), ...at(d, d % 8 === 6 ? -1 : 1), "#9b6fd0");
    line(...at(33, -6), ...at(73, -6), "#ffffff", 2);
    part(() => quad(71, 76, 11, 11, violet), "#2a0a48");
    part(() => quad(76, 101, 12, 11.5, violet), "#1c0730", 2);
    part(() => bar(101, 104, 10, 8, violet), "#1c0730");
    line(...at(80, -7), ...at(99, -7), "#dcabff", 2);
    for (let d = 80; d <= 90; d += 3) line(...at(d, 4), ...at(d, 10), "#46127a");
    // クリップ
    part(() => { quad(74, 100, 2, 2, steel); }, null);
    part(() => { rod(...at(99, 12), ...at(72, 16), 2.6, 2.2, steel); rod(...at(99, 9), ...at(99, 13), 2.4, 2.4, steel); ell(...at(72, 16), 3, 3, ball(...at(72, 16), 3, 3, violet)); });
  });
  const ruler = bake(() => {
    const amber = R("#8a5a10", "#c28a1c", "#eab836", "#ffd95c", "#ffee9a", "#fffbd8");
    part(() => slab([[20, 131], [146, 131], [146, 150], [20, 150]], amber, 0.6, 2, (x, y) => (noise(x * 0.06, y * 0.9) - 0.5) * 0.14), "#4a2c08", 2);
    for (let i = 0; i <= 29; i++) {
      const x = 25 + i * 4;
      rect(x, 132, 1, i % 5 === 0 ? 9 : i % 5 === 0 ? 7 : 4, "#6b4208");
    }
    line(22, 145, 143, 145, "#fffbd8");
    part(() => ell(140, 141, 3, 3, "#8a5a10"), null);
    px(139, 140, "#fffbd8");
  });
  // 空中に描く破線のなぞり
  function trail(u) { return [22 + u * 54, 119 - Math.sin(u * Math.PI) * 12]; }
  function scene(t) {
    stamp(ruler);
    const go = t < 34, u = go ? t / 33 : 1 - (t - 33) / 15;
    const shown = go ? u : 1, start = t >= 34 ? (t - 34) / 14 : 0;
    part(() => {
      for (let s = 0; s <= 60; s++) {
        const q = s / 60;
        if (q > shown || q < start || s % 9 > 5) continue;
        const [x, y] = trail(q);
        ell(x, y, 1.6, 1.6, s % 9 < 2 ? "#b566f0" : "#8c36d8");
      }
    }, "#3a1260");
    const [x, y] = trail(u);
    const lift = go ? Math.round(Math.abs(wave(t, 6))) : Math.round(Math.sin((t - 33) / 15 * Math.PI) * 8);
    stamp(pen, x - 40, y - lift - 112);
    if (go) glint(x, y + 1, 4 * flash(t, 0, 8, 8), "#dcabff", "#46127a");
    glint(116, 36, 7 * flash(t, 36, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return surgical_skin_marker_hi;
},
function(){
const marquetry_fret_saw_hi = (() => {
  // 細かな象嵌を切る深い弓型の糸のこ　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  function tube(pts, r0, r1, ramp, tex) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      rod(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, ramp, tex);
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * TAU + ph); }

  const blue = R("#0c1a40", "#123069", "#1b4c9c", "#2a70c8", "#4b9ae8", "#8cc8fa", "#dcf2ff");
  const brass = R("#4e2c08", "#815012", "#b87c1e", "#e2ab34", "#f9d666", "#fff3b0");
  const steel = R("#3c4258", "#646c86", "#959db6", "#c6ccdc", "#f2f5fc");
  const wood = R("#3d1a0a", "#632c10", "#8c4318", "#b36024", "#d68638", "#efab58", "#ffd28a");
  const grain = (x, y) => Math.sin(x * 0.55 + noise(x * 0.12, y * 0.05) * 6) * 0.09;
  const frame = bake(() => {
    part(() => {
      tube(spline([[118, 30], [80, 28], [48, 30], [33, 40], [28, 72], [33, 106], [48, 117], [80, 119], [118, 117]], 8), 7, 7, blue,
        (x, y) => (hash(x, y) - 0.5) * 0.05);
    }, "#08102a", 2);
    path(spline([[108, 25], [80, 23], [48, 25], [29, 38], [24, 70]], 8), "#8cc8fa");
    // 刃と歯
    part(() => { rect(117, 36, 2, 76, "#d8deec"); for (let y = 40; y < 110; y += 4) { px(119, y, "#959db6"); px(119, y + 1, "#c6ccdc"); px(120, y + 1, "#646c86"); } }, "#3c4258");
    for (const y of [29, 118]) {
      part(() => slab([[110, y - 9], [127, y - 9], [127, y + 9], [110, y + 9]], brass, 0.56, 3), "#2e1804", 2);
      part(() => rod(127, y, 134, y, 3, 3, steel), "#20233a");
      part(() => slab([[133, y - 8], [139, y - 8], [139, y + 8], [133, y + 8]], brass, 0.6, 2), "#2e1804");
      ell(118, y, 3, 3, "#815012"); line(116, y + 2, 120, y - 2, "#fff3b0");
    }
    part(() => rect(112, 127, 13, 6, cylX(112, 125, steel)), "#20233a");
    part(() => {
      const prof = [[132, 6], [137, 9], [143, 11], [149, 9], [152, 5]];
      const pts = [];
      for (const [y, w] of prof) pts.push([118.5 + w, y]);
      for (let i = prof.length - 1; i >= 0; i--) pts.push([118.5 - prof[i][1], prof[i][0]]);
      poly(pts, cylX(106, 131, wood, grain));
    }, "#24100a", 2);
    line(110, 137, 127, 137, "#3d1a0a"); line(111, 138, 126, 138, "#ffd28a");
  });
  const board = bake(() => {
    part(() => slab([[62, 72], [144, 72], [152, 80], [70, 80]], wood, 0.82, 1, grain), "#24100a");
    part(() => slab([[70, 81], [152, 81], [152, 93], [70, 93]], wood, 0.42, 2, (x, y) => Math.sin(y * 1.6 + noise(x * 0.1, y * 0.2) * 4) * 0.08), "#24100a");
    part(() => slab([[62, 72], [70, 80], [70, 93], [62, 85]], wood, 0.24, 1), "#24100a");
    // 象嵌の星と菱形
    poly([[92, 73], [97, 76], [92, 79], [87, 76]], "#ffe9bc");
    poly([[134, 73], [139, 76], [134, 79], [129, 76]], "#3d1a0a");
    for (let x = 76; x < 148; x += 12) { poly([[x, 87], [x + 4, 83], [x + 8, 87], [x + 4, 91]], x % 24 === 4 ? "#ffe9bc" : "#4e2208"); px(x + 4, 87, "#d68638"); }
    line(100, 76, 116, 76, "#24100a");
  });
  function scene(t) {
    const dy = Math.round(wave(t, 16) * 6);
    stamp(frame, 0, dy);
    stamp(board);
    // 刃が板の手前に出る部分（下側）と切り口
    part(() => { rect(117, 93, 2, 112 + dy - 93 - 2, "#d8deec"); for (let y = 96 + ((dy % 4) + 4) % 4; y < 108 + dy; y += 4) { px(119, y, "#959db6"); px(120, y + 1, "#646c86"); } }, "#3c4258");
    rect(115, 75, 6, 2, "#24100a");
    for (let i = 0; i < 11; i++) {
      const k = (t + i * 13) % 16, side = i % 2 ? 1 : -1;
      const x = 118 + side * (4 + k * (0.7 + hash(i, 1) * 1.2)), y = 94 + k * k * 0.16 + hash(i, 2) * 8;
      if (k < 14) part(() => rect(x, y, k < 8 ? 3 : 2, 2, k % 3 ? "#efab58" : "#ffd28a"), "#632c10");
    }
    glint(40, 36 + dy, 7 * flash(t, 4, 10));
    glint(112, 22 + dy, 6 * flash(t, 28, 10));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marquetry_fret_saw_hi;
},
function(){
const char_letterpress_setter_hi = (() => {
  // 金属活字をピンセットで組む活版職人　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 縦向きの円柱（左右方向に明暗）
  function cylX(x0, x1, ramp, tex) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      let l = 0.12 + 0.86 * Math.max(0, Math.cos((u + 0.38) * 1.2));
      if (u > 0.82) l += 0.18;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 太さが変わる丸棒（法線で陰影）
  function rod(x0, y0, x1, y1, r0, r1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, r = r0 + (r1 - r0) * s + 0.3;
        const q = (ex * ex + ey * ey) / (r * r);
        if (q > 1) continue;
        const l = 0.18 + 0.82 * Math.max(0, -0.46 * ex / r - 0.56 * ey / r + 0.69 * Math.sqrt(1 - q));
        px(x, y, tone(ramp, l + (tex ? tex(x, y, s) : 0), x, y));
      }
    }
  }
  // 面取りした板（左上の縁は明るく、右下の縁は暗い）
  function slab(p, ramp, base = 0.55, w = 3, tex) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    poly(p, (x, y) => {
      let l = base + 0.16 - ((x - a) / (c - a || 1) * 0.14 + (y - b) / (d - b || 1) * 0.2);
      if (!inside(p, x - w, y - w)) l += 0.24;
      else if (!inside(p, x + w, y + w)) l -= 0.24;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    });
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  function stamp(layer, dx = 0, dy = 0) {
    const idx = layer.idx, col = layer.col, d = Math.round(dy) * N + Math.round(dx);
    for (let i = 0; i < idx.length; i++) dst[idx[i] + d] = col[i];
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const skin = R("#8a3f36", "#b86450", "#de8c6a", "#f4b088", "#ffd0a8", "#ffe8cc");
  const hair = R("#24100c", "#421e12", "#66321a", "#8c4a24", "#b56c34", "#dc9a54");
  const shirt = R("#6e7290", "#9ea3bc", "#c8ccdc", "#e8eaf2", "#ffffff");
  const apron = R("#3c2614", "#5e3d1f", "#83582c", "#a9763c", "#cc9a56", "#e8c07a");
  const black = R("#0c0a14", "#1a1726", "#2b2739", "#423d54", "#615b76");
  const wood = R("#2e1508", "#532810", "#7a3f18", "#a25a24", "#c87c36", "#e8a454");
  const lead = R("#2c3044", "#4c526a", "#747b94", "#a2a9be", "#d0d6e6", "#ffffff");
  const weave = (x, y) => ((x + y) % 4 === 0 ? -0.07 : 0.02) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.08;
  const back = bake(() => {
    part(() => slab([[58, 66], [106, 66], [124, 78], [128, 118], [36, 118], [40, 78]], shirt, 0.56, 5, weave), "#2a2540", 2);
    part(() => rect(73, 58, 18, 16, cylX(68, 96, skin)), "#5a2620");
    part(() => slab([[62, 74], [102, 74], [106, 118], [58, 118]], apron, 0.52, 3, weave), "#2a1608");
    part(() => { rod(64, 75, 70, 66, 2.5, 2.5, apron); rod(100, 75, 94, 66, 2.5, 2.5, apron); });
    part(() => slab([[72, 92], [92, 92], [91, 106], [73, 106]], apron, 0.44, 2, weave), "#3c2614");
    line(63, 78, 101, 78, "#e8c07a");
    // 頭
    part(() => ell(82, 39, 29, 27, ball(82, 39, 29, 27, hair)), "#180a08", 2);
    part(() => { ell(57, 46, 5, 7, ball(57, 46, 5, 7, skin)); ell(107, 46, 5, 7, ball(107, 46, 5, 7, skin)); }, "#5a2620");
    part(() => ell(82, 45, 24, 23, ball(78, 40, 34, 34, skin)), "#5a2620");
    part(() => {
      poly([[57, 40], [58, 26], [68, 17], [84, 14], [100, 20], [107, 32], [106, 43], [101, 34], [94, 31], [90, 36], [84, 28], [76, 34], [68, 32], [62, 37], [59, 45]],
        ball(78, 28, 34, 24, hair, (x, y) => Math.sin(x * 0.9 + y * 0.45) * 0.09));
    }, "#180a08");
    path(spline([[66, 22], [76, 18], [88, 19]], 6), "#dc9a54");
    for (const x of [71, 93]) {
      part(() => ell(x, 46, 9, 8, "#dff0ff"), "#1a1726", 2);
      ell(x, 47, 2, 3, "#2a120e"); px(x - 1, 45, "#ffffff");
      line(x - 6, 45, x - 3, 40, "#ffffff");
      line(x - 5, 36, x + 4, 35, "#421e12", 2);
    }
    line(81, 45, 83, 45, "#1a1726", 2);
    line(82, 49, 80, 56, "#de8c6a"); line(80, 56, 83, 56, "#b86450");
    path([[76, 61], [80, 63], [85, 63], [89, 60]], "#8a3f36");
    rect(63, 55, 6, 2, "#f48a80"); rect(96, 55, 6, 2, "#f48a80");
  });
  function sort(x, y, lit) {
    part(() => {
      rect(x, y, 6, 3, lit ? "#ffffff" : "#d0d6e6");
      rect(x, y + 3, 6, 7, cylX(x, x + 6, lead));
    }, "#1c1e30");
    px(x + 2, y + 1, "#4c526a"); px(x + 3, y + 1, "#4c526a");
  }
  const tray = bake(() => {
    part(() => slab([[30, 116], [138, 116], [150, 142], [16, 142]], wood, 0.34, 3, (x, y) => Math.sin(y * 1.3 + noise(x * 0.08, y * 0.3) * 5) * 0.08), "#180a04", 2);
    part(() => slab([[16, 143], [150, 143], [150, 152], [16, 152]], wood, 0.55, 2, (x, y) => (noise(x * 0.07, y * 0.8) - 0.5) * 0.25), "#180a04", 2);
    for (const [y, x0, x1] of [[118, 36, 130], [130, 30, 92]]) for (let x = x0; x < x1; x += 8) sort(x + (y > 120 ? 2 : 0), y, false);
    line(30, 128, 134, 128, "#e8a454");
    part(() => ell(83, 147, 3, 2, "#e2ab34"), "#4e2c08");
  });
  function arm(sx, sy, ex, ey, hx, hy) {
    part(() => rod(sx, sy, ex, ey, 10, 9, shirt, weave), "#2a2540");
    part(() => rod(ex, ey, hx, hy, 9, 7, black), "#08060e", 2);
    line(ex - 6, ey - 5, ex + 4, ey + 6, "#615b76", 2);
  }
  function scene(t) {
    stamp(back);
    stamp(tray);
    // 左手は版組を押さえる
    arm(47, 82, 28, 105, 42, 116);
    part(() => { ell(46, 118, 8, 7, ball(46, 118, 8, 7, skin)); rod(48, 118, 56, 123, 3, 2.5, skin); }, "#5a2620");
    const k = t % 24;
    const down = k < 8 ? k / 8 : k < 12 ? 1 : k < 20 ? 1 - (k - 12) / 8 : 0;
    const hx = Math.round(118 - down * 16), hy = Math.round(86 + down * 20);
    arm(117, 82, 138, 108, hx + 10, hy + 2);
    sort(hx - 18, hy + 6, k >= 8 && k < 14);
    part(() => { rod(hx + 4, hy - 6, hx - 13, hy + 7, 1.6, 1, lead); rod(hx + 3, hy + 2, hx - 12, hy + 11, 1.6, 1, lead); }, "#1c1e30");
    part(() => { ell(hx + 6, hy, 8, 7, ball(hx + 6, hy, 8, 7, skin)); rod(hx + 4, hy - 5, hx - 2, hy - 2, 3, 2.5, skin); }, "#5a2620");
    line(hx + 3, hy + 2, hx + 10, hy + 3, "#b86450");
    glint(hx - 15, hy + 6, 7 * flash(t, 8, 8, 24));
    glint(100, 41, 4 * flash(t, 30, 8));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_letterpress_setter_hi;
},
function(){
const bat_echolocation_ear_hi = (() => {
  // 音波を拾うコウモリの大きな耳介　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let dst = main, cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const colors = {};
  function rgb(h) {
    let v = colors[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = colors[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    let v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    if (typeof v === "string") v = rgb(v);
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.ceil(Math.max(rx, ry)) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy) - R; y <= cy + R; y++) {
      for (let x = Math.floor(cx) - R; x <= cx + R; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (u * u / (a * a) + v * v / (b * b) <= 1) px(x, y, c);
      }
    }
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else ell(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 制御点を通る滑らかな点列
  function spline(p, steps = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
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
  // 色帯は暗い順。l は 0〜1 の明るさ
  function R(...h) { return h.map(rgb); }
  function tone(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 左上光源の球面陰影
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      if (u * 0.6 + v * 0.8 > 0.72 && z < 0.55) l += 0.16;
      return tone(ramp, l + (tex ? tex(x, y) : 0), x, y);
    };
  }
  // 別の層に描き、輪郭を付けて重ねる
  function part(draw, edge = "#251728", t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = dst;
    if (bx1 < bx0) return;
    const e = edge ? t : 0, col = edge ? rgb(edge) : 0;
    const x0 = bx0, x1 = bx1, y0 = by0, y1 = by1;
    for (let y = Math.max(1, y0 - e); y <= Math.min(N - 2, y1 + e); y++) {
      for (let x = Math.max(1, x0 - e); x <= Math.min(N - 2, x1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { dst[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { dst[i] = col; break; }
        }
      }
    }
    for (let y = y0; y <= y1; y++) temp.fill(0, y * N + x0, y * N + x1 + 1);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(fn) {
    const prev = dst, buf = new Uint32Array(N * N), idx = [];
    dst = cur = buf;
    fn();
    dst = cur = prev;
    for (let i = 0; i < buf.length; i++) if (buf[i]) idx.push(i);
    return { idx: Int32Array.from(idx), col: Uint32Array.from(idx, i => buf[i]) };
  }
  // 十字のきらめき
  function glint(x, y, r, color = "#ffffff", edge = "#251728") {
    r = Math.round(r);
    if (r < 2) return;
    x = Math.round(x); y = Math.round(y);
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.abs(i) < r * 0.35 ? 1 : 0;
        for (let k = -w; k <= w; k++) { px(x + i, y + k, color); px(x + k, y + i, color); }
      }
      rect(x - 1, y - 1, 3, 3, "#fffefd");
    }, edge);
  }
  // start から len コマの間だけ 0→1→0
  function flash(t, start, len, period = 48) {
    const k = ((t - start) % period + period) % period;
    return k < len ? Math.sin((k + 0.5) / len * Math.PI) : 0;
  }

  const rim = R("#1e0e0c", "#391a14", "#57291c", "#763c28", "#975338", "#bc7450");
  const mem = R("#38141a", "#572228", "#783238", "#99464a", "#b8605c", "#d48274", "#eca892");
  const fur = R("#20100a", "#3c2012", "#5c341c", "#7e4c28", "#a46c3a", "#cc9658");
  const edgePts = spline([[76, 148], [62, 126], [58, 96], [68, 66], [90, 40], [116, 20], [137, 13], [146, 30], [147, 62], [142, 96], [128, 126], [112, 148], [76, 148]], 10);
  const inner = spline([[84, 134], [72, 112], [70, 92], [80, 68], [98, 47], [120, 28], [134, 22], [139, 40], [139, 68], [133, 98], [120, 122], [104, 136], [84, 134]], 10);
  const ear = bake(() => {
    part(() => poly(edgePts, ball(108, 82, 56, 82, rim, (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.14)), "#140806", 2);
    part(() => poly(inner, (x, y) => {
      const u = (x - 70) / 70, v = (y - 20) / 118;
      const l = 0.16 + u * 0.5 + v * 0.24 + Math.max(0, 0.3 - Math.hypot(x - 126, y - 62) / 110) + (noise(x * 0.22, y * 0.22) - 0.5) * 0.16;
      return tone(mem, l, x, y);
    }), "#2a0e10");
    // 横皺（影と明るい縁の対）
    for (let i = 0; i < 9; i++) {
      const y = 40 + i * 10;
      let a = 999, b = -999;
      for (let x = 60; x < 146; x++) if (inside(inner, x, y)) { a = Math.min(a, x); b = Math.max(b, x); }
      if (b - a < 14) continue;
      const pts = spline([[a + 5, y + 4], [a + (b - a) * 0.45, y - 1], [b - 5, y - 6]], 12);
      path(pts.map(p => [p[0], p[1]]), "#4a1a22", 2);
      path(pts.slice(3, -3).map(p => [p[0], p[1] + 2]), "#d48274");
    }
    path(spline([[82, 126], [86, 96], [100, 68], [128, 32]], 10), "#9b4650", 2);
    path(spline([[96, 72], [114, 70], [132, 56]], 10), "#a44c52");
    path(spline([[88, 100], [106, 102], [126, 92]], 10), "#a44c52");
    path(spline([[64, 110], [63, 90], [74, 66], [96, 40], [122, 20], [136, 17]], 10), "#d89468");
    // 耳珠
    part(() => poly(spline([[82, 142], [80, 118], [83, 96], [90, 76], [94, 92], [103, 110], [108, 128], [104, 142], [82, 142]], 10),
      ball(92, 112, 20, 40, mem, (x, y) => 0.14 + (noise(x * 0.4, y * 0.2) - 0.5) * 0.12)), "#22090c", 2);
    path(spline([[87, 130], [85, 112], [89, 90]], 8), "#f8c4aa", 2);
    path(spline([[97, 132], [96, 114], [92, 100]], 8), "#783238");
    // 付け根の毛
    part(() => {
      ell(94, 143, 26, 8, ball(94, 143, 26, 9, fur));
      for (let i = 0; i < 46; i++) {
        const x = 68 + i * 1.15, y = 140 + hash(i, 4) * 8;
        const h = 7 + hash(i, 9) * 9;
        line(x, y, x + (hash(i, 2) - 0.6) * 8, y - h, fur[1 + (i % 5)]);
      }
    }, "#180c06");
  });
  function waves(t) {
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24;
      const cx = 20 + k * 1.5, h = 36 - k * 0.8, col = k > 15 ? "#d4f6ff" : i === 1 ? "#7cd6ff" : "#a4e6ff";
      part(() => path(spline([[cx + 8, 88 - h], [cx, 88 - h * 0.5], [cx - 3, 88], [cx, 88 + h * 0.5], [cx + 8, 88 + h]], 8), col, 3), "#1d5f9e");
    }
  }
  function scene(t) {
    waves(t);
    const tw = flash(t, 20, 6) - flash(t, 27, 5) * 0.7;
    const idx = ear.idx, col = ear.col;
    for (let i = 0; i < idx.length; i++) {
      const y = (idx[i] / N) | 0;
      const dx = y < 70 ? Math.round(-tw * Math.pow((70 - y) / 58, 2) * 7) : 0;
      main[idx[i] + dx] = col[i];
      if (dx > 0) main[idx[i]] = col[i];
    }
    glint(133, 30, 5 * flash(t, 40, 8));
  }

  return function(frame = 0) {
    main.fill(0);
    scene(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bat_echolocation_ear_hi;
}
]);
