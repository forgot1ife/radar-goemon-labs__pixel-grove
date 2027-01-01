window.pixelBatch("9631-hi",[
function(){
const street_fire_alarm_box_hi = (() => {
  // 火災報知器ボタン　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const red = R("42081c 6c0c1e 9a1222 c81a24 e8302a ff5638 ff8a62 ffc0a0");
  const steel = R("33324a 54546e 7c7e98 a8acc0 d2d6e4 f8faff");
  const clear = R("6a8cb0 8cb0d0 aed0e8 cfe8f6 eefaff ffffff");
  const lampRamps = [
    R("2c040c 4a0810 6e0c14 8c1216 a81a1c c0342c"),
    R("4a0810 76101a a0161c c8221e e44030 ff7a58"),
    R("7a1018 b01c1c e0301e ff5428 ff9048 ffd090"),
    R("c02418 f04420 ff7430 ffa850 ffd888 fffbe0")
  ];
  const CX = 82, CY = 92;
  const grain = (x, y) => (noise(x * 0.9, y * 0.9) - 0.5) * 0.08;

  const body = bake(() => {
    // 壁の取り付け板
    part(() => ell(CX, CY, 58, 58, grad(30, 40, 130, 150, red.slice(0, 5).reverse(), 0.8)));
    part(() => ell(CX - 1, CY - 2, 54, 54, ball(CX - 1, CY - 2, 68, 68, red, 0.18)));
    part(() => ell(CX - 1, CY - 2, 45, 45, (x, y) => {
      const u = (x - CX + 1) / 45, v = (y - CY + 2) / 45;
      return tone(red, 0.5 + (u * 0.5 + v * 0.62) * 0.22 + grain(x, y), x, y);
    }), red[1]);
    path(arcPts(CX - 1, CY - 2, 50, 50, 3.35, 4.75), red[7], 2);
    path(arcPts(CX - 1, CY - 2, 44, 44, 0.25, 1.35), red[6], 1);
    // 内向きの三角しるし
    for (const a of [0, Math.PI / 2, Math.PI]) {
      const c = Math.cos(a), s = Math.sin(a), ox = CX - 1, oy = CY - 2;
      part(() => poly([[ox + c * 34, oy + s * 34], [ox + c * 42 - s * 7, oy + s * 42 + c * 7], [ox + c * 42 + s * 7, oy + s * 42 - c * 7]], grad(ox - 40, oy - 40, ox + 50, oy + 50, steel.slice(2).reverse(), 0.4)), red[1]);
    }
    for (const a of [0.78, 2.36, 3.92, 5.5]) {
      const x = CX - 1 + Math.cos(a) * 49, y = CY - 2 + Math.sin(a) * 49;
      part(() => ell(x, y, 4, 4, ball(x, y, 4.6, 4.6, steel, 0.4)), red[0]);
      line(x - 2, y + 2, x + 2, y - 2, steel[1]);
    }
    // ボタンの銀枠と透明カバー
    part(() => ell(CX - 1, CY - 2, 31, 31, (x, y) => {
      const a = Math.atan2(y - CY + 2, x - CX + 1);
      return tone(steel, 0.56 + 0.36 * Math.cos(a + 2.2) + 0.14 * Math.cos(2 * a - 0.7), x, y);
    }));
    part(() => ell(CX - 1, CY - 2, 25, 25, (x, y) => {
      const d = Math.hypot(x - CX + 1, y - CY + 2) / 25;
      return tone(clear, 0.78 - d * 0.34 - (x - CX + y - CY) / 110, x, y);
    }), rgb("#2c3858"));
    part(() => ell(CX - 1, CY + 1, 16, 16, red[1]), clear[1]);
    part(() => ell(CX - 1, CY - 2, 14, 14, ball(CX - 1, CY - 2, 16, 16, red, 0.35)), red[0]);
    ell(CX - 1, CY - 2, 6, 6, (x, y) => tone(red, 0.34 + (x - CX + y - CY) / 40, x, y));
    ell(CX - 1.6, CY - 2.6, 3.6, 3.6, red[4]);
    path(arcPts(CX - 1, CY - 2, 21, 21, 3.3, 4.5), WHITE, 3);
    path(arcPts(CX - 1, CY - 2, 21, 21, 4.75, 5.0), WHITE, 2);
    path(arcPts(CX - 1, CY - 2, 21, 21, 0.3, 1.2), clear[4], 2);
    // ランプの台座
    part(() => rr(64, 32, 34, 12, 4, grad(64, 32, 70, 46, steel.slice().reverse(), 0.6)));
    path([[68, 34], [93, 34]], steel[5], 1);
    for (const x of [69, 93]) { ell(x, 39, 1.6, 1.6, steel[1]); put(x, 38, steel[5]); }
  });

  const levelAt = f => 0.5 - 0.5 * Math.cos(f / 48 * TAU);
  function scene(f) {
    stamp(body);
    const lv = levelAt(f), x = 81;
    part(() => {
      for (let y = 15; y <= 33; y++)
        for (let px = x - 13; px <= x + 13; px++) {
          const u = (px - x) / 13.4, v = (y - 30) / 15.4;
          if (v < 0 && u * u + v * v > 1) continue;
          if (v >= 0 && Math.abs(u) > 1) continue;
          let t = 0.12 + 0.62 * lam(u, Math.min(0, v), Math.sqrt(Math.max(0, 1 - u * u - v * v)));
          t += lv * 0.3 * Math.max(0, 1 - Math.hypot(u, v + 0.3));
          if ((px - x + 13) % 6 === 0 && y > 23) t -= 0.14;
          const k = Math.floor(lv * 3 + BAYER[(y & 3) * 4 + (px & 3)] / 16 * 0.9);
          put(px, y, tone(lampRamps[Math.min(3, k)], t + 0.12, px, y));
        }
    }, rgb("#300610"));
    path(arcPts(x, 29, 9, 10, 3.5, 4.4, 10), lv > 0.6 ? rgb("#fff6e0") : rgb("#ff9a80"), 2);
    // 艶がボタンの上を流れる
    const s = (f % 48) * 4 - 40;
    for (let y = CY - 26; y <= CY + 22; y++)
      for (let px = CX - 26; px <= CX + 24; px++) {
        const d = (px - CX + 1) + (y - CY + 2) * 0.6 - s + 40;
        if (d >= 0 && d < 7 && Math.hypot(px - CX + 1, y - CY + 2) < 24) {
          const i = y * S + px;
          buf[i] = mix(buf[i], WHITE, d > 2 && d < 5 ? 0.6 : 0.3);
        }
      }
  }
  function fx(f) {
    const lv = levelAt(f);
    if (lv > 0.55) {
      const k = Math.round((lv - 0.55) * 14);
      for (const a of [-3.0, -2.5, -0.64, -0.14]) {
        const c = Math.cos(a), s = Math.sin(a);
        part(() => line(81 + c * 20, 27 + s * 20, 81 + c * (22 + k), 27 + s * (22 + k), rgb("#ff7a40"), 2), rgb("#8a1010"));
      }
    }
    twinkle(f, 8, 130, 53, 7);
    twinkle(f, 27, 33, 127, 6);
    twinkle(f, 40, 66, 74, 6, rgb("#ffffff"), rgb("#6a8cb0"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_fire_alarm_box_hi;
},
function(){
const street_mailbox_blue_hi = (() => {
  // 速達青いポスト　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const blue = R("0a1048 12207c 1a32a8 2450d0 326ef0 528eff 86b4ff c8e0ff");
  const steel = R("2a2a42 484a64 6e708a 9a9eb4 c6cadc eef1fb");
  const white = R("9aa0c4 c4cae2 e4e8f6 fbfcff ffffff");
  const iron = R("14121e 23212f 353346 4c4a60 686680");
  const orange = R("9a4404 d06808 f8920c ffbc38 ffe484");
  const paint = (x, y) => (noise(x * 0.5, y * 0.16) - 0.5) * 0.07;

  const post = bake(() => {
    part(() => ell(80, 147, 36, 8, ball(80, 145, 40, 11, iron, 0.2)));
    part(() => tube([[78, 118], [78, 133]], 13, iron.slice(1)));
    part(() => rr(58, 138, 42, 8, 3, grad(58, 138, 66, 147, steel.slice(0, 5).reverse(), 0.5)));
    for (const x of [63, 94]) { ell(x, 142, 2, 2, steel[1]); put(x - 1, 141, steel[5]); }
    part(() => rr(52, 112, 52, 9, 2, grad(52, 112, 60, 122, iron.slice().reverse(), 0.5)));
  });

  const box = bake(() => {
    // 右側面と天面
    part(() => poly([[115, 45], [137, 33], [137, 103], [115, 115]], (x, y) => tone(blue, 0.24 - (y - 33) / 500 + paint(x, y), x, y)));
    part(() => rr(27, 44, 89, 72, 5, (x, y) => tone(blue, 0.62 - (x - 27) / 300 - (y - 44) / 270 + paint(x, y), x, y)));
    path([[30, 47], [30, 111]], blue[6], 2);
    path([[32, 113], [111, 113]], blue[1], 2);
    // 屋根ふた
    part(() => poly([[22, 34], [45, 19], [141, 19], [119, 34]], (x, y) => tone(blue, 0.8 - (x - 22) / 340 + paint(x, y), x, y)));
    part(() => poly([[120, 34], [141, 19], [141, 31], [120, 47]], (x, y) => tone(blue, 0.32, x, y)));
    part(() => rr(22, 33, 98, 15, 5, (x, y) => tone(blue, 0.76 - (y - 33) / 28 - (x - 22) / 420, x, y)));
    path([[26, 35], [114, 35]], blue[7], 1);
    path([[48, 22], [135, 22]], blue[6], 1);
    // 投函口
    for (const x of [33, 75]) {
      part(() => rr(x, 53, 35, 19, 4, grad(x, 53, x + 8, 74, steel.slice().reverse(), 0.6)));
      part(() => rr(x + 4, 61, 27, 7, 3, iron[0]), steel[1]);
      line(x + 7, 66, x + 27, 66, iron[2]);
      part(() => poly([[x + 3, 55], [x + 32, 55], [x + 34, 61], [x + 1, 61]], grad(x, 55, x, 62, steel.slice(2).reverse(), 0.5)), steel[0]);
      line(x + 5, 56, x + 28, 56, WHITE);
    }
    // 白い帯と封筒の絵
    part(() => rr(28, 77, 87, 17, 0, (x, y) => tone(white, 0.92 - (x - 28) / 230 - (y - 77) / 60, x, y)), blue[1]);
    part(() => poly([[115, 78], [136, 66], [136, 80], [115, 93]], white[1]), blue[0]);
    part(() => rr(59, 79, 26, 14, 1, white[4]), blue[2]);
    path([[60, 80], [71, 87], [73, 87], [84, 80]], blue[2], 1);
    path([[60, 92], [68, 85]], blue[3], 1);
    path([[84, 92], [76, 85]], blue[3], 1);
    for (let k = 0; k < 3; k++) {
      line(38 + k * 3, 83 + k * 4, 52, 83 + k * 4, blue[3], 2);
      line(91, 83 + k * 4, 105 - k * 3, 83 + k * 4, blue[3], 2);
    }
    // 取り出し扉
    part(() => rr(40, 98, 64, 13, 3, (x, y) => tone(blue, 0.56 - (x - 40) / 320 - (y - 98) / 80, x, y)), blue[0]);
    path([[43, 99], [100, 99]], blue[6], 1);
    part(() => ell(94, 105, 3.6, 3.6, ball(94, 105, 4.2, 4.2, steel, 0.4)), blue[0]);
    line(94, 104, 94, 107, iron[0]);
    part(() => rr(50, 103, 18, 4, 2, grad(50, 103, 52, 107, orange.slice().reverse(), 0.4)), blue[0]);
    for (const [x, y] of [[32, 98], [110, 98], [32, 108], [110, 108]]) { put(x, y, blue[1]); put(x - 1, y - 1, blue[6]); }
  });

  function scene(f) {
    stamp(post);
    stamp(box);
    sheen(box, (f % 48) * 7 - 40, 18, 0.45, 0, 0, 0.7);
    // 投函口の灯りが左右交互にきらり
    for (const [x, at] of [[33, 4], [75, 28]]) {
      const t = f - at;
      if (t >= 0 && t < 14) {
        const sx = x + 4 + t * 2;
        rr(sx, 63, 5, 3, 1, rgb("#8ad4ff"));
        put(sx + 2, 64, WHITE);
      }
    }
  }
  function fx(f) {
    twinkle(f, 8, 62, 57, 9, rgb("#eaf6ff"), rgb("#2450d0"));
    twinkle(f, 32, 104, 57, 9, rgb("#eaf6ff"), rgb("#2450d0"));
    twinkle(f, 18, 145, 46, 6, rgb("#cfe4ff"), rgb("#1a32a8"));
    twinkle(f, 42, 17, 88, 6, rgb("#cfe4ff"), rgb("#1a32a8"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_mailbox_blue_hi;
},
function(){
const street_parking_pay_hi = (() => {
  // 駐車場の精算機　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const yellow = R("663804 965806 c4800a e8a810 ffcc1e ffe24c fff08e fffbd0");
  const steel = R("2a2a40 484a62 6c6e88 989cb2 c4c8da eef1fb");
  const screenR = R("04163c 083070 0c52a8 1680d8 34b4f4 80dcff d8f8ff");
  const conc = R("58546a 77738a 9894a8 b8b6c6 d6d5e0");
  const paper = R("a8a6c0 d0cfe0 ecedf6 ffffff");
  const sign = R("0c1450 162484 2040b4 2e60e0 5a90ff");
  const paint = (x, y) => (noise(x * 0.8, y * 0.3) - 0.5) * 0.07;

  const machine = bake(() => {
    part(() => poly([[36, 141], [110, 141], [128, 131], [122, 147], [112, 153], [36, 153]], grad(36, 140, 70, 156, conc.slice().reverse(), 0.6)));
    path([[38, 143], [108, 143]], conc[4], 1);
    for (let i = 0; i < 40; i++) put(38 + hash(i, 2) * 70, 145 + hash(2, i) * 7, conc[i % 3]);
    part(() => poly([[108, 42], [128, 31], [128, 133], [108, 143]], (x, y) => tone(yellow, 0.22 - (y - 40) / 700 + paint(x, y), x, y)));
    part(() => rr(40, 40, 70, 103, 6, (x, y) => tone(yellow, 0.66 - (x - 40) / 230 - (y - 40) / 430 + paint(x, y), x, y)));
    path([[43, 44], [43, 137]], yellow[7], 2);
    path([[45, 141], [105, 141]], yellow[1], 2);
    // 上の看板
    part(() => poly([[106, 15], [126, 8], [126, 33], [106, 42]], sign[0]));
    part(() => poly([[44, 15], [60, 8], [126, 8], [106, 15]], sign[3]));
    part(() => rr(44, 14, 62, 29, 4, (x, y) => tone(sign, 0.74 - (y - 14) / 60 - (x - 44) / 300, x, y)));
    path([[47, 17], [102, 17]], sign[4], 1);
    // 車の絵
    part(() => {
      poly([[62, 29], [66, 21], [83, 21], [89, 29]], paper[3]);
      rr(56, 28, 38, 8, 3, paper[3]);
      for (const x of [63, 87]) ell(x, 36, 3.6, 3.6, paper[3]);
    }, sign[0]);
    poly([[65, 28], [68, 23], [74, 23], [74, 28]], sign[1]);
    poly([[77, 23], [82, 23], [86, 28], [77, 28]], sign[1]);
    for (const x of [63, 87]) ell(x, 36, 1.6, 1.6, sign[1]);
    put(58, 31, rgb("#ffd21c")); put(59, 31, rgb("#ffd21c"));
    // 画面の枠
    part(() => rr(48, 48, 54, 33, 4, grad(48, 48, 62, 82, steel.slice(0, 4).reverse(), 0.5)));
    // 操作ボタン
    part(() => rr(48, 85, 54, 17, 4, grad(48, 85, 56, 102, steel.slice(2).reverse(), 0.7)));
    const caps = [["5a0810 a01418 e02c24 ff6a50 ffc0a8", 58], ["06401c 0c7830 1cb04c 4ce078 c0ffd0", 70], ["6c6c88 a0a0ba d0d2e2 eef0fa ffffff", 82]];
    for (const [c, x] of caps) {
      const ramp = R(c);
      part(() => ell(x, 93.5, 4.8, 4.8, ball(x, 93.5, 5.4, 5.4, ramp, 0.4)), steel[0]);
    }
    part(() => rr(90, 89, 8, 10, 2, steel[1]), steel[4]);
    line(93, 91, 93, 96, steel[5], 2);
    // 券の出口
    part(() => rr(52, 106, 46, 8, 3, grad(52, 106, 56, 114, steel.slice().reverse(), 0.5)));
    rr(56, 109, 38, 3, 1, rgb("#12101c"));
    // おつり受け
    part(() => rr(74, 120, 28, 17, 4, grad(74, 120, 84, 138, steel.slice(0, 5), 0.6)));
    part(() => rr(78, 124, 20, 9, 3, steel[0]), steel[4]);
    ell(83, 130, 3, 2, rgb("#d8a020")); put(82, 129, rgb("#fff0a0"));
    part(() => rr(47, 122, 19, 13, 2, (x, y) => tone(yellow, 0.4 - (y - 122) / 60, x, y)), yellow[0]);
    for (let k = 0; k < 4; k++) line(50 + k * 4, 132, 53 + k * 4, 125, rgb("#3a2408"), 2);
  });

  const ticketAt = f => {
    if (f < 8) return 0;
    if (f < 14) return Math.sin((f - 8) / 6 * 2.0) * 19;
    if (f < 36) return 17 + Math.sin((f - 14) / 22 * Math.PI * 4) * 1.2;
    return f < 42 ? 17 * (1 - (f - 35) / 7) : 0;
  };
  function scene(f) {
    stamp(machine);
    const scan = 52 + (f % 24) * 1.1;
    const pulse = 0.5 + 0.5 * Math.sin(f / 24 * TAU);
    rr(52, 52, 46, 25, 2, (x, y) => {
      let t = 0.46 - (y - 52) / 100 + pulse * 0.12 - (x - 52) / 260;
      if (Math.abs(y - scan) < 1.5) t += 0.26;
      return tone(screenR, t, x, y);
    });
    // 画面の表示（料金の目盛り・硬貨・矢印）
    for (let i = 0; i < 3; i++) rr(56, 56 + i * 6, i < ((f / 8) | 0) % 3 + 1 ? 20 - i * 3 : 8, 3, 1, screenR[6]);
    ell(87, 61, 6, 6, screenR[6]);
    ell(87, 61, 3.8, 3.8, screenR[3]);
    line(87, 59, 87, 63, screenR[6], 2);
    const a = (f % 12) < 6 ? 0 : 1;
    poly([[83, 69 + a], [91, 69 + a], [87, 74 + a]], screenR[5]);
    line(53, 53, 66, 53, screenR[5]);
    // 精算券
    const h = Math.round(ticketAt(f));
    if (h > 1) {
      part(() => {
        for (let j = 0; j < h; j++) {
          const w = 15, off = Math.round(Math.sin((j + f) * 0.18) * j / 14);
          for (let i = 0; i <= w * 2; i++) {
            if (j === h - 1 && i % 4 < 2) continue;
            const x = 60 + i + off, y = 111 + j;
            let c = tone(paper, 0.92 - i / 90 - (j < 2 ? 0.4 : 0), x, y);
            if (j > 3 && j % 4 === 0 && j < h - 2 && i > 3 && i < (j % 8 ? 20 : 27)) c = rgb("#6c6a90");
            put(x, y, c);
          }
        }
      });
    }
  }
  function fx(f) {
    const pulse = 0.5 + 0.5 * Math.sin(f / 24 * TAU);
    if (pulse > 0.6) {
      for (const [x, d] of [[35, -1], [134, 1]]) {
        part(() => line(x, 57, x + d * 5, 54, rgb("#6cd0ff"), 2), rgb("#0c52a8"));
        part(() => line(x, 66, x + d * 6, 66, rgb("#6cd0ff"), 2), rgb("#0c52a8"));
        part(() => line(x, 75, x + d * 5, 78, rgb("#6cd0ff"), 2), rgb("#0c52a8"));
      }
    }
    twinkle(f, 13, 37, 111, 6);
    twinkle(f, 30, 134, 24, 7);
    twinkle(f, 42, 31, 30, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_parking_pay_hi;
},
function(){
const street_bulletin_board_hi = (() => {
  // 町内会の掲示板　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const wood = R("2e140c 4e2412 733a18 9a5422 bc7230 da9444 f0b866");
  const cork = R("7a4a20 98622c b47c3a c8944c daac62");
  const tile = R("06281e 0c4430 146444 208658 34a870 62cc90");
  const sheets = [
    { ramp: R("b88a10 e0b41c ffd834 ffe96a fff6b0"), pin: R("5a0810 b01820 f04038 ff9080"), x: 31, y: 62, w: 33, h: 45, ph: 0 },
    { ramp: R("9a9ab8 bcbed4 dcdfee f4f6ff ffffff"), pin: R("08205a 1850b0 3888f0 a0d0ff"), x: 67, y: 58, w: 35, h: 53, ph: 2.1 },
    { ramp: R("b8486c e06c90 ff94b4 ffbcd0 ffe2ea"), pin: R("06401c 108838 30c860 b0ffc0"), x: 105, y: 66, w: 30, h: 43, ph: 4.2 }
  ];
  const grainV = (x, y) => (noise(x * 1.1, y * 0.09) - 0.5) * 0.3;
  const grainH = (x, y) => (noise(x * 0.09, y * 1.1) - 0.5) * 0.3;

  const board = bake(() => {
    for (const x of [28, 126]) {
      part(() => rr(x, 50, 11, 97, 2, (px, py) => tone(wood, 0.52 - (px - x) / 20 + grainV(px, py), px, py)));
      part(() => rr(x - 3, 142, 17, 8, 3, (px, py) => tone(cork, 0.3 - (py - 142) / 24 + (noise(px, py) - 0.5) * 0.3, px, py)));
    }
    part(() => rr(18, 48, 128, 76, 3, (x, y) => tone(wood, 0.6 - (y - 48) / 240 + grainH(x, y), x, y)));
    part(() => rr(26, 55, 112, 61, 0, (x, y) => {
      let t = 0.54 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.45 + (hash(x, y) > 0.9 ? -0.2 : hash(x, y) < 0.08 ? 0.22 : 0);
      if (y < 60 || x < 29) t -= 0.3;
      return tone(cork, t, x, y);
    }), wood[0]);
    path([[20, 50], [143, 50]], wood[6], 1);
    path([[27, 119], [137, 119]], wood[5], 1);
    for (const [x, y] of [[22, 52], [141, 52], [22, 119], [141, 119]]) { ell(x, y, 1.6, 1.6, wood[0]); put(x - 1, y - 1, wood[6]); }
    // 切妻の屋根
    part(() => poly([[28, 47], [82, 20], [136, 47]], (x, y) => tone(wood, 0.34 + grainV(x, y), x, y)));
    part(() => ell(82, 37, 6, 6, ball(82, 37, 7, 7, wood.slice(1), 0.3)), wood[0]);
    for (const s of [-1, 1]) {
      part(() => poly([[82, 11], [82 + s * 70, 43], [82 + s * 70, 52], [82, 21]], (x, y) => {
        const d = Math.abs(x - 82), row = (y - 11 - d * 0.46);
        const seg = ((d + (row > 5 ? 4 : 0)) % 9);
        let t = (s < 0 ? 0.72 : 0.46) - (row % 6) / 22 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.12;
        if (seg < 1.2) t -= 0.24;
        if (row > 4.4 && row < 6) t -= 0.26;
        return tone(tile, t, x, y);
      }), rgb("#04140e"));
      part(() => poly([[82, 21], [82 + s * 70, 52], [82 + s * 68, 56], [82, 26]], grad(82, 19, 82 + s * 30, 60, wood.slice(2).reverse(), 0.5)), wood[0]);
    }
    part(() => rr(76, 8, 13, 10, 4, ball(80, 11, 9, 8, tile.slice(1), 0.3)), rgb("#04140e"));
  });

  function sheet(n, f) {
    const s = sheets[n];
    const wave = Math.sin(f / 24 * TAU + s.ph);
    const c = 4 + Math.round((wave + 1) * 4.2);
    const dx = Math.round(wave * 1.2);
    const x1 = s.x + s.w, y1 = s.y + s.h;
    const face = [[s.x, s.y], [x1, s.y], [x1 + dx, y1 - c], [x1 - c + dx, y1], [s.x + dx, y1]];
    // 紙の影
    poly(face.map(p => [p[0] + 3, p[1] + 3]), cork[0]);
    part(() => poly(face, (x, y) => tone(s.ramp, 0.82 - (x - s.x) / s.w * 0.14 - (y - s.y) / s.h * 0.2 + (noise(x * 1.3, y * 1.3) - 0.5) * 0.08, x, y)), s.ramp[0]);
    part(() => poly([[x1 + dx, y1 - c], [x1 - c + dx, y1], [x1 - c + dx - 1, y1 - c - 1]], grad(x1 - c, y1 - c, x1, y1, s.ramp.slice(0, 4).reverse(), 0.4)), s.ramp[0]);
    const cx = s.x + s.w / 2;
    if (n === 0) {
      ell(cx, s.y + 15, 6, 6, rgb("#ff8a18"));
      ell(cx - 1.5, s.y + 13.5, 3, 3, rgb("#ffb648"));
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        line(cx + Math.cos(a) * 8, s.y + 15 + Math.sin(a) * 8, cx + Math.cos(a) * 10, s.y + 15 + Math.sin(a) * 10, rgb("#f07008"), 2);
      }
      for (let k = 0; k < 3; k++) rr(s.x + 5, s.y + 29 + k * 5, k < 2 ? s.w - 10 : s.w - 19, 2, 0, rgb("#8a6410"));
    } else if (n === 1) {
      rr(s.x + 5, s.y + 10, s.w - 10, 22, 1, rgb("#8cd0ff"));
      poly([[s.x + 5, s.y + 32], [cx - 4, s.y + 20], [cx + 3, s.y + 28], [cx + 7, s.y + 23], [x1 - 6, s.y + 32]], rgb("#2c9848"));
      ell(s.x + 23, s.y + 16, 3, 3, rgb("#ffd21c"));
      for (let k = 0; k < 4; k++) rr(s.x + 5, s.y + 37 + k * 4, k % 2 ? s.w - 15 : s.w - 10, 2, 0, rgb("#6c6c94"));
    } else {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.57;
        ell(cx + Math.cos(a) * 5.5, s.y + 16 + Math.sin(a) * 5.5, 4.2, 4.2, rgb("#ffffff"));
      }
      ell(cx, s.y + 16, 3.2, 3.2, rgb("#ffc414"));
      for (let k = 0; k < 3; k++) rr(s.x + 5, s.y + 29 + k * 4, k < 2 ? s.w - 10 : s.w - 17, 2, 0, rgb("#a83c60"));
    }
    part(() => ell(cx, s.y + 3, 3.6, 3.6, ball(cx, s.y + 3, 4.2, 4.2, s.pin, 0.35)), s.pin[0]);
    put(cx - 1, s.y + 2, WHITE);
  }

  function scene(f) {
    stamp(board);
    for (let n = 0; n < 3; n++) sheet(n, f);
  }
  function fx(f) {
    // そよ風の線
    for (const [at, x, y] of [[2, 12, 28], [20, 134, 28]]) {
      const t = (f - at + 48) % 48;
      if (t < 12) {
        const ox = x + Math.round(t * 0.6);
        part(() => path(bez([ox, y + 3], [ox + 4, y - 5], [ox + 8, y + 6], [ox + 14 - (t > 8 ? 5 : 0), y - 3], 16), rgb("#bfe8ff"), 2), rgb("#3a7cb0"));
      }
    }
    twinkle(f, 10, 140, 22, 7);
    twinkle(f, 30, 24, 26, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_bulletin_board_hi;
},
function(){
const street_flower_planter_hi = (() => {
  // 街路の花壇プランター　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const white = R("72729a 9a9cbc bfc3d8 dde1ee f0f3fb ffffff");
  const soil = R("1e0c0a 3a1c12 58301c 78482a");
  const leaf = R("06301c 0e5028 187034 2a9440 4cb84c 7cd85c b4f07c");
  const petals = {
    red: R("5a0618 900c20 c8182c ee3238 ff6456 ff9c84"),
    yellow: R("9a5a04 d08c08 f4b80c ffd820 ffee60 fffab8"),
    white: R("9a92bc beb8dc dedaf2 f4f2ff ffffff"),
    orange: R("8a2c04 bc4604 e86408 ff8a10 ffae2c ffd470"),
    gold: R("8a4c04 b87004 e09608 fcbc14 ffda3c fff088")
  };
  const face = R("1c0830 34104c 52207a");

  function leafAt(x, y, len, ang, shade) {
    const c = Math.cos(ang), s = Math.sin(ang);
    part(() => ell(x, y, len, len * 0.46, (px, py) => {
      const u = (px - x) * c + (py - y) * s, v = (py - y) * c - (px - x) * s;
      let t = shade + 0.18 * u / len - v / len * 0.5 * (c < 0 ? -1 : 1) - (px - x) / 60;
      if (Math.abs(v) < 0.8) t += 0.22;
      else if (Math.abs(((u - Math.abs(v)) % 4 + 4) % 4) < 1) t -= 0.12;
      return tone(leaf, t, px, py);
    }, ang), leaf[0]);
  }

  const backLeaves = bake(() => {
    for (let i = 0; i < 30; i++) {
      const x = 31 + (i % 15) * 7 + hash(i, 1) * 4, y = 76 + hash(1, i) * 20;
      leafAt(x, y, 10 + hash(i, 2) * 4, -1.57 + (hash(2, i) - 0.5) * 2.4, 0.3);
    }
  });

  const planter = bake(() => {
    for (let i = 0; i < 24; i++) {
      const x = 27 + i * 4.6 + hash(i, 6) * 3, y = 94 + hash(6, i) * 9;
      leafAt(x, y, 9 + hash(i, 7) * 3, (hash(7, i) - 0.5) * 2.6 + (i % 2 ? 0 : Math.PI), 0.55);
    }
    part(() => rr(20, 100, 124, 10, 3, soil[1]));
    for (let i = 0; i < 90; i++) put(22 + hash(i, 9) * 120, 101 + hash(9, i) * 7, soil[i % 2 ? 3 : 0]);
    for (const x of [33, 120]) part(() => rr(x, 144, 16, 8, 2, grad(x, 144, x + 6, 153, white.slice(0, 4).reverse(), 0.5)));
    part(() => poly([[20, 110], [144, 110], [135, 147], [29, 147]], (x, y) => {
      let t = 0.74 - (x - 20) / 320 - (y - 110) / 150 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.09;
      return tone(white, t, x, y);
    }), rgb("#34305c"));
    for (const x of [50, 82, 114]) {
      const d = (x - 82) * 0.07;
      line(x, 117, x - d, 143, white[1], 2);
      line(x + 2, 117, x + 2 - d, 143, white[5]);
    }
    part(() => rr(13, 104, 138, 11, 4, (x, y) => tone(white, 0.94 - (y - 104) / 20 - (x - 13) / 420, x, y)), rgb("#34305c"));
    path([[17, 106], [146, 106]], WHITE, 1);
    path([[28, 117], [135, 117]], white[1], 2);
  });

  function pansy(cx, cy, r, ramp, blotch) {
    const petal = (dx, dy, rx, ry, base) => {
      const x = cx + dx * r, y = cy + dy * r;
      part(() => ell(x, y, rx * r, ry * r, (px, py) => {
        const d = Math.hypot(px - cx, py - cy) / (r * 1.3);
        return tone(ramp, base + d * 0.34 - (px - cx) / (r * 7) - (py - cy) / (r * 9), px, py);
      }), ramp[0]);
    };
    petal(-0.36, -0.52, 0.6, 0.62, 0.26);
    petal(0.38, -0.54, 0.6, 0.62, 0.2);
    petal(-0.62, 0.08, 0.62, 0.56, 0.48);
    petal(0.62, 0.08, 0.62, 0.56, 0.4);
    petal(0, 0.5, 0.82, 0.62, 0.52);
    for (const [dx, dy, rx] of [[-0.42, 0.1, 0.3], [0.42, 0.1, 0.3], [0, 0.42, 0.42]]) ell(cx + dx * r, cy + dy * r, rx * r, rx * r * 0.82, blotch[1]);
    for (let k = -2; k <= 2; k++) line(cx, cy + 1, cx + k * r * 0.24, cy + r * (0.74 - Math.abs(k) * 0.14), blotch[0]);
    ell(cx, cy + 1, 2.6, 2.4, rgb("#ffd21c"));
    put(cx - 1, cy, rgb("#fff6a0"));
  }

  function marigold(cx, cy, r, ramp) {
    for (let k = 0; k < 4; k++) {
      const rad = r * (1 - k * 0.23), y0 = cy - k * 1.3;
      part(() => {
        for (let y = Math.floor(y0 - rad); y <= y0 + rad; y++)
          for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
            const a = Math.atan2(y - y0, x - cx), d = Math.hypot(x - cx, (y - y0) * 1.12);
            const edge = rad * (0.84 + 0.16 * Math.abs(Math.cos(a * (6 - k) + k)));
            if (d > edge) continue;
            let t = 0.24 + k * 0.1 + 0.36 * d / rad - (x - cx + y - y0) / (rad * 5);
            if (Math.abs(Math.sin(a * (6 - k) + k)) > 0.93 && d > rad * 0.4) t -= 0.2;
            put(x, y, tone(ramp, t, x, y));
          }
      }, ramp[0]);
    }
    for (let i = 0; i < 9; i++) put(cx - 3 + hash(i, r) * 6, cy - 7 + hash(r, i) * 5, ramp[i % 2 ? 5 : 1]);
  }

  // [根元x, 花x, 花y, 半径, 種類, 色, 揺れの位相]
  const defs = [
    [46, 41, 53, 14, 0, "red", 0], [84, 82, 38, 15, 0, "white", 1.4], [118, 122, 52, 14, 0, "yellow", 2.6],
    [62, 61, 65, 12, 1, "orange", 3.4], [104, 103, 66, 13, 1, "gold", 4.3], [30, 25, 82, 12, 1, "gold", 5.1],
    [136, 139, 81, 12, 1, "orange", 0.8], [50, 43, 90, 12, 0, "yellow", 2.0], [84, 83, 84, 14, 0, "red", 4.9],
    [118, 121, 90, 12, 0, "white", 3.0]
  ];
  const blooms = defs.map(d => bake(() => {
    if (d[4]) marigold(d[1], d[2], d[3], petals[d[5]]);
    else pansy(d[1], d[2], d[3], petals[d[5]], face);
  }));

  function scene(f) {
    stamp(backLeaves);
    defs.forEach((d, i) => {
      const sway = Math.sin(f / 24 * TAU + d[6]);
      const dx = Math.round(sway * (i < 7 ? 2.6 : 1.6)), dy = Math.round(Math.abs(sway) * 0.8);
      const pts = bez([d[0], 104], [d[0], 90], [d[1], d[2] + 24], [d[1] + dx, d[2] + 6 + dy], 14);
      path(pts.map(p => [p[0] + 1, p[1]]), leaf[0], 3);
      path(pts, leaf[3], 1);
      stamp(blooms[i], dx, dy);
    });
    stamp(planter);
  }
  function fx(f) {
    // ひらひら飛ぶ花びら
    const p = f / 48;
    part(() => ell(20 + Math.sin(p * TAU) * 4, 30 + p * 34, 2.8, 1.8, petals.red[4], p * TAU * 2), petals.red[0]);
    const q = ((f + 24) % 48) / 48;
    part(() => ell(143 + Math.sin(q * TAU) * 3, 32 + q * 32, 2.8, 1.8, petals.gold[4], q * TAU * 2), petals.gold[0]);
    twinkle(f, 6, 108, 30, 6);
    twinkle(f, 22, 54, 34, 6);
    twinkle(f, 36, 142, 118, 5, rgb("#e8f4ff"), rgb("#585890"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_flower_planter_hi;
},
function(){
const street_guard_cone_bar_hi = (() => {
  // 工事のトラバー　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const red = R("4a0812 7c1018 b0181a dc2a1c ff4822 ff7434 ffa668 ffd4a8");
  const refl = R("7c7ca0 aaacc6 d2d6e6 f0f3fb ffffff");
  const yellow = R("7a4c06 a87208 d89c0c fcc416 ffe038 fff190");
  const black = R("0b0a12 16141f 24222f 353244 4a465c 68647c");
  const rubber = R("0e0c16 1a1824 292634 3b374a 524e64 716c84");

  function cone(cx) {
    // 四角いゴム台
    part(() => poly([[cx - 27, 141], [cx - 15, 133], [cx + 27, 133], [cx + 27, 144], [cx + 16, 153], [cx - 27, 153]], rubber[1]), rgb("#08060e"));
    part(() => poly([[cx - 27, 141], [cx - 15, 133], [cx + 27, 133], [cx + 16, 142]], grad(cx - 20, 132, cx + 20, 144, rubber.slice(2).reverse(), 0.6)), rgb("#08060e"));
    path([[cx - 26, 142], [cx + 15, 142]], rubber[4], 1);
    // 円すい本体
    part(() => {
      for (let y = 42; y <= 140; y++) {
        const half = 5.5 + (y - 42) / 98 * 14.5;
        for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
          const u = (x - cx) / (half + 0.6);
          const low = y - (1 - u * u) * -3.6;
          let t = 0.14 + 0.82 * lam(u, -0.22, Math.sqrt(Math.max(0, 1 - u * u)));
          t += (noise(x * 0.8, y * 0.5) - 0.5) * 0.08;
          const band = (low > 70 && low < 86) || (low > 103 && low < 116);
          if (band) put(x, y, tone(refl, t + 0.16 + ((x + y) % 3 === 0 ? 0.08 : 0), x, y));
          else {
            if ((low >= 86 && low < 88) || (low >= 116 && low < 118)) t -= 0.2;
            put(x, y, tone(red, t, x, y));
          }
        }
      }
      ell(cx, 141, 20, 4, (x, y) => tone(red, 0.34 - (x - cx) / 70, x, y));
    });
    part(() => ell(cx, 41, 7, 6, ball(cx, 41, 8, 7, red, 0.35)), red[0]);
  }

  const cones = bake(() => { cone(39); cone(125); });
  const caps = bake(() => {
    for (const x of [39, 125]) {
      part(() => ell(x, 56, 9.5, 11, ball(x, 56, 11, 12.5, rubber.slice(1), 0.3)), rgb("#08060e"));
      part(() => ell(x, 56, 3.6, 3.6, ball(x, 56, 4.4, 4.4, refl, 0.3)), rubber[0]);
    }
  });

  function bar(f) {
    const glint = 4 + (f % 48) * 4;
    part(() => {
      for (let y = 49; y <= 64; y++)
        for (let x = 13; x <= 151; x++) {
          const v = (y - 56.5) / 8;
          const end = x < 20 ? (20 - x) / 8 : x > 144 ? (x - 144) / 8 : 0;
          if (end * end + v * v > 1) continue;
          const t = 0.12 + 0.8 * lam(0, v, Math.sqrt(1 - v * v)) + (noise(x * 0.3, y * 1.4) - 0.5) * 0.08 + (v > 0.7 ? 0.14 : 0);
          const band = ((((x + y * 1.05) % 22) + 22) % 22) < 11;
          let c = band ? tone(yellow, t + 0.1, x, y) : tone(black, t - 0.1, x, y);
          const g = x + y * 0.8 - glint - 30;
          if (g >= 0 && g < 9) c = mix(c, WHITE, g > 2 && g < 7 ? 0.85 : 0.45);
          if (g >= 13 && g < 15) c = mix(c, WHITE, 0.55);
          put(x, y, c);
        }
    });
  }

  function scene(f) {
    stamp(cones);
    bar(f);
    stamp(caps);
    // 上の点滅灯
    for (const [x, at] of [[39, 0], [125, 12]]) {
      const on = (f + at) % 24 < 12;
      part(() => ell(x, 36, 6, 6.6, ball(x, 36, 7, 7.6, on ? R("e04818 ff7a20 ffb438 ffe070 fffbd8") : R("5a1a10 862812 b0400f d05c18 e88830"), 0.35)), rgb("#4a0c08"));
      part(() => rr(x - 7, 40, 14, 5, 2, grad(x - 7, 40, x - 3, 46, rubber.slice(1).reverse(), 0.5)));
      if (on) put(x - 2, 33, WHITE);
    }
  }
  function fx(f) {
    for (const [x, at] of [[39, 0], [125, 12]]) {
      const t = (f + at) % 24;
      if (t < 12) {
        const k = t > 2 && t < 9 ? 2 : 0;
        for (const a of [-2.7, -2.1, -1.04, -0.44]) {
          const c = Math.cos(a), s = Math.sin(a);
          part(() => line(x + c * 11, 36 + s * 11, x + c * (14 + k), 36 + s * (14 + k), rgb("#ffc428"), 2), rgb("#a84808"));
        }
      }
    }
    twinkle(f, 9, 33, 77, 6, rgb("#ffffff"), rgb("#6a6a98"));
    twinkle(f, 29, 130, 108, 6, rgb("#ffffff"), rgb("#6a6a98"));
    twinkle(f, 40, 82, 34, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_guard_cone_bar_hi;
},
function(){
const deco_paper_lantern_red_hi = (() => {
  // 赤い丸提灯　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const paper = R("4e0618 740c1c 9e121e c81c1e e83018 fc4c16 ff6e1a ff9224 ffb436 ffd456 ffec8c fffac8");
  const lacquer = R("050409 0c0912 16111e 241e2e 372f42 5a5066 948aa2");
  const gold = R("6a3c06 9c640c d0921a f4bc30 ffde60 fff6b4");
  const CX = 82, CY = 83, RX = 52, RY = 46;
  const poses = new Map();

  // 灯りの強さごとに一度だけ描く
  function lantern(level) {
    let sp = poses.get(level);
    if (sp) return sp;
    const power = 0.8 + level * 0.075;
    sp = bake(() => {
      part(() => tube([[82, 12], [82, 30]], 2, gold));
      part(() => path(arcPts(82, 17, 6, 6, 0, TAU, 24), gold[3], 2), gold[0]);
      part(() => {
        for (let y = CY - RY; y <= CY + RY; y++)
          for (let x = CX - RX; x <= CX + RX; x++) {
            const u = (x - CX) / (RX + 0.4), v = (y - CY) / (RY + 0.4);
            if (u * u + v * v > 1) continue;
            const glow = Math.max(0, 1 - Math.hypot(u * 1.02, (v - 0.05) * 1.12));
            let t = 0.15 + Math.pow(glow, 1.2) * 0.86 * power - Math.max(0, u * 0.6 + v * 0.5) * 0.12;
            // 竹ひごの段と縦の貼り目
            const bend = y - Math.sqrt(Math.max(0, 1 - u * u)) * 6;
            const rib = ((bend % 8) + 8) % 8;
            if (rib < 1.2) t -= 0.12;
            else if (rib < 2.6) t += 0.07;
            const lon = Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(Math.max(0.02, 1 - v * v)))));
            if (Math.abs(((lon * 4.2) % 1 + 1) % 1 - 0.5) > 0.46) t -= 0.05;
            t += (noise(x * 0.9, y * 0.9) - 0.5) * 0.07;
            put(x, y, tone(paper, t, x, y));
          }
      }, rgb("#300410"));
      path(arcPts(CX, CY, RX - 7, RY - 7, 3.45, 4.2, 20), paper[6], 2);
      path(arcPts(CX, CY, RX - 7, RY - 7, 4.35, 4.5, 6), paper[7], 2);
      // 上下の黒い枠
      for (const [y, w] of [[30, 48], [126, 44]]) {
        const half = w / 2;
        part(() => {
          for (let j = 0; j < 13; j++)
            for (let x = CX - half; x <= CX + half; x++) {
              const u = (x - CX) / (half + 0.6);
              const yy = y + j + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 3 - 1);
              let t = 0.1 + 0.75 * lam(u, -0.2, Math.sqrt(Math.max(0, 1 - u * u)));
              if (u > -0.66 && u < -0.46) t += 0.28;
              const trim = y < 80 ? j === 9 || j === 10 : j === 2 || j === 3;
              put(x, yy, trim ? tone(gold, t + 0.24, x, yy) : tone(lacquer, t, x, yy));
            }
        });
        if (y < 80) part(() => ell(CX, y + 1, half, 4, (x, yy) => tone(lacquer, 0.56 - (x - CX) / 80, x, yy)));
      }
      // 房
      part(() => tube([[82, 140], [82, 144]], 1.6, gold));
      part(() => poly([[76, 146], [88, 146], [93, 153], [88, 151], [85, 154], [82, 151], [79, 154], [76, 151], [71, 153]], (x, y) => {
        const s = (x - 71) % 4;
        return tone(paper, 0.44 - (x - 82) / 70 + (s === 0 ? -0.18 : s === 1 ? 0.14 : 0), x, y);
      }), paper[0]);
      part(() => ell(82, 145, 5.6, 4.4, ball(82, 145, 7, 5.6, gold, 0.4)), gold[0]);
    });
    poses.set(level, sp);
    return sp;
  }

  const angAt = f => Math.sin(f / 48 * TAU) * 0.072;
  const levelAt = f => Math.round(2 + 2 * Math.sin(f / 24 * TAU) * 0.9 + 0.3 * Math.sin(f / 8 * TAU));
  function scene(f) {
    swing(lantern(Math.max(0, Math.min(4, levelAt(f)))), 82, 12, angAt(f), 0, -2);
  }
  function fx(f) {
    const a = angAt(f), lv = levelAt(f);
    const cx = 82 - Math.sin(a) * 71, cy = 10 + Math.cos(a) * 71;
    // 灯りがふくらむ光の筋
    if (lv >= 2) {
      const k = lv - 2;
      for (const d of [-0.5, 0, 0.5, Math.PI - 0.5, Math.PI, Math.PI + 0.5]) {
        const c = Math.cos(d), s = Math.sin(d);
        part(() => line(cx + c * 57, cy + s * 52, cx + c * (60 + k), cy + s * (55 + k), rgb("#ffb436"), 2), rgb("#b8400c"));
      }
    }
    for (const [x, at] of [[38, 0], [126, 24]]) {
      const p = ((f + at) % 48) / 48;
      star(x + Math.sin(p * TAU * 2) * 4, 62 - p * 40, 1 + Math.sin(p * Math.PI) * 3, rgb("#ffd456"), rgb("#c0500c"));
    }
    twinkle(f, 12, 134, 130, 7);
    twinkle(f, 34, 27, 122, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_lantern_red_hi;
},
function(){
const deco_paper_crane_hi = (() => {
  // 赤い折り鶴　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const red = R("380418 5a0820 860c24 b01226 d81c28 f0342c ff5a3c ff8a5c ffbc8c");
  const gold = R("a86a14 e0a830 ffd864 fff4b8");
  const ink = rgb("#2e0214");

  // 和紙の折り面。base は面の明るさ、光は左上から
  function facet(pts, base, fleck = true) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const ax = pts[0][0], ay = pts[0][1];
    part(() => poly(pts, (x, y) => {
      let t = base + 0.14 - ((x - x0) / (x1 - x0 + 1) * 0.12 + (y - y0) / (y1 - y0 + 1) * 0.16);
      // 繊維は折り面の先端からの位置で決めるので羽ばたいても崩れない
      const u = x - ax, v = y - ay;
      t += (noise(u * 0.55 + v * 0.2, v * 0.55 - u * 0.2) - 0.5) * 0.12;
      if (hash(u, v) > 0.95) t += 0.08;
      // 麻の葉ふうの地紋
      if (((u + v * 2) % 17 + 17) % 17 === 0 && ((u - v * 2) % 6 + 6) % 6 < 3) t += 0.09;
      if (fleck && hash(u + 91, v - 37) > 0.988) return gold[hash(v, u) > 0.5 ? 2 : 1];
      return tone(red, t, x, y);
    }), ink);
  }
  const crease = (a, b, c = red[7], w = 1) => line(a[0], a[1], b[0], b[1], c, w);

  function scene(f) {
    const beat = Math.sin(f / 24 * TAU);
    const lag = Math.sin(f / 24 * TAU - 0.5);
    const bob = Math.round(-lag * 2.4);
    const P = (x, y) => [x, y + bob];

    // 奥の羽
    const far = P(55 - beat * 4, 36 + beat * 9);
    facet([far, P(62, 98), P(84, 100)], 0.3);
    facet([far, P(84, 100), P(98, 96)], 0.14);
    crease(far, P(84, 100), red[5]);

    // 首と頭
    const neck = P(26, 46 - lag * 1.5);
    facet([neck, P(72, 102), P(68, 118)], 0.36);
    facet([neck, P(56, 90), P(72, 102)], 0.66);
    crease(neck, P(72, 102));
    const beak = [neck[0] - 16, neck[1] + 17];
    facet([[neck[0] - 2, neck[1] - 2], [neck[0] + 8, neck[1] + 11], beak], 0.44, false);
    facet([[neck[0] - 2, neck[1] - 2], [neck[0] - 9, neck[1] + 3], beak], 0.74, false);
    crease([neck[0] - 1, neck[1] - 1], beak);

    // 尾
    const tail = P(150, 40 - lag * 1.5);
    facet([tail, P(92, 102), P(96, 120)], 0.3);
    facet([tail, P(108, 90), P(96, 120)], 0.5);
    facet([tail, P(108, 90), P(92, 102)], 0.62);
    crease(tail, P(96, 119), red[6]);

    // 胴
    facet([P(58, 96), P(82, 102), P(82, 146)], 0.6);
    facet([P(82, 102), P(110, 96), P(82, 146)], 0.28);
    facet([P(58, 96), P(70, 114), P(82, 146)], 0.46);
    facet([P(110, 96), P(98, 115), P(82, 146)], 0.14);
    crease(P(82, 103), P(82, 144));
    crease(P(60, 97), P(81, 145), red[6]);

    // 手前の羽
    const tip = P(98 + beat * 6, 24 + beat * 13);
    const mid = P(82, 112);
    facet([tip, P(60, 100), mid], 0.68);
    facet([tip, mid, P(108, 98)], 0.42);
    facet([P(60, 100), mid, P(82, 104)], 0.54, false);
    crease(tip, mid, red[8]);
    crease(tip, P(61, 99), red[7]);
    crease([tip[0] + 1, tip[1] + 3], P(106, 97), red[5]);
  }
  function fx(f) {
    const beat = Math.sin(f / 24 * TAU);
    // 羽ばたきの風
    if (beat < 0.2) {
      for (const [x, y] of [[124, 52], [40, 24]]) {
        const d = Math.round((1 - beat) * 3);
        part(() => path(bez([x - d, y + 3 + d * 2], [x + 4, y - 6 + d * 2], [x + 13 + d, y - 6 + d * 2], [x + 16 + d, y + 2 + d * 2], 16), rgb("#ffe4c4"), 2), rgb("#c0684c"));
      }
    }
    twinkle(f, 4, 130, 104, 8);
    twinkle(f, 20, 34, 116, 7);
    twinkle(f, 34, 124, 24, 6);
    twinkle(f, 42, 134, 135, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_crane_hi;
},
function(){
const deco_mini_flag_garland_hi = (() => {
  // 三角フラッグ飾り　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const cord = R("8a84a8 b4b0cc dcdaec ffffff");
  const flags = [
    { t: 0.11, ramp: R("58081c 8c0e22 bc1828 e42c30 ff5444 ff8c70 ffc0a8"), mark: "dot" },
    { t: 0.305, ramp: R("8a5004 bc7c06 e8a80c ffcc1c ffe448 fff490 fffcd0"), mark: "stripe" },
    { t: 0.5, ramp: R("0c1c60 143094 1e50c4 2c74ee 4c9cff 88c4ff c8e8ff"), mark: "diamond" },
    { t: 0.695, ramp: R("06381c 0c5828 147c34 24a440 48cc50 88e874 ccffb0"), mark: "chevron" },
    { t: 0.89, ramp: R("6c1048 9c1c64 cc3084 f04ca0 ff78bc ffa8d4 ffd8ec"), mark: "heart" }
  ];
  const A = [19, 30], B = [145, 30];

  function onString(t, sag) {
    return [A[0] + (B[0] - A[0]) * t, A[1] + 4 * t * (1 - t) * sag + (B[1] - A[1]) * t];
  }

  function flag(n, f, sag) {
    const fl = flags[n], H = 66, W = 14;
    const [ax, ay] = onString(fl.t, sag);
    const slope = (1 - 2 * fl.t) * 4 * sag / (B[0] - A[0]);
    const phase = f / 24 * TAU + n * 1.25;
    part(() => {
      for (let j = 0; j <= H; j++) {
        const v = j / H;
        const wave = Math.sin(phase - v * 3.4);
        const cx = ax + wave * 5.2 * v;
        const half = W * (1 - v) + 0.6;
        const lean = slope * (1 - v * 0.85);
        for (let d = -Math.round(half); d <= Math.round(half); d++) {
          const x = Math.round(cx) + d, y = Math.round(ay + j + lean * d + 2);
          const u = d / half;
          // 波の傾きで明暗がつく
          let t = 0.52 + 0.24 * Math.cos(phase - v * 3.4 + u * 1.3) - u * 0.1 - v * 0.04;
          if (d === -Math.round(half) || d === -Math.round(half) + 1) t += 0.22;
          if ((d + j) % 3 === 0) t -= 0.035;
          let mark = false;
          const mx = d, my = j - 8;
          if (fl.mark === "dot") {
            const row = Math.floor(my / 10), ox = ((mx + (row & 1) * 5) % 10 + 10) % 10 - 5, oy = ((my % 10) + 10) % 10 - 5;
            mark = my >= 0 && ox * ox + oy * oy <= 5;
          } else if (fl.mark === "stripe") mark = my >= 0 && ((mx + my) % 12 + 12) % 12 < 4;
          else if (fl.mark === "diamond") mark = my >= 0 && Math.abs(((mx % 12) + 12) % 12 - 6) + Math.abs(my % 14 - 7) < 4;
          else if (fl.mark === "chevron") mark = my >= 0 && (my + Math.abs(mx)) % 13 < 4;
          else {
            const hx = mx, hy = j - 20;
            mark = Math.hypot(Math.abs(hx) - 3.4, hy + 1) < 4.2 || (hy >= 0 && hy < 9 && Math.abs(hx) < 8 - hy);
          }
          let c;
          if (j < 5) c = tone(fl.ramp, t - 0.2 + (j === 0 ? 0.3 : 0), x, y);
          else if (mark) c = tone(cord, t + 0.22, x, y);
          else c = tone(fl.ramp, t, x, y);
          if (j === 3 && ((d % 4) + 4) % 4 < 2) c = cord[2];
          put(x, y, c);
        }
      }
    }, fl.ramp[0]);
  }

  function scene(f) {
    const sag = 34 + Math.sin(f / 24 * TAU) * 2.2;
    for (let n = 0; n < flags.length; n++) flag(n, f, sag);
    const pts = [];
    for (let i = 0; i <= 56; i++) pts.push(onString(i / 56, sag));
    part(() => tube(pts, 2.2, cord, 2.2, (x, y) => ((x + y) % 5 === 0 ? -0.3 : 0.06)), rgb("#484264"));
    // 両端の留め玉と垂れ紐
    for (const [x, y, s] of [[A[0], A[1], -1], [B[0], B[1], 1]]) {
      const sw = Math.sin(f / 24 * TAU + s) * 2;
      part(() => tube(bez([x, y], [x + s * 5, y + 8], [x + sw, y + 14], [x + s * 3 + sw, y + 24], 14), 1.4, cord), rgb("#484264"));
      part(() => tube(bez([x, y], [x - s * 1, y + 8], [x - s * 4 + sw, y + 10], [x - s * 4 + sw, y + 18], 12), 1.4, cord), rgb("#484264"));
      part(() => ell(x, y, 6.4, 6.4, ball(x, y, 7.4, 7.4, flags[s < 0 ? 0 : 4].ramp, 0.35)), flags[s < 0 ? 0 : 4].ramp[0]);
      put(x - 2, y - 2, WHITE);
    }
  }
  function fx(f) {
    // 紙ふぶき
    for (let i = 0; i < 9; i++) {
      const p = ((f + i * 16 + (i % 3) * 5) % 48) / 48;
      const x = 24 + i * 14 + Math.sin(p * TAU * 2 + i) * 4;
      const y = 114 + p * 30 + (i % 3) * 5;
      const turn = Math.abs(Math.cos(p * TAU * 3 + i));
      const fl = flags[(i * 2) % 5];
      if (p < 0.92) part(() => rr(x - 2, y, 2 + Math.round(turn * 3), 3, 0, fl.ramp[turn > 0.6 ? 4 : 3]), fl.ramp[0]);
    }
    twinkle(f, 3, 54, 24, 7);
    twinkle(f, 19, 112, 26, 7);
    twinkle(f, 35, 82, 36, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_mini_flag_garland_hi;
},
function(){
const deco_glass_terarium_hi = (() => {
  // 丸ガラスの苔玉鉢　12fps・48コマ
  const S = 164, N = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N);
  const pool = [], memo = new Map();
  let buf = main, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    let c = memo.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, c);
    }
    return c;
  }
  // 暗い順の色の階段
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#241428"), WHITE = rgb("#ffffff");
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(ramp, t, x, y, d = 0.7) {
    const n = ramp.length;
    const i = Math.floor(t * n + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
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
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > S - 3 || y > S - 3) return;
    buf[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  const val = (c, x, y) => typeof c === "function" ? c(x, y) : c;

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function poly(p, c) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) put(x, y, val(c, x, y));
    }
  }
  function ell(cx, cy, rx, ry, c, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), m = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, val(c, x, y));
      }
    }
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i - 0.5, i + 0.5 - (w - r), 0), dy = Math.max(r - j - 0.5, j + 0.5 - (h - r), 0);
        if (dx * dx + dy * dy <= r * r) put(x + i, y + j, val(c, x + i, y + j));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (w - 1) / 2;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n - h), y = Math.round(y0 + (y1 - y0) * i / n - h);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, val(c, x + a, y + b));
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function bez(a, b, c, d, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arcPts(cx, cy, rx, ry, a0, a1, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return out;
  }
  // 左上手前からの光
  function lam(nx, ny, nz) { const v = -0.48 * nx - 0.6 * ny + 0.64 * nz; return v > 0 ? v : 0; }
  function ball(cx, cy, rx, ry, ramp, spec = 0.3) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, q = u * u + v * v;
      const z = Math.sqrt(Math.max(0, 1 - q));
      let t = 0.08 + 0.86 * lam(u, v, z);
      if (-0.28 * u - 0.36 * v + 0.89 * z > 0.955) t += spec;
      if (u + v > 0.7 && q > 0.66) t += 0.13;
      return tone(ramp, t, x, y);
    };
  }
  function grad(ax, ay, bx, by, ramp, d) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(ramp, ((x - ax) * dx + (y - ay) * dy) / L, x, y, d);
  }
  const tq = new Float32Array(N), tnx = new Float32Array(N), tny = new Float32Array(N);
  // 丸い管（ケーブル・支柱など）
  function tube(p, r0, ramp, r1 = r0, tex) {
    const hit = [], n = p.length - 1;
    for (let s = 0; s < n; s++) {
      const ax = p[s][0], ay = p[s][1], dx = p[s + 1][0] - ax, dy = p[s + 1][1] - ay;
      const ra = r0 + (r1 - r0) * s / n, rb = r0 + (r1 - r0) * (s + 1) / n, m = Math.max(ra, rb) + 1;
      const L = dx * dx + dy * dy || 1;
      for (let y = Math.max(2, Math.floor(Math.min(ay, ay + dy) - m)); y <= Math.min(S - 3, Math.max(ay, ay + dy) + m); y++) {
        for (let x = Math.max(2, Math.floor(Math.min(ax, ax + dx) - m)); x <= Math.min(S - 3, Math.max(ax, ax + dx) + m); x++) {
          let k = ((x - ax) * dx + (y - ay) * dy) / L;
          k = k < 0 ? 0 : k > 1 ? 1 : k;
          const w = ra + (rb - ra) * k + 0.3, ex = (x - ax - dx * k) / w, ey = (y - ay - dy * k) / w, d = ex * ex + ey * ey;
          if (d > 1) continue;
          const i = y * S + x, q = 2 - d;
          if (!tq[i]) hit.push(i);
          if (q > tq[i]) { tq[i] = q; tnx[i] = ex; tny[i] = ey; }
        }
      }
    }
    for (const i of hit) {
      const x = i % S, y = (i / S) | 0, nx = tnx[i], ny = tny[i];
      let t = 0.12 + 0.86 * lam(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)));
      if (nx * 0.5 + ny > 0.64) t += 0.14;
      if (tex) t += tex(x, y);
      put(x, y, tone(ramp, t, x, y));
      tq[i] = 0;
    }
  }
  // 部品ごとに輪郭を付けて重ねる
  function part(draw, ink = INK) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const tmp = pool.pop() || new Uint32Array(N);
    buf = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    buf = prev;
    if (bx1 >= bx0) {
      const e = ink ? 1 : 0;
      for (let y = by0 - e; y <= by1 + e; y++) {
        for (let x = bx0 - e, i = y * S + x; x <= bx1 + e; x++, i++) {
          if (tmp[i]) buf[i] = tmp[i];
          else if (ink && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = ink;
        }
      }
      for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
      bx0 = Math.min(sx0, bx0 - e); by0 = Math.min(sy0, by0 - e);
      bx1 = Math.max(sx1, bx1 + e); by1 = Math.max(sy1, by1 + e);
    } else {
      bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    }
    pool.push(tmp);
  }
  // 動かない部品は一度だけ描いて使い回す
  function bake(draw) {
    const prev = buf, sx0 = bx0, sy0 = by0, sx1 = bx1, sy1 = by1;
    const map = new Uint32Array(N);
    buf = map; bx0 = by0 = S; bx1 = by1 = 0;
    draw();
    const idx = [], col = [];
    for (let i = 0; i < N; i++) if (map[i]) { idx.push(i); col.push(map[i]); }
    const sp = { map, idx: Int32Array.from(idx), col: Uint32Array.from(col), x0: bx0, y0: by0, x1: bx1, y1: by1 };
    buf = prev; bx0 = sx0; by0 = sy0; bx1 = sx1; by1 = sy1;
    return sp;
  }
  function grow(x0, y0, x1, y1) {
    bx0 = Math.max(1, Math.min(bx0, x0)); by0 = Math.max(1, Math.min(by0, y0));
    bx1 = Math.min(S - 2, Math.max(bx1, x1)); by1 = Math.min(S - 2, Math.max(by1, y1));
  }
  function stamp(sp, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const d = dy * S + dx;
    for (let k = 0; k < sp.idx.length; k++) {
      const j = sp.idx[k] + d;
      if (j >= 0 && j < N) buf[j] = sp.col[k];
    }
    grow(sp.x0 + dx, sp.y0 + dy, sp.x1 + dx, sp.y1 + dy);
  }
  // (cx,cy) を支点に傾けて貼る
  function swing(sp, cx, cy, ang, dx = 0, dy = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const [x, y] of [[sp.x0, sp.y0], [sp.x1, sp.y0], [sp.x0, sp.y1], [sp.x1, sp.y1]]) {
      const X = cx + (x - cx) * ca - (y - cy) * sa + dx, Y = cy + (x - cx) * sa + (y - cy) * ca + dy;
      a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y);
    }
    a = Math.max(2, Math.floor(a)); b = Math.max(2, Math.floor(b)); c = Math.min(S - 3, Math.ceil(c)); d = Math.min(S - 3, Math.ceil(d));
    for (let y = b; y <= d; y++) {
      for (let x = a; x <= c; x++) {
        const px = x - dx - cx, py = y - dy - cy;
        const u = Math.round(cx + px * ca + py * sa), v = Math.round(cy - px * sa + py * ca);
        if (u < 0 || v < 0 || u >= S || v >= S) continue;
        const col = sp.map[v * S + u];
        if (col) buf[y * S + x] = col;
      }
    }
    grow(a, b, c, d);
  }
  // 斜めに走る艶の帯
  function sheen(sp, pos, w, k, dx = 0, dy = 0, slope = 0.6) {
    const d = Math.round(dy) * S + Math.round(dx);
    for (let i = 0; i < sp.idx.length; i++) {
      const j = sp.idx[i] + d, q = (j % S) + ((j / S) | 0) * slope - pos;
      if (q < 0 || q >= w) continue;
      const c = sp.col[i];
      if ((c & 255) + (c >> 8 & 255) + (c >> 16 & 255) < 150) continue;
      buf[j] = mix(c, WHITE, q > w * 0.3 && q < w * 0.7 ? k : k * 0.5);
    }
  }
  function star(x, y, r, c = rgb("#fff3a8"), ink = rgb("#b06a18")) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { put(x + i, y, c); put(x, y + i, c); }
      if (r > 2) { put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); }
      put(x, y, WHITE);
    }, ink);
  }
  function twinkle(f, at, x, y, r, c, ink) {
    const t = (f - at + 48) % 48;
    if (t < 12) star(x, y, r * Math.sin((t + 0.5) / 12 * Math.PI), c, ink);
  }
  // 右下側の外周だけ輪郭を太らせる
  function weight() {
    for (let y = S - 2; y > 0; y--)
      for (let x = S - 2, i = y * S + x; x > 0; x--, i--)
        if (!main[i] && (main[i - 1] || main[i - S])) main[i] = INK;
  }
  const TAU = Math.PI * 2;

  const air = R("a2cce2 b6dcee cae9f6 ddf3fb eefbff");
  const glass = R("2c6c98 4c94bc 7cbcdc b4e0f4 e8fbff ffffff");
  const moss = R("0a2c12 14481a 236424 37842c 56a434 7cc440 a8de54 d6f488");
  const stone = R("76728c 9c98b0 c4c2d4 e6e6f0 ffffff");
  const soil = R("1c0a08 341810 50281a 6e3c24 8c5434");
  const leaf = R("08341c 10542a 1c7a34 30a03e 54c44a 88e060 c8fa94");
  const wood = R("2e140c 4e2412 733a18 9a5422 bc7230 da9444 f0b866");
  const CX = 82, CY = 87, RAD = 61;
  const inGlass = (x, y, r) => Math.hypot(x - CX, y - CY) <= r && y >= 33;

  // ふわふわの苔の丸み
  function tuft(cx, cy, rx, ry) {
    part(() => {
      for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++)
        for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const fuzz = (noise(x * 0.75, y * 0.75) - 0.5) * 0.42;
          if (u * u + v * v > 1 + fuzz || !inGlass(x, y, RAD - 4)) continue;
          const grain = noise(x * 0.62, y * 0.62) - noise(x * 0.62 - 0.5, y * 0.62 - 0.6);
          let t = 0.14 + 0.62 * lam(u * 0.9, v * 0.9, Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)))) + grain * 0.62;
          if (hash(x, y) > 0.95) t += 0.22;
          put(x, y, tone(moss, t, x, y));
        }
    }, moss[0]);
  }
  function pebble(x, y, rx, ry) {
    part(() => ell(x, y, rx, ry, ball(x, y, rx + 1, ry + 1, stone, 0.35)), rgb("#4a4460"));
  }

  const back = bake(() => {
    // 木の受け台
    part(() => ell(CX, 148, 43, 8.5, (x, y) => tone(wood, 0.24 - (x - CX) / 150 + (noise(x * 0.1, y * 1.3) - 0.5) * 0.2, x, y)));
    part(() => ell(CX, 144, 43, 8, (x, y) => {
      const d = Math.hypot((x - CX) / 43, (y - 144) / 8);
      return tone(wood, 0.72 - (x - CX) / 170 + (Math.sin(d * 22 + noise(x * 0.2, y * 0.6) * 3) > 0.7 ? -0.18 : 0), x, y);
    }));
    part(() => {
      for (let y = 33; y <= CY + RAD; y++)
        for (let x = CX - RAD; x <= CX + RAD; x++) {
          if (!inGlass(x, y, RAD)) continue;
          const d = Math.hypot(x - CX, y - CY) / RAD;
          put(x, y, tone(air, 0.9 - d * d * 0.55 - (x - CX + y - CY) / 420, x, y));
        }
    }, glass[0]);
    path(arcPts(CX, 33, 33, 8, Math.PI, TAU, 40), glass[1], 2);
  });

  const ground = bake(() => {
    // 土と白い小石の層
    part(() => {
      for (let y = 112; y <= 144; y++)
        for (let x = 24; x <= 140; x++) {
          if (!inGlass(x, y, RAD - 3) || y < 114 + Math.sin(x * 0.09) * 3) continue;
          put(x, y, tone(soil, 0.56 - (y - 114) / 70 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.6, x, y));
        }
    }, soil[0]);
    for (let i = 0; i < 46; i++) {
      const x = 40 + hash(i, 21) * 84, y = 130 + hash(21, i) * 13;
      if (inGlass(x, y, RAD - 8)) pebble(x, y, 3 + hash(i, 5) * 2.6, 2.2 + hash(5, i) * 1.6);
    }
    tuft(46, 112, 18, 13);
    tuft(116, 111, 19, 14);
    tuft(66, 118, 22, 13);
    tuft(98, 119, 23, 13);
    tuft(33, 121, 11, 10);
    tuft(131, 120, 10, 10);
    tuft(82, 108, 17, 14);
    pebble(52, 123, 8, 5.4);
    pebble(64, 127, 5, 3.6);
    pebble(114, 124, 7, 5);
  });

  function blade(x, y, len, ang, wid) {
    const cx = x + Math.cos(ang) * len, cy = y + Math.sin(ang) * len, c = Math.cos(ang), s = Math.sin(ang);
    part(() => ell(cx, cy, len, wid, (px, py) => {
      const u = (px - cx) * c + (py - cy) * s, v = (py - cy) * c - (px - cx) * s;
      let t = 0.54 - (px - cx) / (len * 4) - (py - cy) / (len * 2.6) + 0.1 * u / len;
      if (Math.abs(v - u * u / (len * 6)) < 0.8 && u < len * 0.6) t += 0.26;
      else if (((u - Math.abs(v) * 1.4) % 5 + 5) % 5 < 1) t -= 0.11;
      return tone(leaf, t, px, py);
    }, ang), leaf[0]);
    ell(cx - len * 0.3, cy - wid * 0.45, 2, 1.2, leaf[6], ang);
  }

  function plant(f) {
    const s = Math.sin(f / 24 * TAU), s2 = Math.sin(f / 24 * TAU - 0.9);
    const stem = bez([86, 106], [92, 88], [76, 76], [83 + s * 2.4, 56], 24);
    part(() => tube(stem, 2.6, leaf.slice(1), 1.6), leaf[0]);
    const n1 = stem[8], n2 = stem[15], top = stem[24];
    blade(n1[0], n1[1], 14, -2.86 + s2 * 0.07, 8);
    blade(n1[0], n1[1] - 1, 13, -0.3 - s2 * 0.07, 7.4);
    blade(n2[0], n2[1], 12.5, -2.55 + s * 0.08, 7);
    blade(n2[0], n2[1], 13, -0.6 - s * 0.08, 7.6);
    blade(top[0], top[1] + 1, 9, -2.2 + s * 0.1, 5.6);
    blade(top[0], top[1] + 1, 10, -0.95 + s * 0.1, 6);
    // 小さな新芽
    for (const [a, l] of [[-2.2, 16], [-1.75, 21], [-1.25, 17]]) {
      const tip = [47 + Math.cos(a) * l + s2 * 1.6, 107 + Math.sin(a) * l];
      part(() => tube(bez([47, 108], [46, 100], [tip[0], tip[1] + 6], tip, 10), 1.2, leaf.slice(2)), leaf[0]);
      part(() => ell(tip[0], tip[1], 3.8, 3.2, ball(tip[0], tip[1], 4.6, 4, leaf.slice(2), 0.3)), leaf[0]);
    }
  }

  function dew(x, y, r) {
    part(() => ell(x, y, r, r + 0.6, ball(x, y, r + 1, r + 1.6, glass.slice(1), 0.4)), glass[0]);
    put(x - 1, y - 1, WHITE);
  }

  const front = bake(() => {
    // 手前のガラスの反射
    path(arcPts(CX, CY, RAD - 7, RAD - 7, 3.35, 4.35, 44), WHITE, 4);
    path(arcPts(CX, CY, RAD - 7, RAD - 7, 4.48, 4.62, 8), WHITE, 3);
    path(arcPts(CX, CY, RAD - 12, RAD - 12, 3.5, 3.9, 20), glass[4], 1);
    path(arcPts(CX, CY, RAD - 6, RAD - 6, 0.34, 0.9, 30), glass[4], 2);
    path(arcPts(CX, CY, RAD - 1, RAD - 1, -0.9, 0.7, 40), glass[2], 2);
    path(arcPts(CX, CY, RAD - 1, RAD - 1, 2.3, 3.9, 40), glass[3], 2);
    // 口の縁
    part(() => path(arcPts(CX, 33, 33, 8, 0, Math.PI, 40), glass[3], 4), glass[0]);
    path(arcPts(CX, 32, 32, 7, 0.4, 2.4, 30), glass[5], 1);
    for (const x of [49, 115]) part(() => ell(x, 33, 3.4, 3, ball(x, 33, 4, 3.6, glass.slice(1), 0.4)), glass[0]);
  });

  function scene(f) {
    stamp(back);
    plant(f);
    stamp(ground);
    stamp(front);
    dew(126, 74, 2.6);
    dew(121, 87, 1.8);
    dew(38, 100, 2.2);
    // しずくがゆっくり伝い落ちる
    const p = (f % 48) / 48;
    const a = -0.72 + p * 0.95;
    dew(CX + Math.cos(a) * (RAD - 9), CY + Math.sin(a) * (RAD - 9), 0.8 + 2.4 * Math.sin(p * Math.PI));
  }
  function fx(f) {
    twinkle(f, 2, 48, 57, 8, rgb("#ffffff"), rgb("#2c6c98"));
    twinkle(f, 14, 126, 74, 6, rgb("#e8fbff"), rgb("#2c6c98"));
    twinkle(f, 26, 103, 101, 5, rgb("#e8fbff"), rgb("#236424"));
    twinkle(f, 38, 58, 104, 5, rgb("#e8fbff"), rgb("#236424"));
    twinkle(f, 32, 134, 36, 7);
    twinkle(f, 8, 26, 34, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); buf = main;
    scene(f);
    weight();
    fx(f);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_glass_terarium_hi;
}
]);
