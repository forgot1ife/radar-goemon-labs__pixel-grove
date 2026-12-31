window.pixelBatch("8591-hi",[
function(){
const body_horse_frog_hoof_hi = (() => {
  // V字のクッションが刻まれた馬蹄裏　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WALL = M(["#100c14", "#242030", "#3c3848", "#5c5664", "#868090", "#b4aeb8"], TX.grain, 0.6);
  const LINE = M(["#a88c68", "#ccb48c", "#eadab4", "#faf0d4"], TX.speck);
  const SOLE = M(["#54483c", "#786a58", "#9c8c74", "#bcac90", "#dccca8"], TX.stone);
  const FROG = M(["#38181c", "#5c2c30", "#844648", "#ac6664", "#d09088", "#f0bcb0"], TX.speck, 0.8);
  const IRON = M(["#3c4458", "#6c7690", "#b0b8cc", "#f0f4ff"], TX.brush, 1);
  const OUTER = [[82, 16], [110, 20], [130, 36], [142, 60], [146, 90], [140, 118], [128, 138], [110, 146], [98, 136], [82, 132], [66, 136], [54, 146], [36, 138], [24, 118], [18, 90], [22, 60], [34, 36], [54, 20]];
  const shrink = (k, dy) => OUTER.map(p => [82 + (p[0] - 82) * k, 82 + (p[1] - 82) * k + (dy || 0)]);
  function scene(f) {
    // とん、と踏みしめる
    const t = f % 24;
    const dy = t < 8 ? -Math.round(Math.sin(t / 8 * Math.PI) * 7) : t < 10 ? 3 : t < 13 ? 1 : 0;
    part("hoof", () => {
      poly(spline([...OUTER, OUTER[0]], 4), WALL, 0.5, 0.55, 0.28);
      for (let k = 0; k < 4; k++) path(shrink(0.97 - k * 0.028, 0).slice(0, 7), k % 2 ? "#5c5664" : "#242030");
      for (let i = 0; i < 70; i++) { const q = hash(i, 1) * TAU, r = 0.88 + hash(1, i) * 0.09, x = 82 + Math.cos(q) * 62 * r, y = 82 + Math.sin(q) * 62 * r; if (y < 128) line(x, y, x - Math.cos(q) * 4, y - Math.sin(q) * 4, "#868090"); }
      poly(spline(shrink(0.8, -2), 4), LINE, 0.62, 0.4, 0.18);
      poly(spline(shrink(0.73, -2), 4), SOLE, 0.55, 0.55, 0);
      for (let i = 0; i < 90; i++) { const q = hash(i, 7) * TAU, r = Math.sqrt(hash(7, i)) * 40, x = 82 + Math.cos(q) * r, y = 74 + Math.sin(q) * r * 0.95; curve([[x - 3, y], [x, y - 1], [x + 2, y + 1]], i % 3 ? "#786a58" : "#dccca8"); }
      curve([[36, 92], [42, 52], [66, 32], [82, 29], [100, 32], [124, 52], [128, 92]], "#786a58", 2);
      // 両かかと
      tube([[46, 134], [42, 118], [52, 100]], 9, 4, LINE); tube([[118, 134], [122, 118], [112, 100]], 9, 4, LINE);
    });
    part("frog", () => {
      const p = [[82, 40], [87, 52], [96, 76], [108, 104], [118, 130], [113, 143], [102, 141], [90, 130], [82, 126], [74, 130], [62, 141], [51, 143], [46, 130], [56, 104], [68, 76], [77, 52]];
      poly(p, FROG, 0.55, 0.45, 0.28);
      tube([[72, 72], [62, 108], [56, 134]], 5, 7.5, FROG); tube([[92, 72], [102, 108], [108, 134]], 4.5, 7, FROG);
      // 中央の溝（V字）
      poly([[82, 66], [86, 88], [93, 112], [97, 126], [82, 112], [67, 126], [71, 112], [78, 88]], M(["#1c080c", "#38141c", "#5c2830"]), 0.45, 0.4, 0);
      line(82, 70, 82, 110, "#1c080c", 3);
      curve([[79, 54], [70, 80], [60, 108], [53, 130]], "#f0bcb0", 2);
      curve([[68, 122], [74, 108], [80, 92]], "#d09088"); curve([[96, 122], [90, 108], [85, 92]], "#5c2c30", 2);
      curve([[53, 141], [66, 134], [82, 129], [98, 134], [112, 141]], "#5c2c30", 2);
    }, "#24080c");
    part("shine", () => {
      curve([[25, 80], [30, 54], [43, 34], [62, 23]], "#b4aeb8", 3);
      curve([[29, 100], [33, 118], [42, 134]], "#868090", 2);
      curve([[118, 29], [131, 46], [137, 62]], "#868090", 2);
    }, "");
    // 移動は全体をまとめて行う
    if (dy) {
      const copy = g.slice();
      g.fill(0);
      for (let i = 0; i < N; i++) if (copy[i]) { const j = i + dy * S; if (j > S && j < N - S) g[j] = copy[i]; }
    }
    if (t >= 8 && t < 17) {
      const u = t - 8;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const q = 0.15 + k * 0.42, r0 = 58 + u;
          for (let r = r0; r < r0 + 8 - u; r++) { const x = 82 + s * Math.cos(q) * r, y = 98 + Math.sin(q) * r * 0.85; if (x > 3 && x < 160 && y < 160) { spot(x, y, "#e88c20"); spot(x, y + 1, "#ffc848"); } }
        }
        for (let k = 0; k < 4; k++) { const x = 82 + s * (40 + u * 2 + k * 4), y = 152 - Math.sin(u / 9 * Math.PI) * (3 + k) + (k % 2) * 2; if (x > 5 && x < 158) { spot(x, y, "#a89478"); spot(x + 1, y, "#a89478"); spot(x, y + 1, "#786a58"); spot(x + 1, y + 1, "#786a58"); } }
      }
    }
    twinkle(f, 30, 38, 42, "#c8d8ff", 5);
    twinkle(f, 42, 76, 66, "#ffd8d0", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return body_horse_frog_hoof_hi;
},
function(){
const play_sand_bottle_funnel_hi = (() => {
  // 色砂を層にして詰める縁日の砂瓶遊び　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const GLASS = M(["#8cacc8", "#b8d4e8", "#dceef8", "#f4fcff", "#ffffff"], TX.soft, 1);
  const RS = M(["#7c0c1c", "#b81c28", "#ec3c38", "#ff7860"], TX.speck);
  const YS = M(["#a86c04", "#dc9c0c", "#ffcc24", "#ffec80"], TX.speck);
  const BS = M(["#0c2c7c", "#1854bc", "#2c88ec", "#6cc0ff"], TX.speck);
  const WS = M(["#b4a890", "#dcd4bc", "#fbf6e4"], TX.speck);
  const FUN = M(["#8c143c", "#c42858", "#f04c74", "#ff8ca4", "#ffd0d8"], TX.gloss, 1);
  const CORK = M(["#5c3410", "#8c581c", "#bc8434", "#e4b060"], TX.speck);
  const STAR = [[70, 56], [94, 56], [95, 68], [104, 84], [142, 88], [118, 112], [128, 150], [82, 134], [36, 150], [46, 112], [22, 88], [60, 84], [69, 68]];
  const INNER = STAR.map(p => [82 + (p[0] - 82) * 0.9, 108 + (p[1] - 108) * 0.9]);
  function scene(f, a) {
    part("bottle", () => {
      poly(STAR, GLASS, 0.72, 0.4, 0.3);
      poly(INNER, M(["#c4dcec", "#dceef8", "#eef8fc"]), 0.6, 0.4, 0);
    }, "#1c3c64");
    // 色砂の層。上面は青が少しずつ積もる
    const rise = (f < 40 ? f / 40 : 1 - (f - 40) / 8) * 9;
    const top = 100 - rise;
    for (let y = 80; y < 150; y++) for (let x = 24; x < 142; x++) {
      if (!inside(INNER, x + 0.5, y + 0.5)) continue;
      const w = Math.sin(x * 0.11) * 3.6 + Math.sin(x * 0.043 + 2) * 2.4;
      const h = y + w, mound = Math.max(0, 7 - Math.abs(x - 82) * 0.3) * (rise / 9);
      if (h < top - mound) continue;
      let m;
      if (h < 100) m = BS; else if (h < 108) m = YS; else if (h < 116) m = RS; else if (h < 120) m = WS; else if (h < 129) m = BS; else if (h < 137) m = YS; else m = RS;
      let t = 0.66 - (x - 82) * 0.005;
      for (const e of [100, 108, 116, 120, 129, 137]) { if (h >= e && h < e + 1.5) t += 0.22; if (h < e && h >= e - 1.5) t -= 0.18; }
      if (h < top - mound + 2) t += 0.2;
      paint(m, t, x, y);
    }
    part("shine", () => {
      curve([[30, 90], [46, 92], [60, 89]], "#ffffff", 3); curve([[50, 113], [46, 130], [41, 144]], "#ffffff", 2);
      curve([[136, 91], [124, 103], [116, 111]], "#ffffff", 2); line(73, 62, 73, 76, "#ffffff", 3); line(119, 130, 122, 142, "#f4fcff", 2);
    }, "");
    part("neck", () => {
      box(66, 52, 32, 7, GLASS, 0.6, 0.6, 0.3); box(69, 59, 26, 4, CORK, 0.55, 0.5, 0.2);
      line(68, 54, 94, 54, "#ffffff");
    }, "#1c3c64");
    // 紐と値札
    part("tag", () => {
      curve([[70, 61], [56, 66], [46, 62]], "#c42858", 2); curve([[70, 61], [60, 70], [50, 73]], "#c42858", 2);
      poly([[38, 56], [52, 60], [50, 76], [34, 72]], WS, 0.75, 0.3, 0.2); dot(47, 63, "#5c3410", 1.6); line(38, 67, 46, 69, "#2c88ec", 2);
    });
    part("funnel", () => {
      poly([[52, 17], [112, 17], [89, 42], [75, 42]], FUN, 0.55, 0.7, 0.2);
      box(77, 40, 10, 17, FUN, 0.5, 0.7, 0.2);
      ell(82, 17, 31, 8, FUN); ell(82, 17, 26, 5.5, "#6c0c2c");
      ell(82, 18, 24, 4.5, BS);
      curve([[59, 22], [68, 30], [76, 39]], "#ffd0d8", 3);
    });
    part(null, () => { const d = Math.sin(a * 2) * 1.5; ell(82, 16.5 + d * 0.4, 14 - d, 3, BS); }, "");
    // 落ちる青い砂の細流
    for (let y = 58; y < top - 6 * (rise / 9); y++) {
      const x = 82 + Math.round(Math.sin(y * 0.3 - a * 8) * 0.7);
      for (let k = -2; k <= 1; k++) if (hash(x + k, y - f * 5) > (k === -2 || k === 1 ? 0.5 : 0.05)) spot(x + k, y, ["#1854bc", "#2c88ec", "#6cc0ff", "#1854bc"][k + 2]);
    }
    for (let i = 0; i < 8; i++) { const t = ((f + i * 3) % 12) / 12, s = i % 2 ? 1 : -1; const x = 82 + s * t * (8 + i), y = top - 6 * (rise / 9) - Math.sin(t * Math.PI) * 7; spot(x, y, "#2c88ec"); spot(x + 1, y, "#6cc0ff"); }
    // こぼれた砂粒
    for (const [x, c, m] of [[22, "#ec3c38", RS], [142, "#ffcc24", YS]]) part("pile" + x, () => { poly([[x - 12, 153], [x - 4, 145], [x + 2, 143], [x + 12, 153]], m, 0.6, 0.5, 0.2); });
    twinkle(f, 6, 40, 92, "#c8f0ff", 7);
    twinkle(f, 22, 127, 90, "#c8f0ff", 6);
    twinkle(f, 36, 105, 26, "#ffd0d8", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return play_sand_bottle_funnel_hi;
},
function(){
const appl_electric_oil_press_hi = (() => {
  // 種子から油を搾る卓上の電動搾油機　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BODY = M(["#0c3c38", "#166058", "#249080", "#40bca4", "#84e4c8", "#d8fff0"], TX.gloss, 1);
  const STEEL = M(["#343a50", "#585f78", "#868ea6", "#b8c0d4", "#e4eaf6", "#ffffff"], TX.brush, 1.4);
  const DARK = M(["#10101c", "#222234", "#3a3a50"], TX.soft);
  const GLASS = M(["#90b4cc", "#bcdcec", "#e0f4fc", "#ffffff"], TX.soft, 1);
  const OIL = M(["#8c4c04", "#c47c08", "#eca814", "#ffd440", "#fff4a8"], TX.gloss, 1);
  const SEED = M(["#1c0c04", "#40240c", "#6c4418", "#a47434"], TX.soft, 1);
  function seed(x, y, a) { ell(x, y, 4.2, 2.8, SEED, a); line(x - Math.cos(a) * 2, y - Math.sin(a) * 2 - 1, x + Math.cos(a) * 1, y + Math.sin(a) - 1, "#e4c070"); }
  function scene(f, a) {
    part("body", () => {
      box(14, 74, 82, 68, BODY, 0.55, 0.55, 0.3);
      box(14, 126, 82, 16, BODY, 0.36, 0.3, 0.2);
      line(18, 78, 92, 78, "#d8fff0", 2); line(18, 125, 92, 125, "#0c3c38", 2);
      box(22, 87, 46, 24, DARK, 0.5, 0.3, 0.2);
      for (let k = 0; k < 4; k++) line(21 + 3, 134 + k * 2, 40, 134 + k * 2, "#0c3c38");
      box(22, 142, 14, 7, DARK, 0.6, 0.4, 0.2); box(74, 142, 14, 7, DARK, 0.6, 0.4, 0.2);
    });
    // 表示窓の棒グラフ
    for (let k = 0; k < 6; k++) {
      const h = 5 + Math.round((0.5 + 0.5 * Math.sin(a * 4 + k * 1.1)) * 12);
      rect(27 + k * 6, 107 - h, 4, h, "#28c890"); rect(27 + k * 6, 107 - h, 4, 2, "#a8ffd8");
    }
    part("knobs", () => {
      ell(81, 95, 9, 9, STEEL); ell(81, 95, 5, 5, STEEL); line(81, 95, 85, 90, "#343a50", 2);
      ell(81, 115, 5.5, 5.5, M(["#8c0c1c", "#e02c38", "#ff9890"], TX.soft, 1));
    });
    part("funnel", () => {
      box(44, 62, 24, 13, STEEL, 0.55, 0.7, 0.25);
      poly([[24, 34], [88, 34], [68, 63], [44, 63]], STEEL, 0.6, 0.7, 0.2);
      ell(56, 34, 33, 8, STEEL); ell(56, 34, 28, 5.5, "#2c3044");
      curve([[31, 40], [40, 52], [46, 60]], "#ffffff", 3);
    });
    part("seeds", () => { for (const [x, y, q] of [[40, 35, 0.3], [49, 32, -0.6], [58, 35, 0.9], [67, 33, -0.2], [74, 36, 0.5], [53, 37, -1.1], [63, 37, 0.1]]) seed(x, y, q); }, "#1c0c04");
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      if (t < 0.55) { const u = t / 0.55; part(null, () => seed(46 + i * 10 + Math.sin(u * 3) * 3, 10 + u * u * 22, u * 5 + i), "#1c0c04"); }
    }
    // 搾り筒
    part("barrel", () => {
      box(94, 82, 9, 30, STEEL, 0.5, 0.6, 0.25);
      cap(105, 97, 140, 97, 12, 12, STEEL);
      for (let x = 106; x < 136; x += 7) { line(x, 86, x + 3, 108, "#343a50", 2); line(x + 2, 87, x + 5, 108, "#e4eaf6"); }
      box(136, 86, 10, 22, STEEL, 0.55, 0.6, 0.3); box(146, 91, 6, 12, STEEL, 0.45, 0.5, 0.25);
      cap(127, 108, 127, 112, 4.5, 3, STEEL);
      line(105, 88, 134, 88, "#ffffff", 2);
    });
    const level = 138 - (f / 47) * 5;
    part("glassback", () => { poly([[110, 124], [144, 124], [142, 148], [137, 152], [117, 152], [112, 148]], GLASS, 0.72, 0.35, 0.2); }, "#284c6c");
    part(null, () => {
      poly([[113, level], [141, level], [140, 147], [136, 150], [118, 150], [114, 147]], OIL, 0.56, 0.55, 0.2);
      ell(127, level, 14, 2.6, OIL); line(117, level - 1, 130, level - 1, "#fff4a8");
    }, "");
    part("glassfront", () => {
      line(114, 127, 115, 145, "#ffffff", 3); line(139, 128, 138, 140, "#e0f4fc");
      ell(127, 124, 18, 3.4, GLASS); ell(127, 124, 14.5, 2, "#90b4cc");
    }, "#284c6c");
    // 黄金の油のしずく（1秒に1滴）
    const t = f % 16;
    if (t < 9) { const r = 1.4 + t * 0.26; part(null, () => { poly([[126, 111], [128, 111], [127 + r, 113 + r], [127 - r, 113 + r]], OIL, 0.6, 0.4, 0); ell(127, 114 + r, r, r, OIL); dot(126, 113 + r, "#fff4a8", 1); }, "#6c3c04"); }
    else {
      const u = (t - 9) / 7, y = 118 + u * u * (level - 118);
      if (y < level - 3) part(null, () => { ell(127, y, 2.8, 4, OIL); dot(126, y - 1, "#fff4a8", 1); }, "#6c3c04");
      else for (let k = -9; k <= 9; k++) if (Math.abs(k) > 2 + (t - 13)) spot(127 + k, level - (Math.abs(k) % 4 === 0 ? 2 : 0), "#fff4a8");
    }
    for (let i = 0; i < 3; i++) if ((f + i * 4) % 12 < 7) for (let k = 0; k < 6; k++) spot(8 - (k % 2) + i, 90 + i * 18 + k, "#40bca4");
    twinkle(f, 4, 74, 31, "#c8e4ff", 6);
    twinkle(f, 20, 141, 89, "#c8e4ff", 6);
    twinkle(f, 36, 22, 79, "#d8fff0", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return appl_electric_oil_press_hi;
},
function(){
const stat_book_corner_protectors_hi = (() => {
  // 手帳の角を飾る金色の金属コーナー金具　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const LEATHER = M(["#081040", "#10226c", "#1c3c9c", "#2c5cc4", "#5c8ce8", "#a8c8ff"], TX.stone, 0.5);
  const PAGE = M(["#a89878", "#d4c8a8", "#f4ecd4", "#fffdf2"], TX.brush);
  const BRASS = M(["#5c3004", "#945c08", "#c89018", "#f4c434", "#ffe878", "#fffce0"], TX.brush, 1.4);
  const LABEL = M(["#c4b490", "#ece0c0", "#fff8e4"], TX.weave);
  // 三角の金具。(x,y)は角、sx/sy は内向きの向き
  function corner(x, y, sx, sy, d, glint) {
    const P = (u, v) => [x + sx * u, y + sy * v];
    part(null, () => {
      poly([P(-3, -3), P(37, -3), P(37, 2), P(2, 37), P(-3, 37)], BRASS, 0.6, 0.55, 0.3);
      poly([P(3, 3), P(27, 3), P(3, 27)], BRASS, 0.46, 0.4, 0);
      path([P(3, 27), P(27, 3)], "#5c3004", 2);
      path([P(5, 30), P(30, 5)], "#fffce0");
      // 唐草彫り
      const s = spline([P(6, 19), P(6, 9), P(11, 6), P(17, 8), P(15, 13), P(11, 12), P(12, 10)], 5);
      path(s, "#7c4804"); path(s.map(p => [p[0] + 1, p[1] + 1]), "#ffe878");
      curve([P(12, 15), P(9, 19), P(6, 24)], "#7c4804"); curve([P(17, 9), P(22, 7), P(24, 5)], "#7c4804");
      ell(...P(12, 20), 2, 2, BRASS); ell(...P(21, 12), 2, 2, BRASS);
      for (const [u, v] of [[1, 1], [32, 1], [1, 32]]) { ell(...P(u, v), 2.4, 2.4, BRASS); dot(...P(u, v), "#5c3004"); }
    }, "#3c1c04", -sx * d, -sy * d);
    if (glint >= 0) star(x + sx * (4 + glint * 3), y + sy * (30 - glint * 3), 4, "#fff0a0");
  }
  function scene(f, a) {
    part("book", () => {
      poly([[34, 30], [138, 30], [142, 34], [142, 148], [138, 152], [34, 152]], LEATHER, 0.3, 0.3, 0.2);
      box(36, 33, 103, 114, PAGE, 0.62, 0.3, 0.15);
      for (let y = 36; y < 146; y += 3) line(132, y, 138, y, "#a89878");
      for (let x = 40; x < 136; x += 3) line(x, 141, x, 146, "#a89878");
      poly([[24, 20], [129, 20], [133, 24], [133, 137], [129, 141], [24, 141]], LEATHER, 0.52, 0.5, 0.25);
      box(24, 20, 14, 121, LEATHER, 0.4, 0.4, 0.25);
      for (let y = 36; y < 130; y += 22) { line(25, y, 37, y, "#a8c8ff", 2); line(25, y + 3, 37, y + 3, "#081040"); }
      line(40, 22, 40, 139, "#081040", 2); line(43, 22, 43, 139, "#5c8ce8");
      for (let x = 48; x < 126; x += 5) { line(x, 26, x + 2, 26, "#a8c8ff"); line(x, 135, x + 2, 135, "#a8c8ff"); }
      for (let y = 28; y < 134; y += 5) { line(48, y, 48, y + 2, "#a8c8ff"); line(126, y, 126, y + 2, "#a8c8ff"); }
      box(62, 62, 50, 30, BRASS, 0.6, 0.4, 0.25); box(65, 65, 44, 24, LABEL, 0.7, 0.3, 0);
      line(72, 71, 102, 71, "#1c3c9c", 2); line(69, 78, 105, 78, "#8c8470"); line(69, 84, 98, 84, "#8c8470");
      poly([[98, 141], [110, 141], [110, 154], [104, 149], [98, 154]], M(["#8c0c20", "#d42c3c", "#ff8080"]), 0.6, 0.4, 0.2);
    });
    let d = 0;
    if (f < 8) d = 6;
    else if (f < 18) { const u = (f - 8) / 10; d = 6 * (1 - u * u * u); }
    else if (f < 20) d = -1;
    else if (f >= 38) { const u = (f - 38) / 10; d = 6 * u * u * (3 - 2 * u); }
    d = Math.round(d);
    const gl = f >= 22 && f < 30 ? f - 22 : -1;
    corner(24, 20, 1, 1, d, gl);
    corner(133, 20, -1, 1, d, gl);
    corner(24, 141, 1, -1, d, gl);
    corner(133, 141, -1, -1, d, gl);
    if (f >= 18 && f < 24) for (const [x, y, sx, sy] of [[24, 20, -1, -1], [133, 20, 1, -1], [24, 141, -1, 1], [133, 141, 1, 1]]) for (let k = 4 + ((f - 18) >> 1); k < 9 + ((f - 18) >> 1); k++) { spot(x + sx * k, y + sy * k, "#ffc820"); spot(x + sx * k + 1, y + sy * k, "#ff9c18"); }
    twinkle(f, 32, 110, 64, "#fff0a0", 7);
    twinkle(f, 42, 56, 118, "#c8d8ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return stat_book_corner_protectors_hi;
},
function(){
const furn_japanese_tea_cabinet_hi = (() => {
  // 透かし彫りの引き戸が付く和風の茶箪笥　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const KEYAKI = M(["#1c0804", "#3c1208", "#60200c", "#8c3412", "#b4501c", "#dc7c34", "#ffb86c"], TX.wood, 1);
  const DARK = M(["#14080a", "#2a100c", "#461c10"], TX.wood);
  const PANEL = M(["#4c1808", "#76280c", "#a44014", "#cc6422", "#ec9444"], TX.wood, 0.8);
  const PAPER = M(["#b49c6c", "#dcc690", "#f4e4b4", "#fff6d8"], TX.weave);
  const BRASS = M(["#6c4408", "#b07c14", "#e8b830", "#fff094"], TX.soft, 1);
  const PORC = M(["#7890b0", "#b8cce0", "#eaf4fc", "#ffffff"], TX.soft, 1);
  const TEA = M(["#2c5c14", "#4c8c20", "#80bc38"]);
  function bowl(x, y) {
    poly([[x - 13, y], [x + 13, y], [x + 10, y + 11], [x + 5, y + 14], [x - 5, y + 14], [x - 10, y + 11]], PORC, 0.62, 0.7, 0.2);
    box(x - 5, y + 14, 10, 3, PORC, 0.45, 0.5, 0.2);
    ell(x, y, 13, 3.4, PORC); ell(x, y, 10.5, 2.2, TEA);
    for (let k = -2; k <= 2; k++) ell(x + k * 4.6, y + 7 + Math.abs(k) * -0.5, 1.4, 1.8, "#2c58a8");
    line(x - 11, y + 4, x + 11, y + 4, "#4c78c4");
  }
  function lattice(x, y, w, h) {
    box(x, y, w, h, PANEL, 0.55, 0.45, 0.25);
    box(x + 4, y + 4, w - 8, h - 8, PAPER, 0.62, 0.35, 0);
    for (let i = x + 11; i < x + w - 6; i += 8) { line(i, y + 4, i, y + h - 5, "#76280c", 2); line(i + 1, y + 4, i + 1, y + h - 5, "#cc6422"); }
    for (const j of [y + h * 0.36, y + h * 0.66]) line(x + 4, j, x + w - 5, j, "#76280c", 2);
    box(x + w - 8, y + h / 2 - 5, 3, 10, DARK, 0.3, 0.2, 0);
  }
  function scene(f, a) {
    let u = 0;
    if (f >= 8 && f < 20) { const t = (f - 8) / 12; u = t * t * (3 - 2 * t); }
    else if (f >= 20 && f < 34) u = 1;
    else if (f >= 34 && f < 44) { const t = (f - 34) / 10; u = 1 - t * t * (3 - 2 * t); }
    part("case", () => {
      box(18, 24, 128, 120, KEYAKI, 0.45, 0.35, 0.25);
      box(12, 15, 140, 11, KEYAKI, 0.66, 0.35, 0.3); line(15, 17, 149, 17, "#ffb86c");
      box(14, 141, 136, 8, KEYAKI, 0.5, 0.3, 0.25);
      for (const x of [16, 132]) poly([[x, 148], [x + 16, 148], [x + 13, 153], [x + 9, 155], [x + 2, 155]], KEYAKI, 0.4, 0.4, 0.2);
      box(25, 31, 114, 52, DARK, 0.4, 0.3, 0);
      box(25, 88, 114, 50, DARK, 0.4, 0.3, 0);
      line(18, 85, 146, 85, "#ffb86c"); box(20, 83, 124, 6, KEYAKI, 0.55, 0.2, 0.25);
    });
    part("round", () => {
      box(27, 33, 54, 48, KEYAKI, 0.5, 0.35, 0.25);
      ell(54, 57, 22, 22, BRASS); ell(54, 57, 19.5, 19.5, PAPER);
      for (let i = -14; i <= 14; i += 7) { const h = Math.sqrt(19 * 19 - i * i); line(54 + i, 57 - h, 54 + i, 57 + h, "#76280c", 2); line(54 - h, 57 + i, 54 + h, 57 + i, "#76280c", 2); }
    });
    part("alcove", () => {
      box(85, 33, 52, 48, M(["#24100a", "#4c2414", "#6c3820"], TX.wood), 0.5, 0.5, 0);
      box(85, 72, 52, 9, KEYAKI, 0.55, 0.3, 0.25);
      bowl(106, 57);
    });
    part("door", () => lattice(84, 33, 30, 48), "#1c0804", Math.round(u * 23), 0);
    part("frameR", () => { line(138, 31, 138, 82, "#b4501c", 3); line(82, 31, 82, 82, "#60200c", 3); }, "#1c0804");
    part("lower", () => {
      for (const [x, w] of [[27, 36], [64, 36]]) {
        box(x, 90, w, 46, PANEL, 0.55, 0.45, 0.25);
        box(x + 5, 95, w - 10, 36, PANEL, 0.42, 0.35, 0.15);
        for (let k = 0; k < 5; k++) line(x + 9 + k * 4.5, 101, x + 9 + k * 4.5, 124, "#2a100c", 2);
        curve([[x + 7, 99], [x + w / 2, 96], [x + w - 7, 99]], "#ec9444");
      }
      for (const x of [57, 70]) { ell(x, 113, 3.6, 5, BRASS); ell(x, 113, 1.4, 2.4, "#2a100c"); }
      for (let k = 0; k < 3; k++) {
        const y = 90 + k * 15.6;
        box(103, y, 34, 14, PANEL, 0.56, 0.4, 0.25);
        ell(120, y + 6, 6, 3, BRASS); curve([[115, y + 6], [117, y + 10], [123, y + 10], [125, y + 6]], "#e8b830", 2); dot(115, y + 6, "#fff094"); dot(125, y + 6, "#fff094");
      }
      for (const [x, y, sx, sy] of [[18, 24, 1, 1], [146, 24, -1, 1], [18, 141, 1, -1], [146, 141, -1, -1]]) { poly([[x, y], [x + sx * 9, y], [x + sx * 9, y + sy * 3], [x + sx * 3, y + sy * 9], [x, y + sy * 9]], BRASS, 0.6, 0.5, 0.2); }
    }, "#1c0804");
    twinkle(f, 2, 40, 17, "#ffd890", 6);
    twinkle(f, 21, 99, 58, "#c8ecff", 7);
    twinkle(f, 34, 57, 112, "#fff094", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return furn_japanese_tea_cabinet_hi;
},
function(){
const dev_studio_monitor_speaker_hi = (() => {
  // 黄色い振動板が映える音楽制作モニター箱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BOX = M(["#0c0c14", "#1a1a26", "#2a2a3a", "#404054", "#5c5c74", "#8c8ca8"], TX.speck, 0.5);
  const RUBBER = M(["#08080e", "#181822", "#2c2c3a", "#4c4c60"], TX.soft, 1);
  const YEL = M(["#7c4000", "#b46c00", "#e89c00", "#ffc814", "#ffe458", "#fff8b8"], TX.weave, 1);
  const METAL = M(["#30344a", "#585e78", "#8c94ae", "#c8d0e4", "#ffffff"], TX.brush, 1);
  function scene(f, a) {
    part("cab", () => {
      poly([[34, 18], [44, 11], [132, 11], [122, 18]], BOX, 0.7, 0.2, 0.15);
      poly([[122, 18], [132, 11], [132, 142], [122, 152]], BOX, 0.25, 0.3, 0.1);
      poly([[37, 18], [119, 18], [122, 21], [122, 149], [119, 152], [37, 152], [34, 149], [34, 21]], BOX, 0.46, 0.45, 0.22);
      line(37, 19, 119, 19, "#8c8ca8");
      for (const [x, y] of [[40, 24], [116, 24], [40, 146], [116, 146]]) { ell(x, y, 3, 3, METAL); line(x - 1, y - 1, x + 1, y + 1, "#30344a"); }
      box(38, 152, 14, 3, RUBBER, 0.5, 0.3, 0.2); box(104, 152, 14, 3, RUBBER, 0.5, 0.3, 0.2);
    });
    part("ports", () => {
      // 高音ドーム
      ell(78, 42, 20, 20, METAL); ell(78, 42, 17, 17, RUBBER); ell(78, 42, 11, 11, "#08080e"); ell(78, 42, 9, 9, METAL); ell(75, 39, 2.6, 2, "#ffffff", -0.7);
      // ウーファー枠
      ell(78, 101, 39, 39, METAL); ell(78, 101, 36, 36, RUBBER);
      for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + 0.5; ell(78 + Math.cos(q) * 37.5, 101 + Math.sin(q) * 37.5, 1.8, 1.8, "#1a1a26"); }
      box(50, 143, 34, 5, "#08080e"); line(52, 147, 82, 147, "#40405c");
      for (let x = 92; x < 106; x += 4) line(x, 145, x, 147, "#8c8ca8");
    });
    const beat = f % 12, k = beat < 2 ? 1 : beat < 4 ? 0.5 : beat < 6 ? -0.25 : 0;
    part(null, () => {
      const r = 30 + k * 2.6;
      ell(78, 101, r + 3, r + 3, RUBBER);
      for (let y = Math.floor(101 - r); y <= 101 + r; y++) for (let x = Math.floor(78 - r); x <= 78 + r; x++) {
        const dx = (x + 0.5 - 78) / r, dy = (y + 0.5 - 101) / r, d = Math.hypot(dx, dy);
        if (d > 1) continue;
        // くぼんだコーンは右下が明るい
        let t = 0.52 + (dx * 0.6 + dy * 0.75) * 0.42 * d;
        const q = Math.atan2(dy, dx);
        t += Math.max(0, Math.cos(q - 3.9)) ** 12 * 0.28 * d;
        if (Math.abs(d - 0.66) < 0.035 || Math.abs(d - 0.84) < 0.03) t -= 0.14;
        paint(YEL, t, x, y);
      }
      const c = 12 + k * 1.8;
      ell(78 - k, 101 - k, c, c, M(["#8c5000", "#d48c00", "#ffbc10", "#ffe458", "#fffbe0"], TX.soft, 1.5));
      ell(73 - k, 96 - k, 3.4, 2.4, "#fff8b8", -0.7);
    }, "#1c1000");
    part(null, () => ell(108, 30, 2.4, 2.4, f % 12 < 6 ? "#58ff90" : "#28c060"));
    // 音の弧
    for (let w = 0; w < 3; w++) {
      const t = ((f + w * 4) % 12) / 12, d = 49 + t * 20;
      if (t > 0.9) continue;
      for (const s of [-1, 1]) for (let i = -10; i <= 10; i++) {
        const q = i * 0.055, x = 78 + s * Math.cos(q) * d, y = 101 + Math.sin(q) * d * 1.1;
        const col = t < 0.4 ? "#ffb000" : t < 0.7 ? "#ffc830" : "#ffe080";
        if (x > 6 && x < 157) { spot(x, y, col); if (t < 0.6) spot(x + s, y, col); }
      }
    }
    twinkle(f, 5, 64, 89, "#fff8b8", 6);
    twinkle(f, 29, 126, 16, "#c8d0ff", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return dev_studio_monitor_speaker_hi;
},
function(){
const street_railway_token_hoop_hi = (() => {
  // 駅ホームに立つ列車のタブレット受け支柱　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const GREEN = M(["#082c1c", "#105030", "#1c7844", "#30a45c", "#70d088", "#c8f8cc"], TX.gloss, 1);
  const BRASS = M(["#5c3404", "#946008", "#cc9418", "#f4c838", "#ffea80", "#fffce4"], TX.brush, 1.4);
  const LEATHER = M(["#2c1004", "#541e08", "#7c3410", "#a8501c", "#d07c38"], TX.stone, 0.6);
  const CONC = M(["#4c4c5c", "#72727e", "#9a9aa2", "#c4c4c8", "#e8e8e8"], TX.stone);
  const SIGN = M(["#c4b894", "#ece2c4", "#fffaea"], TX.weave);
  const GRAVEL = M(["#4c3c34", "#746054", "#9c8878"], TX.stone);
  function scene(f, a) {
    part("platform", () => {
      poly([[16, 134], [147, 134], [151, 143], [12, 143]], CONC, 0.72, 0.3, 0.15);
      box(12, 143, 139, 10, CONC, 0.42, 0.35, 0.2);
      for (let x = 28; x < 148; x += 22) line(x, 144, x, 152, "#4c4c5c");
      line(16, 138, 148, 138, "#ffd028", 3); for (let x = 18; x < 146; x += 7) dot(x, 141, "#9a9aa2", 1);
      for (let i = 0; i < 16; i++) ell(18 + hash(i, 3) * 128, 152 + hash(3, i) * 2, 2.6, 1.6, GRAVEL);
    });
    part("post", () => {
      poly([[32, 136], [60, 136], [55, 126], [37, 126]], GREEN, 0.5, 0.6, 0.25);
      box(40, 24, 12, 104, GREEN, 0.55, 0.7, 0.2); line(43, 28, 43, 124, "#c8f8cc");
      for (const y of [34, 70, 112]) { box(37, y, 18, 6, GREEN, 0.5, 0.6, 0.3); dot(41, y + 3, "#c8f8cc", 1.2); }
      box(50, 33, 84, 9, GREEN, 0.6, 0.4, 0.3); line(52, 35, 131, 35, "#70d088");
      cap(52, 74, 92, 40, 3.6, 3.6, GREEN);
      ell(70, 52, 3, 3, BRASS);
      ell(134, 37.5, 6, 6, GREEN);
      box(38, 21, 16, 5, GREEN, 0.5, 0.5, 0.25);
      ell(46, 16, 7, 7, BRASS); ell(43.5, 13.5, 2, 1.6, "#fffce4");
      cap(116, 42, 116, 48, 2.6, 2.6, BRASS);
    });
    part("sign", () => {
      line(30, 80, 40, 80, "#105030", 3); line(30, 98, 40, 98, "#105030", 3);
      box(14, 74, 22, 34, SIGN, 0.72, 0.3, 0.25); box(16, 77, 18, 28, SIGN, 0.66, 0.2, 0);
      rect(17, 79, 16, 6, "#1c7844"); for (let x = 19; x < 31; x += 5) rect(x, 81, 3, 2, "#fffaea");
      for (const [y, w] of [[90, 14], [95, 10], [100, 13]]) line(18, y, 18 + w, y, "#54483c", 2);
    });
    // 掛けられた輪が風で揺れる
    const sw = Math.sin(a * 2) * 0.13;
    const P = d => [116 + Math.sin(sw) * d, 46 + Math.cos(sw) * d];
    part(null, () => {
      const c = P(32), R = 29;
      for (let i = 0; i < 48; i++) {
        const q0 = i / 48 * TAU, q1 = (i + 1) / 48 * TAU;
        cap(c[0] + Math.cos(q0) * R, c[1] + Math.sin(q0) * R, c[0] + Math.cos(q1) * R, c[1] + Math.sin(q1) * R, 5, 5, BRASS);
      }
      for (let i = 0; i < 48; i++) if (i > 24 && i < 37) { const q = i / 48 * TAU; line(c[0] + Math.cos(q) * (R + 2), c[1] + Math.sin(q) * (R + 2), c[0] + Math.cos(q + 0.13) * (R + 2), c[1] + Math.sin(q + 0.13) * (R + 2), "#fffce4"); }
      for (const q of [-0.5, -0.2, 0.1]) { const x = c[0] + Math.cos(q) * R, y = c[1] + Math.sin(q) * R; line(x - 4, y - Math.sin(q) * 3, x + 4, y + Math.sin(q) * 3, "#946008", 2); }
    }, "#3c2004");
    part(null, () => {
      const t = P(3), p = P(62);
      cap(t[0] - 3, t[1], t[0] + 3, t[1], 3, 3, LEATHER);
      const x = p[0] + Math.sin(sw) * 4, y = p[1];
      poly([[x - 9, y - 8], [x + 9, y - 8], [x + 15, y + 6], [x + 15, y + 22], [x + 9, y + 28], [x - 9, y + 28], [x - 15, y + 22], [x - 15, y + 6]], LEATHER, 0.55, 0.55, 0.25);
      poly([[x - 11, y - 5], [x + 11, y - 5], [x + 13, y + 6], [x, y + 13], [x - 13, y + 6]], LEATHER, 0.68, 0.4, 0.22);
      for (let k = -9; k <= 9; k += 4) line(x + k, y + 24, x + k + 1, y + 24, "#e4b470");
      curve([[x - 11, y + 5], [x, y + 11], [x + 11, y + 5]], "#e4b470");
      ell(x, y + 12, 3.6, 3.6, BRASS);
      box(x - 6, y - 12, 12, 7, BRASS, 0.55, 0.6, 0.25);
    });
    // 風
    for (let i = 0; i < 3; i++) {
      const t = ((f * 2 + i * 32) % 96) / 96, x = 58 + t * 80, y = [56, 114, 124][i];
      if (t < 0.75) for (let k = 0; k < 14; k++) { const yy = y + Math.round(Math.sin((x + k) * 0.18) * 2); if (i > 0) { spot(x + k, yy, "#74a4d8"); spot(x + k, yy + 1, "#b8d4f4"); } }
    }
    twinkle(f, 3, 96, 62, "#fff0a0", 7);
    twinkle(f, 19, 48, 13, "#fff0a0", 5);
    twinkle(f, 33, 140, 92, "#fff0a0", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return street_railway_token_hoop_hi;
},
function(){
const sci_euler_disk_spin_hi = (() => {
  // 回転しながら金属音を響かせるオイラー円盤　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const DISH = M(["#1c3c64", "#30608c", "#5490b8", "#8cc4e0", "#ccecfc", "#ffffff"], TX.gloss, 1.4);
  const BOWL = M(["#243c68", "#3c6490", "#6494bc", "#a0c8e4", "#dcf0fc"], TX.soft, 1.4);
  const EDGE = M(["#24283c", "#484e68", "#767e98", "#aab2c8", "#e0e6f4", "#ffffff"], TX.brush, 1.4);
  const BASE = M(["#10101c", "#24243a", "#44445c", "#6c6c88"], TX.soft, 1);
  const HOLO = ["#ff7c9c", "#ffb06c", "#ffe874", "#8cf0a0", "#6cd8f8", "#98a0fc", "#d894f4"].map(hex);
  const SILVER = hex("#dce4f4"), WHITE = hex("#ffffff");
  function scene(f, a) {
    part("dish", () => {
      ell(82, 130, 66, 24, BASE);
      ell(82, 122, 72, 30, DISH);
      ell(82, 119, 67, 25, BOWL);
      ell(82, 121, 56, 19, M(["#3c6490", "#6494bc", "#8cb8d8", "#c0e0f4"], TX.gloss, 1));
      curve([[20, 122], [34, 135], [58, 142], [82, 144]], "#ffffff", 2);
      curve([[110, 99], [132, 106], [143, 115]], "#ffffff", 2);
    });
    // 歳差：傾きの向き q が1周48コマで3回まわる
    const q = a * 3, tx = Math.cos(q), ty = Math.sin(q);
    const cx = 82 + tx * 4, cy = 80 + ty * 3;
    const R = 58, ry = 29 + ty * 5, shear = tx * 0.2, th = 14;
    // 映り込み
    for (let i = 0; i < 70; i++) { const u = i / 69 * TAU; if (Math.sin(u - q) > 0.4) spot(82 + Math.cos(u) * 48, 121 + Math.sin(u) * 14, i % 3 ? "#e4f8ff" : "#98a0fc"); }
    part(null, () => {
      for (let y = Math.floor(cy - ry - 14); y <= cy + ry + th + 14; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = (x + 0.5 - cx) / R;
        if (Math.abs(u) > 1) continue;
        const h = Math.sqrt(1 - u * u) * ry, mid = cy + u * R * shear, v = (y + 0.5 - mid) / ry, d = u * u + v * v;
        if (d <= 1) {
          const rr = Math.sqrt(d), ang = Math.atan2(v, u);
          let c;
          if (rr > 0.9) c = shade(EDGE, 0.72 - (u + v) * 0.3, x, y);
          else if (rr < 0.2) c = shade(EDGE, rr < 0.08 ? 0.3 : 0.75 - (u + v) * 1.5, x, y);
          else {
            let k = ((ang / TAU * 14 + rr * 6 - f * 7 / 24) % 7 + 7) % 7;
            const i = Math.floor(k);
            c = mix(HOLO[i], HOLO[(i + 1) % 7], k - i);
            const sheen = Math.pow(Math.abs(Math.cos(ang - q * 0.5 - 0.7)), 3);
            c = mix(c, SILVER, 0.62 - sheen * 0.62);
            if (Math.cos(ang - q) > 0.95) c = mix(c, WHITE, 0.7);
            if (Math.floor(rr * 22) % 4 === 0) c = mix(c, hex("#545c80"), 0.3);
          }
          put(x, y, c);
        } else if (y + 0.5 > mid && y + 0.5 <= mid + h + th) {
          const rib = Math.floor((Math.asin(u) * 12 + f * 0.75) % 2 + 2) % 2;
          paint(EDGE, 0.56 - u * 0.34 + (y + 0.5 - mid - h < 2 ? 0.3 : 0) - (y + 0.5 - mid - h > th - 4 ? 0.2 : 0) - rib * 0.08, x, y);
        }
      }
    });
    // 回転の音
    for (let w = 0; w < 3; w++) {
      const t = ((f + w * 5) % 16) / 16, d = 62 + t * 10;
      for (const s of [-1, 1]) for (let i = -7; i <= 7; i++) {
        const g2 = i * 0.06 - 0.5, x = 82 + s * Math.cos(g2) * d, y = 82 + Math.sin(g2) * d * 0.85;
        const col = s < 0 ? "#38b8e8" : "#9c84f8";
        if (x > 4 && x < 159 && (t < 0.65 || i % 2)) { spot(x, y, col); if (t < 0.45) spot(x, y + 1, col); }
      }
    }
    star(cx + Math.cos(q) * R * 0.9, cy + Math.cos(q) * R * 0.9 * shear + Math.sin(q) * ry * 0.9, 6, "#c8f4ff");
    twinkle(f, 12, 46, 137, "#c8f4ff", 5);
    twinkle(f, 34, 128, 141, "#ffd8f8", 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return sci_euler_disk_spin_hi;
},
function(){
const terr_glacial_esker_ridge_hi = (() => {
  // 氷河下の川が残した蛇行する砂利の細尾根　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const GRASS = M(["#1c4c14", "#2c7018", "#469424", "#68b830", "#98d848", "#d0f478"], TX.leaf);
  const GRAVEL = M(["#342c2c", "#544a48", "#786c64", "#9c9084", "#c0b4a4", "#e4dac8"], TX.stone);
  const SOIL = M(["#24120c", "#3c2014", "#5c3420", "#7c4c2c", "#9c683c"], TX.speck);
  const SNOW = M(["#8098c4", "#b4c8e8", "#e4eefc", "#ffffff"], TX.soft);
  const ICE = M(["#2868a0", "#48a0cc", "#88d0ec", "#d0f4ff"], TX.gloss, 1);
  const RIDGE = [[63, 49], [88, 60], [97, 73], [74, 86], [50, 99], [62, 114], [98, 120], [108, 132], [96, 141]];
  function scene(f, a) {
    part("block", () => {
      poly([[11, 116], [82, 147], [153, 116], [153, 128], [82, 155], [11, 128]], SOIL, 0.5, 0.4, 0);
      for (let i = 0; i < 40; i++) { const u = hash(i, 8), x = 15 + u * 134, y = 120 + (x < 82 ? (x - 11) * 0.42 : (153 - x) * 0.42) + hash(8, i) * 4; ell(x, y, 1.5 + hash(i, i) * 2, 1.4, GRAVEL); }
    });
    part("meadow", () => {
      const p = [[40, 38], [124, 38], [153, 118], [140, 128], [82, 146], [24, 128], [11, 118]];
      poly(p, GRASS, 0.56, 0.35, 0.15);
      for (let i = 0; i < 260; i++) { const x = 10 + hash(i, 1) * 144, y = 40 + hash(1, i) * 106; if (inside(p, x, y) && inside(p, x, y - 4)) { const c = i % 3 === 0 ? "#2c7018" : i % 3 === 1 ? "#98d848" : "#469424"; line(x, y, x - 1, y - 3, c); line(x + 1, y, x + 2, y - 2, c); } }
      for (const [x, y, c] of [[30, 112, "#ffffff"], [36, 118, "#ffe858"], [130, 98, "#ffffff"], [124, 126, "#ffe858"], [46, 72, "#ffffff"], [118, 70, "#ff90b0"]]) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ell(x + dx, y + dy, 1.5, 1.5, c); dot(x, y, "#f4a020", 1.2); }
    });
    part("mount", () => {
      poly([[30, 42], [46, 20], [58, 32], [74, 12], [92, 30], [104, 17], [134, 42]], M(["#34506c", "#4c7090", "#6c94b0", "#9cc0d4"], TX.stone), 0.55, 0.45, 0.2);
      for (const [x, y, w] of [[46, 20, 9], [74, 12, 13], [104, 17, 11]]) poly([[x, y], [x + w, y + w * 1.05], [x + w * 0.45, y + w * 0.8], [x + w * 0.15, y + w * 1.25], [x - w * 0.3, y + w * 0.8], [x - w * 0.8, y + w * 1.05]], SNOW, 0.7, 0.5, 0.15);
      poly([[30, 41], [134, 41], [128, 49], [38, 49]], ICE, 0.6, 0.35, 0.2);
    });
    // 蛇行する砂利の尾根
    const q = spline(RIDGE, 10), n = q.length - 1;
    part("esker", () => {
      for (let i = 0; i <= n; i++) { const u = i / n; ell(q[i][0] + 4, q[i][1] + 5, 4 + u * 12, 3 + u * 6, "#1c4c14"); }
      for (let i = 0; i <= n; i++) { const u = i / n; ell(q[i][0], q[i][1] + 1, 3.6 + u * 11, 2.8 + u * 6.5, "#544a48"); }
      for (let i = 0; i <= n; i++) { const u = i / n, r = 3 + u * 10; ell(q[i][0] - 1, q[i][1] - u * 3, r * 0.9, r * 0.55, "#9c9084"); }
      for (let i = 0; i < 330; i++) {
        const k = Math.floor(hash(i, 4) * n), u = k / n, w = hash(4, i) * 2 - 1;
        const r = 1 + u * 1.6 * hash(i, 9) + 0.4;
        ell(q[k][0] + w * (3 + u * 10), q[k][1] + (hash(i, 6) - 0.55) * (3 + u * 7) + Math.abs(w) * 2, r, r * 0.75, M(w < -0.2 ? ["#786c64", "#9c9084", "#c0b4a4", "#f4ecdc"] : w > 0.35 ? ["#342c2c", "#544a48", "#786c64", "#9c9084"] : ["#544a48", "#786c64", "#9c9084", "#d4c8b4"]));
      }
      path(q.map((p, i) => [p[0] - 2, p[1] - i / n * 5]), "#e4dac8");
    }, "#2c241c");
    // 尾根の上の草がそよぐ
    for (let i = 3; i < n; i += 3) {
      const u = i / n, x = q[i][0] - 2 + (hash(i, 2) - 0.5) * u * 8, y = q[i][1] - u * 5 + 1;
      const s = Math.sin(a * 3 - i * 0.22) * 2, h = 3 + u * 6;
      for (const d of [-1, 0, 1]) { const ex = Math.round(x + d * 2 + s), ey = Math.round(y - h + Math.abs(d) * 2); line(x + d, y, ex, ey, d < 0 ? "#98d848" : d ? "#2c7018" : "#68b830"); put(ex, ey, hex("#d0f478")); }
    }
    part("rocks", () => {
      for (const [x, y, rx, ry] of [[28, 98, 9, 6], [20, 104, 4, 3], [128, 112, 10, 7], [139, 118, 5, 3.6], [112, 64, 6, 4], [46, 130, 6, 4]]) { ell(x, y, rx, ry, GRAVEL); curve([[x - rx * 0.5, y - ry * 0.3], [x, y - ry * 0.6], [x + rx * 0.4, y - ry * 0.4]], "#e4dac8"); }
    });
    part("pines", () => {
      for (const [x, y, s] of [[44, 60, 1], [53, 55, 0.75], [122, 62, 0.9], [132, 84, 1.15]]) {
        line(x, y, x, y + 6, "#5c3420", 3);
        for (let k = 0; k < 3; k++) poly([[x, y - (22 - k * 6) * s], [x + (6 + k * 2) * s, y - (9 - k * 5) * s], [x - (6 + k * 2) * s, y - (9 - k * 5) * s]], M(["#0c3424", "#185438", "#2c7c48", "#54a858"], TX.leaf), 0.5, 0.7, 0.15);
      }
    });
    // 朝の光沢が斜面を流れる
    const k0 = Math.floor(f / 36 * n);
    if (f < 36) for (let i = Math.max(0, k0 - 4); i <= Math.min(n, k0 + 4); i++) { const u = i / n; for (let j = 0; j < 1 + u * 7; j++) { const x = q[i][0] - 2 - u * 7 + hash(i, j) * u * 9, y = q[i][1] - u * 4 + hash(j, i) * u * 6; spot(x, y, "#fff0b0"); if (Math.abs(i - k0) < 2) spot(x + 1, y, "#ffffff"); } }
    // 鳥
    for (let i = 0; i < 2; i++) { const x = 22 + i * 13 + Math.sin(a + i) * 6, y = 24 + i * 8 + Math.cos(a * 2 + i) * 2, w = Math.round(Math.sin(a * 6 + i * 2) * 2); for (let k = 0; k <= 4; k++) { spot(x - k, y - Math.round(w * k / 4), "#2c344c"); spot(x + k, y - Math.round(w * k / 4), "#2c344c"); } }
    twinkle(f, 8, 74, 15, "#d0ecff", 5);
    twinkle(f, 28, 80, 45, "#d0f4ff", 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return terr_glacial_esker_ridge_hi;
},
function(){
const bg_pottery_kiln_hillside_hi = (() => {
  // 斜面に連なる登り窯から白煙が昇る里山の景　12fps・48コマ
  const S = 164, N = S * S, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), tmp = new Uint32Array(N);
  const cache = new Map(), hexes = {}, post = [];
  let g = fb, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexes[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexes[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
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
    soft: (x, y) => (noise(x * 0.14, y * 0.14) - 0.5) * 0.08,
    flat: () => 0,
    speck: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.12 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.05 ? -0.14 : 0),
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.035, y * 0.1) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.08, y * 0.7) - 0.5) * 0.1; },
    grain: (x, y) => { const w = x * 0.42 + noise(x * 0.1, y * 0.035) * 6; return (((w % 2) + 2) % 2 < 0.42 ? -0.13 : 0.02) + (noise(x * 0.7, y * 0.08) - 0.5) * 0.1; },
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04) + (noise(x * 0.1, y * 0.1) - 0.5) * 0.08,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14,
    brush: (x, y) => (noise(x * 0.04, y * 0.8) - 0.5) * 0.16,
    fur: (x, y) => (noise((x + y * 0.5) * 0.55, (y - x * 0.3) * 0.14) - 0.5) * 0.26,
    skin: (x, y) => (noise(x * 0.12, y * 0.12) - 0.5) * 0.04,
    gloss: (x, y) => { const w = noise(x * 0.05 + y * 0.02, y * 0.2); return w > 0.66 ? (w - 0.66) * 0.7 : 0; },
    leaf: (x, y) => (noise(x * 0.35, y * 0.35) - 0.5) * 0.3
  };
  // 材質：暗い順の色を細かい階調へ補間する
  function M(list, tex, spec) {
    const src = list.map(hex), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const p = i / 3, k = Math.min(src.length - 2, Math.floor(p)); r[i] = mix(src[k], src[k + 1], p - k); }
    return { r, tex: tex || TX.soft, spec: spec || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.06;
    const k = Math.round(t * (n - 1));
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }
  function put(x, y, c) {
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) {
      g[y * S + x] = c;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
  }
  function paint(m, t, x, y) { put(x, y, typeof m === "string" ? hex(m) : shade(m, t, x, y)); }
  function light(nx, ny, nz, m) {
    let t = (-0.48 * nx - 0.56 * ny + 0.68 * nz + 0.42) / 1.42;
    if (ny > 0.45 && nx > 0.05 && nz < 0.55) t += 0.1;
    if (m.spec) { const h = -0.33 * nx - 0.42 * ny + 0.845 * nz; if (h > 0.94) t += (h - 0.94) * 8 * m.spec; }
    return t;
  }
  function ell(cx, cy, rx, ry, m, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry), flat = typeof m === "string";
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, d = u * u + v * v;
      if (d > 1) continue;
      paint(m, flat ? 0 : light(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), m), x, y);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, flat = typeof m === "string";
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x + 0.5 - x0 - s * dx, ey = y + 0.5 - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        paint(m, flat ? 0 : light(ex / w, ey / w, Math.sqrt(1 - d), m), x, y);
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
  // 面：base を中心に左上が明るくなる。縁には面取りの光と陰
  function poly(p, m, base, grad, bevel) {
    let a = S, b = S, c = 0, d = 0;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const bs = base === undefined ? 0.55 : base, gr = grad === undefined ? 0.45 : grad, bv = bevel === undefined ? 0.2 : bevel;
    for (let y = Math.floor(b); y <= d; y++) for (let x = Math.floor(a); x <= c; x++) {
      if (!inside(p, x + 0.5, y + 0.5)) continue;
      let t = bs + gr * (0.5 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55));
      if (bv) { if (!inside(p, x - 1, y - 1.2)) t += bv; else if (!inside(p, x + 2, y + 2.2)) t -= bv; }
      paint(m, t, x, y);
    }
  }
  function box(x, y, w, h, m, base, grad, bevel) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], m, base, grad, bevel); }
  function rect(x, y, w, h, c) {
    const col = hex(c), X = Math.round(x), Y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) put(X + i, Y + j, col);
  }
  function line(x0, y0, x1, y1, c, w) {
    const col = hex(c), k = w || 1, h = (k - 1) / 2;
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(x + a, y + b, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function spline(p, step) {
    const out = [], n = step || 8;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w) { path(spline(p), c, w); }
  // 太さの変わる立体の帯
  function tube(p, r0, r1, m) {
    const q = spline(p, 6), n = q.length - 1;
    for (let i = 0; i < n; i++) cap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m);
  }
  function dot(x, y, c, r) { if (!r || r <= 0.6) put(Math.floor(x), Math.floor(y), hex(c)); else ell(x, y, r, r, c); }

  // 部品を別の層に描き、輪郭と落ち影を付けて重ねる。key があれば一度だけ描く
  function part(key, fn, line_, dx, dy) {
    let L = key ? cache.get(key) : null;
    if (!L) {
      const prev = g, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
      g = tmp; bx0 = S; by0 = S; bx1 = 0; by1 = 0; fn(); g = prev;
      const idx = [], col = [], ol = [], sh = [];
      for (let y = Math.max(1, by0 - 2); y <= Math.min(S - 2, by1 + 3); y++)
        for (let x = Math.max(1, bx0 - 2); x <= Math.min(S - 2, bx1 + 3); x++) {
          const i = y * S + x;
          if (tmp[i]) { idx.push(i); col.push(tmp[i]); }
          else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) ol.push(i);
          else if (tmp[i - S * 2 - 2] || tmp[i - S * 3 - 2]) sh.push(i);
        }
      for (let i = 0; i < idx.length; i++) tmp[idx[i]] = 0;
      bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
      L = { idx, col, ol, sh, line: line_ === "" ? 0 : hex(line_ || "#251728") };
      if (key) cache.set(key, L);
    }
    const ox = Math.round(dx || 0), d = Math.round(dy || 0) * S + ox;
    if (L.line) {
      for (let i = 0; i < L.sh.length; i++) { const j = L.sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      for (let i = 0; i < L.ol.length; i++) { const j = L.ol[i] + d; if (g[j]) g[j] = L.line; }
    }
    for (let i = 0; i < L.idx.length; i++) { const j = L.idx[i] + d; if (j > S && j < N - S) g[j] = L.col[i]; }
  }
  // 最前面の光（輪郭の後に描く）
  function spot(x, y, c) { post.push(Math.round(x), Math.round(y), hex(c)); }
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let k = -r; k <= r; k++) { const col = Math.abs(k) < r * 0.55 ? "#ffffff" : c || "#ffe36a"; spot(x + k, y, col); spot(x, y + k, col); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) spot(x + a, y + b, a && b ? c || "#ffe36a" : "#ffffff");
  }
  function twinkle(f, at, x, y, c, big) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, Math.round(Math.sin((t + 1) / 11 * Math.PI) * (big || 6)), c);
  }
  // 立ちのぼる湯気・煙の筋。h の高さを f で流す
  function wisp(x, y, h, f, seed, body, edge, width) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      const ph = (((k - f * 2 + seed * 17) % 32) + 32) % 32;
      if (ph > 22) continue;
      const w = Math.max(1, Math.round(Math.sin((ph + 1) / 24 * Math.PI) * (width || 3) * (1 - k / h * 0.4)));
      pts.push([Math.round(x + Math.sin(k * 0.16 - f * TAU / 24 + seed) * (2 + k * 0.08) - w / 2), Math.round(y - k), w]);
    }
    const e = edge || "#8f8ab0", b = body || "#f4f6ff";
    for (const [px, py, w] of pts) { spot(px - 1, py, e); spot(px + w, py, e); }
    for (const [px, py, w] of pts) for (let i = 0; i < w; i++) spot(px + i, py, b);
  }
  function ink(c) { return pack(18 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.16 | 0, 28 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    data.fill(0);
    for (let i = S + 1; i < N - S - 1; i++) {
      let c = fb[i];
      if (!c) { const n = fb[i - S] || fb[i - 1] || fb[i + 1] || fb[i + S]; if (n) c = ink(n); }
      data[i] = c;
    }
    for (let i = 0; i < post.length; i += 3) {
      const x = post[i], y = post[i + 1];
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) data[y * S + x] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKY = M(["#3c80d0", "#58a0e4", "#80c0f4", "#b0dcfc", "#e0f4ff"], TX.flat);
  const FAR = M(["#2c5c70", "#40808c", "#5ca0a0", "#84bcb0"], TX.leaf);
  const HILL = M(["#143c1c", "#22602a", "#368434", "#58a83c", "#8ccc50", "#c4ec78"], TX.leaf);
  const CLAY = M(["#4c2010", "#783818", "#a45428", "#cc7840", "#eca464"], TX.speck);
  const ROOF = M(["#181c2c", "#2c344c", "#485470", "#6c7a98", "#a4b0c8"], TX.soft, 0.8);
  const WOOD = M(["#3c1c0c", "#663414", "#94541c", "#c07c34", "#e8ac5c"], TX.wood);
  const BRICK = M(["#4c1c14", "#7c3020", "#ac482c", "#d07048"], TX.speck);
  const SMOKE = M(["#8c9cbc", "#b8c6dc", "#dce6f4", "#f8fbff", "#ffffff"], TX.soft);
  const PINE = M(["#0c2c20", "#144830", "#24683c", "#449450"], TX.leaf);
  function pine(x, y, s) {
    line(x, y - 2, x, y + 4, "#3c1c0c", 3);
    for (let k = 0; k < 4; k++) poly([[x, y - (27 - k * 6) * s], [x + (5 + k * 1.8) * s, y - (16 - k * 5.4) * s], [x - (5 + k * 1.8) * s, y - (16 - k * 5.4) * s]], PINE, 0.48, 0.75, 0.15);
  }
  // 登り窯の1室。(x,y)は床の左端
  function kiln(x, y, w, h) {
    poly([[x, y], [x, y - h * 0.6], [x + 4, y - h * 0.88], [x + w / 2, y - h], [x + w - 4, y - h * 0.88], [x + w, y - h * 0.6], [x + w, y]], CLAY, 0.54, 0.7, 0.2);
    for (let r = y - 5; r > y - h * 0.62; r -= 6) { line(x + 1, r, x + w - 2, r, "#783818"); for (let c = x + 4 + ((r / 6 | 0) % 2) * 5; c < x + w - 3; c += 10) line(c, r, c, r - 5, "#783818"); }
    poly([[x - 5, y - h * 0.72], [x + 5, y - h - 5], [x + w - 5, y - h - 5], [x + w + 5, y - h * 0.72]], ROOF, 0.55, 0.55, 0.2);
    for (let c = x + 1; c < x + w + 1; c += 5) line(c + (x + w / 2 - c) * 0.22, y - h - 3, c, y - h * 0.74, "#181c2c");
    line(x + 6, y - h - 5, x + w - 6, y - h - 5, "#a4b0c8", 2);
  }
  function hole(x, y) { ell(x, y, 6, 6, BRICK); ell(x, y, 3.6, 3.6, "#2c0c08"); }
  function scene(f, a) {
    const frame = [[14, 12], [150, 12], [154, 16], [154, 148], [150, 152], [14, 152], [10, 148], [10, 16]];
    part("sky", () => {
      for (let y = 12; y < 152; y++) for (let x = 10; x < 154; x++) if (inside(frame, x + 0.5, y + 0.5)) paint(SKY, (y - 8) / 95, x, y);
    });
    part("far", () => {
      poly([[10, 84], [30, 62], [50, 74], [76, 54], [104, 76], [130, 58], [154, 72], [154, 110], [10, 110]], FAR, 0.6, 0.4, 0.12);
    }, "#28546c");
    // 流れる雲
    const cx = 34 + Math.round(Math.sin(a) * 5);
    part("cloud", () => { for (const [x, y, r] of [[28, 33, 7], [38, 28, 10], [49, 33, 7.5], [38, 35, 8]]) ell(x, y, r, r * 0.75, SMOKE); }, "#5c90c8", cx - 34, 0);
    part("hill", () => {
      poly([[10, 112], [34, 101], [58, 92], [86, 82], [110, 68], [134, 60], [154, 62], [154, 148], [150, 152], [14, 152], [10, 148]], HILL, 0.56, 0.5, 0.15);
      for (let i = 0; i < 150; i++) { const x = 12 + hash(i, 1) * 138, y = 70 + hash(1, i) * 80; if (y > 118 - x * 0.36) { line(x, y, x - 1, y - 2, i % 2 ? "#8ccc50" : "#22602a"); line(x + 1, y, x + 2, y - 2, "#368434"); } }
      poly([[36, 152], [56, 134], [88, 122], [118, 108], [140, 98], [146, 102], [122, 120], [96, 134], [72, 152]], M(["#8c6838", "#b48c4c", "#d8b470", "#f0d49c"], TX.speck), 0.55, 0.4, 0);
    });
    part("pines", () => { pine(22, 100, 1.1); pine(36, 93, 0.8); pine(143, 58, 0.85); pine(140, 118, 1.2); pine(134, 128, 0.95); });
    part("chimney", () => {
      poly([[122, 80], [124, 36], [138, 36], [140, 80]], BRICK, 0.55, 0.75, 0.2);
      for (let y = 42; y < 78; y += 6) { line(124, y, 138, y, "#4c1c14"); line(127 + (y % 12), y, 127 + (y % 12), y + 5, "#4c1c14"); }
      box(121, 31, 20, 7, ROOF, 0.6, 0.5, 0.3);
    });
    part("k3", () => kiln(99, 92, 34, 28));
    part("k2", () => kiln(70, 107, 35, 30));
    part("k1", () => kiln(38, 123, 37, 33));
    part("holes", () => {
      hole(56, 108); hole(87, 93); hole(116, 79);
      box(43, 112, 7, 11, M(["#14080a", "#341410", "#541c14"]), 0.4, 0.3, 0.2);
    });
    // 覗き穴の火が瞬く
    [[56, 108, 0], [87, 93, 5], [116, 79, 10]].forEach(([x, y, o]) => {
      const t = (f + o) % 16;
      part(null, () => { ell(x, y, 3.4, 3.4, t < 8 ? "#ff6418" : "#d8301c"); ell(x, y + 0.6, t < 8 ? 2 : 1.2, t < 8 ? 2 : 1.2, "#ffd840"); }, "");
      if (t < 4) for (const [dx, dy] of [[-8, 0], [8, 0], [0, -8], [-6, -6], [6, -6]]) { spot(x + dx, y + dy, "#ffb030"); spot(x + dx * 0.88, y + dy * 0.88, "#ffd850"); }
    });
    part("wood", () => {
      box(79, 125, 54, 3, WOOD, 0.3, 0.2, 0.2);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) {
        const x = 82 + i * 10 + row * 5, y = 143 - row * 8.6;
        ell(x, y, 5.2, 5.2, WOOD); ell(x, y, 3.6, 3.6, M(["#a86c2c", "#d09c54", "#f0cc88"])); ell(x, y, 2, 2, "#c08844"); dot(x, y, "#663414");
        line(x, y, x + 2, y - 3, "#94541c");
      }
      line(77, 120, 77, 149, "#663414", 3); line(138, 126, 138, 149, "#663414", 3);
      for (const [x, y] of [[24, 137], [36, 143]]) { ell(x, y, 8, 9, M(["#142c44", "#24506c", "#3c7c94", "#84c0c8"], TX.gloss, 1)); ell(x, y - 8, 4.6, 2.2, CLAY); ell(x, y - 8.6, 3, 1.2, "#2c0c08"); }
    });
    // 煙突から昇る白煙
    for (let i = 0; i < 6; i++) {
      const t = ((f + i * 8) % 48) / 48;
      const x = 131 - t * 44 + Math.sin(t * 7 + i) * 3, y = 30 - Math.sin(t * Math.PI * 0.62) * 12, r = 3 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 6.5;
      part(null, () => { ell(x, y, r, r * 0.82, SMOKE); ell(x + r * 0.6, y + r * 0.25, r * 0.6, r * 0.5, SMOKE); }, t < 0.7 ? "#6888b4" : "");
    }
    for (let i = 0; i < 2; i++) { const x = 72 + i * 14 + Math.sin(a + i * 2) * 7, y = 45 + i * 7, w = Math.round(Math.sin(a * 5 + i) * 2); for (let k = 0; k <= 3; k++) { spot(x - k, y - Math.round(w * k / 3), "#20385c"); spot(x + k, y - Math.round(w * k / 3), "#20385c"); } }
    twinkle(f, 20, 62, 88, "#ffffff", 4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0; g = fb;
    scene(f, f * TAU / 48);
    flush();
    return canvas;
  };
})();
return bg_pottery_kiln_hillside_hi;
}
]);
