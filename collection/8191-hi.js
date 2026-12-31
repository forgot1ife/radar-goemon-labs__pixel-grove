window.pixelBatch("8191-hi",[
function(){
const japanese_yomogi_herb_tea_hi = (() => {
  // 若草色が澄み渡る香り豊かな蓬茶杯　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const CLAY = "5c4634 8a7058 b29c7e d4c2a2 ece0c4 fffaea";
  const TEA = "1c3c04 3c6408 669414 92bc24 bcd840 e4f480 fbffc8";
  const COASTER = "200e06 3c1c0a 5c2e10 824618 aa6426 cc8a40";
  const LEAF = "0c3418 1a5a24 2e8430 54ac34 88d044 c8f07c";
  function mugwort(x, y, a, s) {
    // 切れ込みのある蓬の葉
    const ca = Math.cos(a), sa = Math.sin(a);
    const R = (u, v) => [x + (u * ca - v * sa) * s, y + (u * sa + v * ca) * s];
    part(() => {
      const shape = [[0, -2], [8, -4], [10, -13], [15, -6], [21, -12], [23, -4], [34, -1], [24, 3], [22, 12], [16, 6], [11, 13], [8, 4], [0, 2]];
      poly(shape.map(q => R(q[0], q[1])), LEAF, { t: 0.55, g: 0.55, bv: 2, tex: TX.leaf });
      line([R(0, 0), R(16, 0), R(31, -1)], "#dcfaa0", 1);
      for (const v of [[9, -10], [20, -9], [11, 10], [20, 9]]) line([R(v[1] < 0 ? v[0] + 1 : v[0] - 1, 0), R(v[0] + 1, v[1])], "#a8e060", 1);
    }, "#062410");
  }
  function scene(f, p) {
    still("coaster", () => {
      ell(82, 137, 66, 17, COASTER, { tex: TX.wood });
      area(16, 120, 148, 154, COASTER, (x, y) => {
        const u = (x - 82) / 62, v = (y - 135) / 14, r = Math.sqrt(u * u + v * v);
        if (r > 1) return null;
        return 0.66 - u * 0.18 - v * 0.14 + (Math.sin(r * 22 + noise(x * 0.07, y * 0.2) * 3) > 0.72 ? -0.18 : 0);
      }, TX.soft);
    }, "#140804");
    still("cup", () => {
      area(34, 66, 130, 143, CLAY, (x, y) => {
        const q = (y - 68) / 68;
        const w = 46 - 3 * q - Math.pow(Math.max(0, (q - 0.72) / 0.28), 2) * 9;
        const u = (x - 82) / w;
        const bottom = 135 + 6 * Math.sqrt(Math.max(0, 1 - u * u));
        if (Math.abs(u) > 1 || y < 68 || y > bottom) return null;
        let t = 0.68 - u * 0.34 - Math.pow(Math.abs(u), 6) * 0.2 + (Math.abs(u + 0.6) < 0.07 ? 0.22 : 0);
        // 胴の釉薬の帯と高台まわりの素地
        const g1 = 101 + 6 * Math.sqrt(Math.max(0, 1 - u * u)) + noise(x * 0.12, 2) * 2;
        if (y > g1 && y < g1 + 5) t -= 0.3;
        if (y > g1 + 8 && y < g1 + 10) t -= 0.22;
        if (y > 126 + u * -2 + noise(x * 0.22, 5) * 5) t -= 0.3;
        return t;
      }, TX.stone);
    }, "#301e10");
    still("rim", () => {
      ell(82, 68, 46, 16, "8a7058 b29c7e d4c2a2 ece0c4 fffaea");
      ell(82, 69, 41, 13, "3c2c1c 5c4634 8a7058 b29c7e");
    }, "#301e10");
    part(() => {
      area(40, 58, 124, 82, TEA, (x, y) => {
        const u = (x - 82) / 39, v = (y - 70.5) / 11;
        const r = Math.sqrt(u * u + v * v);
        if (r > 1) return null;
        return 0.56 + u * 0.14 + v * 0.22 + Math.sin(r * 13 - p * 3) * 0.09 - (v < -0.6 ? 0.16 : 0);
      }, TX.soft);
      line(curve([[54, 70], [58, 65], [68, 62]]), "#fbffc8", 2);
      const x = 94 + Math.cos(p) * 6, y = 72 + Math.sin(p) * 3;
      ell(x, y, 5, 2.2, LEAF, { a: p });
    }, "#2c4404");
    still("sprigshadow", () => {}, "");
    const bob = Math.round(Math.sin(p * 2));
    mugwort(121, 71 + bob, -0.62, 0.98);
    mugwort(123, 73 + bob, 0.34, 0.8);
    still("bud", () => {
      for (const q of [[119, 70], [123, 68], [121, 73]]) ell(q[0], q[1], 3.4, 3.4, LEAF, { sh: 1 });
    }, "#062410");
    mugwort(33, 140, -2.9, 0.7);
    steam(65, 58, 48, f / T, 0.05, 3.4);
    steam(84, 54, 46, f / T, 0.42, 3);
    steam(102, 57, 40, f / T, 0.74, 2.6);
    twinkle(f, 6, 68, 76, 6, "#f0ffa0");
    twinkle(f, 30, 45, 92, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return japanese_yomogi_herb_tea_hi;
},
function(){
const balloon_wooden_car_hi = (() => {
  // 風船の空気を噴いて走る木製車玩具　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const WOOD = "4c240c 7a4214 aa6a26 d0964a ecc078 ffe6b0";
  const RED = "3c0410 740a1c b01428 e02c34 ff5c4c ff9c80 ffe0d0";
  const METAL = "333854 5a6384 868fae b4bcd2 dde3ef ffffff";
  function wheel(x, y, r, a, far) {
    part(() => {
      ell(x, y, r, r, far ? "200e04 3c1c08 5c3010 7a4214" : WOOD, { tex: TX.wood });
      if (far) return;
      ell(x, y, r - 4, r - 4, "7a4214 aa6a26 d0964a ecc078", { b: -0.05 });
      for (let k = 0; k < 4; k++) {
        const q = a + k * TAU / 4;
        tube([[x, y], [x + Math.cos(q) * (r - 5), y + Math.sin(q) * (r - 5)]], 2.6, 2, "7a1020 a81a28 d8383c ff7a68", {});
      }
      ell(x, y, 5, 5, METAL, { sh: 1.6 });
      put(x - 2, y - 2, col("#ffffff"));
    }, "#200c02");
  }
  function scene(f, p) {
    // ふくらんだ風船が噴きながら縮み、また膨らむ
    const s = f < 36 ? 1 - 0.34 * (f / 36) : 0.66 + 0.34 * Math.sin((f - 36) / 12 * Math.PI / 2);
    const jet = f < 36;
    const roll = p * 3;
    const jx = jet ? Math.round(Math.sin(f / 36 * Math.PI) * 6) : Math.round(0);
    const bounce = jet && f % 4 < 2 ? 1 : 0;
    wheel(64 + jx, 122, 14, roll, true);
    wheel(132 + jx, 122, 14, roll, true);
    ox = jx; oy = bounce;
    still("chassis", () => {
      poly([[36, 108], [138, 108], [148, 116], [148, 130], [44, 130], [36, 120]], WOOD, { t: 0.42, g: 0.3, tex: TX.wood });
      poly([[36, 108], [48, 100], [146, 100], [148, 116], [42, 116]], WOOD, { t: 0.76, g: 0.3, tex: TX.wood });
      line([[43, 117], [147, 117]], "#ffe6b0", 1);
      for (const x of [52, 140]) { ell(x, 108, 3, 2, METAL, { sh: 1 }); }
      // 風船を立てる支柱
      poly([[66, 84], [76, 84], [78, 108], [64, 108]], WOOD, { t: 0.55, g: 0.7, tex: TX.woodv });
      ell(136, 98, 9, 8, WOOD, { sh: 0.8, tex: TX.wood });
      ell(136, 89, 6, 5, WOOD, { sh: 0.8 });
    }, "#2a1204", jx, bounce);
    ox = 0; oy = 0;
    wheel(56 + jx, 134, 18, roll);
    wheel(126 + jx, 134, 18, roll);
    // ストロー状の噴射口
    part(() => {
      tube([[73 + jx, 82 + bounce], [48 + jx, 88 + bounce], [30 + jx, 91 + bounce]], 4.6, 4.6, "0e4a6c 1878a8 2cb0d8 7ce0f4 d8fcff", { sh: 1, band: q => ((q % 9) < 2 ? -0.22 : 0) });
      ell(30 + jx, 91 + bounce, 2.6, 4.6, "04182c 0e3048");
    }, "#062038");
    // 風船
    const nx = 76 + jx, ny = 78 + bounce;
    const cx = nx + 24 * s, cy = ny - 32 * s - 2;
    part(() => {
      const rx = 40 * s + (jet ? 0 : 0), ry = 34 * s;
      const wob = jet ? Math.sin(f * 1.8) * 0.8 : 0;
      area(cx - rx - 4, cy - ry - 4, cx + rx + 4, cy + ry + 4, RED, (x, y) => {
        const a = -0.5, dx = x - cx, dy = y - cy;
        let u = (dx * Math.cos(a) + dy * Math.sin(a)) / (rx + wob), v = (dy * Math.cos(a) - dx * Math.sin(a)) / (ry - wob);
        if (u < 0) v *= 1 + Math.pow(-u, 3) * 0.45;
        const d = u * u + v * v;
        if (d > 1) return null;
        const nz = Math.sqrt(1 - d), X = dx / rx, Y = dy / ry;
        let t = 0.3 - X * 0.2 - Y * 0.24 + nz * 0.34;
        const h = Math.hypot(X + 0.4, Y + 0.42);
        if (h < 0.3) t += (0.3 - h) * 1.5;
        if (d > 0.76 && X > 0.2) t += 0.12;
        if (s < 0.82 && Math.sin((u * 3 + v * 7) * 2) > 0.8 && d > 0.45) t -= (0.82 - s) * 1.2;
        return t;
      });
      disc(cx - rx * 0.34, cy - ry * 0.48, 5 * s, 3 * s, "#ffe0d0");
      disc(cx - rx * 0.36, cy - ry * 0.5, 2 * s, 1.4 * s, "#ffffff");
    }, "#2c000a");
    part(() => {
      tube([[nx + 6, ny - 6], [nx - 3, ny + 3]], 6, 4, RED, { b: -0.04 });
      line([[nx - 5, ny + 1], [nx + 1, ny + 7]], "#ffe6b0", 3);
    }, "#2c000a");
    // 後ろへ噴く空気
    if (jet) {
      part(() => {
        for (let i = 0; i < 5; i++) {
          const t = ((f / 9) + i / 5) % 1;
          const x = 25 + jx - t * 14, y = 91 + (i - 2) * (3 + t * 8);
          line([[x, y], [x - 6 * (1 - t) - 2, y + (i - 2) * 1.6]], "#ffffff", 2);
          if (i % 2 === 0) disc(x - 6, y + (i - 2), 2.6 * (1 - t) + 0.5, 2.2 * (1 - t) + 0.5, "#e8f8ff");
        }
      }, "#5c8ab4");
      part(() => {
        for (let i = 0; i < 3; i++) {
          const t = ((f / 12) + i / 3) % 1, x = 34 - t * 16, y = 148 - i * 5;
          line([[x + jx, y], [x + jx + 9, y]], "#d0a870", 2);
        }
      }, "#6a4420");
    }
    twinkle(f, 40, cx - 8, cy - 16, 8, "#ffc0b0");
    twinkle(f, 12, 124 + jx, 132, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return balloon_wooden_car_hi;
},
function(){
const pressed_fern_brass_frame_hi = (() => {
  // シダの押し葉を挟む透明真鍮ガラス枠　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const BRASS = "3c2204 6c440a a07414 d0a228 f4d254 fff4a8";
  const GLASS = "8cb8c4 a8d0d8 c4e4e8 dcf2f2 f0fcfa";
  const FERN = "143c0c 266014 408a1c 66b028 9cd040 d4f07c";
  function scene(f, p) {
    // 鎖の上端を支点にした振り子
    const q6 = Math.round(Math.sin(p) * 6), a = q6 * 0.0142;
    const ca = Math.cos(a), sa = Math.sin(a), px0 = 82, py0 = 13;
    const R = (x, y) => [px0 + (x - 82) * ca - (y - 13) * sa, py0 + (x - 82) * sa + (y - 13) * ca];
    const hexO = [[82, 40], [130, 64], [130, 118], [82, 144], [34, 118], [34, 64]];
    const hexI = [[82, 47], [124, 68], [124, 114], [82, 137], [40, 114], [40, 68]];
    still("back" + q6, () => {
    // 吊り輪と鎖
    part(() => {
      for (let k = 0; k < 2; k++) {
        const c = R(82, 15 + k * 0);
        const pts = [];
        for (let i = 0; i <= 16; i++) { const q = i / 16 * TAU; pts.push([c[0] + Math.cos(q) * 7, c[1] + Math.sin(q) * 7]); }
        tube(pts, 2.4, 2.4, BRASS, { sh: 1.4 });
      }
    }, "#2c1602");
    for (let k = 0; k < 3; k++) {
      part(() => {
        const c = R(82, 25 + k * 6.6), wide = k % 2 === 0;
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const q = i / 14 * TAU;
          pts.push([c[0] + Math.cos(q) * (wide ? 4 : 1), c[1] + Math.sin(q) * 5]);
        }
        tube(pts, 1.7, 1.7, BRASS, { sh: 1.4 });
      }, "#2c1602");
    }
    part(() => {
      poly(hexO.map(q => R(q[0], q[1])), GLASS, { t: 0.6, g: 0.62, bv: 0 });
      line([R(44, 74), R(44, 116), R(76, 135)], "#ffffff", 1);
      line([R(120, 74), R(120, 112)], "#8cb8c4", 2);
    }, "#2c1602");
    // シダの押し葉
    part(() => {
      const stem = curve([[80, 133], [84, 116], [80, 96], [82, 76], [85, 55]], 10).map(q => R(q[0], q[1]));
      tube(stem, 2.2, 0.8, "143c0c 266014 408a1c 66b028", {});
      const base = curve([[80, 133], [84, 116], [80, 96], [82, 76], [85, 55]], 10);
      for (let k = 0; k < 11; k++) {
        const i = 4 + k * 3.4 | 0;
        const q = base[Math.min(base.length - 1, i)];
        const len = 36 * Math.sin((k + 1.6) / 13.4 * Math.PI);
        for (const s of [-1, 1]) {
          const ang = -0.34 - k * 0.02;
          const ux = s * Math.cos(ang), uy = Math.sin(ang);
          const pts = [];
          for (let j = 0; j <= 6; j++) {
            const t = j / 6, w = Math.sin(t * Math.PI * 0.92 + 0.14) * (4.2 - k * 0.16) * (j % 2 ? 1.12 : 0.82);
            pts.push([q[0] + ux * len * t - uy * s * w, q[1] + uy * len * t + ux * s * w - t * t * 3]);
          }
          for (let j = 6; j >= 0; j--) {
            const t = j / 6, w = Math.sin(t * Math.PI * 0.92 + 0.14) * (4.2 - k * 0.16) * (j % 2 ? 1.12 : 0.82);
            pts.push([q[0] + ux * len * t + uy * s * w, q[1] + uy * len * t - ux * s * w - t * t * 3]);
          }
          poly(pts.map(v => R(v[0], v[1])), FERN, { t: s < 0 ? 0.62 : 0.46, g: 0.36, bv: 1, tex: TX.leaf });
          line([R(q[0], q[1]), R(q[0] + ux * len * 0.86, q[1] + uy * len * 0.86 - 2)], "#c8ec70", 1);
        }
      }
      ell(R(85, 55)[0], R(85, 55)[1], 3, 5, FERN, {});
    }, "#0e2c08");
    }, "");
    // 斜めに走る光
    part(() => {
      const t = (f % 48) / 24;
      if (t > 1) return;
      const d = -10 + t * 210;
      const inner = hexI.map(q => R(q[0], q[1]));
      for (let y = 42; y < 152; y++) for (let x = 28; x < 138; x++) {
        const k = (x - 32) + (y - 40) * 0.6 - d;
        if (((k > 0 && k < 7) || (k > 11 && k < 14)) && inside(inner, x, y)) {
          if (k > 2 && k < 5 || ((x + y) & 1) === 0) put(x, y, col("#ffffff"));
        }
      }
    }, "");
    // 真鍮の枠
    still("rimA" + q6, () => {
    part(() => {
      const o = hexO.concat([hexO[0]]).map(q => R(q[0], q[1]));
      tube(o, 4.4, 4.4, BRASS, { sh: 1.4, band: s => ((s % 13) < 1.4 ? -0.18 : 0) });
    }, "#2c1602");
    part(() => {
      line(hexI.concat([hexI[0]]).map(q => R(q[0], q[1])), "#a07414", 1);
      for (const q of hexO) {
        const c = R(q[0], q[1]);
        ell(c[0], c[1], 5.4, 5.4, BRASS, { sh: 1.8 });
        put(Math.round(c[0] - 2), Math.round(c[1] - 2), col("#ffffff"));
      }
    }, "#2c1602");
    }, "");
    const t1 = R(42, 68), t2 = R(120, 112), t3 = R(82, 40);
    twinkle(f, 10, t1[0], t1[1], 8);
    twinkle(f, 26, t2[0], t2[1], 6);
    twinkle(f, 40, t3[0], t3[1], 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressed_fern_brass_frame_hi;
},
function(){
const raw_kapok_silk_pod_hi = (() => {
  // 弾けた実から絹綿が溢れるカポック　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const HUSK = "1e0c06 381808 58280e 7e3e16 a65a22 cc8036 e8aa5c";
  const INNER = "4a2408 744010 a46420 cc8c3c ecbc6c";
  const SILK = "8890b4 b0b6d2 d4d8ea eef0f8 fbfbff ffffff";
  const SEED = "0c0604 24140c 402818 684830";
  const silkTex = (x, y) => (noise(x * 0.09 + y * 0.22, y * 0.06 - x * 0.1) - 0.5) * 0.24 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.08;
  function tuft(x, y, rx, ry, seed, p) {
    const dx = Math.sin(p + seed) * 2.6 * (1 - (y - 30) / 130), dy = Math.cos(p * 2 + seed) * 1.2;
    still("tuft" + seed, () => {
      ell(x, y, rx, ry, SILK, { b: 0.1, tex: silkTex });
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + seed;
        ell(x + Math.cos(a) * rx * 0.72, y + Math.sin(a) * ry * 0.72, rx * 0.4, ry * 0.4, SILK, { b: 0.08, tex: silkTex });
      }
      // 絹糸の流れ
      for (let i = 0; i < 5; i++) {
        const a = hash(i, seed * 10) * TAU, r = 0.3 + hash(seed * 10, i) * 0.5;
        const sx = x + Math.cos(a) * rx * r, sy = y + Math.sin(a) * ry * r;
        line(curve([[sx - 6, sy + 3], [sx, sy - 1], [sx + 7, sy + 1]]), i % 2 ? "#ffffff" : "#c4cae4", 1);
      }
    }, "#676c98", dx, dy);
  }
  function scene(f, p) {
    still("stem", () => {
      tube(curve([[82, 138], [84, 146], [94, 150], [108, 149]]), 5.4, 3.6, HUSK, { band: s => ((s % 6) < 1.6 ? -0.18 : 0) });
      tube([[84, 146], [72, 151]], 3, 1.8, HUSK, {});
    }, "#100402");
    still("back", () => {
      poly([[82, 26], [97, 46], [106, 72], [102, 102], [82, 112], [62, 100], [58, 72], [66, 46]], INNER, { t: 0.55, g: 0.5, tex: TX.woodv });
      line(curve([[82, 30], [81, 66], [82, 106]]), "#744010", 2);
    }, "#1e0a02");
    tuft(82, 46, 17, 17, 0.4, p);
    tuft(64, 66, 22, 19, 1.7, p);
    tuft(102, 62, 23, 20, 3.1, p);
    tuft(82, 78, 27, 23, 4.4, p);
    tuft(48, 86, 18, 16, 2.5, p);
    tuft(116, 88, 19, 17, 5.5, p);
    tuft(70, 100, 21, 17, 0.9, p);
    tuft(97, 101, 22, 17, 2.1, p);
    // 種
    part(() => {
      for (const q of [[68, 72, 0.5], [97, 74, -0.6], [84, 93, 0.2], [58, 94, -0.3], [108, 96, 0.8], [88, 54, -0.2]]) {
        const d = Math.round(Math.sin(p + q[2] * 5) * 1.4);
        ell(q[0] + d, q[1], 3.8, 4.8, SEED, { a: q[2], sh: 1.6 });
        put(q[0] + d - 1, q[1] - 2, col("#c8a078"));
      }
    }, "#2c1c18");
    // 三つに割れた殻
    still("shellL", () => {
      const o = curve([[82, 144], [52, 138], [28, 118], [17, 90], [14, 66]], 8), i = curve([[14, 66], [32, 92], [46, 108], [62, 120], [82, 126]], 8);
      poly(o.concat(i.slice(1)), HUSK, { t: 0.56, g: 0.45, bv: 3, tex: TX.wood });
      line(curve([[16, 70], [33, 94], [48, 109], [64, 120], [80, 125]]), "#ecbc6c", 2);
      line(curve([[22, 96], [36, 118], [56, 133], [78, 141]]), "#381808", 2);
      line(curve([[21, 92], [34, 114], [52, 129]]), "#cc8036", 1);
    }, "#100402");
    still("shellR", () => {
      const o = curve([[82, 144], [113, 138], [137, 117], [147, 88], [149, 60]], 8), i = curve([[149, 60], [132, 90], [119, 107], [103, 119], [82, 126]], 8);
      poly(o.concat(i.slice(1)), HUSK, { t: 0.4, g: 0.45, bv: 3, tex: TX.wood });
      line(curve([[147, 65], [131, 91], [118, 108], [102, 119], [84, 125]]), "#cc8c3c", 2);
      line(curve([[141, 94], [128, 117], [108, 133], [86, 141]]), "#1e0c06", 2);
    }, "#100402");
    still("shellF", () => {
      const o = curve([[52, 124], [64, 120], [74, 110], [82, 98], [90, 111], [100, 120], [114, 125]], 6);
      poly(o.concat([[100, 138], [82, 146], [65, 137]]), HUSK, { t: 0.58, g: 0.55, bv: 3, tex: TX.woodv });
      line(curve([[82, 103], [81, 124], [82, 143]]), "#381808", 2);
      line(curve([[80, 105], [72, 118], [60, 124]]), "#ecbc6c", 2);
      line(curve([[84, 105], [92, 117], [104, 124]]), "#a65a22", 2);
    }, "#100402");
    // 風に舞う綿
    for (let i = 0; i < 4; i++) {
      const t = (f / T + i / 4) % 1;
      const x = 108 + t * 34 + Math.sin(t * TAU + i) * 4 - (i % 2) * 90 * (1 - t * 0.3), y = 46 - t * 24 + Math.sin(t * TAU * 2 + i) * 4;
      const r = Math.sin(t * Math.PI) * 4.6;
      if (r < 1.2) continue;
      part(() => {
        ell(x, y, r, r * 0.8, SILK, { b: 0.14 });
        for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + t * 4; line([[x, y], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.4]], "#ffffff", 1); }
      }, "#7c80a8");
    }
    twinkle(f, 4, 74, 66, 7, "#d0d8ff");
    twinkle(f, 22, 108, 56, 6, "#d0d8ff");
    twinkle(f, 36, 66, 98, 5, "#d0d8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return raw_kapok_silk_pod_hi;
},
function(){
const marching_bell_lyre_hi = (() => {
  // 竪琴形の銀枠に音板が並ぶ行進鉄琴　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const SILVER = "2a2e4a 505878 7c86a8 aab4d0 d6deee f8fbff ffffff";
  const BAR = "3c4468 646e94 929cbc c0c8e0 e8eefa ffffff";
  const GOLD = "4a2c04 7c5008 b48410 e4b82c ffe268 fffac4";
  const TASSEL = "8c90b0 b4b8d2 dcdeec f8f8fc ffffff";
  const RED = "600818 a01428 e03848 ff8c90";
  function tassel(x, y, phase, p) {
    part(() => {
      for (let k = -6; k <= 6; k++) {
        const s = Math.sin(p * 2 + phase + Math.abs(k) * 0.25) * 4;
        const len = 44 - Math.abs(k) * 1.6 + (k & 1) * 3;
        const pts = curve([[x + k * 0.6, y], [x + k * 1.3 + s * 0.3, y + len * 0.45], [x + k * 1.6 + s, y + len]], 5);
        tube(pts, 2.2, 1.1, TASSEL, { b: -k * 0.035 + (k & 1 ? -0.12 : 0.06) });
      }
    }, "#4c5078");
    part(() => {
      ell(x, y, 6.4, 6, RED, { sh: 1.5 });
      tube([[x - 7, y + 6], [x + 7, y + 6]], 2.6, 2.6, GOLD, { sh: 1 });
    }, "#2c040c");
  }
  function scene(f, p) {
    still("handle", () => {
      tube([[82, 122], [82, 143]], 5, 5, SILVER, { sh: 1.4 });
      for (const y of [131, 141]) tube([[77, y], [87, y]], 3.6, 3.6, GOLD, { sh: 1 });
      ell(82, 145, 6, 3.6, SILVER, { sh: 1.4 });
    }, "#12142a");
    still("frame", () => {
      for (const s of [-1, 1]) {
        const arm = curve([[82 + s * 6, 122], [82 + s * 30, 118], [82 + s * 45, 100], [82 + s * 48, 70], [82 + s * 45, 44], [82 + s * 47, 30], [82 + s * 53, 24], [82 + s * 58, 31], [82 + s * 52, 36]], 8);
        tube(arm, 5.6, 4, SILVER, { sh: 1.8 });
        ell(82 + s * 52, 36, 4.6, 4.6, SILVER, { sh: 1.8 });
      }
      tube([[82, 20], [82, 124]], 2.6, 2.6, SILVER, { sh: 1 });
    }, "#12142a");
    still("finial", () => {
      ell(82, 20, 7, 6, GOLD, { sh: 1.6 });
      ell(82, 13, 3, 3, GOLD, { sh: 1.6 });
      ell(82, 123, 13, 7, SILVER, { sh: 1.5 });
    }, "#2c1a02");
    // 音板（下から上へ順に光る）
    for (let i = 0; i < 9; i++) {
      const y = 108 - i * 10, w = 37 - i * 2.3;
      still("bar" + i, () => {
        poly([[82 - w + 2, y - 4], [82 + w - 2, y - 4], [82 + w, y - 2], [82 + w, y + 2], [82 + w - 2, y + 4], [82 - w + 2, y + 4], [82 - w, y + 2], [82 - w, y - 2]], BAR, { t: 0.62, g: 0.42, bv: 1, tex: TX.brush });
        line([[82 - w + 4, y - 2], [82 + w - 4, y - 2]], "#ffffff", 1);
        for (const s of [-1, 1]) { disc(82 + s * (w - 6), y + 1, 1.4, 1.4, "#505878"); put(Math.round(82 + s * (w - 6)) - 1, y, col("#ffffff")); }
      }, "#1a1e38");
      const t = (f - i * 4 + 48) % 48;
      if (t < 7) {
        part(() => {
          rect(82 - w + 2, y - 3, Math.round(w * 2 - 4), 6, "#fff3a8");
          rect(82 - w + 4, y - 2, Math.round(w * 2 - 8), 2, "#ffffff");
          rect(82 - w + 2, y + 2, Math.round(w * 2 - 4), 1, "#f4c440");
        }, "#a06c08");
        star(82 - w + 8 + t * (w * 2 - 16) / 6, y - 2, Math.round(Math.sin((t + 0.5) / 7 * Math.PI) * 7), "#ffe268");
      }
    }
    still("base", () => {
      tube([[48, 117], [82, 120], [116, 117]], 4.6, 4.6, GOLD, { sh: 1.4, band: s => ((s % 8) < 1.6 ? -0.24 : 0) });
    }, "#2c1a02");
    tassel(27, 41, 0, p);
    tassel(137, 41, 1.6, p);
    part(() => {
      line(curve([[30, 31], [27, 35], [27, 41]]), "#e4b82c", 2);
      line(curve([[134, 31], [137, 35], [137, 41]]), "#e4b82c", 2);
    }, "#2c1a02");
    twinkle(f, 40, 82, 19, 7);
    twinkle(f, 16, 36, 74, 6, "#cfe0ff");
    twinkle(f, 28, 128, 96, 6, "#cfe0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marching_bell_lyre_hi;
},
function(){
const pelican_webbed_paddle_hi = (() => {
  // 水を掻くペリカンの橙の水かき足　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const SKIN = "4a1202 7c2604 b44406 e4680c fc9018 ffb838 ffe070";
  const WEB = "641a02 963404 c85408 ee7610 ff9c24 ffc250";
  const CLAW = "2c1a10 583a24 8c6a48 c4a478 f0dcb0";
  const FEATHER = "646a8c 9298b4 bcc2d8 e0e4f0 fbfcff";
  const scaly = (x, y) => {
    const row = Math.floor(y / 5), u = (((x + (row & 1) * 3) % 6) + 6) % 6, v = ((y % 5) + 5) % 5;
    return (v > 3.4 || (v > 2.4 && (u < 1 || u > 5)) ? -0.11 : v < 1.2 ? 0.05 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.09;
  };
  function scene(f, p) {
    // 前後に掻く：足首を支点に回し、指の開きと反りを変える
    const k = Math.sin(p);
    const rot = k * 0.2;
    const spread = 1 + 0.13 * Math.cos(p);
    const bend = Math.cos(p) * 9;
    const ax = 100, ay = 48;
    const R = (ang, len) => [ax + Math.cos(ang) * len, ay + Math.sin(ang) * len];
    const toes = [];
    const spec = [[-0.82, 74], [-0.27, 94], [0.27, 100], [0.82, 78]];
    for (let i = 0; i < 4; i++) {
      const a = 2.08 + rot + spec[i][0] * spread * 0.86, len = spec[i][1];
      const base = R(a, 22), mid = R(a + bend * 0.004, len * 0.62), tip = R(a + bend * 0.011, len);
      toes.push({ a, len, base, mid, tip, pts: curve([[ax, ay], base, mid, tip], 7) });
    }
    part(() => {
      const outline = [[ax + 4, ay - 4]];
      for (let i = 0; i < 4; i++) {
        const t = toes[i];
        outline.push(t.tip);
        if (i < 3) {
          const u = toes[i + 1];
          const mx = (t.tip[0] + u.tip[0]) / 2, my = (t.tip[1] + u.tip[1]) / 2;
          const d = 0.16 + Math.sin(p) * 0.03;
          outline.push([mx + (ax - mx) * d, my + (ay - my) * d]);
        }
      }
      poly(outline, WEB, { t: 0.56, g: 0.46, bv: 2, tex: (x, y) => scaly(x, y) * 0.6 });
      // 膜のしわと血管
      for (let i = 0; i < 3; i++) {
        const t = toes[i], u = toes[i + 1];
        for (const q of [0.5, 0.75]) {
          const a = t.pts[Math.floor(t.pts.length * q)], b = u.pts[Math.floor(u.pts.length * q)];
          const m = [(a[0] + b[0]) / 2 + (ax - a[0]) * 0.07, (a[1] + b[1]) / 2 + (ay - a[1]) * 0.07];
          line(curve([a, m, b], 8), "#c85408", 1);
        }
        const e = [(t.tip[0] + u.tip[0]) / 2 * 0.82 + ax * 0.18, (t.tip[1] + u.tip[1]) / 2 * 0.82 + ay * 0.18];
        line([[ax - 4, ay + 8], e], "#ffc250", 1);
      }
    }, "#3c0c00");
    for (let i = 0; i < 4; i++) {
      const t = toes[i];
      part(() => {
        tube(t.pts, 8, 3.8, SKIN, { sh: 0.8, tex: scaly, band: s => ((s % 13) < 2 && s > 16 ? -0.16 : 0) });
      }, "#3c0c00");
      part(() => {
        const n = t.pts.length, a = t.pts[n - 1], b = t.pts[n - 4];
        const dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1;
        tube([a, [a[0] + dx / l * 6, a[1] + dy / l * 6], [a[0] + dx / l * 10 - dy / l * 3, a[1] + dy / l * 10 + dx / l * 3]], 3.6, 0.8, CLAW, { sh: 1.4 });
      }, "#1c0c04");
    }
    // 脚と羽毛
    part(() => {
      tube([[ax + 24, 30], [ax + 10, 40], [ax, ay + 2]], 11, 10, SKIN, { sh: 0.8, tex: scaly });
      ell(ax + 1, ay + 1, 13, 12, SKIN, { sh: 0.8, tex: scaly });
    }, "#3c0c00");
    still("feathers", () => {
      ell(130, 25, 20, 16, FEATHER, { a: -0.5, tex: TX.fur });
      for (let i = 0; i < 11; i++) {
        const q = i / 10, x = 112 + q * 32, y = 34 - q * 14 + Math.sin(q * 3) * 9;
        const a = 2.15 - q * 0.9;
        tube([[x, y], [x + Math.cos(a) * (13 + (i % 3) * 3), y + Math.sin(a) * (13 + (i % 3) * 3)]], 4.6, 1, FEATHER, { b: (i & 1) * 0.1 - 0.04 });
      }
      for (let i = 0; i < 5; i++) line(curve([[120 + i * 5, 14 + i], [126 + i * 5, 20 + i * 2], [128 + i * 4, 30 + i]]), "#9298b4", 1);
    }, "#3c4060");
    // 水の泡と水流
    for (let i = 0; i < 7; i++) {
      const t = (f / 24 + i / 7) % 1;
      const x = [20, 34, 56, 92, 124, 136, 28][i] + t * 12 * (i < 3 ? -0.6 : 1), y = [112, 142, 152, 146, 124, 98, 88][i] - t * 18;
      const r = Math.sin(t * Math.PI) * (i % 2 ? 4.6 : 3.2);
      if (r < 1.4) continue;
      part(() => {
        ell(x, y, r, r, "2878b8 54b0e4 9ce0fa e8fcff", { b: 0.08 });
        put(Math.round(x - r * 0.35), Math.round(y - r * 0.4), col("#ffffff"));
      }, "#14487c");
    }
    part(() => {
      for (let i = 0; i < 3; i++) {
        const rr = 66 + i * 14, a0 = 2.35 + rot * 1.6 + i * 0.12 - k * 0.1, pts = [];
        for (let j = 0; j <= 8; j++) pts.push(R(a0 + j * 0.052, rr + 42 - i * 6));
        if (Math.abs(Math.cos(p)) > 0.3) line(pts.filter(q => q[0] > 8 && q[1] < 155), "#8fdcff", 2);
      }
    }, "#2878b8");
    twinkle(f, 6, 60, 96, 6, "#ffe070");
    twinkle(f, 30, 92, 110, 5, "#ffe070");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pelican_webbed_paddle_hi;
},
function(){
const ui_guild_bounty_board_hi = (() => {
  // 依頼札が三枚貼られた冒険掲示板UI　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const WOOD = "1c0a04 341608 522610 723a18 965424 bc7834";
  const PANEL = "200e08 381c0e 502c16 6a3e20 84522c";
  const PAPER = "7a5a34 a88654 ccae78 e8d2a0 f8eac4 fffaea";
  const GOLD = "5a3404 8c5a08 c48c10 f0bc28 ffe462 fffac0";
  const RED = "500610 8c0e1c c82030 f04c48 ff9c8c";
  const IRON = "181a2a 30344c 50566e 787e98 aab0c4";
  function pin(x, y) {
    ell(x, y, 4.4, 4.4, RED, { sh: 1.8 });
    put(x - 2, y - 2, col("#ffffff"));
  }
  function sheet(x, y, w, h, sway, icon) {
    // 上端の画びょうを支点に下側がゆれる
    const sx = q => sway * q * q;
    part(() => {
      const L = [], R = [];
      for (let i = 0; i <= 6; i++) {
        const q = i / 6;
        L.push([x + sx(q) + (i % 2) * 0.8, y + h * q]);
        R.push([x + w + sx(q) - ((i + 1) % 2) * 0.8, y + h * q]);
      }
      const bottom = [[x + sx(1) + w * 0.25, y + h - 2], [x + sx(1) + w * 0.5, y + h + 1], [x + sx(1) + w * 0.75, y + h - 2]];
      poly(L.concat(bottom, R.reverse()), PAPER, { t: 0.72, g: 0.34, bv: 2, tex: TX.stone });
      const c = x + w / 2 + sx(0.36);
      icon(c, y + h * 0.36);
      // 文字代わりの筆線
      for (let k = 0; k < 4; k++) {
        const q = 0.6 + k * 0.09, a = x + 5 + sx(q), len = w - 10 - (k === 3 ? 10 : (k % 2) * 4);
        for (let i = 0; i < len; i += 1) if (hash(i, k + x) > 0.18) put(Math.round(a + i), Math.round(y + h * q), col("#7a5a34"));
      }
      disc(x + w - 9 + sx(0.94), y + h - 7, 4, 4, "#c82030");
      disc(x + w - 9 + sx(0.94), y + h - 7, 2, 2, "#8c0e1c");
    }, "#2c1404");
  }
  const monster = (x, y) => {
    ell(x, y + 1, 10, 9, "0e3c10 1c6420 34902c 5cc040 a0ec68", { sh: 1 });
    for (const s of [-1, 1]) {
      tube([[x + s * 6, y - 5], [x + s * 11, y - 12]], 2.6, 0.8, PAPER, {});
      disc(x + s * 4, y - 1, 2, 2, "#fffaea");
      rect(x + s * 4 - 1, y - 1, 2, 2, "#1c0a04");
    }
    line([[x - 5, y + 5], [x - 2, y + 7], [x + 2, y + 7], [x + 5, y + 5]], "#0e3c10", 1);
    put(Math.round(x - 2), Math.round(y + 6), col("#ffffff"));
    put(Math.round(x + 2), Math.round(y + 6), col("#ffffff"));
  };
  const gem = (x, y) => {
    poly([[x - 6, y - 9], [x + 6, y - 9], [x + 11, y - 2], [x, y + 11], [x - 11, y - 2]], "0c2870 1450bc 2480ec 58b8ff c0ecff", { t: 0.5, g: 0.8, bv: 2 });
    line([[x - 10, y - 2], [x + 10, y - 2]], "#c0ecff", 1);
    line([[x - 4, y - 8], [x - 5, y - 2], [x, y + 9], [x + 5, y - 2], [x + 4, y - 8]], "#58b8ff", 1);
    rect(x - 5, y - 7, 2, 3, "#ffffff");
  };
  const potion = (x, y) => {
    rect(x - 3, y - 11, 7, 3, "#965424");
    rect(x - 2, y - 8, 5, 5, "#aab0c4");
    ell(x, y + 3, 9, 8, "787e98 aab0c4 dce4f4 ffffff", { sh: 1 });
    ell(x, y + 5, 7.4, 5.6, RED, { sh: 1 });
    disc(x - 4, y, 1, 2, "#ffffff");
  };
  function scene(f, p) {
    still("posts", () => {
      for (const x of [27, 137]) {
        tube([[x, 36], [x, 141]], 7, 7, WOOD, { tex: TX.woodv });
        tube([[x - 8, 143], [x + 8, 143]], 4.4, 4.4, IRON, { sh: 1 });
        ell(x, 30, 8, 7, WOOD, { sh: 0.8 });
      }
    }, "#100402");
    still("board", () => {
      poly([[11, 34], [153, 34], [153, 132], [11, 132]], WOOD, { t: 0.6, g: 0.45, bv: 3, tex: TX.wood });
      poly([[19, 42], [145, 42], [145, 124], [19, 124]], PANEL, { t: 0.55, g: 0.3, bv: 0, tex: TX.woodv });
      for (let x = 40; x < 145; x += 21) line([[x, 43], [x, 123]], "#200e08", 1);
      line([[19, 42], [145, 42]], "#100402", 3);
      line([[19, 43], [19, 123]], "#100402", 2);
      line([[20, 125], [145, 125]], "#bc7834", 1);
      for (const c of [[16, 39], [148, 39], [16, 127], [148, 127]]) {
        poly([[c[0] - 6, c[1] - 6], [c[0] + 6, c[1] - 6], [c[0] + 6, c[1] + 6], [c[0] - 6, c[1] + 6]], IRON, { t: 0.55, g: 0.6, bv: 1 });
        ell(c[0], c[1], 2.6, 2.6, IRON, { sh: 2 });
      }
    }, "#100402");
    still("crest", () => {
      poly([[62, 12], [82, 7], [102, 12], [99, 34], [82, 47], [65, 34]], GOLD, { t: 0.55, g: 0.55, bv: 2 });
      poly([[67, 16], [82, 12], [97, 16], [94, 32], [82, 41], [70, 32]], "0c1c60 14308c 2450c0 4078e8", { t: 0.55, g: 0.6, bv: 1 });
      tube([[82, 16], [82, 36]], 2.2, 2.2, GOLD, { sh: 1 });
      tube([[74, 23], [90, 23]], 2.2, 2.2, GOLD, { sh: 1 });
      ell(82, 23, 3, 3, RED, { sh: 1.5 });
    }, "#2c1404");
    sheet(24, 55, 35, 58, Math.sin(p * 2) * 0.8, monster);
    sheet(63, 58, 35, 58, Math.sin(p * 2 + 1.5) * 0.8, gem);
    const flut = Math.sin(p * 3) * 4.5;
    sheet(104, 50, 36, 62, flut, potion);
    part(() => { pin(41, 58); pin(80, 61); pin(122, 54); }, "#2c0408");
    // 金の星印
    const s = 1 + 0.14 * Math.sin(p * 4), cx = 138, cy = 48;
    part(() => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(p * 2) * 0.12, r = (i % 2 ? 6 : 13.5) * s;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(pts, GOLD, { t: 0.66, g: 0.55, bv: 2 });
      disc(cx - 2, cy - 2, 2, 2, "#fffac0");
    }, "#4a2404");
    twinkle(f, 4, 146, 36, 7);
    twinkle(f, 20, 134, 62, 6);
    twinkle(f, 34, 70, 17, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_guild_bounty_board_hi;
},
function(){
const venetian_sandolo_boat_hi = (() => {
  // 軽快に滑る運河の木造手漕ぎ舟　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const BLACK = "08060e 141020 241e34 3a3250 5a5074 8a80a4";
  const RED = "440610 780c18 b01822 dc342c f86848";
  const WOOD = "3c1a06 6a340c 9c5816 c88428 ecb04c ffdc88";
  const SEA = "0a2458 0e3c80 1460ac 228ccc 44bce4 9ce8f4";
  const STEEL = "3c4260 6c7498 a4accc dce2f4 ffffff";
  function scene(f, p) {
    const bob = Math.round(Math.sin(p * 2) * 1.6);
    const tilt = Math.cos(p * 2) * 0.012;
    // オールの漕ぎ
    const s = Math.sin(p), c = Math.cos(p);
    const grip = [36 + s * 9, 30 + c * 3], lock = [52 + s * 2, 92 + bob], blade = [70 - s * 22, 135 - c * 4];
    part(() => {
      area(6, 120, 158, 154, SEA, (x, y) => {
        const top = 128 + Math.sin(x * 0.13 - p * 2) * 2.4;
        const u = (x - 82) / 70, v = (y - 130) / 23;
        if (y < top || u * u + v * v > 1) return null;
        const w = Math.sin(x * 0.09 + y * 0.55 - p * 2) + Math.sin(x * 0.21 - y * 0.3 + p * 2);
        return 0.54 - (y - top) / 50 + (y - top < 2 ? 0.34 : 0) + (w > 1.15 ? 0.3 : w < -1.2 ? -0.18 : 0);
      });
    }, "#061438");
    ox = 0; oy = bob;
    still("hull", () => {
      const sheer = curve([[14, 81], [22, 96], [38, 106], [70, 110], [106, 108], [130, 100], [144, 84], [150, 66]], 8);
      const keel = curve([[150, 66], [150, 92], [138, 118], [116, 131], [72, 135], [39, 131], [24, 116], [14, 81]], 8);
      poly(sheer.concat(keel.slice(1)), BLACK, { t: 0.46, g: 0.45, bv: 2, tex: TX.soft });
      // 赤い喫水帯と舷側
      const band = curve([[23, 108], [40, 119], [72, 124], [108, 122], [134, 112], [144, 99]], 8);
      tube(band, 5, 3, RED, { sh: 1 });
      line(curve([[24, 113], [40, 126], [72, 131], [108, 128], [132, 119]]), "#5a5074", 1);
      line(curve([[30, 108], [60, 115], [100, 114], [128, 106]]), "#8a80a4", 1);
      tube(sheer, 3, 3, RED, { sh: 1.2 });
      line(sheer.map(q => [q[0], q[1] - 2]), "#ffb090", 1);
    }, "#04020a", 0, bob);
    still("deck", () => {
      poly([[30, 103], [52, 96], [112, 96], [130, 99], [104, 107], [56, 108]], WOOD, { t: 0.5, g: 0.45, tex: TX.wood });
      for (const x of [56, 70, 100]) line([[x, 98], [x - 2, 107]], "#6a340c", 1);
      // 中央の腰掛けと赤いクッション
      poly([[74, 90], [104, 90], [108, 106], [72, 107]], WOOD, { t: 0.45, g: 0.5, tex: TX.wood });
      poly([[76, 84], [101, 84], [105, 93], [73, 93]], RED, { t: 0.6, g: 0.5, tex: TX.cloth });
      poly([[80, 72], [99, 72], [101, 85], [78, 85]], RED, { t: 0.55, g: 0.6, bv: 2, tex: TX.cloth });
      for (const x of [85, 94]) disc(x, 78, 1, 1, "#ffdc88");
      line([[75, 93], [104, 93]], "#ecb04c", 2);
    }, "#1c0802", 0, bob);
    still("ferro", () => {
      tube(curve([[146, 82], [149, 62], [150, 46], [144, 36], [134, 38]], 8), 3.6, 2.2, STEEL, { sh: 1.8 });
      for (let i = 0; i < 4; i++) tube([[149, 50 + i * 7], [154, 51 + i * 7]], 2.4, 1.4, STEEL, { sh: 1.5 });
      ell(134, 39, 3.4, 3.4, STEEL, { sh: 1.8 });
      tube(curve([[16, 82], [14, 71], [18, 65]], 8), 2.8, 1.6, STEEL, { sh: 1.6 });
    }, "#12142c", 0, bob);
    ox = 0; oy = 0;
    // 受け金とオール
    part(() => {
      tube(curve([[54, 104 + bob], [50, 94 + bob], [52, 86 + bob], [58, 86 + bob]]), 3.4, 2.6, WOOD, { tex: TX.woodv });
    }, "#1c0802");
    part(() => {
      tube([grip, lock, blade], 3.4, 3.4, WOOD, { sh: 1, band: q => (noise(q * 0.1, 4) > 0.62 ? -0.13 : 0) });
      const dx = blade[0] - lock[0], dy = blade[1] - lock[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
      poly([[blade[0] - uy * 3 - ux * 5, blade[1] + ux * 3 - uy * 5], [blade[0] + ux * 16 - uy * 8, blade[1] + uy * 16 + ux * 8], [blade[0] + ux * 19, blade[1] + uy * 19], [blade[0] + ux * 16 + uy * 7, blade[1] + uy * 16 - ux * 7], [blade[0] + uy * 3 - ux * 5, blade[1] - ux * 3 - uy * 5]], WOOD, { t: 0.55, g: 0.55, bv: 2, tex: TX.woodv });
      line([blade, [blade[0] + ux * 16, blade[1] + uy * 16]], "#9c5816", 1);
      tube([[grip[0] - 5, grip[1] - 2], [grip[0] + 4, grip[1] + 1]], 3, 3, WOOD, { b: -0.15 });
    }, "#1c0802");
    // 手前の波
    part(() => {
      area(6, 128, 158, 154, SEA, (x, y) => {
        const top = 137 + Math.sin(x * 0.11 + p * 2) * 2.6 + Math.sin(x * 0.27 - p * 4) * 1;
        const u = (x - 82) / 68, v = (y - 130) / 23;
        if (y < top || u * u + v * v > 1) return null;
        const w = Math.sin(x * 0.12 - y * 0.5 + p * 2);
        return 0.48 - (y - top) / 40 + (y - top < 2 ? 0.48 : 0) + (w > 0.86 ? 0.22 : 0);
      });
    }, "#061438");
    part(() => {
      const bx = 70 - s * 22 + 7;
      for (let i = 0; i < 6; i++) {
        const t = ((f / 12) + i / 6) % 1;
        const x = bx + (i - 2.5) * 6 * (0.4 + t), y = 138 - Math.sin(t * Math.PI) * (6 + (i % 3) * 3);
        if (c > -0.2) disc(x, y, 1.6 * (1 - t) + 0.4, 1.6 * (1 - t) + 0.4, "#e8fcff");
      }
      for (let i = 0; i < 5; i++) {
        const x = 24 + i * 27 + Math.sin(p * 2 + i) * 4, y = 145 + (i % 2) * 4;
        line([[x, y], [x + 8, y]], "#9ce8f4", 1);
      }
    }, "");
    twinkle(f, 8, 146, 40 + bob, 7, "#cfe0ff");
    twinkle(f, 30, 40, 144, 6, "#9ce8f4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return venetian_sandolo_boat_hi;
},
function(){
const persian_yakhchal_dome_hi = (() => {
  // 渦巻き泥壁の砂漠の氷貯蔵ドーム　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const MUD = "4c2a16 74461e 9c662c c48c44 e0b264 f4d490 fff0c0";
  const SAND = "6c4418 966426 bc8a3c dcae58 f0cc80 fce8ac";
  const COLD = "1c5a9c 3c94d0 74c8f0 b8ecff f0fdff";
  const half = y => 8 + 55 * Math.pow(Math.max(0, (y - 20) / 116), 0.86);
  function scene(f, p) {
    still("ground", () => {
      ell(82, 141, 68, 13, SAND, { tex: TX.stone });
      for (let i = 0; i < 4; i++) line(curve([[22 + i * 32, 144 + (i % 2) * 3], [31 + i * 32, 147 + (i % 2) * 3], [42 + i * 32, 144 + (i % 2) * 2]]), "#966426", 1);
    }, "#3c2008");
    still("dome", () => {
      // 段々に積んだ日干しレンガの円錐
      area(14, 20, 150, 142, MUD, (x, y) => {
        const step = 9, k = Math.floor((y - 20 + Math.sin((x - 82) / 70) * 0) / step);
        const u0 = (x - 82) / half(20 + k * step + step);
        const yy = y - u0 * u0 * 5;
        const row = Math.floor((yy - 20) / step), local = yy - 20 - row * step;
        const w = half(Math.min(136, 20 + row * step + step - 1));
        const u = (x - 82) / w;
        if (Math.abs(u) > 1 || y < 21 || yy > 136) return null;
        const theta = Math.asin(u);
        let t = 0.6 - u * 0.34 - Math.pow(Math.abs(u), 4) * 0.14;
        if (local < 2) t += 0.24;
        else if (local > step - 2) t -= 0.26;
        const brick = theta * 7 + (row & 1) * 0.5;
        if (brick - Math.floor(brick) < 0.11 && local >= 2) t -= 0.17;
        t += (hash(Math.floor(brick) + 20, row) - 0.5) * 0.14;
        return t;
      }, TX.stone);
    }, "#2c1406");
    still("cap", () => {
      poly([[72, 20], [74, 12], [82, 8], [90, 12], [92, 20], [82, 23]], MUD, { t: 0.6, g: 0.6, tex: TX.stone });
      ell(82, 11, 4, 2.4, "1c0c04 4c2a16");
    }, "#2c1406");
    still("door", () => {
      const arch = (w, top, m, tb) => area(82 - w, top, 82 + w, 137, m, (x, y) => {
        const u = (x - 82) / w;
        const lim = top + w * (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.92))) * 1.4;
        return y < lim || y > 137 ? null : tb - u * 0.2 + (y - top) * 0.002;
      }, TX.stone);
      arch(21, 95, MUD, 0.82);
      arch(16, 101, MUD, 0.36);
      arch(12, 106, "060818 0c1430 16264c 24406c", 0.35);
      for (let i = -3; i <= 3; i++) line([[82 + i * 5.4, 99 + i * i * 0.9], [82 + i * 6.4, 94 + i * i * 1.2]], "#74461e", 1);
      poly([[63, 136], [101, 136], [105, 142], [59, 142]], MUD, { t: 0.72, g: 0.3, tex: TX.stone });
      line([[68, 123], [74, 123]], "#24406c", 1);
    }, "#1c0a02");
    // 入口の冷たい光と冷気
    part(() => {
      const g0 = Math.sin(p * 2) * 2;
      ell(82, 130, 7 + g0, 4, "16264c 24406c 3c94d0 74c8f0");
    }, "");
    for (let i = 0; i < 12; i++) {
      const t = (f / T + i / 12) % 1;
      const side = i % 2 ? 1 : -1;
      const x = 82 + side * (4 + t * (20 + (i % 3) * 16)) + Math.sin(t * TAU + i) * 4;
      const y = 126 - t * (20 + (i % 4) * 10) + Math.sin(t * TAU * 2 + i) * 3;
      const r = Math.sin(t * Math.PI) * (3.6 + (i % 3));
      if (r < 1.2) continue;
      part(() => {
        if (i % 3 === 0) {
          const L = Math.round(r) + 1;
          line([[x - L, y], [x + L, y]], "#f0fdff", 1);
          line([[x, y - L], [x, y + L]], "#f0fdff", 1);
          line([[x - L + 1, y - L + 1], [x + L - 1, y + L - 1]], "#b8ecff", 1);
          line([[x - L + 1, y + L - 1], [x + L - 1, y - L + 1]], "#b8ecff", 1);
        } else ell(x, y, r, r * 0.78, COLD, { b: 0.14 });
      }, "#2c6ca8");
    }
    // 砂風
    part(() => {
      for (let i = 0; i < 4; i++) {
        const t = (f / T * 2 + i / 4) % 1;
        const x = 15 + t * 108, y = [52, 92, 34, 122][i] + Math.sin(t * TAU + i) * 4;
        const L = Math.sin(t * Math.PI) * 18;
        if (L < 4) continue;
        const pts = [];
        for (let k = 0; k <= 8; k++) pts.push([x + k / 8 * L, y + Math.sin(k / 8 * 4 + t * 9) * 2]);
        line(pts, "#fce8ac", 2);
        disc(x + L + 4, y - 2, 1, 1, "#f0cc80");
      }
    }, "#966426");
    still("jar", () => {
      ell(31, 135, 9, 11, "541c0c 8c3414 bc5420 e07c38 fcac64", { sh: 1 });
      tube([[27, 123], [35, 123]], 2.6, 2.6, "8c3414 bc5420 e07c38 fcac64", {});
      line([[23, 133], [39, 134]], "#fcd090", 1);
    }, "#2c0c04");
    twinkle(f, 12, 68, 110, 6, "#b8ecff");
    twinkle(f, 36, 100, 118, 5, "#b8ecff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return persian_yakhchal_dome_hi;
},
function(){
const lighthouse_prism_blade_hi = (() => {
  // フレネル鏡の刃が七色に光る灯台大剣　12fps・48コマ
  const N = 164, A = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(A);
  let g = fb, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const hexCache = {}, rampCache = {}, layers = {}, pool = [];

  function col(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = (a >> 8) & 255, bb = (a >> 16) & 255;
    return (0xff000000 | (Math.round(bb + (((b >> 16) & 255) - bb) * t) << 16) | (Math.round(gg + (((b >> 8) & 255) - gg) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0;
  }
  // 暗い順に並べた色列から中間色を足した階調表を作る
  function ramp(s) {
    let r = rampCache[s];
    if (r) return r;
    const src = s.split(" ").map(h => col("#" + h));
    const n = (src.length - 1) * 2 + 1;
    r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      r[i] = mix(src[k], src[k + 1], i / 2 - k);
    }
    return (rampCache[s] = r);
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 質感：明るさの増減を返す
  const TX = {
    wood: (x, y) => { const w = y * 0.42 + noise(x * 0.05, y * 0.11) * 6; return ((w % 2 + 2) % 2 < 0.32 ? -0.16 : 0.02) + (noise(x * 0.12, y * 0.9) - 0.5) * 0.12; },
    woodv: (x, y) => TX.wood(y, x),
    cloth: (x, y) => ((x + y * 2) % 4 === 0 ? -0.08 : (x * 2 + y) % 5 === 0 ? 0.06 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.08,
    brush: (x, y) => (noise(x * 0.06, y * 1.3) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.24 + (hash(x, y) > 0.94 ? 0.14 : hash(x, y) < 0.06 ? -0.15 : 0),
    fur: (x, y) => (noise(x * 0.75 + y * 0.25, y * 0.24) - 0.5) * 0.34,
    leaf: (x, y) => (noise(x * 0.22, y * 0.22) - 0.5) * 0.2 + (hash(x, y) > 0.96 ? 0.12 : 0),
    skin: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.1 + (hash(x >> 1, y >> 1) > 0.9 ? -0.09 : 0),
    fry: (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.36 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.2,
    soft: (x, y) => (noise(x * 0.09, y * 0.09) - 0.5) * 0.08
  };

  function put(x, y, c) {
    x += ox; y += oy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    g[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function tone(r, t, x, y, tex) {
    if (tex) t += tex(x, y);
    t += (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.09;
    const k = Math.round(t * (r.length - 1));
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  // 自由形状：fnが明るさ(0〜1)を返す。null は塗らない
  function area(x0, y0, x1, y1, m, fn, tex) {
    const r = ramp(m);
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const t = fn(x, y);
        if (t !== null) put(x, y, tone(r, t, x, y, tex));
      }
    }
  }
  // 球状の陰影を持つ楕円
  function ell(cx, cy, rx, ry, m, o) {
    o = o || {};
    const r = ramp(m), a = o.a || 0, ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
        let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.42) / 1.42 + (o.b || 0);
        if (ny > 0.4 && d > 0.7) t += 0.11;
        if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.94) t += (h - 0.94) * 8 * o.sh; }
        put(x, y, tone(r, t, x, y, o.tex));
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
  // 面取りのある多角形（左上が明るく右下が暗い）
  function poly(p, m, o) {
    o = o || {};
    const r = ramp(m);
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const base = o.t === undefined ? 0.56 : o.t, gr = o.g === undefined ? 0.4 : o.g, bv = o.bv === undefined ? 2 : o.bv;
    for (let y = Math.floor(b); y <= Math.ceil(d); y++) {
      for (let x = Math.floor(a); x <= Math.ceil(c); x++) {
        if (!inside(p, x, y)) continue;
        let t = base + gr * (0.5 - (x - a) / (c - a || 1) * 0.45 - (y - b) / (d - b || 1) * 0.55);
        if (bv) {
          if (!inside(p, x - bv * 0.6, y - bv)) t += 0.2;
          else if (!inside(p, x + bv * 0.6, y + bv)) t -= 0.2;
        }
        put(x, y, tone(r, t, x, y, o.tex));
      }
    }
  }
  const tD = new Float32Array(A), tX = new Float32Array(A), tY = new Float32Array(A), tS = new Float32Array(A), tM = new Int32Array(A);
  let mark = 0;
  // 折れ線に沿った丸棒（円柱の陰影）。band(s,side) で位置ごとの縞や節を足せる
  function tube(p, r0, r1, m, o) {
    o = o || {};
    const r = ramp(m), seg = [], R = Math.max(r0, r1), hits = [];
    let total = 0;
    for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); total += l; }
    mark++;
    let run = 0;
    for (let k = 0; k < seg.length; k++) {
      const a = p[k], b = p[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1;
      for (let y = Math.max(1, Math.floor(Math.min(a[1], b[1]) - R)); y <= Math.min(N - 2, Math.ceil(Math.max(a[1], b[1]) + R)); y++) {
        for (let x = Math.max(1, Math.floor(Math.min(a[0], b[0]) - R)); x <= Math.min(N - 2, Math.ceil(Math.max(a[0], b[0]) + R)); x++) {
          let s = ((x - a[0]) * dx + (y - a[1]) * dy) / L;
          s = s < 0 ? 0 : s > 1 ? 1 : s;
          const q = (run + s * seg[k]) / (total || 1), w = r0 + (r1 - r0) * q;
          const ex = x - a[0] - s * dx, ey = y - a[1] - s * dy, d = (ex * ex + ey * ey) / (w * w);
          if (d > 1) continue;
          const i = y * N + x;
          if (tM[i] !== mark) { tM[i] = mark; hits.push(i); } else if (d >= tD[i]) continue;
          tD[i] = d; tX[i] = ex / w; tY[i] = ey / w; tS[i] = q;
        }
      }
      run += seg[k];
    }
    for (const i of hits) {
      const x = i % N, y = (i / N) | 0, nx = tX[i], ny = tY[i], nz = Math.sqrt(Math.max(0, 1 - tD[i]));
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.38) / 1.38 + (o.b || 0);
      if (ny > 0.35 && tD[i] > 0.62) t += 0.11;
      if (o.sh) { const h = -0.4 * nx - 0.5 * ny + 0.77 * nz; if (h > 0.93) t += (h - 0.93) * 8 * o.sh; }
      if (o.band) t += o.band(tS[i] * total, nx * 0.6 + ny * 0.8);
      put(x, y, tone(r, t, x, y, o.tex));
    }
  }
  function line(p, c, w) {
    const k = col(c), W = w || 1, h = W >> 1;
    for (let s = 1; s < p.length; s++) {
      const a = p[s - 1], b = p[s];
      const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * i / n) - h, y = Math.round(a[1] + (b[1] - a[1]) * i / n) - h;
        for (let u = 0; u < W; u++) for (let v = 0; v < W; v++) put(x + u, y + v, k);
      }
    }
  }
  function curve(p, step) {
    const q = [], n = step || 6;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
      }
    }
    q.push(p[p.length - 1]);
    return q;
  }
  function rect(x, y, w, h, c) {
    const k = col(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, Math.round(y) + j, k);
  }
  function disc(cx, cy, rx, ry, c) {
    const k = col(c);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / (rx + 0.3), v = (y - cy) / (ry + 0.3);
        if (u * u + v * v <= 1) put(x, y, k);
      }
    }
  }
  // 部品を描いて輪郭線と落ち影を付けて重ねる
  function render(fn) {
    const prev = g, a = ox, b = oy, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    const buf = pool.pop() || new Uint32Array(A);
    g = buf; ox = 0; oy = 0; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    const L = { idx: [], col: [], ol: [], sh: [] };
    for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 3); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 3); x++) {
        const i = y * N + x;
        if (buf[i]) { L.idx.push(i); L.col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) L.ol.push(i);
        else if (buf[i - N * 2 - 1] || buf[i - N * 3 - 2]) L.sh.push(i);
      }
    }
    L.box = [bx0 - 1, by0 - 1, bx1 + 3, by1 + 3];
    for (let i = 0; i < L.idx.length; i++) buf[L.idx[i]] = 0;
    pool.push(buf);
    g = prev; ox = a; oy = b; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return L;
  }
  function blit(L, edge, dx, dy) {
    const d = dy * N + dx;
    bx0 = Math.min(bx0, L.box[0] + dx); by0 = Math.min(by0, L.box[1] + dy);
    bx1 = Math.max(bx1, L.box[2] + dx); by1 = Math.max(by1, L.box[3] + dy);
    const lim = i => { const x = (i % N) + dx, y = ((i / N) | 0) + dy; return x > 0 && y > 0 && x < N - 1 && y < N - 1; };
    if (edge !== "") {
      for (const i of L.sh) { if (!lim(i)) continue; const c = g[i + d]; if (c) g[i + d] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
      const k = col(edge || "#251728");
      for (const i of L.ol) if (lim(i)) g[i + d] = k;
    }
    for (let j = 0; j < L.idx.length; j++) { const i = L.idx[j]; if (lim(i)) g[i + d] = L.col[j]; }
  }
  // 毎コマ描く部品
  function part(fn, edge) { blit(render(fn), edge, ox, oy); }
  // 一度だけ描いて使い回す部品（dx,dy で移動できる）
  function still(key, fn, edge, dx, dy) {
    const L = layers[key] || (layers[key] = render(fn));
    blit(L, edge, Math.round(dx || 0), Math.round(dy || 0));
  }
  // 十字のきらめき
  function star(x, y, r, c) {
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    const C = c || "#ffe27a";
    for (let k = 1; k <= r; k++) {
      const k2 = col(k > r * 0.55 ? C : "#ffffff");
      put(x - k, y, k2); put(x + k, y, k2); put(x, y - k, k2); put(x, y + k, k2);
    }
    rect(x - 1, y - 1, 3, 3, "#ffffff");
    if (r > 4) { put(x - 2, y - 2, col(C)); put(x + 2, y - 2, col(C)); put(x - 2, y + 2, col(C)); put(x + 2, y + 2, col(C)); }
  }
  // f が at から len コマの間だけ瞬く
  function twinkle(f, at, x, y, r, c, T) {
    const len = 12, t = ((f - at) % (T || 48) + (T || 48)) % (T || 48);
    if (t < len) star(x, y, Math.round(Math.sin((t + 0.5) / len * Math.PI) * r), c);
  }
  // 立ちのぼる湯気（不透明の小さな帯）
  function steam(x, y, h, p, seed, w) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = ((k / 34 - p * 2 + seed) % 1 + 1) % 1;
        if (u > 0.76) continue;
        const rr = (w || 2.4) * Math.sin((u + 0.06) / 0.84 * Math.PI) * (1 - k / h * 0.45);
        if (rr < 0.6) continue;
        const sx = x + Math.sin(k * 0.17 - p * TAU + seed * 5) * (2 + k * 0.08);
        disc(sx, y - k, rr, 0.8, "#ffffff");
        put(Math.round(sx + rr * 0.6), Math.round(y - k), col("#d3d6f2"));
        if (rr > 1.8) put(Math.round(sx + rr * 0.2), Math.round(y - k), col("#e8eafc"));
      }
    }, "#aaa6cc");
  }

  const T = 48;
  const STEEL = "243050 3c5078 6884ac 9cb8d8 ccdef0 f4faff";
  const GLASS = "1c4c8c 2c7cbc 54b4dc 98e0f0 d8fcfc ffffff";
  const BRASS = "3c2204 6c440a a07414 d4a428 f8d858 fff6b0";
  const WHITE = "7880a0 a8b0c8 d8dce8 fafcff";
  const RED = "500610 8c0e1c c82030 f04c48 ff9c8c";
  const GRIP = "14102c 241c4c 382c70 544498 7c6cc0";
  // 刀身の座標系：柄元から切っ先へ
  const ox0 = 55, oy0 = 110, ux = 0.7071, uy = -0.7071, vx = 0.7071, vy = 0.7071;
  const P = (s, t) => [ox0 + ux * s + vx * t, oy0 + uy * s + vy * t];
  const LEN = 134;
  function blade(x, y) {
    const dx = x - ox0, dy = y - oy0;
    const s = dx * ux + dy * uy, t = dx * vx + dy * vy;
    if (s < 0 || s > LEN) return null;
    const w = s < 108 ? 18 - s * 0.018 : (18 - 108 * 0.018) * (LEN - s) / (LEN - 108);
    return Math.abs(t) > w ? null : [s, t, w];
  }
  function lantern(x, y, p) {
    part(() => {
      tube([[x, y + 7], [x, y + 12]], 3, 3, BRASS, {});
      poly([[x - 7, y - 7], [x + 7, y - 7], [x + 6, y + 8], [x - 6, y + 8]], WHITE, { t: 0.58, g: 0.7, bv: 1 });
      rect(x - 6, y + 2, 13, 3, "#c82030");
      rect(x - 4, y - 5, 9, 6, Math.sin(p * 4) > -0.3 ? "#fff3a0" : "#f4c440");
      line([[x, y - 5], [x, y]], "#6c440a", 1);
      tube([[x - 9, y - 8], [x + 9, y - 8]], 2.2, 2.2, BRASS, { sh: 1 });
      poly([[x - 7, y - 10], [x, y - 17], [x + 7, y - 10]], RED, { t: 0.55, g: 0.6, bv: 1 });
      ell(x, y - 18, 2, 2, BRASS, { sh: 2 });
      tube([[x - 7, y + 9], [x + 7, y + 9]], 2.2, 2.2, BRASS, { sh: 1 });
    }, "#1c0c02");
  }
  function scene(f, p) {
    still("grip", () => {
      tube([P(-5, 0), P(-36, 0)], 6, 6, GRIP, { sh: 0.8, band: s => ((s % 7) < 2.4 ? -0.24 : (s % 7) < 3.6 ? 0.18 : 0) });
      const e = P(-43, 0);
      ell(e[0], e[1], 10, 10, BRASS, { sh: 1.6 });
      ell(e[0], e[1], 4.6, 4.6, GLASS, { sh: 2 });
    }, "#100820");
    still("blade", () => {
      area(40, 4, 160, 126, STEEL, (x, y) => {
        const b = blade(x, y);
        if (!b) return null;
        const [s, t, w] = b;
        const e = Math.abs(t) / w;
        let v = t < 0 ? 0.78 : 0.48;
        if (e > 0.78) v = t < 0 ? 0.98 : 0.66;
        else if (e > 0.62) v -= 0.22;
        return v + (noise(s * 0.05, t * 0.8) - 0.5) * 0.14;
      });
      // 中央の硝子の溝
      area(40, 4, 160, 126, GLASS, (x, y) => {
        const b = blade(x, y);
        if (!b || b[0] < 6 || b[0] > 112) return null;
        return Math.abs(b[1]) > 6 ? null : 0.3 - b[1] / 24 + (Math.abs(b[1]) > 4.8 ? -0.2 : 0);
      });
      // 同心円のプリズムレンズ
      const lens = [[20, 12.5], [47, 11.5], [73, 10.5], [97, 9]];
      for (const l of lens) {
        const c = P(l[0], 0), R = l[1];
        area(c[0] - R - 2, c[1] - R - 2, c[0] + R + 2, c[1] + R + 2, BRASS, (x, y) => {
          const d = Math.hypot(x - c[0], y - c[1]);
          return d > R + 1.6 || d < R - 1.4 ? null : 0.62 - (x - c[0] + y - c[1]) / (R * 3.4);
        });
        area(c[0] - R, c[1] - R, c[0] + R, c[1] + R, GLASS, (x, y) => {
          const dx = x - c[0], dy = y - c[1], d = Math.hypot(dx, dy);
          if (d > R - 1.4) return null;
          const ring = Math.floor(d / 2.4);
          let v = 0.52 + (ring % 2 ? -0.2 : 0.14) + (dx + dy) / (R * 4) * (ring % 2 ? -1 : 1);
          if (d < 2.6) v = 0.92;
          if (Math.hypot(dx + R * 0.4, dy + R * 0.42) < R * 0.18) v = 1;
          return v;
        });
      }
      line([P(4, -14.4), P(106, -13), P(132, -0.5)], "#f4faff", 1);
    }, "#0c1430");
    // 下から上へ駆ける七色の光
    part(() => {
      const t = f % 24;
      const head = t / 18 * (LEN + 30) - 8;
      const hues = ["#ff4458", "#ff9424", "#ffe634", "#58e450", "#34d4fc", "#4c6cfc", "#b060f4"];
      for (let y = 4; y < 128; y++) for (let x = 40; x < 160; x++) {
        const b = blade(x, y);
        if (!b) continue;
        const d = head - b[0] - Math.abs(b[1]) * 0.55;
        if (d < 0 || d >= 21) continue;
        const k = Math.floor(d / 3);
        if (k === 0) put(x, y, col("#ffffff"));
        else if (k < 3 || (x + y) % 2 === 0 || Math.abs(b[1]) < 3) put(x, y, col(hues[k]));
      }
    }, "");
    still("guard", () => {
      const a = P(-1, -30), m = P(-4, 0), b = P(-1, 30);
      tube(curve([a, P(-5, -16), m, P(-5, 16), b], 8), 5.6, 5.6, BRASS, { sh: 1.8 });
      for (const t of [-17, 17]) { const c = P(-4, t); ell(c[0], c[1], 2.4, 2.4, GLASS, { sh: 2 }); }
      ell(m[0], m[1], 12, 12, BRASS, { sh: 1.6 });
      ell(m[0], m[1], 7.6, 7.6, RED, { sh: 2 });
      put(m[0] - 3, m[1] - 3, col("#ffffff"));
      put(m[0] - 2, m[1] - 3, col("#ffffff"));
    }, "#1c0c02");
    const L = P(-1, -31), R = P(-1, 31);
    lantern(Math.round(L[0]), Math.round(L[1]) - 8, p);
    lantern(Math.round(R[0]) + 2, Math.round(R[1]) - 8, p + Math.PI / 4);
    // 灯台の光条
    part(() => {
      for (let i = 0; i < 2; i++) {
        const a = -0.75 + Math.sin(p + i * Math.PI) * 0.35;
        const c = i ? [Math.round(R[0]) + 2, Math.round(R[1]) - 10] : [Math.round(L[0]), Math.round(L[1]) - 10];
        const dir = i ? 0.35 : Math.PI + 0.3;
        for (const d of [-0.22, 0.04]) line([[c[0] + Math.cos(dir + d) * 11, c[1] + Math.sin(dir + d) * 11], [c[0] + Math.cos(dir + d) * (17 + Math.sin(p * 2 + i) * 3), c[1] + Math.sin(dir + d) * (17 + Math.sin(p * 2 + i) * 3)]], "#fff3a0", 2);
      }
    }, "#a06c08");
    const tip = P(132, 0), m1 = P(73, 0), m2 = P(20, 0);
    twinkle(f, 14, tip[0] - 2, tip[1] + 2, 9, "#98e0f0");
    twinkle(f, 30, m1[0] - 4, m1[1] - 5, 6, "#98e0f0");
    twinkle(f, 2, m2[0] - 5, m2[1] - 5, 6, "#98e0f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % T) + T) % T;
    fb.fill(0);
    g = fb; ox = 0; oy = 0;
    scene(f, f / T * TAU);
    out.set(fb);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lighthouse_prism_blade_hi;
}
]);
