window.pixelBatch("8511-hi",[
function(){
const bg_tea_drying_bamboo_terrace_hi = (() => {
  // 竹ざるに色とりどりの茶葉と花を干す山村景　12fps・48コマ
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

  Z = 0.975;
  const WALL = R(["#3c1c10", "#5c3018", "#7c4624", "#9c6034", "#bc8048"], TX.vwood);
  const ROOF = R(["#1c1824", "#342c3c", "#4c4254", "#685c70", "#8c8094"], TX.wood);
  const BAMBOO = R(["#6c4410", "#9c6c20", "#c89838", "#e8c060", "#fce498"], TX.weave, 0.5);
  const STONE = R(["#4c4440", "#6c625c", "#8c8278", "#b0a698", "#d4ccbc"], TX.stone);
  const LEAF = [["#6c0c14", "#a81820", "#d83028", "#f8704c"], ["#8c5408", "#c48810", "#f0bc24", "#ffe870"], ["#1c440c", "#386c18", "#5c9c24", "#a0d050"], ["#841c4c", "#bc3870", "#e86898", "#ffb0c8"]].map(c => R(c, TX.speck));
  const TREE = [["#5c1810", "#94301c", "#c85428", "#f08838"], ["#6c440c", "#a87414", "#d8a424", "#f8d850"], ["#142c1c", "#28482c", "#3c683c", "#5c8c4c"]].map(c => R(c, TX.speck));
  const CLOTH = R(["#8c98b8", "#bcc8e0", "#e4ecf8", "#ffffff"], TX.weave);
  function art(f, a) {
    const frame = round(8, 14, 148, 138, 9);
    layer("land", () => {
      poly(round(11, 15, 142, 137, 9), R(["#4c9cdc", "#68b4ec", "#88c8f4", "#acdcf8", "#d0ecf8", "#f4f4e4"], TX.none), { t: 0.6, gx: 0, gy: -1.6, bev: 0 });
      poly([[11, 68], [34, 40], [58, 58], [92, 30], [122, 54], [142, 42], [153, 52], [153, 90], [11, 90]], R(["#545884", "#6c70a0", "#8c90bc", "#acb0d4"], TX.stone), { t: 0.56, bev: 0.2 });
      poly([[11, 74], [30, 62], [58, 70], [88, 56], [118, 72], [153, 62], [153, 100], [11, 100]], R(["#4c2c3c", "#6c4448", "#8c5c50"], TX.stone), { t: 0.5 });
      for (let i = 0; i < 70; i++) {
        const x = 14 + (i * 37) % 137, y = 66 + (i * 13) % 24 + Math.sin(x * 0.05) * 5, c = TREE[i % 3];
        part(() => ell(x, y, 5.5, 5, c), "#2c1820");
      }
      poly([[11, 82], [48, 80], [66, 96], [153, 100], [153, 143], [145, 151], [19, 151], [11, 143]], R(["#2c180c", "#4c2c14", "#6c4420", "#8c6030"], TX.stone), { t: 0.56 });
      for (const [y0, x0, x1] of [[92, 11, 58], [120, 108, 153], [140, 11, 153]]) for (let y = y0; y < 151; y += 6) {
        for (let x = x0 + ((y / 6) & 1) * 5; x < x1 - 7; x += 11) part(() => ell(x + 5, y + 3, 5.4, 3, STONE), "#241a14");
        if (y0 < 130) break;
      }
    }, "#1c1028");
    for (const [cx, cy, s] of [[40, 28, 1], [120, 24, 0.8]]) {
      const x = cx + Math.sin(a + s * 4) * 5;
      part(() => { ell(x, cy, 12 * s, 5 * s, CLOTH); ell(x + 9 * s, cy + 2, 10 * s, 4 * s, CLOTH); ell(x - 8 * s, cy + 2, 8 * s, 3 * s, CLOTH); }, "#88bce4");
    }
    const sieve = (x, y, r, k) => {
      part(() => ell(x, y, r, r * 0.6, BAMBOO, { flat: 0.6 }), "#3c2408");
      arc(x, y, r - 1.5, r * 0.6 - 1, 0, TAU, "#9c6c20", 1);
      for (let i = 0; i < r * 4; i++) {
        const q = i * 2.4, d = Math.sqrt((i + 0.5) / (r * 4)) * (r - 3);
        ell(x + Math.cos(q) * d, y + Math.sin(q) * d * 0.55, k === 3 ? 1.6 : 2, 1.2, LEAF[k], { a: q });
      }
      if (k === 0) for (let i = 0; i < 4; i++) tube([[x - 7 + i * 4, y + 1 - (i & 1) * 3], [x - 3 + i * 4, y - 2 - (i & 1) * 3]], 1.5, 0.6, LEAF[0]);
    };
    layer("houses", () => {
      const house = (x0, x1, top, eave, base) => {
        part(() => poly([[x0 + 4, eave], [x1 - 4, eave], [x1 - 4, base], [x0 + 4, base]], WALL, { t: 0.46 }), "#1c0c06");
        for (let x = x0 + 10; x < x1 - 12; x += 17) {
          part(() => rect(x, eave + 4, 9, 9, "#ffd880"), "#2c1408");
          line(x + 4, eave + 4, x + 4, eave + 12, "#9c6034"); line(x, eave + 8, x + 8, eave + 8, "#9c6034");
        }
        part(() => poly([[x0 + 9, top], [x1 - 9, top], [x1, eave], [x0, eave]], ROOF, { t: 0.52, gy: 0.2 }), "#100c18");
        for (let x = x0 + 5; x < x1 - 4; x += 8) line(x + (x < (x0 + x1) / 2 ? 6 : -2), top + 2, x, eave - 2, "#342c3c", 1);
        line(x0 + 10, top, x1 - 10, top, "#c4bccc", 2); line(x0 + 1, eave, x1 - 1, eave, "#14101c", 2);
      };
      house(12, 76, 66, 88, 102);
      sieve(28, 72, 11, 0); sieve(51, 72, 11, 1); sieve(40, 82, 11, 2); sieve(65, 82, 10, 3);
      house(84, 152, 76, 99, 116);
      sieve(100, 82, 11, 2); sieve(125, 82, 11, 0); sieve(112, 93, 11, 1); sieve(138, 93, 11, 2);
      house(14, 118, 100, 130, 146);
      sieve(33, 108, 12, 1); sieve(59, 108, 12, 0); sieve(85, 108, 12, 2); sieve(46, 121, 12, 3); sieve(73, 121, 12, 1); sieve(99, 121, 12, 0);
    }, "");
    // 軒先の白い布
    layer("pole", () => {
      part(() => tube([[150, 106], [150, 148]], 2, 2, WALL));
      part(() => tube([[112, 112], [152, 108]], 1.6, 1.6, BAMBOO));
    }, "#1c0c06");
    part(() => {
      const top = [], low = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, x = 117 + u * 28, y = 112.5 - u * 2.8, w = Math.sin(a * 3 - u * 4.5);
        top.push([x, y]); low.push([x + w * u * 2, y + 26 + w * (1 + u * 5)]);
      }
      poly(top.concat(low.slice().reverse()), CLOTH, { t: 0.72, gy: 0.2 });
      for (let i = 2; i < 14; i += 3) {
        const s = Math.sin(a * 3 - i / 14 * 4.5 + 1.3);
        line(top[i][0], top[i][1] + 3, low[i][0], low[i][1] - 3, s > 0 ? "#bcc8e0" : "#ffffff", 2);
      }
      for (let i = 0; i < 14; i++) line(low[i][0], low[i][1] - 4, low[i + 1][0], low[i + 1][1] - 4, "#5c78b4", 2);
    }, "#3c4464");
    // 山風と舞う葉
    for (const [y, ph] of [[46, 0], [60, 24]]) {
      const x = 14 + ((f + ph) % 48) * 2.1;
      if (x < 118) { curve([[x, y], [x + 10, y - 3], [x + 20, y], [x + 28, y - 4], [x + 25, y - 7], [x + 22, y - 5]], W, 1); line(x + 6, y + 5, x + 18, y + 3, "#e4f4ff", 1); }
    }
    for (const [ph, y0, k] of [[0, 30, 0], [16, 48, 1], [32, 38, 0], [40, 56, 3]]) {
      const t = (f + ph) % 48, x = 16 + t * 2.7, y = y0 + t * 0.55 + Math.sin(t * TAU / 16) * 4;
      part(() => ell(x, y, 3.8, 1.8, LEAF[k], { a: t * TAU / 16 }), "#3c1018");
    }
  }

  return render;
})();
return bg_tea_drying_bamboo_terrace_hi;
},
function(){
const sport_cricket_wickets_hi = (() => {
  // 三本の木杭と横木が立つクリケットの三柱門　12fps・48コマ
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
  const WOOD = R(["#8c6434", "#b89058", "#dcbc80", "#f4dca8", "#fff4d4"], (x, y) => TX.vwood(x * 1.6, y) * 0.8, 1);
  const GRASS = R(["#14440c", "#28681c", "#449028", "#68b434", "#a4d850"], (x, y) => (noise(x * 0.9, y * 0.25) - 0.5) * 0.3 + (((x + 200) >> 4 & 1) ? 0.07 : -0.05), 0);
  const SOIL = R(["#2c1808", "#4c2c10", "#6c441c", "#8c5c2c"], TX.stone);
  const BALL = R(["#4c0408", "#8c0c10", "#c81c1c", "#ec4434", "#ff9880"], TX.grit, 1.6);
  function art(f, a) {
    layer("turf", () => {
      part(() => { cyl(82, 128, 140, 68, 14, SOIL); });
      part(() => ell(82, 128, 68, 14, GRASS, { flat: 0.6 }), "#08240a");
      for (let i = 0; i < 90; i++) {
        const q = hash(i, 1) * TAU, d = Math.sqrt(hash(2, i)), x = 82 + Math.cos(q) * d * 63, y = 128 + Math.sin(q) * d * 12;
        line(x, y, x + (hash(i, 3) - 0.5) * 3, y - 2 - hash(4, i) * 3, i % 3 ? "#68b434" : i % 2 ? "#a4d850" : "#28681c");
      }
      line(24, 134, 140, 134, "#f4f8e8", 2);
      for (let x = 18; x < 147; x += 4) line(x, 128 + 14 * Math.sqrt(Math.max(0, 1 - (x - 82) * (x - 82) / 4624)), x + 1, 133 + 14 * Math.sqrt(Math.max(0, 1 - (x - 82) * (x - 82) / 4624)), x % 8 ? "#28681c" : "#449028", 2);
    }, "#140a02");
    // 打球の当たりは16コマ目
    const hit = f >= 16 && f < 42;
    const t = f - 16;
    const shake = hit && t < 10 ? Math.round(Math.sin(t * 2.4) * (10 - t) * 0.35) : 0;
    [58, 82, 106].forEach((x, i) => {
      const lean = Math.round(shake * (i === 2 ? 1 : 0.5));
      part(() => {
        tube([[x, 126], [x + lean, 46]], 5.4, 5.4, WOOD);
        cyl(x + lean, 40, 46, 3, 1, WOOD, { cap: true });
        for (const y of [50, 54]) line(x + lean - 4, y, x + lean + 4, y, "#c83028", 2);
        line(x - 2 + lean, 60, x - 2, 112, "#fff4d4", 1);
      }, "#3c2408");
      ell(x, 127, 8, 2.6, "#14440c");
      for (let k = -3; k <= 3; k++) line(x + k * 2.4, 129, x + k * 2.8, 123 + (k & 1) * 2, k & 1 ? "#68b434" : "#449028");
    });
    // 横木
    const bail = (x, y, q) => part(() => {
      const c = Math.cos(q), s = Math.sin(q), at = d => [x + c * d, y + s * d];
      tube([at(-11), at(11)], 2.2, 2.2, WOOD);
      tube([at(-6), at(6)], 4, 4, WOOD);
      for (const d of [-4, 4]) { const p = at(d); line(p[0] - s * 3, p[1] + c * 3, p[0] + s * 3, p[1] - c * 3, "#8c6434"); }
    }, "#3c2408");
    if (!hit) {
      const back = f >= 42 ? (48 - f) / 6 : 0;
      bail(70, 38 - back * back * 16, back * 2);
      bail(94, 38 - back * back * 22, -back * 2.4);
    } else {
      const u = Math.min(t, 24);
      bail(70 - u * 1.6, 38 - u * 3.1 + u * u * 0.12, -u * 0.42);
      bail(94 - u * 0.5, 38 - u * 3.7 + u * u * 0.135, u * 0.55);
    }
    // 赤い硬球
    let bx, by;
    if (f < 16) { const u = f / 16; bx = 154 - u * 40; by = 70 - Math.sin(u * Math.PI * 0.8) * 30; }
    else { const u = Math.min(1, (f - 16) / 14); bx = 114 + u * 24; by = 45 + u * u * 80 - Math.sin(u * Math.PI) * 16; }
    if (f >= 40) { bx = 142; by = 124; }
    bx = Math.min(148, bx);
    if (f < 16) for (let k = 0; k < 3; k++) line(bx + 9, by - 5 + k * 5, Math.min(159, bx + 14 + (k === 1 ? 6 : 0)), by - 6 + k * 5, "#ff9878", 1);
    part(() => {
      dot(bx, by, 8, BALL);
      const q = f < 40 ? f * 0.7 : 0.6, c = Math.cos(q), s = Math.sin(q);
      for (let d = -6; d <= 6; d++) {
        const bow = 2.4 * (1 - d * d / 40);
        for (const off of [-1.6, 1.6]) px(bx + c * d - s * (bow + off), by + s * d + c * (bow + off), d & 1 ? "#f8dcc0" : "#d88c78");
      }
      ell(bx - 3, by - 3, 1.8, 1.4, "#ffc8b8");
    }, "#2c0204");
    if (t >= 0 && t < 7) {
      for (let k = 0; k < 10; k++) {
        const q = k * TAU / 10, r0 = 7 + t * 2.4, r1 = r0 + 9 - t;
        line(108 + Math.cos(q) * r0, 44 + Math.sin(q) * r0, 108 + Math.cos(q) * r1, 44 + Math.sin(q) * r1, k & 1 ? "#ffd020" : "#ff8818", 2);
      }
      if (t < 4) star(108, 44, 12 - t * 2);
    }
    twinkle(f, 2, 56, 62, 5); twinkle(f, 32, 108, 76, 5);
  }

  return render;
})();
return sport_cricket_wickets_hi;
},
function(){
const cloth_japanese_eboshi_hat_hi = (() => {
  // 漆黒の和紙に金紐が凛々しい平安の烏帽子　12fps・48コマ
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

  const LACQ = R(["#04030a", "#0e0c18", "#1c1a2c", "#302e48", "#504e70", "#8886ac"], (x, y) => (noise(x * 0.55, y * 0.45) - 0.5) * 0.3 + (((x + ((noise(x * 0.1, y * 0.1) * 6) | 0)) % 5) === 0 ? -0.1 : 0), 1);
  const CORD = R(["#2c0c54", "#481884", "#6c2cb4", "#9450e0", "#c494ff"], (x, y) => ((x + y) % 4 < 2 ? 0.08 : -0.1), 1);
  const SILK = R(["#2c0c54", "#481884", "#6c2cb4", "#9450e0", "#c494ff"], TX.none, 1);
  const GOLD = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.brush, 1.4);
  function art(f, a) {
    const outline = spline([[44, 122], [42, 96], [45, 66], [54, 34], [70, 14], [92, 12], [108, 24], [114, 48], [112, 76], [118, 104], [120, 122]], 6);
    layer("hat", () => {
      part(() => poly(outline.concat(spline([[120, 122], [102, 131], [82, 133], [60, 131], [44, 122]], 6)), LACQ, { t: 0.5, gx: 0.34, gy: 0.2, bev: 0.14 }), "#000004");
      // 折り目のひだ
      curve([[56, 40], [72, 48], [92, 44], [106, 30]], "#04030a", 3);
      curve([[57, 37], [72, 44], [91, 40], [104, 27]], "#504e70", 2);
      curve([[96, 46], [100, 70], [98, 94], [108, 116]], "#0e0c18", 3);
      curve([[93, 48], [96, 70], [94, 92], [103, 112]], "#302e48", 2);
      curve([[60, 30], [52, 56], [49, 84], [51, 112]], "#504e70", 2);
      // 縁の帯
      part(() => poly(spline([[43, 110], [60, 118], [82, 121], [102, 118], [119, 110]], 6).concat(spline([[120, 123], [102, 132], [82, 134], [60, 132], [44, 123]], 6)), LACQ, { t: 0.36, bev: 0.3 }), "#000004");
      curve([[45, 112], [61, 120], [82, 123], [102, 120], [118, 112]], "#8886ac", 1);
      curve([[45, 121], [61, 129], [82, 131], [102, 129], [118, 121]], "#f8d860", 2);
    }, "#000004");
    // 光沢の帯
    const s = (f / 48) * 150 - 30;
    for (let y = 16; y < 108; y++) {
      const x = Math.round(s + 34 + (108 - y) * 0.35);
      for (let dx = 0; dx < 10; dx++) {
        const i = y * S + x + dx;
        if (dx !== 6 && x + dx > 0 && x + dx < S && g[i] && g[i + 4] && g[i - 4] && ((x + dx + y) & 1 || dx < 4)) g[i] = mix(g[i], hx("#b4b0e4"), dx < 4 ? 0.45 : 0.3);
      }
    }
    // 掛け紐と房
    for (const side of [-1, 1]) {
      const x = 82 + side * 37, sw = Math.sin(a * 2 + (side > 0 ? 1.3 : 0)) * 4.5;
      part(() => tube(spline([[82 + side * 26, 46], [x + side * 8, 70], [x + side * 14, 96], [x + side * 13 + sw * 0.5, 116]], 5), 3.2, 3.2, CORD), "#14042c");
      const tx = x + side * 13 + sw * 0.5;
      part(() => {
        const bx = tx + sw * 0.8;
        poly([[tx - 5, 122], [tx + 5, 122], [bx + 9, 148], [bx - 9, 148]], SILK, { t: 0.52, gx: 0.5, gy: 0.1 });
        for (let k = -3; k <= 3; k++) curve([[tx + k * 1.3, 124], [tx + sw * 0.3 + k * 2, 136], [bx + k * 2.6, 147 + (k & 1) * 3]], k & 1 ? "#481884" : k < 0 ? "#c494ff" : "#9450e0", 1);
      }, "#14042c");
      part(() => dot(tx, 119, 6, CORD), "#14042c");
      part(() => tube([[tx - 4, 124], [tx + 4, 124]], 2.2, 2.2, GOLD), "#3c2004");
    }
    part(() => { for (const side of [-1, 1]) dot(82 + side * 27, 47, 4.5, GOLD); }, "#3c2004");
    twinkle(f, 10, 66, 26, 6); twinkle(f, 32, 100, 122, 5);
  }

  return render;
})();
return cloth_japanese_eboshi_hat_hi;
},
function(){
const drink_japanese_kudzu_yu_hi = (() => {
  // とろりと透き通る温かな葛湯の和茶碗　12fps・48コマ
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

  const CLAY = R(["#2c140c", "#4c2818", "#6c3c24", "#8c5434", "#b0744c", "#d8a078"], TX.speck, 0.7);
  const GLAZE = R(["#1c2c34", "#2c4850", "#3c686c", "#589088", "#88bcac", "#d0ecdc"], (x, y) => TX.speck(x, y) + (noise(x * 0.2, y * 0.06) - 0.5) * 0.2, 1.2);
  const INNER = R(["#8c9c9c", "#b0c0bc", "#d4e0d8", "#f0f4e8"], TX.speck);
  const KUDZU = R(["#a8884c", "#c4a864", "#dcc884", "#ece0a8", "#f8f2cc", "#fffff0"], (x, y) => (noise(x * 0.09, y * 0.2) - 0.5) * 0.14, 1.5);
  const GINGER = R(["#a46814", "#d09428", "#f0c048", "#ffe484", "#fff8c4"], TX.speck);
  const GOLD = R(["#a87414", "#e8b828", "#ffe058", "#fffad0"], TX.speck, 1.5);
  const TRAY = R(["#1c0808", "#38100c", "#581c10", "#7c2c18", "#a44828"], TX.wood, 1);
  function art(f, a) {
    layer("cup", () => {
      part(() => { cyl(82, 136, 140, 66, 14, TRAY); ell(82, 136, 66, 14, TRAY, { flat: 0.66 }); arc(82, 136, 61, 11, 0, TAU, "#a44828", 1); });
      ell(84, 139, 38, 8, "#1c0808");
      part(() => cyl(82, 130, 137, 26, 7, CLAY), "#1c0804");
      // 丸い胴
      const body = spline([[26, 76], [28, 100], [40, 122], [58, 133], [82, 136], [106, 133], [124, 122], [136, 100], [138, 76]], 6);
      part(() => {
        for (let y = 74; y <= 137; y++) {
          let lo = S, hi = 0;
          for (let i = 0; i + 1 < body.length; i++) {
            const p = body[i], q = body[i + 1];
            if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) { const x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); }
          }
          if (y > 133) { lo = 62; hi = 102; }
          for (let x = Math.ceil(lo); x <= hi; x++) {
            const u = (x - 82) / 57, k = (y - 74) / 63;
            const drip = 112 + noise(x * 0.11, 3) * 16 - 6;
            const m = y < drip ? GLAZE : CLAY;
            let t = 0.6 - u * 0.36 - k * 0.22 + (u > 0.8 ? 0.12 : 0);
            if (y >= drip - 3 && y < drip) t += 0.16;
            put(x, y, shade(m, t, x, y));
          }
        }
      }, "#140c10");
      curve([[36, 90], [39, 105], [48, 118]], "#d0ecdc", 3);
      curve([[45, 122], [50, 126]], "#88bcac", 2);
      part(() => { ell(82, 76, 56, 18, GLAZE, { flat: 0.74 }); }, "#140c10");
      ell(82, 77, 50, 15, INNER, { flat: 0.5 });
      arc(82, 76, 54, 17, 3.3, 5.2, "#d0ecdc", 1);
    }, "#140804");
    part(() => ell(82, 80, 47, 12.5, KUDZU, { flat: 0.6 }), "#8c7444");
    // とろみの艶が渦を描く
    for (let k = 0; k < 3; k++) {
      const q = a + k * TAU / 3;
      arc(82, 80, 36 - k * 7, 9 - k * 2, q, q + 1.3, "#fffff0", 2);
      arc(82, 81, 40 - k * 7, 10 - k * 2, q + 2.4, q + 3.2, "#c4a864", 1);
    }
    // すりおろし生姜と金箔
    layer("topping", () => {
      ell(82, 82, 20, 6, "#c4a864");
      part(() => {
        poly(spline([[66, 82], [68, 74], [74, 71], [78, 65], [85, 64], [89, 70], [96, 73], [98, 81], [90, 85], [76, 86], [66, 82]], 4), GINGER, { t: 0.62, gy: 0.4 });
        for (let i = 0; i < 46; i++) {
          const x = 70 + hash(i, 5) * 24, y = 71 + hash(6, i) * 12;
          line(x, y, x + 2, y - 1 - (i & 1), i % 3 === 0 ? "#fff8c4" : i % 3 === 1 ? "#d09428" : "#ffe484", 1);
        }
      }, "#8c5810");
      for (const [x, y, p] of [[52, 78, 0], [106, 76, 1], [100, 86, 2], [86, 67, 3]]) {
        part(() => poly([[x - 5, y], [x - 1, y - 3 - (p & 1)], [x + 5, y - 1], [x + 2, y + 3]], GOLD, { t: 0.7, bev: 0.3 }), "#8c6410");
      }
    }, "");
    twinkle(f, 2, 52, 77, 6); twinkle(f, 20, 106, 75, 5); twinkle(f, 36, 88, 68, 4);
    steam(58, 66, 46, f, 0);
    steam(84, 56, 44, f, 1);
    steam(110, 66, 46, f, 2);
  }

  return render;
})();
return drink_japanese_kudzu_yu_hi;
},
function(){
const toy_wooden_abacus_rainbow_hi = (() => {
  // 五段に虹色玉が並ぶ子ども用木製玉そろばん　12fps・48コマ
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

  Z = 0.94;
  const WOOD = R(["#8c5424", "#b87c3c", "#dca458", "#f0c47c", "#fce0a8", "#fff4d4"], TX.wood, 1);
  const VWOOD = R(["#8c5424", "#b87c3c", "#dca458", "#f0c47c", "#fce0a8", "#fff4d4"], TX.vwood, 1);
  const ROD = R(["#4c5470", "#8c94b0", "#c8d0e4", "#ffffff"], TX.none, 1);
  const BEAD = [["#6c0810", "#b01418", "#e83028", "#ff7058", "#ffc4b0"], ["#8c3004", "#c85808", "#f88818", "#ffb440", "#ffe4b0"], ["#8c6004", "#c89408", "#f8cc18", "#ffe858", "#fffcc0"], ["#0c4c1c", "#187c2c", "#2cac3c", "#68d860", "#c8ffb0"], ["#0c2c6c", "#1850a8", "#2880e0", "#60b4ff", "#c4e8ff"]].map(c => R(c, TX.soft, 1.6));
  function art(f, a) {
    layer("frame", () => {
      for (const x of [22, 142]) {
        part(() => poly(round(x - 15, 138, 30, 12, 5), WOOD, { t: 0.56 }));
      }
      part(() => {
        const outer = [], inner = [];
        for (let i = 0; i <= 24; i++) {
          const q = Math.PI + i * Math.PI / 24;
          outer.push([82 + Math.cos(q) * 70, 52 + Math.sin(q) * 40]);
          inner.push([82 + Math.cos(q) * 54, 52 + Math.sin(q) * 25]);
        }
        poly([[12, 140]].concat(outer, [[152, 140], [136, 140]], inner.reverse(), [[28, 140]]), VWOOD, { t: 0.62, gx: 0.14, gy: 0.16 });
      }, "#3c1c08");
      part(() => tube([[24, 134], [140, 134]], 6, 6, WOOD), "#3c1c08");
      arc(82, 52, 62, 32, Math.PI, TAU, "#b87c3c", 1);
      for (const x of [20, 144]) for (const y of [56, 134]) part(() => { dot(x, y, 3.6, WOOD); px(x - 1, y - 1, W); }, "#5c3010");
      for (let i = 0; i < 5; i++) {
        const y = 46 + i * 19;
        part(() => tube([[27, y], [137, y]], 1.8, 1.8, ROD), "#2c3048");
      }
      // 頂の星飾り
      const p = [];
      for (let k = 0; k < 10; k++) { const q = k * Math.PI / 5 - Math.PI / 2, r = k & 1 ? 4.5 : 10; p.push([82 + Math.cos(q) * r, 19 + Math.sin(q) * r]); }
      part(() => poly(p, BEAD[2], { t: 0.62, bev: 0.3 }), "#5c3404");
    }, "#2c1404");
    // 各段の玉が順に弾かれる
    for (let i = 0; i < 5; i++) {
      const y = 46 + i * 19, t = (f - i * 5 + 48) % 48;
      for (let k = 4; k >= 0; k--) {
        // 左側に寄る個数
        const left = [3, 2, 4, 2, 3][i], moving = k === left - 1;
        let right = k >= left ? 1 : 0;
        if (moving) {
          const go = t < 6 ? t / 6 : t < 24 ? 1 : t < 30 ? 1 - (t - 24) / 6 : 0;
          right = go * go * (3 - 2 * go);
        }
        const lx = 36 + k * 14, rx = 128 - (4 - k) * 14, x = lx + (rx - lx) * right;
        part(() => {
          ell(x, y, 7, 8.6, BEAD[i]);
          line(x, y - 7, x, y + 7, "#" + ["b01418", "c85808", "c89408", "187c2c", "1850a8"][i], 1);
          ell(x - 3, y - 4, 1.6, 2, W);
        }, "#241008");
        if (moving && (t === 6 || t === 7 || t === 30 || t === 31)) {
          const cx = x + (t < 20 ? 8 : -8);
          for (const d of [-1, 1]) { line(cx, y + d * 9, cx + 3, y + d * 13, "#ff9818", 2); line(cx - 3, y + d * 10, cx - 3, y + d * 14, "#ff9818", 2); }
        }
      }
    }
    twinkle(f, 14, 40, 26, 6); twinkle(f, 38, 126, 30, 5);
  }

  return render;
})();
return toy_wooden_abacus_rainbow_hi;
},
function(){
const deco_origami_kusudama_ball_hi = (() => {
  // 十二枚の和紙花を組んだ色鮮やかな薬玉飾り　12fps・48コマ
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

  Z = 0.955;
  const PAPERS = [["#8c1c48", "#c83c6c", "#f4709c", "#ffa8c4", "#ffdce8"], ["#2c5c14", "#4c8c24", "#7cbc38", "#b4e064", "#e8ffb0"], ["#8c5404", "#c4880c", "#f4bc20", "#ffdc54", "#fff6b4"]].map(c => R(c, TX.paper, 0.6));
  const RED = R(["#4c040c", "#8c0c18", "#c41c24", "#ec4438", "#ff9078"], TX.none, 1);
  const GOLD = R(["#6c4408", "#a87414", "#d8a828", "#f8d860", "#fff8c8"], TX.brush, 1.4);
  function art(f, a) {
    const cx = 82 + Math.sin(a) * 5, cy = 68, turn = a / 4;
    // 正二十面体の頂点に12枚の花を置き、4分の1拍ずつ回す
    const P = 1.618034, base = [[0, 1, P], [0, -1, P], [0, 1, -P], [0, -1, -P], [1, P, 0], [-1, P, 0], [1, -P, 0], [-1, -P, 0], [P, 0, 1], [P, 0, -1], [-P, 0, 1], [-P, 0, -1]];
    const kind = [0, 1, 1, 0, 2, 2, 2, 2, 1, 0, 0, 1];
    const spin = f * TAU / 48;
    const flowers = base.map((v, i) => {
      const l = Math.hypot(v[0], v[1], v[2]), x = v[0] / l, y = v[1] / l, z = v[2] / l;
      // y軸まわりの半回転は形が重なるので1周期で継ぎ目なく回る
      const c = Math.cos(spin / 2), s = Math.sin(spin / 2);
      const same = base.findIndex(w => w[0] === -v[0] && w[1] === v[1] && w[2] === -v[2]);
      return { x: x * c + z * s, y, z: z * c - x * s, k: kind[Math.min(i, same < 0 ? i : same)] };
    }).sort((p, q) => p.z - q.z);
    // 吊り紐
    part(() => tube([[82, 8], [cx, 24]], 1.8, 1.8, RED), "#2c0408");
    part(() => { arc(82, 11, 4, 4, 0, TAU, "#f8d860", 2); }, "#5c3404");
    // 房
    const sw = Math.sin(a - 0.9) * 8;
    part(() => tube([[cx, 111], [cx + sw * 0.3, 121]], 2, 2, RED), "#2c0408");
    const tx = cx + sw * 0.3;
    part(() => {
      poly([[tx - 7, 123], [tx + 7, 123], [tx + sw + 12, 150], [tx + sw - 12, 150]], RED, { t: 0.5, gx: 0.5, gy: 0.1 });
      for (let k = -5; k <= 5; k++) curve([[tx + k * 1.2, 126], [tx + sw * 0.35 + k * 1.8, 138], [tx + sw + k * 2.3, 149 + (k & 1) * 4]], k & 1 ? "#8c0c18" : k < 0 ? "#ff9078" : "#ec4438", 1);
    }, "#2c0408");
    part(() => { dot(tx, 119, 6.5, RED); tube([[tx - 6, 125], [tx + 6, 125]], 2.6, 2.6, GOLD); }, "#2c0408");
    part(() => dot(cx, cy, 43, R(["#3c0c24", "#6c1c3c", "#8c3450"])), "#1c0410");
    // 花の間を埋める小さな折り紙の三角(花と同じく回る)
    for (let i = 0; i < 70; i++) {
      const y = 1 - (i + 0.5) / 35, r = Math.sqrt(1 - y * y), q = i * 2.39996 + spin / 2;
      for (const t of [q, q + Math.PI]) {
        const x = Math.cos(t) * r, z = Math.sin(t) * r;
        if (z < 0.05) continue;
        const sx = cx + x * 38, sy = cy + y * 38, s = 3 + z * 3.4;
        part(() => poly([[sx, sy - s], [sx + s, sy], [sx, sy + s], [sx - s, sy]], PAPERS[i % 3], { t: 0.28 + z * 0.16 - x * 0.12 - y * 0.14, bev: 0.2 }), "#2c0814");
      }
    }
    for (const p of flowers) {
      if (p.z < -0.3) continue;
      const m = PAPERS[p.k], x = cx + p.x * 41, y = cy + p.y * 41;
      const d = Math.hypot(p.x, p.y) || 1, ux = p.x / d, uy = p.y / d, squash = Math.max(0.32, p.z);
      const tf = (lx, ly) => {
        const along = lx * ux + ly * uy, across = -lx * uy + ly * ux;
        return [x + along * squash * ux - across * uy, y + along * squash * uy + across * ux];
      };
      for (let k = 0; k < 5; k++) {
        const q = k * TAU / 5 + p.k + turn * 0;
        const at = (r, o) => tf(Math.cos(q + o) * r * 1.32, Math.sin(q + o) * r * 1.32);
        part(() => {
          const tip = at(21, 0);
          poly([at(2, 0), at(15, -0.6), at(20.5, -0.26), at(17, 0), at(20.5, 0.26), at(15, 0.6)], m, { t: 0.46 + p.z * 0.18 - p.x * 0.08 - p.y * 0.1, bev: 0.24 });
          const b = at(4, 0);
          line(b[0], b[1], tip[0] * 0.8 + x * 0.2, tip[1] * 0.8 + y * 0.2, "#" + ["ffdce8", "e8ffb0", "fff6b4"][p.k], 1);
        }, "#3c0c1c");
      }
      part(() => { ell(x, y, 3 + squash * 2.6, 3 + squash * 2.6, GOLD); for (let k = 0; k < 4; k++) px(x + Math.cos(k * 1.57) * 2, y + Math.sin(k * 1.57) * 2, "#8c5c10"); }, "#5c3404");
    }
    twinkle(f, 6, 52, 44, 7); twinkle(f, 22, 112, 62, 5); twinkle(f, 38, 70, 90, 6);
  }

  return render;
})();
return deco_origami_kusudama_ball_hi;
},
function(){
const mat_raw_emerald_matrix_hi = (() => {
  // 白い石英母岩から翠の六角柱が覗く原石塊　12fps・48コマ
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

  Z = 0.945;
  const ROCK = R(["#3c3848", "#5c5868", "#84808c", "#aca8b0", "#d0ccd0", "#f4f0ec"], TX.stone, 1);
  const QUARTZ = R(["#9c98ac", "#c4c0d0", "#e4e2ec", "#ffffff"], TX.speck, 1);
  const EM = [["#02281c", "#044430", "#086844", "#10905c", "#20b874"], ["#065038", "#0c7c50", "#18a868", "#38d488", "#80f0b4"], ["#0c8458", "#20b478", "#50dc9c", "#98f8c4", "#e0fff0"]].map(c => R(c, (x, y) => (noise(x * 0.3, y * 0.05) - 0.5) * 0.22, 1));
  function art(f) {
    // 六角柱：底の中心、長さ、太さ、傾き
    const crystal = (bx, by, len, w, ang) => {
      const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [bx + c * u + s * v, by + s * u - c * v];
      part(() => {
        poly([at(-w, 0), at(-w, len), at(-w * 0.35, len + 4), at(-w * 0.35, 0)], EM[1], { t: 0.62, gx: 0.1, gy: 0.3, bev: 0.14 });
        poly([at(-w * 0.35, 0), at(-w * 0.35, len + 4), at(w * 0.5, len + 3), at(w * 0.5, 0)], EM[1], { t: 0.44, gx: 0.1, gy: 0.4, bev: 0.1 });
        poly([at(w * 0.5, 0), at(w * 0.5, len + 3), at(w, len - 1), at(w, 0)], EM[0], { t: 0.48, gy: 0.3, bev: 0.16 });
        poly([at(-w, len), at(-w * 0.5, len + w * 0.55), at(w * 0.4, len + w * 0.6), at(w, len - 1), at(w * 0.5, len + 3), at(-w * 0.35, len + 4)], EM[2], { t: 0.6, bev: 0.2 });
        const line2 = (p, q, col, k) => line(p[0], p[1], q[0], q[1], col, k);
        line2(at(-w * 0.35, 2), at(-w * 0.35, len + 3), "#80f0b4", 1);
        line2(at(w * 0.5, 2), at(w * 0.5, len + 2), "#02281c", 1);
        line2(at(-w * 0.75, len * 0.3), at(-w * 0.75, len * 0.88), "#e0fff0", 2);
        line2(at(-w * 0.1, len * 0.45), at(w * 0.3, len * 0.62), "#38d488", 1);
        line2(at(w * 0.05, len * 0.22), at(w * 0.3, len * 0.3), "#20b874", 1);
      }, "#011810");
    };
    const list = [[58, 100, 58, 14, -0.38], [88, 98, 76, 17, 0.04], [112, 104, 50, 13, 0.5]];
    layer("base", () => {
      part(() => poly([[24, 108], [44, 90], [66, 86], [90, 80], [116, 90], [138, 100], [134, 120], [30, 122]], ROCK, { t: 0.34 }), "#1c1824");
    }, "#14101c");
    layer("crystals", () => {
      for (const k of [list[0], list[2], list[1]]) crystal(...k);
    }, "#011810");
    layer("matrix", () => {
      const rocks = [
        [[[14, 120], [26, 102], [44, 96], [52, 110], [42, 132], [24, 134]], 0.62],
        [[[42, 132], [52, 108], [68, 98], [82, 110], [76, 140], [52, 144]], 0.5],
        [[[76, 140], [80, 112], [98, 100], [114, 112], [108, 142], [92, 148]], 0.56],
        [[[108, 142], [112, 114], [128, 102], [148, 114], [142, 134], [124, 144]], 0.38],
        [[[24, 134], [42, 130], [52, 144], [36, 146]], 0.36],
        [[[76, 140], [92, 146], [82, 152], [62, 146]], 0.3]
      ];
      for (const [p, t] of rocks) part(() => {
        poly(p, ROCK, { t, gx: 0.3, gy: 0.3, bev: 0.24 });
        const cx = (p[0][0] + p[2][0]) / 2, cy = (p[0][1] + p[2][1] + p[1][1]) / 3;
        line(p[1][0], p[1][1] + 1, cx + 3, cy + 6, "#d0ccd0", 1);
        line(cx + 3, cy + 6, p[p.length - 2][0], p[p.length - 2][1] - 2, "#5c5868", 1);
      }, "#1c1824");
      for (const [x, y, r, q] of [[47, 101, 8, -0.7], [57, 106, 5, -0.2], [73, 99, 4, 0.35], [101, 103, 9, 0.2], [108, 110, 5, -0.5], [130, 108, 6, 0.8], [66, 120, 5, 0.5]]) {
        const c = Math.cos(q), s = Math.sin(q), at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
        part(() => {
          poly([at(-r * 0.7, 6), at(-r * 0.7, -r * 0.5), at(0, -r * 1.4), at(0, 7)], QUARTZ, { t: 0.74, bev: 0.2 });
          poly([at(0, 7), at(0, -r * 1.4), at(r * 0.7, -r * 0.6), at(r * 0.7, 5)], QUARTZ, { t: 0.4, bev: 0.2 });
        }, "#4c4860");
      }
      for (let i = 0; i < 26; i++) {
        const x = 28 + hash(i, 8) * 108, y = 112 + hash(9, i) * 26;
        part(() => dot(x, y, 1 + hash(i, i) * 1.6, i % 6 === 0 ? EM[2] : i % 2 ? ROCK : QUARTZ), "#2c2838");
      }
    }, "#14101c");
    // 三本を順にきらめかせる
    [1, 0, 2].forEach((k, order) => {
      const [bx, by, len, w, ang] = list[[0, 1, 2][[0, 1, 2][order]]];
      const t = (f - order * 16 + 48) % 48;
      if (t >= 16) return;
      const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [bx + c * u + s * v, by + s * u - c * v];
      const v = 20 + t / 16 * (len - 16);
      for (let d = 0; d < 5; d += 4) {
        const p = at(-w * 0.9, v + d), q = at(w * 0.45, v + d + 9);
        line(p[0], p[1], q[0], q[1], d ? "#98f8c4" : "#f4fff8", d ? 1 : 2);
      }
      const tip = at(-w * 0.2, len + w * 0.5);
      if (t > 7) star(tip[0], tip[1], Math.round(Math.sin((t - 7) / 9 * Math.PI) * 10), "#98ffd0");
    });
  }

  return render;
})();
return mat_raw_emerald_matrix_hi;
},
function(){
const inst_japanese_kokiriko_sticks_hi = (() => {
  // 細竹を二本打ち合わせる伝統打楽器こきりこ　12fps・48コマ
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

  const BAMBOO = R(["#143c14", "#24601c", "#3c8828", "#60ac38", "#94d054", "#d4f48c"], (x, y) => (noise((x + y) * 0.5, (x - y) * 0.07) - 0.5) * 0.14, 1.4);
  const NODE = R(["#4c5c14", "#7c8c24", "#b0bc40", "#dce478", "#fcfcb8"], TX.none, 1);
  const CUT = R(["#8c6c2c", "#bc9c4c", "#e4c878", "#fcecb0"], TX.speck);
  const RED = R(["#5c040c", "#9c0c18", "#d42028", "#f45040", "#ff9c84"], TX.none, 1);
  const WHITE = R(["#8c8ca8", "#bcbcd4", "#e4e4f0", "#ffffff"], TX.none, 1);
  function art(f, a) {
    // 2拍ぶん打ち合わせる
    const beat = (f % 24) / 24;
    const open = beat < 0.75 ? Math.sin(beat / 0.75 * Math.PI) : 0;
    const stick = (side) => {
      const q = side * (0.72 + open * 0.13);
      const mx = 82 + side * open * 7, my = 78 - open * 3;
      const s = Math.sin(q), c = Math.cos(q), at = d => [mx + s * d, my - c * d];
      part(() => {
        tube([at(-66), at(66)], 5.4, 5.4, BAMBOO);
        for (const d of [-36, 30]) {
          tube([at(d - 2), at(d + 2)], 6.8, 6.8, NODE);
          const p = at(d);
          line(p[0] - c * 5, p[1] - s * 5, p[0] + c * 5, p[1] + s * 5, "#24601c", 1);
        }
        const h = at(8), k = at(52);
        line(h[0] - c * 3, h[1] - s * 3, k[0] - c * 3, k[1] - s * 3, "#d4f48c", 1);
        const tip = at(67);
        ell(tip[0], tip[1], 5.6, 3, CUT, { a: q, flat: 0.7 });
        ell(tip[0], tip[1], 3, 1.3, "#6c4c1c", { a: q });
      }, "#082008");
      // 紅白の飾り房(下端)
      const end = at(-56), sw = Math.sin(a * 2 + side) * 4 + open * side * 4;
      part(() => tube([at(-60), at(-48)], 7, 7, RED), "#2c0408");
      part(() => tube([at(-56), at(-52)], 7.4, 7.4, WHITE), "#4c4c68");
      for (let k = 0; k < 2; k++) {
        const m = k ? RED : WHITE, ox = end[0] + side * (k * 8 - 2);
        part(() => tube(spline([[end[0], end[1] + 2], [ox + sw * 0.4, end[1] + 10 + k * 2], [ox + sw, end[1] + 17 + k * 3]], 5), 1.4, 1.4, m), k ? "#2c0408" : "#4c4c68");
        part(() => {
          const x = ox + sw, y = end[1] + 17 + k * 3;
          dot(x, y, 3.8, m);
          poly([[x - 3, y + 2], [x + 3, y + 2], [x + 6 + sw * 0.3, y + 16], [x - 6 + sw * 0.3, y + 16]], m, { t: 0.6, gx: 0.5 });
          for (let j = -2; j <= 2; j++) line(x + j, y + 4, x + j * 2.4 + sw * 0.3, y + 16 + (j & 1) * 2, j & 1 ? (k ? "#9c0c18" : "#bcbcd4") : (k ? "#ff9c84" : "#ffffff"), 1);
          line(x - 3, y + 3, x + 3, y + 3, "#f8c830", 2);
        }, k ? "#2c0408" : "#4c4c68");
      }
    };
    stick(1);
    stick(-1);
    // 打音の閃きと音の粒
    const t = (f % 24 + 24 - 18) % 24;
    if (t < 7) {
      for (let k = 0; k < 8; k++) {
        const q = k * TAU / 8 + 0.4, r = 9 + t * 2.2;
        if (k === 1 || k === 2) continue;
        line(82 + Math.cos(q) * r, 78 + Math.sin(q) * r, 82 + Math.cos(q) * (r + 8 - t), 78 + Math.sin(q) * (r + 8 - t), "#ffb818", 2);
      }
      if (t < 4) star(82, 78, 10 - t * 2);
    }
    const u = ((f + 6) % 24) / 24;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const x = 82 + side * (20 + u * 40 + k * 6), y = 68 + k * 28 - Math.sin(u * Math.PI) * 16;
        if (u > 0.9) continue;
        const r = (k ? 3 : 4) * (1 - u * 0.5);
        part(() => { dot(x, y, r, k ? R(["#1854a8", "#3490e8", "#90d0ff"]) : R(["#c87808", "#f8b818", "#ffe878"])); line(x + r - 1, y, x + r - 1, y - r * 3, k ? "#3490e8" : "#f8b818", 2); line(x + r - 1, y - r * 3, x + r + 3, y - r * 2, k ? "#3490e8" : "#f8b818", 2); }, k ? "#082458" : "#5c2c04");
      }
    }
  }

  return render;
})();
return inst_japanese_kokiriko_sticks_hi;
},
function(){
const daily_wood_rice_tub_ohitsu_hi = (() => {
  // 銅の箍が引き締める白木のおひつと蓋　12fps・48コマ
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

  const HINOKI = R(["#8c5c2c", "#b48444", "#d4a860", "#ecc880", "#fce4a8", "#fff6d4"], TX.vwood, 1);
  const LIDW = R(["#946430", "#bc8c4c", "#dcb068", "#f0ce88", "#fce8b0", "#fff8dc"], TX.wood, 1);
  const COPPER = R(["#3c1008", "#6c240c", "#a44418", "#d46c2c", "#f8a060", "#ffe0bc"], TX.brush, 1.4);
  const RICE = R(["#b0a898", "#d4ccc0", "#eee8dc", "#fffdf4", "#ffffff"], TX.soft);
  function art(f) {
    layer("tub", () => {
      part(() => cyl(82, 82, 132, 62, 16, HINOKI, { rb: 54 }), "#3c2008");
      // 側板の継ぎ目
      for (const k of [-0.93, -0.74, -0.48, -0.18, 0.14, 0.46, 0.72, 0.91]) {
        const q = Math.sqrt(1 - k * k);
        line(82 + k * 62, 84 + 16 * q, 82 + k * 54, 131 + 15 * q, "#8c5c2c", 1);
        line(82 + k * 62 + 1, 84 + 16 * q, 82 + k * 54 + 1, 131 + 15 * q, "#fce4a8", 1);
      }
      // 銅のたが
      for (const [y, rx, ry] of [[92, 61, 16], [121, 55.4, 15.4]]) {
        part(() => {
          for (let x = Math.ceil(82 - rx - 1); x <= 82 + rx + 1; x++) {
            const u = Math.max(-1, Math.min(1, (x - 82) / (rx + 1.2))), q = Math.sqrt(1 - u * u), yy = Math.round(y + ry * q * 0.98);
            for (let d = 0; d < 9; d++) {
              const twist = ((x + d * 2) % 8 < 4) ? 0.09 : -0.05;
              put(x, yy + d, shade(COPPER, 0.46 - u * 0.34 + twist + (d < 2 ? 0.22 : d > 6 ? -0.2 : 0) + (u > -0.55 && u < -0.34 ? 0.24 : 0), x, yy + d));
            }
          }
        }, "#2c0c04");
      }
      part(() => ell(82, 82, 63, 17, LIDW, { flat: 0.74 }), "#3c2008");
      ell(82, 83, 55, 13.5, HINOKI, { flat: 0.22 });
      arc(82, 82, 59, 15, 0.1, 3.04, "#fff6d4", 1);
    }, "#241004");
    // ご飯
    layer("rice", () => {
      part(() => {
        const top = spline([[30, 84], [40, 72], [56, 66], [76, 61], [100, 64], [120, 72], [134, 83]], 6);
        const low = spline([[134, 83], [116, 92], [92, 95], [64, 94], [42, 90], [30, 84]], 6);
        poly(top.concat(low), RICE, { t: 0.66, gx: 0.2, gy: 0.3 });
        for (let i = 0; i < 190; i++) {
          const q = i * 2.39996, d = Math.sqrt((i + 0.5) / 190), x = 81 + Math.cos(q) * d * 47, y = 79 + Math.sin(q) * d * 13 - (1 - d * d) * 6;
          const ang = hash(i, 2) * 3.1;
          ell(x, y + 1, 3, 1.7, "#c8c0b4", { a: ang });
          ell(x, y, 3, 1.6, RICE, { a: ang });
        }
      }, "#8c8478");
    }, "#6c6058");
    // ずれた蓋
    const lift = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 34 ? 1 : f < 42 ? 1 - (f - 34) / 8 : 0;
    const dy = -Math.round(lift * lift * (3 - 2 * lift) * 5);
    layer("lid", () => {
      const q = -0.24, c = Math.cos(q), s = Math.sin(q), cx = 96, cy = 46;
      part(() => { for (let k = 0; k < 10; k++) ell(cx, cy + k, 56, 17, HINOKI, { a: q, flat: 0.42 - k * 0.006 }); }, "#2c1404");
      part(() => {
        ell(cx, cy, 56, 17, LIDW, { a: q, flat: 0.72 });
        arc(cx, cy, 1, 1, 0, 0, W);
        for (const off of [-24, 24]) line(cx + c * off + s * 14, cy + s * off - c * 14, cx + c * off - s * 14, cy + s * off + c * 14, "#bc8c4c", 1);
      }, "#3c2008");
      // 持ち手の桟
      part(() => poly([[cx - 34, cy + 4], [cx + 30, cy - 12], [cx + 32, cy - 4], [cx - 31, cy + 12]], HINOKI, { t: 0.34 }), "#2c1404");
      part(() => poly([[cx - 34, cy + 1], [cx + 30, cy - 15], [cx + 33, cy - 9], [cx - 31, cy + 7]], LIDW, { t: 0.72, bev: 0.3 }), "#3c2008");
    }, "#241004", 0, dy);
    steam(38, 68, 52, f, 0);
    steam(58, 60, 44, f, 1);
    steam(26, 76, 40, f, 2);
    // 銅の光が流れる
    const s = (f / 48) * 2 - 1;
    if (Math.abs(s) < 0.92) {
      const q = Math.sqrt(1 - s * s);
      for (const [y, rx, ry, o] of [[92, 61, 16, 0], [121, 55.4, 15.4, 2]]) {
        const x = 82 + s * rx, yy = y + ry * q * 0.98;
        line(x + o, yy + 2, x + o - 3, yy + 7, "#ffe0bc", 2);
      }
    }
    twinkle(f, 18, 126, 38, 7); twinkle(f, 40, 50, 112, 5);
  }

  return render;
})();
return daily_wood_rice_tub_ohitsu_hi;
},
function(){
const fx_origami_shuriken_burst_hi = (() => {
  // 紅白の折り紙手裏剣が四方へ弾ける演出　12fps・48コマ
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

  Z = 0.92;
  const RED = [["#3c040c", "#7c0c14", "#b81820", "#e83c34"], ["#9c101c", "#d82c28", "#f86048", "#ffb098"]].map(c => R(c, TX.paper, 1));
  const WHITE = [["#6c6c94", "#9c9cc0", "#c4c8e0", "#e4e8f4"], ["#c0c4dc", "#e4e8f6", "#fbfcff", "#ffffff"]].map(c => R(c, TX.paper, 1));
  const CORE = R(["#f87808", "#ffb818", "#ffe458", "#fffcc8", "#ffffff"], TX.none);
  function art(f, a) {
    const star4 = (x, y, r, q, set, fold) => {
      part(() => {
        for (let k = 0; k < 4; k++) {
          const t = q + k * TAU / 4;
          const at = (d, o) => [x + Math.cos(t + o) * d, y + Math.sin(t + o) * d];
          const tip = at(r, 0.16), l = at(r * 0.5, -0.62), rr = at(r * 0.4, 0.86), c = [x, y];
          const lit = Math.cos(t + 0.6) * -0.5 + Math.sin(t + 0.6) * -0.6;
          poly([c, l, tip], set[1], { t: 0.56 + lit * 0.34, bev: 0.14 });
          poly([c, tip, rr], set[0], { t: 0.58 + lit * 0.34, bev: 0.14 });
          if (r > 8) {
            line(x, y, tip[0], tip[1], fold, 1);
            const m = at(r * 0.34, -0.5), n = at(r * 0.62, 0.16);
            line(m[0], m[1], n[0], n[1], fold, 1);
          }
        }
        if (r > 8) poly([0, 1, 2, 3].map(k => [x + Math.cos(q + k * TAU / 4 + 0.8) * r * 0.2, y + Math.sin(q + k * TAU / 4 + 0.8) * r * 0.2]), set === RED ? WHITE[1] : RED[1], { t: 0.66, bev: 0.2 });
      }, set === RED ? "#2c0208" : "#34345c");
    };
    // 中央の閃光
    const pulse = (f % 24) / 24, flash = 1 - pulse;
    part(() => {
      const p = [];
      for (let k = 0; k < 24; k++) {
        const q = k * TAU / 24 + a / 4, r = k & 1 ? 9 + flash * 4 : (k % 4 ? 17 : 27) * (0.55 + flash * 0.55);
        p.push([82 + Math.cos(q) * r, 82 + Math.sin(q) * r]);
      }
      poly(p, "#ffc828");
      dot(82, 82, 9 + flash * 7, CORE);
      dot(82, 82, 4 + flash * 5, "#ffffff");
    }, "#c85008");
    if (pulse < 0.6) {
      const r = 14 + pulse * 62;
      for (let k = 0; k < 16; k++) { const q = k * TAU / 16; arc(82, 82, r, r, q, q + 0.22 * (1 - pulse), pulse < 0.3 ? "#ffd848" : "#f89828", pulse < 0.3 ? 2 : 1); }
    }
    // 八枚が二組の時間差で放射状に飛ぶ
    for (let k = 0; k < 8; k++) {
      const u = ((f + (k & 1) * 24) % 48) / 48, q = k * TAU / 8 + 0.2 + u * 0.3;
      const d = 18 + Math.sin(u * Math.PI / 2) * 46;
      const size = u < 0.14 ? 7 + u * 90 : u < 0.78 ? 19.6 : 19.6 * (1 - u) / 0.22;
      const x = 82 + Math.cos(q) * d, y = 82 + Math.sin(q) * d, set = k & 1 ? WHITE : RED;
      if (u < 0.84) {
        for (let j = -1; j <= 1; j++) {
          const s = q + j * 0.09, from = Math.max(16, d - 30 + Math.abs(j) * 8), to = d - size * 0.8;
          if (to > from) line(82 + Math.cos(s) * from, 82 + Math.sin(s) * from, 82 + Math.cos(s) * to, 82 + Math.sin(s) * to, k & 1 ? "#a8b8f0" : "#ff7058", j ? 1 : 2);
        }
      }
      if (size > 3) star4(x, y, size, u * TAU * 3 + k, set, set === RED ? "#ff9078" : "#8c90b8");
      else star(x, y, 4, k & 1 ? "#c8d8ff" : "#ff8068");
    }
    for (let i = 0; i < 26; i++) {
      const u = (f / 24 + hash(i, 3)) % 1, q = hash(4, i) * TAU, d = 20 + u * 52;
      const x = 82 + Math.cos(q) * d, y = 82 + Math.sin(q) * d;
      if (u < 0.85) part(() => rect(x, y, u < 0.5 ? 3 : 2, u < 0.5 ? 3 : 2, ["#ffd020", "#ff5040", "#ffffff"][i % 3]), "#8c2c10");
    }
  }

  return render;
})();
return fx_origami_shuriken_burst_hi;
}
]);
