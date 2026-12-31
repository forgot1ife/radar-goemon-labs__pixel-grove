window.pixelBatch("8501-hi",[
function(){
const med_iv_drip_chamber_hi = (() => {
  // 滴が落ちる点滴の透明点滴筒　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.99;
  const PLASTIC = R(["#6c7894", "#9aa8c4", "#c9d5ea", "#e9f0fb", "#ffffff"], TX.soft, 1);
  const GLASS = R(["#86a6c6", "#a8c8e2", "#c8e2f4", "#e2f2fc", "#f6fdff"], TX.none, 1);
  const WATER = R(["#155a94", "#2280c0", "#3aa6da", "#68c8ec", "#a8e6fa"], TX.soft, 1);
  const BLUE = R(["#0f2c6c", "#1a489c", "#2a6ccc", "#4c98ea", "#90ccff"], TX.soft, 1);
  const TUBE = R(["#7a98b8", "#a4c4e0", "#d0e8f8", "#f4fcff"], TX.none, 1);
  function art(f) {
    layer("top", () => {
      tube([[82, 12], [82, 32]], 4.5, 4.5, TUBE);
      line(80, 14, 80, 28, W, 1);
      part(() => { cyl(82, 24, 34, 9, 3, PLASTIC, { cap: true }); for (let x = 76; x < 90; x += 3) line(x, 26, x, 33, "#8a98b6"); });
      part(() => { cyl(82, 36, 42, 27, 6, PLASTIC); ell(82, 36, 27, 6, PLASTIC, { flat: 0.82 }); });
    });
    layer("glass", () => {
      cyl(82, 45, 101, 25, 6, GLASS, { rb: 24 });
      part(() => { cyl(82, 44, 52, 7, 2, PLASTIC); ell(82, 54, 4, 2, "#66738f"); line(79, 45, 79, 52, W, 2); }, "#41587e");
    }, "#35507a");
    cyl(82, 78, 101, 22, 5, WATER);
    ell(82, 78, 22, 5, WATER, { flat: 0.82 });
    arc(82, 78, 22, 5, 0, Math.PI, "#d4f6ff");
    const t = f % 24;
    if (t < 10) {
      part(() => { ell(82, 55 + t * 0.3, 1.8 + t * 0.2, 1.8 + t * 0.34, WATER); px(81, 54 + t * 0.2, W); }, "#1c5688");
    } else if (t < 15) {
      const y = [59, 62, 66, 71, 76][t - 10];
      part(() => { tube([[82, y - 7], [82, y]], 0.8, 4, WATER); ell(80, y - 1, 1, 1.6, "#dcf8ff"); }, "#17507e");
    } else {
      const r = (t - 15) * 2.4;
      arc(82, 78, 4 + r, 1.2 + r * 0.22, 0, TAU, "#e2faff", 1);
      if (r > 6) arc(82, 78, r - 3, (r - 3) * 0.22, 0, TAU, "#1f6ea8");
      if (t < 20) {
        const k = t - 15;
        for (const s of [-1, 1]) part(() => dot(82 + s * (5 + k * 2.2), 72 - k * 3 + k * k * 0.75, 1.6, "#8cdcf8"), "#1c5688");
      } else dot(82, 75, 1.4, "#c4f0ff");
    }
    for (let i = 0; i < 3; i++) {
      const p = (f / 48 + i / 3) % 1;
      arc(70 + i * 11 + Math.sin(p * TAU) * 2, 100 - p * 17, 1.4, 1.4, 0, TAU, "#b8ecfc");
    }
    layer("shine", () => {
      for (const [x, y0, y1, c, w] of [[61, 47, 74, W, 3], [61, 81, 96, "#bfeeff", 3], [66, 50, 66, "#f4fcff", 1], [101, 54, 72, W, 1]]) line(x, y0, x, y1, c, w);
      for (let y = 56; y <= 76; y += 5) line(y % 10 === 6 ? 94 : 97, y, 104, y, "#5c80aa");
    }, "");
    layer("bottom", () => {
      cyl(82, 105, 110, 17, 4, PLASTIC, { rb: 11 });
      part(() => tube(spline([[82, 114], [82, 124], [83, 134], [88, 143], [99, 148], [112, 145], [118, 138]]), 4.2, 4.2, TUBE));
      curve([[80, 116], [80, 126], [81, 135], [87, 142]], W, 1);
      part(() => poly([[64, 114], [95, 114], [101, 120], [95, 140], [66, 140], [61, 135], [61, 118]], BLUE, { bev: 0.28 }));
      part(() => poly(round(70, 117, 20, 20, 6), R(["#08183c", "#10275c", "#1c3c80"])));
      for (let y = 119; y < 138; y += 4) { line(64, y, 68, y, "#8cc4ff"); line(64, y + 1, 68, y + 1, "#0f2c6c"); }
    });
    layer("tubeFront", () => { rect(79, 137, 6, 4, "#a4c4e0"); }, "");
    part(() => {
      ell(80, 127, 8.5, 8.5, PLASTIC);
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + f * TAU / 96;
        line(80 + Math.cos(q) * 4, 127 + Math.sin(q) * 4, 80 + Math.cos(q) * 7.5, 127 + Math.sin(q) * 7.5, "#66749a", 2);
      }
      ell(80, 127, 3, 3, PLASTIC); px(79, 126, W);
    }, "#0c1c48");
    twinkle(f, 6, 112, 48, 7); twinkle(f, 30, 50, 92, 6);
  }

  return render;
})();
return med_iv_drip_chamber_hi;
},
function(){
const body_penguin_flipper_hi = (() => {
  // 海を飛ぶペンギンの流線翼びれ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const BACK = R(["#0a0c1c", "#141a30", "#222c48", "#38476a", "#5a6e98", "#8ca4cc"], (x, y) => (noise(x * 0.7 - y * 0.5, y * 0.22 + x * 0.12) - 0.5) * 0.2, 1);
  const BELLY = R(["#8c98b8", "#b8c4dc", "#dce4f2", "#f4f7fd", "#ffffff"], (x, y) => (hash(x >> 1, y) > 0.88 ? -0.09 : 0), 0);
  function art(f, a) {
    const beat = Math.sin(a * 2), lag = Math.sin(a * 2 - 0.9);
    // 付け根から翼端までの中心線を毎コマ曲げる
    const at = s => {
      const bend = beat * 20 * s + lag * 15 * s * s;
      return [36 + 100 * s + 5 * Math.sin(s * 3), 70 + 34 * s * s - 16 * Math.sin(s * Math.PI) + bend];
    };
    const half = s => (s < 0.26 ? 13 + s * 40 : 23.4 - (s - 0.26) * 23) * (s > 0.93 ? Math.sqrt(Math.max(0.1, (1 - s) / 0.07)) : 1);
    const top = [], bottom = [], seam = [];
    for (let i = 0; i <= 24; i++) {
      const s = i / 24, p = at(s), q = at(Math.min(1, s + 0.04)), o = at(Math.max(0, s - 0.04));
      const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, h = half(s);
      top.push([p[0] - nx * h * 0.92, p[1] - ny * h * 0.92]);
      bottom.push([p[0] + nx * h, p[1] + ny * h]);
      const k = 0.28 - s * 0.5 + Math.sin(s * 9) * 0.04;
      seam.push([p[0] + nx * h * k, p[1] + ny * h * k]);
    }
    part(() => {
      const cap = [], c0 = at(0);
      for (let i = 1; i < 10; i++) { const q = Math.PI / 2 + i * Math.PI / 10; cap.push([c0[0] + Math.cos(q) * 16, (top[0][1] + bottom[0][1]) / 2 + Math.sin(q) * (bottom[0][1] - top[0][1]) / 2]); }
      poly(top.concat(bottom.slice().reverse(), cap), BACK, { t: 0.42, gy: 0.5, bev: 0.2 });
      part(() => poly(seam.slice(1, 23).concat(bottom.slice(1, 23).reverse()), BELLY, { t: 0.72, gy: 0.3, bev: 0.14 }), "#4a5678");
      const rim = top.map((p, i) => [p[0] + (seam[i][0] - p[0]) * 0.1 + 1, p[1] + (seam[i][1] - p[1]) * 0.1 + 1]);
      curve(rim.slice(1, 22), "#7c94c0", 2);
      curve(rim.slice(3, 17).map(p => [p[0], p[1] + 5]), "#38476a", 2);
      for (let i = 2; i < 22; i += 2) {
        const p = seam[i];
        line(p[0], p[1] - 1, p[0] - 5, p[1] - 5, "#38476a", 2);
        line(p[0] - 5, p[1] - 7, p[0] - 9, p[1] - 10, "#5a6e98");
      }
      for (let i = 3; i < 21; i += 3) {
        const p = bottom[i], q = seam[i];
        const m = [q[0] + (p[0] - q[0]) * 0.62, q[1] + (p[1] - q[1]) * 0.62];
        line(m[0], m[1], m[0] - 4, m[1] - 2, "#a8b6d4", 1);
        line(m[0] - 7, m[1] + 4, m[0] - 11, m[1] + 3, "#c4cee4", 1);
      }
    }, "#05060f");
    // 付け根の細かな羽毛
    for (let i = 0; i < 70; i++) {
      const x = 23 + hash(i, 4) * 24, y = 54 + hash(9, i) * 28 + beat * 1.5;
      line(x, y, x + 3 + hash(i, 1) * 2, y + 1 + hash(2, i) * 2, i % 3 ? "#222c48" : i % 2 ? "#5a6e98" : "#8ca4cc");
    }
    // 水泡
    for (let i = 0; i < 11; i++) {
      const p = (f / 48 + hash(i, 7)) % 1;
      const x = 140 - p * 104 + Math.sin(p * 12 + i) * 3, y = (i % 2 ? 26 : 134) + hash(3, i) * 12 - 6 - Math.sin(p * Math.PI) * (i % 2 ? 9 : -9);
      const r = (1.6 + hash(i, i) * 3.6) * Math.sin(Math.min(1, p * 1.3 + 0.12) * Math.PI * 0.85);
      if (r < 1) continue;
      arc(x, y, r, r, 0, TAU, "#58a8e0", r > 3 ? 2 : 1);
      arc(x, y, r - 1.4, r - 1.4, 2.8, 4.6, "#c8f0ff");
      px(x - r * 0.35, y - r * 0.35, W);
    }
    // 水流の筋
    for (const [y0, ph, len] of [[30, 0, 26], [44, 30, 14], [122, 16, 24], [138, 40, 16]]) {
      const p = ((f + ph) % 48) / 48, x = 124 - p * 96;
      curve([[x, y0], [x + len * 0.5, y0 - 2], [x + len, y0]], "#8cd0f4", 1);
      line(x + 2, y0, x + len * 0.4, y0 - 2, "#e0f8ff");
    }
  }

  return render;
})();
return body_penguin_flipper_hi;
},
function(){
const play_bagatelle_board_hi = (() => {
  // 釘のアーチを銀球が跳ねるバガテル盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.99;
  const FRAME = R(["#4a2410", "#6e3818", "#985424", "#bc7434", "#dc9c50", "#f4c478"], TX.vwood, 1);
  const FIELD = R(["#8c5c2c", "#b4803c", "#d4a258", "#e8c07a", "#f8dca0"], TX.wood);
  const BRASS = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.none, 1);
  const STEEL = R(["#3c4460", "#6c7898", "#a8b4d0", "#e0e8f8", "#ffffff"], TX.none, 1);
  function art(f) {
    const dome = (rx, top, bottom, cy) => {
      const p = [];
      for (let i = 0; i <= 20; i++) { const q = Math.PI + i * Math.PI / 20; p.push([82 + Math.cos(q) * rx, cy + Math.sin(q) * (cy - top)]); }
      p.push([82 + rx, bottom], [82 - rx, bottom]);
      return p;
    };
    layer("board", () => {
      poly(dome(61, 12, 148, 66), FRAME, { t: 0.5, bev: 0.26 });
      part(() => poly(dome(52, 21, 139, 66), FIELD, { t: 0.62, gy: 0.2, bev: -0.2 }), "#3a1a0a");
      // 右の打ち出し溝
      part(() => poly([[119, 66], [123, 66], [123, 139], [119, 139]], FRAME, { t: 0.55 }), "#3a1a0a");
      arc(82, 66, 48, 40, Math.PI * 1.55, TAU, "#6e3818", 2);
      for (const [x, y] of [[36, 140], [128, 140], [28, 66], [136, 66], [82, 16]]) { dot(x, y + 3, 2.6, BRASS); px(x - 1, y + 2, W); }
      // 受け穴と点数の飾り輪
      for (const [x, y, c] of [[52, 112, "#c43830"], [76, 118, "#2c6cb4"], [100, 112, "#2c8c54"], [82, 50, "#c43830"]]) {
        part(() => ell(x, y, 8, 6.5, R(["#602010", c, "#f4e4c0"])), "#4a2410");
        ell(x, y + 1, 5, 4, "#2a1008"); arc(x, y + 1, 4, 3, 0.3, 2.8, "#8c5c2c");
      }
      const pegs = [];
      for (let i = 0; i < 9; i++) { const q = Math.PI * (1.18 + i * 0.08); pegs.push([82 + Math.cos(q) * 40, 68 + Math.sin(q) * 34]); }
      for (const x of [44, 56, 68, 80, 92, 104]) pegs.push([x, 76]);
      for (const x of [50, 62, 74, 86, 98, 110]) pegs.push([x, 90]);
      for (const x of [40, 64, 88, 112]) pegs.push([x, 101]);
      for (let k = 0; k < 7; k++) { const q = k * TAU / 7; pegs.push([82 + Math.cos(q) * 13, 50 + Math.sin(q) * 11]); }
      for (const [x, y] of pegs) {
        line(x + 1, y + 2, x + 4, y + 4, "#8c5c2c", 2);
        part(() => { dot(x, y, 2.3, BRASS); px(x - 1, y - 1, W); }, "#5c3408");
      }
      // 下の仕切り
      for (let x = 40; x <= 112; x += 18) part(() => tube([[x, 126], [x, 137]], 2, 2, BRASS), "#5c3408");
    }, "#2c1206");
    // 銀球の軌道
    const path = [[121, 114], [121, 72], [117, 48], [104, 32], [82, 27], [62, 34], [56, 52], [68, 66], [62, 82], [74, 83], [68, 96], [80, 106], [76, 118], [76, 118]];
    const times = [8, 11, 13, 15, 17, 19, 22, 25, 28, 31, 34, 37, 40, 48];
    let x = 121, y = 114;
    if (f >= 8) {
      let k = 0;
      while (k < times.length - 2 && f >= times[k + 1]) k++;
      const u = Math.min(1, (f - times[k]) / (times[k + 1] - times[k]));
      x = path[k][0] + (path[k + 1][0] - path[k][0]) * u;
      y = path[k][1] + (path[k + 1][1] - path[k][1]) * u - (k >= 6 && k < 12 ? Math.sin(u * Math.PI) * 5 : 0);
      if (k >= 6 && k < 11 && u < 0.34) star(path[k][0], path[k][1] + 4, 5);
    } else y = 114 + Math.min(6, f) * 1.6;
    // ばね棒
    const pull = f < 7 ? f * 1.6 : f < 9 ? -3 : 0;
    part(() => tube([[121, 122 + pull], [121, 150]], 2.2, 2.2, STEEL));
    for (let i = 0; i < 6; i++) { const yy = 124 + pull + i * (22 - pull) / 6; line(116, yy + 3, 126, yy, "#5c6888", 2); line(117, yy + 2, 124, yy, "#e0e8f8"); }
    part(() => cyl(121, 119 + pull, 122 + pull, 6, 2, BRASS, { cap: true }));
    part(() => ell(121, 151, 6, 5, R(["#701018", "#a82028", "#e04840", "#ff9078"], TX.soft, 1)));
    if (f >= 41) { const r = 4 + (f - 41) * 1.6; arc(76, 118, r, r * 0.8, 0, TAU, f < 45 ? W : "#ffe27a", 1); }
    ell(x + 3, y + 3, 5, 4, "#8c5c2c");
    part(() => { dot(x, y, 5.4, STEEL); ell(x - 2, y - 2, 1.6, 1.3, W); }, "#1c2038");
    twinkle(f, 2, 42, 34, 5); twinkle(f, 40, 76, 112, 8);
  }

  return render;
})();
return play_bagatelle_board_hi;
},
function(){
const appl_electric_rice_warmer_hi = (() => {
  // ご飯をふっくら保つ木目調の電気おひつ　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function puff(cx, cy, r) {
    cx = T(cx); cy = T(cy); r *= Z;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (x > 2 && y > 2 && x < S - 3 && y < S - 3 && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) { mist[y * S + x] = 1; misted = true; }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      const ph = ((k - f + seed * 11) % 24 + 24) % 24;
      if (ph >= 17) continue;
      puff(x + Math.sin(k * 0.24 - f * TAU / 24 + seed * 2) * 4.5, y - k, (0.9 + 1.9 * Math.sin((ph + 0.5) / 17.5 * Math.PI)) * (1 - k / h * 0.45));
    }
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.98;
  const WOOD = R(["#3c1c0c", "#622f14", "#8c4a1e", "#b46c2c", "#d49044", "#efb86a"], (x, y) => TX.wood(x * 0.7, y * 1.1 + Math.sin(x * 0.05) * 3), 1);
  const BLACK = R(["#07050a", "#141018", "#26202c", "#443a4c", "#786c84", "#c8bcd4"], TX.none, 1.4);
  const BRASS = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.brush, 1);
  function art(f, a) {
    layer("body", () => {
      for (const x of [44, 120]) part(() => cyl(x, 132, 141, 8, 3, BLACK));
      part(() => cyl(82, 70, 132, 55, 13, WOOD, { bulge: 6, rb: 49 }));
      // 胴の帯
      for (const [y, w] of [[76, 56], [126, 54]]) {
        for (let x = 82 - w - 3; x <= 82 + w + 3; x++) {
          const u = (x - 82) / (w + 3.6), q = Math.sqrt(Math.max(0, 1 - u * u)), yy = Math.round(y + 13 * q);
          const c = u < -0.6 ? "#d8a828" : u < -0.25 ? "#fff0a0" : u < 0.35 ? "#d8a828" : "#8c5c10";
          rect(x, yy, 1, 4, c); px(x, yy - 1, "#3c1c0c"); px(x, yy + 4, "#3c1c0c");
        }
      }
      // 取っ手
      for (const s of [-1, 1]) part(() => tube(spline([[82 + s * 56, 86], [82 + s * 68, 90], [82 + s * 68, 102], [82 + s * 59, 108]]), 4.5, 4.5, BLACK));
      // 操作部
      part(() => poly(round(63, 98, 38, 24, 8), BRASS, { bev: 0.26 }));
      part(() => poly(round(67, 102, 30, 16, 5), BLACK, { t: 0.36 }), "#5c3408");
      line(78, 107, 92, 107, "#8a7c98"); line(78, 112, 88, 112, "#8a7c98");
    }, "#241006");
    layer("rim", () => {
      cyl(82, 66, 70, 58, 14, BRASS);
      ell(82, 66, 58, 14, BRASS, { flat: 0.72 });
    }, "#3c2004");
    layer("lid", () => {
      cyl(82, 54, 62, 53, 13, BLACK);
      const left = [], right = [];
      for (let i = 0; i <= 14; i++) {
        const k = i / 14, rx = 14 + 39 * Math.sqrt(1 - (1 - k) * (1 - k));
        left.push([82 - rx, 26 + k * 30]);
        right.unshift([82 + rx, 26 + k * 30]);
      }
      poly(left.concat(right), BLACK, { t: 0.28, gx: 0.4, gy: 0.26, bev: 0.1 });
      ell(82, 53, 53, 9, BLACK, { flat: 0.3 });
      curve([[40, 50], [46, 39], [58, 31], [70, 28]], "#c8bcd4", 3);
      curve([[46, 52], [52, 43], [60, 37]], "#786c84", 2);
      curve([[118, 42], [125, 49], [127, 55]], "#786c84", 2);
      arc(82, 55, 52, 12, 0.2, Math.PI - 0.2, "#786c84", 1);
      part(() => { cyl(82, 20, 27, 14, 5, WOOD, { rb: 9 }); ell(82, 20, 14, 5, WOOD, { flat: 0.78 }); line(73, 19, 81, 17, "#efb86a", 2); });
    }, "#050308");
    // 保温ランプ
    const on = 0.5 - 0.5 * Math.cos(a);
    part(() => { dot(71, 110, 4.4, R(["#8c2c08", on > 0.5 ? "#ff8818" : "#d85c10", on > 0.5 ? "#ffc850" : "#f48a24", "#fff0c0"], TX.none, 1)); px(70, 108, W); }, "#3c1404");
    if (on > 0.55) {
      const r = 6 + Math.round(on * 3);
      for (let k = 0; k < 8; k++) { const q = k * TAU / 8 + 0.39; fx(Math.round(71 + Math.cos(q) * r), Math.round(110 + Math.sin(q) * r), "#ffb040"); }
    }
    // 蓋の隙間の湯気
    steam(31, 64, 44, f, 0);
    steam(133, 64, 40, f, 1);
    steam(108, 34, 20, f, 2);
    twinkle(f, 10, 55, 37, 7); twinkle(f, 34, 118, 94, 5);
  }

  return render;
})();
return appl_electric_rice_warmer_hi;
},
function(){
const stat_stapleless_stapler_hi = (() => {
  // 針なしで紙を留める青いエコステープラー　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const BLUE = R(["#08205c", "#0e3c94", "#1662c8", "#2a8ce8", "#58b4fa", "#b4e4ff"], TX.soft, 1.3);
  const NAVY = R(["#071440", "#0c2868", "#144494", "#2064bc"], TX.soft, 1);
  const PAPER = R(["#9c9cb4", "#c4c6da", "#e6e8f2", "#fbfbff", "#ffffff"], TX.paper);
  const STEEL = R(["#3c4460", "#6c7898", "#a8b4d0", "#e0e8f8", "#ffffff"], TX.brush, 1);
  function art(f) {
    // レバーの押し下げ量
    const push = f < 8 ? 0 : f < 16 ? (f - 7) / 8 : f < 24 ? 1 : f < 32 ? 1 - (f - 23) / 8 : 0;
    const drop = Math.round(push * push * (3 - 2 * push) * 17);
    layer("base", () => {
      part(() => poly([[22, 126], [128, 126], [146, 118], [146, 132], [130, 144], [28, 144], [18, 136]], NAVY, { t: 0.4 }));
      part(() => poly([[22, 114], [42, 106], [146, 106], [146, 118], [128, 126], [22, 126]], BLUE, { t: 0.62, gy: 0.3 }));
      line(24, 125, 126, 125, "#58b4fa", 1); line(128, 125, 144, 119, "#58b4fa", 1);
      // 滑り止め
      for (const x of [32, 108]) part(() => poly(round(x, 142, 18, 7, 3), R(["#181828", "#34344c", "#5c5c7c"])));
      // 後ろの支柱
      part(() => poly([[108, 68], [140, 68], [146, 80], [146, 108], [108, 108]], BLUE, { t: 0.46 }));
      part(() => ell(128, 80, 9, 9, STEEL), "#071440"); ell(128, 80, 4, 4, STEEL); line(125, 77, 131, 83, "#3c4460", 2);
    }, "#040a24");
    // 紙束
    const done = f >= 22;
    layer("paper", () => {
      for (let k = 2; k >= 0; k--) part(() => {
        const x = 12 + k * 3, y = 108 - k * 3;
        poly([[x, y], [x + 68, y - 12], [x + 88, y + 2], [x + 18, y + 16]], PAPER, { t: 0.76 - k * 0.08, gy: 0.18, gx: 0.14, bev: 0.14 });
      }, "#50506c");
      for (let i = 0; i < 5; i++) line(30 + i * 3, 108 + i * 3 - 4, 56 + i * 3, 103 + i * 3 - 4, "#8c94bc", 1);
    }, "#3c3c5c");
    if (done) {
      // 切って折り返した紙の舌
      const hop = f < 34 ? Math.round(Math.sin((f - 22) / 12 * Math.PI) * 7) : 0;
      part(() => poly([[62, 103], [72, 101], [76, 108], [66, 110]], R(["#3a3a58", "#54547c", "#70709c"])), "#2c2c48");
      part(() => poly([[62, 103], [72, 101], [69, 92 - hop], [65, 89 - hop], [60, 93 - hop]], PAPER, { t: 0.86 }), "#3c3c5c");
      line(64, 101, 63, 94 - hop, "#c4c6da", 1);
      if (f < 34) for (const [dx, dy] of [[-10, -4], [-6, -12], [14, -10], [18, 0]]) line(66 + dx, 96 + dy - hop / 2, 66 + dx * 1.4, 96 + dy * 1.4 - hop / 2, "#f8a820", 2);
    }
    // 刃の軸
    part(() => {
      poly([[56, 62 + drop], [76, 60 + drop], [74, 84 + drop], [66, 96 + drop], [59, 84 + drop]], STEEL, { bev: 0.24 });
      line(66, 68 + drop, 66, 88 + drop, "#6c7898", 2);
    }, "#1c2444");
    // レバー
    part(() => {
      const d = x => drop * Math.max(0, (138 - x) / 96);
      const at = (x, y) => [x, y + d(x)];
      poly([at(22, 54), at(34, 36), at(62, 30), at(104, 40), at(138, 60), at(142, 74), at(126, 78), at(84, 66), at(38, 66), at(24, 62)], BLUE, { t: 0.54, gy: 0.55, bev: 0.22 });
      curve([at(33, 45), at(46, 37), at(63, 35), at(86, 40), at(106, 47)], "#b4e4ff", 3);
      curve([at(36, 51), at(50, 44), at(66, 42)], "#58b4fa", 2);
      curve([at(28, 60), at(60, 60), at(86, 61), at(124, 73)], "#0e3c94", 3);
      part(() => poly(round(64, 46 + d(80), 32, 12, 6), R(["#c8d4ec", "#eef4ff", "#ffffff"]), { bev: -0.2 }), "#0c2868");
      part(() => ell(74, 52 + d(80), 5, 3, R(["#145c30", "#2c944c", "#6cd474"]), { a: -0.5 }), "");
      line(71, 54 + d(80), 78, 50 + d(80), "#d4ffd8", 1);
      line(81, 52 + d(80), 91, 52 + d(80), "#144494", 2);
    }, "#040a24");
    if (f >= 16 && f < 22) star(66, 108, 4 + (f - 16), "#ffd840");
    twinkle(f, 34, 48, 40, 7); twinkle(f, 4, 120, 62, 5);
  }

  return render;
})();
return stat_stapleless_stapler_hi;
},
function(){
const furn_shoe_shine_box_stool_hi = (() => {
  // 足置きが付いた木製の靴磨き収納スツール　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const WOOD = R(["#2e1408", "#54260e", "#7c3c16", "#a45820", "#c87830", "#e8a454"], TX.wood, 1);
  const SIDE = R(["#241006", "#401c0a", "#5c2c10", "#7c3e18", "#98522a"], TX.vwood, 1);
  const TOP = R(["#5c2c10", "#8c4818", "#b86c28", "#dc923c", "#f8bc64", "#ffe0a0"], (x, y) => TX.wood(x, y * 1.6), 1);
  const BRASS = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.none, 1);
  const CLOTH = R(["#6c1424", "#9c2030", "#cc3c40", "#f06c60", "#ffa894"], TX.weave);
  function art(f) {
    layer("box", () => {
      // 脚
      for (const [x, y] of [[24, 136], [106, 138], [136, 124]]) part(() => poly([[x, y - 4], [x + 13, y - 4], [x + 11, y + 10], [x + 3, y + 10]], SIDE, { t: 0.38 }));
      part(() => poly([[22, 74], [118, 74], [118, 138], [22, 138]], WOOD, { t: 0.56, gy: 0.3 }));
      part(() => poly([[118, 74], [146, 60], [146, 123], [118, 138]], SIDE, { t: 0.45 }));
      // 座面
      part(() => poly([[16, 68], [46, 52], [152, 52], [122, 68]], TOP, { t: 0.66, gy: 0.14 }));
      part(() => poly([[16, 68], [122, 68], [122, 78], [16, 78]], WOOD, { t: 0.7 }));
      part(() => poly([[122, 68], [152, 52], [152, 61], [122, 78]], SIDE, { t: 0.56 }));
      line(18, 69, 121, 69, "#f8bc64", 1);
      // 正面の彫り枠と引き出し口
      part(() => poly(round(30, 86, 80, 42, 4), SIDE, { t: 0.3, bev: -0.22 }), "#1c0a04");
      part(() => { for (const x of [28, 112]) for (const y of [84, 132]) { dot(x, y, 2.4, BRASS); px(x - 1, y - 1, W); } }, "#3c2004");
      part(() => ell(132, 92, 7, 12, SIDE, { flat: 0.3 }), "#1c0a04");
      arc(132, 92, 5, 9, 1.8, 4.5, "#c87830", 1);
    }, "#160802");
    // 足置き台
    layer("rest", () => {
      part(() => poly([[58, 40], [96, 40], [104, 62], [52, 62]], SIDE, { t: 0.5 }));
      part(() => {
        const top = spline([[38, 30], [52, 38], [74, 41], [100, 34], [124, 18]], 6);
        const under = spline([[124, 30], [102, 46], [76, 53], [52, 50], [36, 40]], 6);
        poly(top.concat(under), TOP, { t: 0.62, gy: 0.4 });
        curve([[40, 32], [53, 40], [74, 43], [101, 36], [122, 21]], "#ffe0a0", 2);
        curve([[42, 37], [56, 46], [76, 48], [100, 42], [121, 26]], "#8c4818", 1);
        for (let i = 0; i < 5; i++) line(60 + i * 8, 43 - (i > 2 ? i - 2 : 0), 64 + i * 8, 49 - i, "#5c2c10", 2);
      });
      part(() => poly([[62, 56], [92, 56], [96, 63], [58, 63]], BRASS, { bev: 0.24 }), "#3c2004");
    }, "#160802");
    // 引き出し
    const open = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 32 ? 1 : f < 42 ? 1 - (f - 32) / 10 : 0;
    const o = Math.round(open * open * (3 - 2 * open) * 11);
    layer("hole", () => poly(round(35, 91, 70, 32, 3), R(["#0c0402", "#1c0a04", "#2e1408"])), "#0c0402");
    if (o > 1) {
      part(() => poly([[35, 93], [105, 93], [105 + o * 0.5, 93 + o], [35 - o * 0.5, 93 + o]], R(["#2e1408", "#54260e", "#7c3c16"], TX.wood), { t: 0.4 }), "#160802");
    }
    part(() => poly(round(36 - o * 0.5, 92 + o, 68 + o, 30, 3), TOP, { t: 0.46, bev: 0.24 }), "#1c0a04");
    part(() => poly(round(42 - o * 0.5, 98 + o, 56 + o, 18, 2), WOOD, { t: 0.62, bev: -0.16 }), "#54260e");
    part(() => { tube(spline([[58, 105 + o], [62, 112 + o], [78, 112 + o], [82, 105 + o]], 5), 2.6, 2.6, BRASS); dot(58, 105 + o, 3.4, BRASS); dot(82, 105 + o, 3.4, BRASS); }, "#3c2004");
    // のぞく磨き布
    part(() => {
      const s = Math.sin(f * TAU / 24) * 1.2;
      poly([[84, 93 + o], [104, 93 + o], [107 + s, 112 + o], [104 + s, 126 + o], [99 + s, 119 + o], [94 + s, 130 + o], [90, 112 + o], [86, 102 + o]], CLOTH, { t: 0.62, gx: 0.4 });
      curve([[90, 96 + o], [95, 108 + o], [95 + s, 124 + o]], "#9c2030", 2);
      curve([[97, 96 + o], [101, 106 + o], [103 + s, 118 + o]], "#ffa894", 1);
      line(86, 94 + o, 102, 94 + o, "#ffa894", 2);
    }, "#3c0812");
    // 木肌の照り
    const sh = (f % 48) * 5 - 40;
    for (let i = 0; i < 9; i++) {
      const x = sh + 30 - i, y = 69 + i;
      if (x > 20 && x < 114) { rect(x, y, 3, 1, "#ffe0a0"); rect(x + 6, y, 1, 1, "#f8bc64"); }
    }
    twinkle(f, 4, 46, 33, 7); twinkle(f, 24, 140, 56, 5);
  }

  return render;
})();
return furn_shoe_shine_box_stool_hi;
},
function(){
const dev_film_light_loupe_box_hi = (() => {
  // フィルムを並べて確認する透過ライト箱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function rect(x, y, w, h, c) {
    const col = hx(c);
    const x0 = Math.round(T(x)), y0 = Math.round(T(y)), x1 = Math.max(x0 + 1, Math.round(T(x + w))), y1 = Math.max(y0 + 1, Math.round(T(y + h)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) put(i, j, col);
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function round(x, y, w, h, r) {
    const p = [];
    [[x + w - r, y + r, -1], [x + w - r, y + h - r, 0], [x + r, y + h - r, 1], [x + r, y + r, 2]].forEach(c => {
      for (let i = 0; i <= 4; i++) { const a = (c[2] + i / 4) * TAU / 4; p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    });
    return p;
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.98;
  const CASE = R(["#181c2c", "#2c3248", "#465070", "#6a769c", "#9aa8cc"], TX.brush, 1);
  const METAL = R(["#4c5470", "#8490ac", "#b8c4dc", "#e4ecfa", "#ffffff"], TX.brush, 1);
  const FILM = R(["#1c0c04", "#3c1c08", "#5c3010", "#84481c"], TX.none, 1);
  const BLACK = R(["#08080e", "#181822", "#2c2c3c", "#4c4c68", "#8c8cb0"], TX.grit, 1.4);
  function art(f, a) {
    const glow = 0.5 - 0.5 * Math.cos(a);
    const P = (u, v) => [34 - v * 20 + u * (96 + v * 40), 30 + v * 86];
    layer("case", () => {
      part(() => poly([[10, 118], [154, 118], [150, 140], [14, 140]], CASE, { t: 0.42 }));
      part(() => poly([P(-0.06, -0.09), P(1.06, -0.09), [156, 120], [8, 120]], CASE, { t: 0.66, gy: 0.22 }));
      for (const x of [20, 130]) part(() => poly(round(x, 139, 14, 8, 3), BLACK));
      for (let x = 24; x < 76; x += 6) { line(x, 126, x - 2, 135, "#181c2c", 2); line(x + 2, 126, x, 135, "#6a769c", 1); }
      part(() => ell(126, 130, 5, 4, METAL), "#181c2c"); line(126, 127, 126, 131, "#2c3248", 2);
    }, "#0a0c18");
    dot(112, 130, 2.6, glow > 0.5 ? "#8cff9c" : "#48c468"); px(111, 129, W);
    // 発光面(明るさを3段階で切り替える)
    const level = Math.min(2, Math.floor(glow * 3));
    layer("glass" + level, () => {
      const ramp = [R(["#a8bcd8", "#ccdcee", "#e4eefa", "#f4f8ff"]), R(["#bcd0e8", "#dceaf8", "#f0f8ff", "#ffffff"]), R(["#d4e4f4", "#f0f8ff", "#fffef4", "#ffffff"])][level];
      part(() => poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], ramp, { t: 0.66, gx: 0.1, gy: -0.1, bev: -0.14 }), "#465070");
      for (let k = 0; k < 2; k++) {
        const v0 = 0.08 + k * 0.45, v1 = v0 + 0.3;
        part(() => poly([P(0.04, v0), P(0.96, v0), P(0.96, v1), P(0.04, v1)], FILM, { t: 0.5, bev: 0.12 }), "#3c1c08");
        for (let i = 0; i < 4; i++) {
          const u = 0.07 + i * 0.222, w = 0.19;
          const q = [P(u, v0 + 0.06), P(u + w, v0 + 0.06), P(u + w, v1 - 0.06), P(u, v1 - 0.06)];
          part(() => {
            poly(q, R([["#7c3c10", "#b8681c", "#e89c3c", "#ffd078"], ["#6c3018", "#a4542c", "#d88450", "#fcbc88"]][(i + k) % 2]), { t: 0.45 + level * 0.14, gy: 0.5 });
            const m = P(u + w / 2, (v0 + v1) / 2);
            if ((i + k) % 3 === 0) { dot(m[0] + 3, m[1] - 3, 3.4, "#5c2408"); poly([[m[0] - 10, m[1] + 7], [m[0] - 3, m[1] - 3], [m[0] + 4, m[1] + 7]], "#5c2408"); }
            else if ((i + k) % 3 === 1) { dot(m[0], m[1] - 3, 3, "#5c2408"); ell(m[0], m[1] + 5, 5, 4, "#5c2408"); }
            else { line(m[0], m[1] + 7, m[0], m[1] - 2, "#5c2408", 2); dot(m[0], m[1] - 4, 4.5, "#5c2408"); line(m[0] - 8, m[1] + 7, m[0] + 8, m[1] + 7, "#5c2408", 2); }
          }, "#2c1004");
        }
        for (let i = 0; i < 20; i++) for (const v of [v0 + 0.028, v1 - 0.028]) { const p = P(0.065 + i * 0.047, v); rect(p[0] - 1, p[1] - 1, 2, 2, "#fff0d0"); }
      }
    }, "#2c3248");
    // 光の帯
    const s = (f / 48) * 1.6 - 0.3;
    for (let j = 0; j <= 80; j++) {
      const v = j / 82 + 0.01, u = s - v * 0.22;
      for (const [du, c] of [[0, W], [0.012, W], [0.05, "#e8f4ff"]]) if (u + du > 0.01 && u + du < 0.99) { const p = P(u + du, v); if ((j + Math.round(du * 100)) % 3) px(p[0], p[1], c); }
    }
    // 光の放射
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 10.5, h = Math.round(2 + glow * 6 + Math.sin(a * 2 + i) * 1.5);
      line(x, 21, x + (i - 4) * 0.6, 21 - h, i % 2 ? "#ffd850" : "#68b8f0", 1);
    }
    // ルーペ
    layer("loupe", () => {
      part(() => ell(115, 106, 23, 8, "#465070"), "");
      part(() => cyl(112, 86, 102, 21, 8, BLACK, { rb: 23 }));
      for (let x = -20; x <= 20; x += 4) line(112 + x, 93 + Math.sqrt(1 - x * x / 441) * 7, 112 + x * 1.06, 99 + Math.sqrt(1 - x * x / 441) * 7, "#4c4c68", 1);
      part(() => { cyl(112, 80, 85, 19, 7, METAL); ell(112, 80, 19, 7, METAL, { flat: 0.6 }); });
      part(() => ell(112, 80, 14, 5, R(["#183c6c", "#2c68a4", "#5ca8dc", "#b4e4ff"]), { flat: 0.55 }), "#08080e");
      arc(112, 80, 11, 3.6, 3.4, 4.8, W, 2); arc(112, 81, 9, 3, 0.4, 1.4, "#b4e4ff", 1);
    }, "#040408");
    twinkle(f, 12, 104, 79, 7); twinkle(f, 34, 42, 40, 6);
  }

  return render;
})();
return dev_film_light_loupe_box_hi;
},
function(){
const street_tram_overhead_bell_hi = (() => {
  // 交差点の空に吊られた路面電車の合図鐘　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.92;
  const GREEN = R(["#06281e", "#0c4634", "#14684a", "#228c60", "#40b47c", "#94e4b4"], TX.soft, 1.2);
  const BRASS = R(["#4c2c04", "#84540c", "#bc8418", "#e8b830", "#ffe068", "#fffad0"], TX.brush, 1.3);
  const IRON = R(["#10121c", "#242838", "#40485c", "#687088", "#a0a8c0"], TX.speck, 1);
  const CERAMIC = R(["#8c8c9c", "#c4c4d0", "#ececf4", "#ffffff"], TX.soft, 1);
  function art(f, a) {
    const on = f % 16 < 9;
    layer("wire", () => {
      part(() => tube([[8, 20], [82, 25], [156, 20]], 2.2, 2.2, IRON));
      part(() => tube([[8, 36], [60, 26]], 1.2, 1.2, IRON));
      part(() => tube([[156, 36], [104, 26]], 1.2, 1.2, IRON));
      for (const x of [30, 134]) part(() => { cyl(x, 17, 27, 5, 2, CERAMIC, { cap: true }); line(x - 5, 21, x + 5, 21, "#8c8c9c", 2); line(x - 5, 25, x + 5, 25, "#8c8c9c"); });
      part(() => tube([[82, 24], [82, 46]], 3.4, 3.4, IRON));
      part(() => { cyl(82, 30, 38, 7, 2, CERAMIC, { cap: true }); line(75, 34, 89, 34, "#8c8c9c", 2); });
    }, "#05060c");
    const sw = Math.sin(a * 2) * (7 + 3 * Math.cos(a));
    // 揺れる鐘(円盤笠より先に描き、上部を隠す)
    const bx = 82 + sw;
    part(() => tube([[82, 66], [bx, 96]], 3, 3, IRON), "#05060c");
    part(() => dot(bx + sw * 0.9, 142, 6, BRASS), "#2c1802");
    part(() => {
      const w = [11, 16, 19, 20, 21, 23, 26, 31, 37];
      const l = w.map((r, i) => [bx + sw * i * 0.06 - r, 94 + i * 5.2]);
      const rr = w.map((r, i) => [bx + sw * i * 0.06 + r, 94 + i * 5.2]).reverse();
      const cx = bx + sw * 0.5;
      poly(l.concat(rr), BRASS, { t: 0.5, gx: 0.7, gy: 0.1, bev: 0.16 });
      line(cx - 16, 102, cx - 17, 122, "#fffad0", 3); line(cx - 21, 126, cx - 27, 132, "#ffe068", 2);
      line(cx + 12, 101, cx + 15, 124, "#84540c", 3);
      curve([[cx - 21, 111], [cx, 115], [cx + 21, 111]], "#84540c", 2); curve([[cx - 21, 114], [cx, 118], [cx + 21, 114]], "#ffe068", 1);
      for (let k = -2; k <= 2; k++) dot(cx + k * 7.5, 123 - k * k * 0.6, 1.8, "#84540c");
    }, "#2c1802");
    part(() => { ell(bx + sw * 0.5, 137, 38, 5, BRASS, { flat: 0.55 }); ell(bx + sw * 0.5, 137, 31, 2.5, "#4c2c04"); }, "#2c1802");
    part(() => dot(bx + sw * 0.8, 142, 4.5, BRASS), "#2c1802");
    layer("hat", () => {
      part(() => { cyl(82, 46, 54, 11, 4, BRASS, { cap: true }); });
      const left = [], right = [];
      for (let i = 0; i <= 12; i++) {
        const k = i / 12, rx = 14 + 44 * Math.pow(k, 0.65);
        left.push([82 - rx, 52 + k * 23]);
        right.unshift([82 + rx, 52 + k * 23]);
      }
      poly(left.concat(right), GREEN, { t: 0.5, gx: 0.66, gy: 0.14, bev: 0.14 });
      for (const k of [-0.7, -0.36, 0, 0.36, 0.7]) curve([[82 + k * 14, 53], [82 + k * 40, 62], [82 + k * 57, 75]], "#0c4634", 1);
      part(() => { cyl(82, 75, 79, 59, 9, GREEN); }, "#06281e");
      arc(82, 75, 57, 8, 0.15, Math.PI - 0.15, "#94e4b4", 1);
      curve([[36, 69], [47, 60], [63, 54]], "#94e4b4", 2);
    }, "#02140e");
    // 合図灯
    for (const x of [40, 124]) {
      part(() => tube([[x, 80], [x, 92]], 2.4, 2.4, IRON), "#05060c");
      part(() => cyl(x, 88, 91, 8, 2, IRON, { cap: true }), "#05060c");
      const lit = (x < 82) === on;
      part(() => { ell(x, 100, 8, 9, lit ? R(["#a81010", "#e82818", "#ff6038", "#ffc090"], TX.none, 1) : R(["#3c0810", "#64101c", "#8c1c24", "#b84440"], TX.none, 1)); line(x - 4, 96, x - 3, 98, lit ? W : "#e8a0a0", 2); }, "#2c0408");
      if (lit) for (let k = 0; k < 7; k++) { const q = k * Math.PI / 6; line(x + Math.cos(q) * 12, 101 + Math.sin(q) * 13, x + Math.cos(q) * 16, 101 + Math.sin(q) * 17, "#ff5030", 2); }
    }
    // 音の波紋
    for (const off of [0, 8]) {
      const p = (f + off) % 16 / 16, r = 46 + p * 24;
      for (const s of [0, Math.PI]) arc(bx, 122, r, r * 0.62, s - 0.36 + p * 0.1, s + 0.36 - p * 0.1, p < 0.6 ? "#e8a820" : "#ffd870", p < 0.5 ? 3 : 2);
    }
    twinkle(f, 6, 52, 63, 7); twinkle(f, 28, 70, 108, 6);
  }

  return render;
})();
return street_tram_overhead_bell_hi;
},
function(){
const sci_crookes_maltese_cross_hi = (() => {
  // 十字の影がくっきり映る陰極線管の実験　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function tube(p, r0, r1, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]); r0 *= Z; r1 *= Z;
    const len = [0];
    for (let i = 1; i < p.length; i++) len[i] = len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const total = len[p.length - 1] || 1, list = [], along = o.tex ? {} : null;
    for (let s = 0; s + 1 < p.length; s++) {
      const x0 = p[s][0], y0 = p[s][1], dx = p[s + 1][0] - x0, dy = p[s + 1][1] - y0, L = dx * dx + dy * dy || 1;
      const E = Math.max(r0, r1) + 1;
      for (let y = Math.max(2, Math.floor(Math.min(y0, y0 + dy) - E)); y <= Math.min(S - 3, Math.max(y0, y0 + dy) + E); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(x0, x0 + dx) - E)); x <= Math.min(S - 3, Math.max(x0, x0 + dx) + E); x++) {
          let k = ((x - x0) * dx + (y - y0) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const at = (len[s] + k * (len[s + 1] - len[s])) / total, r = r0 + (r1 - r0) * at;
          const ex = x - x0 - k * dx, ey = y - y0 - k * dy, d = (ex * ex + ey * ey) / (r * r);
          const i = y * S + x;
          if (d > 1.04 || (mask[i] && dist[i] <= d)) continue;
          if (!mask[i]) { mask[i] = 1; list.push(i); }
          dist[i] = d; nxs[i] = ex / r; nys[i] = ey / r;
          if (along) along[i] = at * total;
        }
      }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      mask[i] = 0;
      if (flat) { put(x, y, flat); continue; }
      const nx = nxs[i], ny = nys[i], l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(Math.max(0, 1 - dist[i]));
      let t = 0.2 + 0.72 * Math.max(-0.1, l);
      if (ny > 0.3 && dist[i] > 0.65) t += 0.1;
      if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
      if (along) t += o.tex(along[i], dist[i]);
      put(x, y, shade(m, t, x, y));
    }
  }
  function cyl(cx, y0, y1, rx, ry, m, o) {
    o = o || {};
    const rb = (o.rb === undefined ? rx : o.rb) * Z, bulge = (o.bulge || 0) * Z;
    cx = T(cx); y0 = T(y0); y1 = T(y1); rx *= Z; ry *= Z;
    const E = Math.max(rx, rb) + bulge + 1;
    for (let x = Math.floor(cx - E); x <= cx + E; x++) {
      for (let y = Math.floor(y0 - (o.cap ? ry : 0)); y <= y1 + ry + 1; y++) {
        const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
        const w = rx + (rb - rx) * k + bulge * Math.sin(Math.PI * k), u = (x - cx) / w;
        if (u < -1 || u > 1) continue;
        const q = Math.sqrt(1 - u * u);
        if (y > y1 + ry * q || y < y0 - (o.cap ? ry * q : 0)) continue;
        const l = -0.6 * u + 0.8 * q;
        let t = 0.14 + 0.72 * Math.max(0, l);
        if (u > 0.84) t += 0.14;
        if (m.spec && l > 0.95) t += (l - 0.95) * 8 * m.spec;
        put(x, y, shade(m, t, x, y, Math.round(Math.asin(u) * w), Math.round(y - ry * q)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function twinkle(f, at, x, y, r, c) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, Math.round(Math.sin((t + 1) / 13 * Math.PI) * (r || 6)), c);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  Z = 0.91;
  const GLASS = R(["#6c8cac", "#94b4d0", "#bcd8ea", "#dceef8", "#f4fcff"], TX.none, 1);
  const SILVER = R(["#3c4458", "#646e88", "#98a4bc", "#d0d8e8", "#ffffff"], TX.brush, 1);
  const WOOD = R(["#2c1006", "#502010", "#78381a", "#a45828", "#cc8040"], TX.wood, 1);
  const BRASS = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.brush, 1);
  const PHOS = [["#1c5434", "#34844c", "#68bc58", "#a8e868", "#e8ffb0"], ["#246838", "#48a450", "#8cdc5c", "#c8fc78", "#f8ffd0"], ["#348840", "#68c450", "#b0f460", "#e4ff90", "#ffffe8"]].map(c => R(c, TX.speck, 0.5));
  function art(f, a) {
    const glow = 0.5 - 0.5 * Math.cos(a * 2);
    layer("stand", () => {
      part(() => { cyl(82, 137, 144, 48, 9, WOOD); ell(82, 137, 48, 9, WOOD, { flat: 0.68 }); });
      part(() => { cyl(82, 126, 136, 14, 4, BRASS); });
      part(() => { cyl(82, 108, 126, 6, 2, BRASS); ell(82, 116, 9, 3.5, BRASS); });
    }, "#180802");
    // 西洋梨型の管：左が細い首、右が大きな端面
    layer("tube", () => {
      const top = spline([[14, 62], [34, 60], [56, 50], [82, 29], [108, 19], [128, 22]], 6);
      const bottom = spline([[128, 114], [108, 117], [82, 107], [56, 86], [34, 76], [14, 74]], 6);
      part(() => poly(top.concat(bottom), GLASS, { t: 0.66, gx: -0.1, gy: 0.24, bev: -0.3 }), "#2c4868");
      part(() => ell(128, 68, 20, 47, GLASS, { flat: 0.58 }), "#2c4868");
    }, "#1c3050");
    const level = Math.min(2, Math.floor(glow * 3));
    layer("screen" + level, () => {
      part(() => ell(128, 68, 16, 42, PHOS[level], { flat: 0.4 + level * 0.14 }), "#1c5434");
      // 端面に落ちた十字の影
      const sh = [[120, 39], [137, 39], [132, 63], [143, 55], [143, 82], [132, 73], [137, 97], [120, 97], [125, 73], [113, 82], [113, 55], [125, 63]];
      part(() => poly(sh, R(["#04180c", "#0c2c18", "#164428"]), { t: 0.34 + level * 0.06, bev: 0.3 }), level === 2 ? "#f8ffd0" : "#68bc58");
    }, "");
    // 電子線
    layer("rays", () => {
      for (let k = -3; k <= 3; k++) {
        const y1 = 68 + k * 12.5;
        const end = Math.abs(k) < 2 ? 92 : 109, ye = 68 + (y1 - 68) * (end - 34) / 94;
        line(34, 68, end, ye, "#88d868", 1);
        line(34, 69, end, ye + 1, "#c4f498", 1);
      }
    }, "");
    for (let k = -3; k <= 3; k++) {
      for (let j = 0; j < 3; j++) {
        const u = (f / 24 + j / 3 + hash(k + 5, 2)) % 1, x = 34 + u * (Math.abs(k) < 2 ? 56 : 76), y = 68 + k * 12.5 * (x - 34) / 94;
        part(() => ell(x, y + 0.5, 3, 1.6, "#f4ffc8"), "#58a848");
      }
    }
    // 十字板と支え
    layer("cross", () => {
      part(() => tube([[86, 84], [84, 112]], 2.4, 2.4, SILVER), "#1c2030");
      part(() => poly([[79, 50], [92, 46], [89, 62], [99, 56], [99, 80], [89, 75], [92, 90], [79, 87], [82, 74], [72, 78], [72, 58], [82, 63]], SILVER, { t: 0.56, gx: 0.6, bev: 0.3 }), "#1c2030");
      line(85, 52, 84, 84, "#e8f0ff", 2); line(75, 68, 96, 67, "#646e88", 2);
    }, "#1c2030");
    layer("caps", () => {
      // 陰極
      part(() => tube([[8, 68], [27, 68]], 8.5, 8.5, BRASS), "#2c1802");
      part(() => ell(31, 68, 4, 9, SILVER), "#1c2030");
      for (const x of [13, 17, 21]) line(x, 61, x, 75, "#84540c", 1);
      dot(9, 68, 3, BRASS);
      // ガラスの反射
      curve([[40, 62], [58, 54], [78, 37], [100, 26], [116, 25]], W, 3);
      curve([[46, 74], [62, 82], [78, 96]], "#f4fcff", 1);
      curve([[82, 104], [98, 111], [112, 112]], W, 2);
      curve([[138, 36], [145, 52], [146, 70]], W, 2);
    }, "");
    if (glow > 0.6) {
      for (let k = 0; k < 9; k++) {
        const q = -1.2 + k * 0.3, x = 128 + Math.cos(q) * 23, y = 68 + Math.sin(q) * 51;
        line(x, y, x + Math.cos(q) * 5 * glow, y + Math.sin(q) * 5 * glow, "#90e060", 2);
      }
    }
    twinkle(f, 9, 72, 38, 6); twinkle(f, 32, 138, 40, 7);
  }

  return render;
})();
return sci_crookes_maltese_cross_hi;
},
function(){
const terr_peat_bog_boardwalk_hi = (() => {
  // 湿原の上を渡る素朴な木道タイル　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2, W = "#fffdf6";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N), mist = new Uint8Array(N);
  const colors = {}, layers = {}, pool = [], post = [];
  const mask = new Uint8Array(N), dist = new Float32Array(N), nxs = new Float32Array(N), nys = new Float32Array(N);
  let g = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0, misted = false;
  let Z = 1;
  function T(v) { return 82 + (v - 82) * Z; }
  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hx(h) {
    let c = colors[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = colors[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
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
    soft: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.07,
    none: () => 0,
    wood: (x, y) => { const w = (y + noise(x * 0.035, y * 0.09) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.1; },
    vwood: (x, y) => { const w = (x + noise(x * 0.09, y * 0.035) * 14) / 5.5, p = w - Math.floor(w); return (p < 0.18 ? -0.15 : p < 0.34 ? 0.07 : 0) + (noise(x * 0.9, y * 0.12) - 0.5) * 0.1; },
    speck: (x, y) => { const h = hash(x, y); return (noise(x * 0.25, y * 0.25) - 0.5) * 0.12 + (h > 0.95 ? 0.16 : h < 0.05 ? -0.14 : 0); },
    stone: (x, y) => (noise(x * 0.13, y * 0.13) - noise(x * 0.13 - 0.3, y * 0.13 - 0.3)) * 0.8 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.18,
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.16,
    weave: (x, y) => (((x >> 1) + (y >> 1)) & 1 ? 0.05 : -0.07),
    grit: (x, y) => (hash(x >> 1, y >> 1) - 0.5) * 0.11,
    fur: (x, y) => (noise(x * 0.75 + y * 0.2, y * 0.2) - 0.5) * 0.22,
    paper: (x, y) => (noise(x * 0.45, y * 0.45) - 0.5) * 0.08 + (hash(x, y) > 0.96 ? 0.07 : 0)
  };
  function R(list, tex, spec) {
    const src = list.map(hx), n = (src.length - 1) * 4 + 1, out = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = Math.min(src.length - 2, i >> 2); out[i] = mix(src[k], src[k + 1], i / 4 - k); }
    return { r: out, tex: tex || TX.soft, spec: spec || 0 };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, u, v) {
    const r = m.r, n = r.length;
    const k = Math.round((t + m.tex(u === undefined ? x : u, v === undefined ? y : v)) * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    g[y * S + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function px(x, y, c) { put(Math.round(T(x)), Math.round(T(y)), hx(c)); }
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    cx = T(cx); cy = T(cy); rx *= Z; ry *= Z;
    const a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), E = Math.max(rx, ry) + 1;
    const flat = typeof m === "string" ? hx(m) : 0;
    for (let y = Math.floor(cy - E); y <= cy + E; y++) {
      for (let x = Math.floor(cx - E); x <= cx + E; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry, d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { put(x, y, flat); continue; }
        let t;
        if (o.flat !== undefined) t = o.flat - (x - cx) / rx * 0.16 - (y - cy) / ry * 0.2;
        else {
          const nx = u * ca - v * sa, ny = u * sa + v * ca, l = -0.46 * nx - 0.6 * ny + 0.65 * Math.sqrt(1 - d);
          t = 0.2 + 0.72 * Math.max(-0.12, l);
          if (ny > 0.35 && d > 0.7) t += 0.11;
          if (m.spec && l > 0.9) t += (l - 0.9) * 5 * m.spec;
        }
        put(x, y, shade(m, t, x, y));
      }
    }
  }
  function poly(p, m, o) {
    o = o || {};
    p = p.map(q => [T(q[0]), T(q[1])]);
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    const list = [], xs = [];
    for (let y = b; y <= d; y++) {
      xs.length = 0;
      const yy = y + 0.01;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > yy) !== (yj > yy)) xs.push((xj - xi) * (yy - yi) / (yj - yi) + xi);
      }
      xs.sort((s, t) => s - t);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) { mask[y * S + x] = 1; list.push(y * S + x); }
    }
    const flat = typeof m === "string" ? hx(m) : 0;
    const base = o.t === undefined ? 0.58 : o.t, gx = o.gx === undefined ? 0.24 : o.gx, gy = o.gy === undefined ? 0.34 : o.gy, bev = o.bev === undefined ? 0.2 : o.bev;
    for (const i of list) {
      const x = i % S, y = (i / S) | 0;
      if (flat) { put(x, y, flat); continue; }
      let t = base + (0.5 - (x - a) / (c - a || 1)) * gx + (0.5 - (y - b) / (d - b || 1)) * gy;
      if (!mask[i - S * 2] || !mask[i - 2]) t += bev;
      else if (!mask[i + S * 2] || !mask[i + 2]) t -= bev;
      put(x, y, shade(m, t, x, y));
    }
    for (const i of list) mask[i] = 0;
  }
  function line(x0, y0, x1, y1, c, w) {
    x0 = T(x0); y0 = T(y0); x1 = T(x1); y1 = T(y1);
    const col = hx(c), k = w || 1, h = (k - 1) >> 1, n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function spline(p, step) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < (step || 8); s++) {
        const t = s / (step || 8), t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { const q = spline(p); for (let i = 1; i < q.length; i++) line(q[i - 1][0], q[i - 1][1], q[i][0], q[i][1], c, w); }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function arc(cx, cy, rx, ry, a0, a1, c, w) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    for (let i = 0; i < n; i++) {
      const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(p) * rx, cy + Math.sin(p) * ry, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, c, w);
    }
  }
  function build(fn, edge) {
    const prev = g, box = [bx0, by0, bx1, by1], buf = pool.pop() || new Uint32Array(N);
    g = buf; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    const idx = [], col = [], ol = [], L = { x0: bx0, y0: by0, x1: bx1, y1: by1 };
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * S + x;
        if (buf[i]) { idx.push(i); col.push(buf[i]); }
        else if (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S]) ol.push(i);
      }
    }
    for (const i of idx) buf[i] = 0;
    pool.push(buf);
    g = prev; bx0 = box[0]; by0 = box[1]; bx1 = box[2]; by1 = box[3];
    L.idx = idx; L.col = col; L.ol = ol; L.edge = edge === "" ? 0 : hx(edge || "#2a1830");
    return L;
  }
  function blit(L, dx, dy) {
    dx = Math.round(dx || 0); dy = Math.round(dy || 0);
    const d = dy * S + dx;
    if (L.edge) for (const i of L.ol) { if (g[i + d]) g[i + d] = L.edge; }
    for (let k = 0; k < L.idx.length; k++) {
      const i = L.idx[k];
      if (dx || dy) { const x = i % S + dx, y = ((i / S) | 0) + dy; if (x < 2 || y < 2 || x > S - 3 || y > S - 3) continue; }
      g[i + d] = L.col[k];
    }
    if (L.idx.length) { bx0 = Math.min(bx0, L.x0 + dx); by0 = Math.min(by0, L.y0 + dy); bx1 = Math.max(bx1, L.x1 + dx); by1 = Math.max(by1, L.y1 + dy); }
  }
  function layer(key, fn, edge, dx, dy) { blit(layers[key] || (layers[key] = build(fn, edge)), dx, dy); }
  function part(fn, edge) { blit(build(fn, edge)); }
  function fx(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(y * S + x, hx(c)); }
  function star(x, y, r, c) {
    x = Math.round(T(x)); y = Math.round(T(y)); c = c || "#ffe27a";
    if (r < 1) return;
    for (let k = 2; k <= r; k++) { const col = k > r * 0.5 ? c : W; fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col); }
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) fx(x + i, y + j, i && j ? c : W);
  }
  function flush() {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1, i = y * S + 1; x < S - 1; x++, i++) {
        let c = main[i];
        if (!c) {
          const n = main[i - S] || main[i - 1] || main[i + 1] || main[i + S] || main[i - S * 2];
          if (n) c = pack(20 + (n & 255) * 0.2 | 0, 10 + (n >> 8 & 255) * 0.16 | 0, 28 + (n >> 16 & 255) * 0.22 | 0);
        }
        screen[i] = c;
      }
    }
    if (misted) {
      const edge = hx("#9890b4"), body = hx("#fbfcff"), low = hx("#d6dcf4");
      for (let i = S * 2; i < N - S * 2; i++) {
        if (mist[i]) screen[i] = mist[i + 2] && mist[i + S * 2] ? body : low;
        else if (!screen[i] && (mist[i - 1] || mist[i + 1] || mist[i - S] || mist[i + S])) screen[i] = edge;
      }
    }
    for (let k = 0; k < post.length; k += 2) screen[post[k]] = post[k + 1];
    ctx.putImageData(image, 0, 0);
  }
  function render(frame) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = main;
    art(f, f * TAU / 48);
    flush();
    return canvas;
  }

  const MOSS = R(["#0c2814", "#184420", "#28642c", "#448834", "#6cac40", "#a8d458"], (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.34 + (hash(x, y) - 0.5) * 0.18, 0);
  const SOIL = R(["#140c08", "#28180e", "#3c2414", "#54341c", "#704828"], TX.stone);
  const PLANK = R(["#2c241c", "#4c4034", "#6c5c4c", "#8c7c68", "#b0a08a", "#d8ccb4"], (x, y) => TX.wood((x * 0.5 + y) * 1.4, (y - x * 0.5) * 1.5), 1);
  const POOL = R(["#0c2434", "#14405c", "#246488", "#4c94b4", "#a4d8e8"], TX.none, 1);
  const STEM = ["#4c6c1c", "#8cac34", "#c8d860"];
  function art(f, a) {
    const I = (u, v) => [82 + (u - v) * 66, 46 + (u + v) * 34];
    const quad = (u0, v0, u1, v1, dz) => [I(u0, v0), I(u1, v0), I(u1, v1), I(u0, v1)].map(p => [p[0], p[1] - (dz || 0)]);
    layer("block", () => {
      part(() => poly([I(0, 1), I(1, 1), [82, 140], [16, 106]], SOIL, { t: 0.56, gx: 0, gy: 0.4 }));
      part(() => poly([I(1, 1), I(1, 0), [148, 106], [82, 140]], SOIL, { t: 0.36, gx: 0, gy: 0.4 }));
      for (let i = 0; i < 34; i++) {
        const u = hash(i, 1), left = i % 2, p = left ? I(u, 1) : I(1, u);
        const y = p[1] + 8 + hash(2, i) * 18;
        ell(p[0], y, 2 + hash(i, 3) * 3, 1.4 + hash(4, i), SOIL);
        if (i % 3 === 0) curve([[p[0], p[1] + 2], [p[0] + 3, p[1] + 9], [p[0] + 1, p[1] + 16]], "#8c6438", 1);
      }
      part(() => poly(quad(0, 0, 1, 1), MOSS, { t: 0.56 }), "#08200c");
      for (let i = 0; i < 120; i++) {
        const u = 0.04 + hash(i, 11) * 0.92, v = 0.04 + hash(12, i) * 0.92, p = I(u, v);
        ell(p[0], p[1], 2.5 + hash(i, 13) * 3.5, 1.6 + hash(14, i) * 2, MOSS);
      }
      for (let i = 0; i < 80; i++) {
        const left = i % 2, u = hash(i, 21), p = left ? I(u, 1) : I(1, u);
        ell(p[0], p[1] + 1 + hash(i, 22) * 4, 3, 2 + hash(23, i) * 3, MOSS);
      }
    }, "#0a0602");
    // 水溜まり
    const pools = [[0.16, 0.78, 14, 6], [0.82, 0.3, 15, 7]];
    layer("pools", () => {
      for (const [u, v, rx, ry] of pools) {
        const p = I(u, v);
        part(() => { ell(p[0], p[1], rx, ry, POOL, { flat: 0.45 }); arc(p[0], p[1], rx - 3, ry - 2, 3.3, 5, "#a4d8e8", 1); }, "#08200c");
      }
    }, "");
    for (let k = 0; k < 2; k++) {
      const [u, v, rx, ry] = pools[k], p = I(u, v), s = ((f + k * 24) % 48) / 48;
      if (s < 0.7) arc(p[0] + (k ? -3 : 3), p[1], 2 + s * (rx - 6), 1 + s * (ry - 3), 0, TAU, s < 0.35 ? "#d8f4ff" : "#4c94b4", 1);
      star(p[0] + (k ? 5 : -5), p[1] - 1, Math.round(Math.max(0, Math.sin(a * 2 + k * 3)) * 4), "#a4e4ff");
    }
    // 二列の木道
    layer("walk", () => {
      const side = (a0, b0) => [[a0[0], a0[1] - 6], [b0[0], b0[1] - 6], [b0[0], b0[1] + 1], [a0[0], a0[1] + 1]];
      for (const v0 of [0.28, 0.55]) {
        for (let i = 0; i < 3; i++) {
          const u0 = -0.02 + i * 0.345, u1 = u0 + 0.33;
          part(() => poly(side(I(u0, v0 + 0.19), I(u1, v0 + 0.19)), PLANK, { t: 0.26 }), "#140c06");
          part(() => poly(side(I(u1, v0), I(u1, v0 + 0.19)), PLANK, { t: 0.18 }), "#140c06");
          part(() => {
            poly(quad(u0, v0, u1, v0 + 0.19, 6), PLANK, { t: 0.66, gx: 0.1, gy: 0.1, bev: 0.18 });
            for (const e of [0.03, 0.29]) for (const w of [0.04, 0.14]) { const p = I(u0 + e, v0 + w); dot(p[0], p[1] - 6, 1.3, "#241c14"); px(p[0] - 1, p[1] - 7, "#d8ccb4"); }
            const p = I(u0 + 0.08, v0 + 0.07), q = I(u0 + 0.24, v0 + 0.09);
            line(p[0], p[1] - 6, q[0], q[1] - 6, "#4c4034", 1);
            const m = I(u0 + 0.2, v0 + 0.13);
            line(m[0] - 5, m[1] - 9, m[0] + 3, m[1] - 5, "#e8f0f4", 1);
          }, "#140c06");
        }
      }
    }, "");
    // 白い小花
    layer("flowers", () => {
      for (const [u, v] of [[0.1, 0.12], [0.3, 0.1], [0.52, 0.17], [0.72, 0.08], [0.09, 0.45], [0.36, 0.9], [0.62, 0.86], [0.9, 0.74], [0.94, 0.52], [0.76, 0.93]]) {
        const p = I(u, v);
        line(p[0], p[1], p[0], p[1] - 6, "#448834", 1);
        part(() => { for (let k = 0; k < 5; k++) { const q = k * TAU / 5 - 1.57; dot(p[0] + Math.cos(q) * 2.8, p[1] - 7 + Math.sin(q) * 2.2, 1.8, W); } dot(p[0], p[1] - 7, 1.4, "#f8c830"); }, "#345c3c");
      }
    }, "");
    // そよぐ草穂
    for (const [u, v, n, ph] of [[0.1, 0.16, 4, 0], [0.45, 0.07, 3, 1], [0.86, 0.12, 4, 2], [0.06, 0.88, 4, 3], [0.5, 0.95, 3, 4], [0.95, 0.9, 3, 5]]) {
      const p = I(u, v);
      part(() => {
        for (let k = 0; k < n; k++) {
          const x = p[0] + (k - n / 2) * 3.4, h = 10 + hash(k, ph * 7) * 8, s = Math.sin(a * 2 - ph - k * 0.3) * 3.5 + (k - n / 2) * 2;
          curve([[x, p[1] + 1], [x + s * 0.3, p[1] - h * 0.55], [x + s, p[1] - h]], STEM[k % 3], 1);
          if (k % 2 === 0) ell(x + s, p[1] - h - 2, 1.6, 3, R(["#7c4c24", "#bc8440", "#f0c878"]), { a: s * 0.09 });
        }
      }, "#10280c");
    }
  }

  return render;
})();
return terr_peat_bog_boardwalk_hi;
}
]);
