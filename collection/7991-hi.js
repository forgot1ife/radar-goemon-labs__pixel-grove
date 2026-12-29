window.pixelBatch("7991-hi",[
function(){
const wind_sculpted_sastrugi_hi = (() => {
  // 極地の風が雪面に刻んだ波紋の雪丘床　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const SNOW = R("#4c5c9c", "#6e86c0", "#9cb8e2", "#c8ddf6", "#ecf6ff", "#ffffff");
  const ICE = R("#14204c", "#24407c", "#3864a8", "#5a94cc", "#94c8e8");

  // 上面の座標。u は左→右（手前の辺沿い）、v は手前→奥
  const O = [16, 92], EU = [86, 30], EV = [46, -34];
  function top(u, v, h) { return [O[0] + EU[0] * u + EV[0] * v, O[1] + EU[1] * u + EV[1] * v - h]; }
  // 風紋の高さ。尾根は鋭く、風下側は切り立つ
  function ridge(u, v) {
    const warp = noise(u * 3.1, v * 2.3) * 0.55 + Math.sin(u * 5.2) * 0.1;
    const s = ((v * 3.3 + u * 0.9 + warp) % 1 + 1) % 1;
    const amp = 0.45 + noise(u * 2.2 + 5, v * 3 + 1) * 0.85;
    return (s < 0.78 ? Math.pow(s / 0.78, 2.2) : Math.max(0, 1 - (s - 0.78) / 0.09)) * 15 * amp;
  }
  function height(u, v) { return ridge(u, v) * Math.min(1, 0.45 + Math.min(u, 1 - u) * 6); }
  function surface() {
    const NU = 230, NV = 190;
    for (let j = NV; j >= 0; j--) {
      const v = j / NV;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU, h = height(u, v);
        const hu = (height(Math.min(1, u + 0.012), v) - h) / 0.012;
        const hv = (height(u, Math.min(1, v + 0.012)) - h) / 0.012;
        let t = 0.7 - hv * 0.0036 + hu * 0.0016 + h * 0.008;
        if (hv < -60) t = 0.2 + h * 0.012;
        else if (hv > 70 && h > 9) t = 0.98;
        const [x, y] = top(u, v, h);
        const X = Math.round(x), Y = Math.round(y);
        t += (noise(X * 0.4, Y * 0.7) - 0.5) * 0.12;
        const c = shade(SNOW, t, X, Y);
        px(X, Y, c); px(X, Y + 1, c);
        if (j === 0) for (let k = 2; k <= Math.ceil(h) + 1; k++) px(X, Y + k, shade(SNOW, 0.66 - k * 0.012, X, Y + k));
      }
    }
  }
  function sides() {
    // 手前の断面（雪の層と氷）
    const depth = 29;
    const faceFill = (ax, ay, bx, by, dimK, seed) => {
      for (let x = ax; x <= bx; x++) {
        const s = (x - ax) / (bx - ax), y0 = Math.round(ay + (by - ay) * s);
        const d = depth + Math.round(noise(x * 0.13, seed) * 8) - 3;
        for (let k = 0; k <= d; k++) {
          const layer = k + Math.sin(x * 0.09 + seed) * 2.4 + noise(x * 0.07, seed + 3) * 4;
          let c;
          if (layer < 9) c = shade(SNOW, 0.66 - dimK - layer * 0.02 + (noise(x * 0.5, k * 0.5) - 0.5) * 0.2, x, y0 + k);
          else if (layer < 11) c = shade(SNOW, 0.92 - dimK, x, y0 + k);
          else if (layer < 20) c = shade(SNOW, 0.42 - dimK + (noise(x * 0.3, k * 0.6) - 0.5) * 0.3, x, y0 + k);
          else {
            const crack = noise(x * 0.18 + k * 0.1, k * 0.09) > 0.64 ? 0.26 : 0;
            c = shade(ICE, 0.72 - dimK - (k - 20) * 0.022 + crack, x, y0 + k);
          }
          if (k === d) c = C("#14204c");
          px(x, y0 + k, c);
        }
      }
    };
    faceFill(16, 93, 102, 123, 0, 1);
    faceFill(102, 123, 148, 92, 0.22, 7);
  }
  function scene(f, T) {
    off(0, -1, () => {
      stamp("sides", () => {
        sides();
        for (const [x, y] of [[30, 116], [52, 130], [84, 138], [120, 136], [138, 116]]) {
          fill([[x - 3, y], [x, y - 5], [x + 4, y - 1], [x + 1, y + 4]], (px0, py) => shade(ICE, 0.95 - (px0 - x + py - y) * 0.06, px0, py));
          px(x - 1, y - 2, C("#ffffff"));
        }
      });
      stamp("surface", surface, 0, 0, { shadow: false, edge: C("#3c4c8c") });
      // 尾根を走る地吹雪
      for (let i = 0; i < 74; i++) {
        const speed = 1 + (i % 2), u = ((hash(i, 1) + f / 48 * speed) % 1), v = hash(1, i) * 0.96;
        const lift = height(u, v) + 2 + hash(i, 7) * 7 + Math.sin(u * 18 + i) * 2;
        const [x, y] = top(u, v, lift);
        const big = i % 5 === 0;
        if (u < 0.03 || u > 0.97) continue;
        if (big) part(() => { px(x, y, C("#ffffff")); px(x - 1, y, C("#ffffff")); px(x, y - 1, C("#ffffff")); px(x - 1, y - 1, C("#ecf6ff")); px(x - 3, y - 1, C("#c8ddf6")); px(x - 5, y - 2, C("#c8ddf6")); }, { edge: C("#5a74b4") });
        else { px(x, y, C("#ffffff")); px(x - 1, y, C("#ecf6ff")); px(x - 2, y, C("#c8ddf6")); }
      }
    });
    // 吹き流れる風の筋
    for (const [y0, ph, x0] of [[44, 0, 48], [30, 18, 68], [54, 32, 96], [38, 40, 56]]) {
      const s = ((f + ph) % 48) / 48, len = Math.sin(s * Math.PI) * 30;
      if (len < 8) continue;
      const x = x0 + s * 40;
      part(() => {
        const pts = spline([[x - len, y0 + 3], [x - len * 0.5, y0 - 1], [x, y0], [x + 6, y0 - 4], [x + 3, y0 - 7]], 8);
        const n = len > 18 ? pts.length : pts.length - 8;
        for (let i = 0; i < n - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], C(i > 8 ? "#ffffff" : "#c8ddf6"), 2);
      }, { edge: C("#5a74b4") });
    }
    for (let i = 0; i < 12; i++) {
      const s = ((f + i * 8) % 48) / 48;
      const x = 16 + ((hash(i, 3) * 110 + s * 36) % 136), y = 24 + hash(3, i) * 36 + s * 10;
      part(() => disc(x, y, i % 4 === 0 ? 1.8 : 1, C("#ffffff")), { edge: C("#6c88c4") });
    }
    twinkle(f, 3, 58, 80, 7, "#b8e8ff");
    twinkle(f, 19, 118, 76, 8, "#b8e8ff");
    twinkle(f, 35, 92, 100, 6, "#b8e8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wind_sculpted_sastrugi_hi;
},
function(){
const bg_subterranean_crystal_bridge_hi = (() => {
  // 発光結晶が天井を彩る地底渓谷の石橋景　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const VOID = R("#070a20", "#0d1336", "#161e4e", "#222e68", "#33468a");
  const FAR = R("#141844", "#1e2860", "#2c3c7c", "#3c5698");
  const ROCK = R("#0c0a22", "#1b1638", "#2e2852", "#463e6e", "#665c8e", "#8e86b0");
  const STONE = R("#181430", "#2e2a4c", "#4c466a", "#716a8c", "#9c94b0", "#c8c2d8");
  const CRY = R("#10246c", "#1c4cb0", "#2484dc", "#48c4f8", "#9cf0ff", "#ffffff");
  const VIO = R("#2a1470", "#4c2cb0", "#7c50e0", "#b088fc", "#e4d0ff");
  const X0 = 14, X1 = 149, Y0 = 16, Y1 = 147;

  function inFrame(x, y) {
    const qx = Math.max(X0 + 14 - x, x - (X1 - 14), 0), qy = Math.max(Y0 + 14 - y, y - (Y1 - 14), 0);
    return x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && qx * qx + qy * qy <= 196;
  }
  const put = (x, y, c) => { if (inFrame(x, y)) px(x, y, c); };
  // 岩肌：粗い面の寄せ集め
  function rockShade(x, y, base) {
    const gx = x * 0.11 + noise(x * 0.07, y * 0.07) * 2, gy = y * 0.14 + noise(x * 0.09 + 9, y * 0.09) * 2;
    const cell = hash(Math.floor(gx), Math.floor(gy));
    const ex = gx - Math.floor(gx), ey = gy - Math.floor(gy);
    let t = base + (cell - 0.5) * 0.34;
    if (ex < 0.14 || ey < 0.14) t += 0.16;
    else if (ex > 0.86 || ey > 0.86) t -= 0.14;
    return shade(ROCK, t, x, y);
  }
  function backdrop() {
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const d = Math.hypot((x - 82) / 62, (y - 74) / 56);
      let t = 0.95 - d * 0.72 + (noise(x * 0.06, y * 0.06) - 0.5) * 0.3;
      put(x, y, shade(VOID, t, x, y));
    }
    // 遠くの岩柱
    for (const [cx, w, top] of [[50, 9, 62], [66, 5, 86], [100, 7, 74], [118, 10, 56], [84, 4, 98]]) {
      for (let y = top; y <= Y1; y++) {
        const hw = w * (0.5 + (y - top) / 120) + noise(y * 0.2, cx) * 4 - 2;
        for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) put(x, y, shade(FAR, 0.55 - (x - cx) / hw * 0.22 - (y - top) / 160 + (noise(x * 0.25, y * 0.12) - 0.5) * 0.4, x, y));
      }
    }
  }
  function walls() {
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const ceil = 33 + noise(x * 0.09, 2) * 17 - 7 + Math.abs(x - 82) * 0.14;
      const left = X0 + 17 + noise(y * 0.08, 5) * 14 - 5 + (y > 102 ? (y - 102) * 0.55 : 0) - (y < 76 ? 0 : 4);
      const right = X1 - 17 - noise(y * 0.08, 11) * 14 + 5 - (y > 102 ? (y - 102) * 0.55 : 0) + (y < 76 ? 0 : 4);
      if (y < ceil) put(x, y, rockShade(x, y, y > ceil - 3 ? 0.62 : 0.3));
      else if (x < left) put(x, y, rockShade(x, y, x > left - 3 ? 0.68 : 0.36));
      else if (x > right) put(x, y, rockShade(x, y, x < right + 3 ? 0.56 : 0.28));
    }
    // 天井のつらら岩
    for (const [x, len, w] of [[40, 16, 4], [70, 11, 3], [94, 19, 5], [122, 12, 4], [58, 8, 3]]) {
      const top = 30 + noise(x * 0.09, 2) * 10;
      fill([[x - w, top], [x + w, top], [x + 1, top + len]], (px0, py) => rockShade(px0, py, px0 < x ? 0.55 : 0.25));
    }
  }
  function deckY(x) { const u = (x - 82) / 60; return 104 - 9 * (1 - u * u); }
  function bridge() {
    for (let x = 22; x <= 142; x++) {
      const top = Math.round(deckY(x)), u = (x - 82) / 46;
      const under = Math.abs(u) < 1 ? top + 11 + Math.round((1 - Math.sqrt(1 - u * u)) * 30) : top + 41;
      for (let y = top; y <= under; y++) {
        const d = y - top;
        let c;
        if (d < 2) c = shade(STONE, 0.92 - Math.abs(x - 82) / 200, x, y);
        else if (d < 5) c = shade(STONE, 0.68 + (x % 9 === 0 ? -0.3 : 0), x, y);
        else if (d === 5) c = C("#181430");
        else {
          const row = Math.floor((d - 6) / 5), joint = (x + row * 5) % 11 === 0 || (d - 6) % 5 === 4;
          c = shade(STONE, (joint ? 0.14 : 0.46) - (d - 6) / 110 - (x - 82) / 320 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.3, x, y);
        }
        if (y >= under - 1) c = y === under ? C("#48c4f8") : C("#181430");
        put(x, y, c);
      }
    }
    // 欄干の小柱と鎖
    for (let x = 34; x <= 130; x += 16) {
      const y = Math.round(deckY(x));
      for (let j = 1; j <= 10; j++) for (let i = -2; i <= 2; i++) put(x + i, y - j, shade(STONE, 0.74 - (i + 2) * 0.13, x + i, y - j));
      for (let i = -3; i <= 3; i++) { put(x + i, y - 11, C("#c8c2d8")); put(x + i, y - 10, C("#716a8c")); }
      if (x < 130) curve([[x + 2, y - 8], [x + 8, deckY(x + 8) - 3], [x + 14, deckY(x + 16) - 8]], C("#9c94b0"));
    }
  }
  // 六角柱の水晶
  function shard(bx, by, ang, len, w, m, glow) {
    const dx = Math.sin(ang), dy = -Math.cos(ang), nx = -dy, ny = dx;
    const at = (s, o) => [bx + dx * len * s + nx * w * o, by + dy * len * s + ny * w * o];
    const tip = at(1, 0);
    part(() => {
      fill([at(0, -1), at(0.74, -1), tip, at(0.8, -0.15), at(0, -0.15)], (x, y) => shade(m, 0.74 + glow - ((x - bx) * dx + (y - by) * dy) / len * 0.14, x, y));
      fill([at(0, -0.15), at(0.8, -0.15), tip, at(0.72, 1), at(0, 1)], (x, y) => shade(m, 0.3 + glow + ((x - bx) * dx + (y - by) * dy) / len * 0.3, x, y));
      line(at(0.04, -0.15)[0], at(0.04, -0.15)[1], at(0.8, -0.15)[0], at(0.8, -0.15)[1], shade(m, 0.95 + glow, 1, 1));
      line(at(0.8, -0.15)[0], at(0.8, -0.15)[1], tip[0], tip[1], C("#ffffff"));
    }, { edge: C("#101c60") });
  }
  const CRYSTALS = [
    [48, 31, 2.75, 22, 5, 0, 0], [56, 34, 3.14, 30, 6, 0, 1], [65, 31, 3.5, 17, 4, 0, 2],
    [104, 30, 2.8, 16, 4, 1, 3], [113, 32, 3.14, 25, 5.5, 1, 4], [121, 33, 3.6, 17, 4, 1, 5], [83, 27, 3.14, 13, 3.4, 0, 6],
    [26, 84, 1.0, 22, 5, 0, 7], [24, 92, 1.55, 16, 4, 1, 8], [28, 74, 0.45, 15, 3.6, 0, 9],
    [138, 66, -0.9, 23, 5, 0, 10], [139, 76, -1.5, 17, 4.2, 1, 11], [137, 57, -0.35, 14, 3.4, 0, 12],
    [30, 146, -0.1, 24, 5, 1, 13], [21, 147, -0.55, 15, 4, 0, 14], [40, 147, 0.45, 14, 3.6, 0, 15],
    [132, 146, 0.1, 27, 5.5, 0, 16], [142, 147, 0.55, 15, 4, 1, 17], [121, 148, -0.5, 14, 3.4, 0, 18]
  ];
  function scene(f, T) {
    stamp("backdrop", backdrop, 0, 0, { edge: 0, shadow: false });
    // 谷底の発光する流れ
    for (let y = 134; y <= Y1; y++) for (let x = 46; x <= 118; x++) {
      const d = Math.abs(x - 82 - Math.sin(y * 0.3) * 6) / (4 + (y - 134) * 1.5);
      if (d < 1) put(x, y, shade(CRY, 0.62 - d * 0.4 + 0.2 * Math.sin(y * 0.9 - T * 4 + x * 0.12), x, y));
    }
    stamp("walls", walls);
    CRYSTALS.forEach(([x, y, a, len, w, v, i]) => {
      const pulse = Math.max(0, Math.sin(T * 2 - i * 0.9));
      shard(x, y, a, len, w, v ? VIO : CRY, pulse * 0.2 - 0.06);
    });
    // 水晶のまわりの淡い光
    for (const [cx, cy, r, ph, col] of [[56, 58, 15, 0, "#48c4f8"], [113, 54, 13, 2, "#b088fc"], [42, 80, 11, 4, "#48c4f8"], [122, 58, 11, 1, "#48c4f8"], [132, 126, 14, 3, "#9cf0ff"]]) {
      const p = 0.5 + 0.5 * Math.sin(T * 2 + ph), rr = r * (0.7 + 0.4 * p);
      for (let a = 0; a < TAU; a += 1.2 / rr) if (hash(Math.round(a * rr), ph) > 0.45) put(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, C(col));
    }
    stamp("bridge", bridge);
    // 橋を照らす灯
    for (const x of [34, 130]) {
      const y = deckY(x) - 15, k = 0.5 + 0.5 * Math.sin(T * 3 + x);
      part(() => {
        ell(x, y, 3.6, 4.2, CRY, { add: 0.2 + k * 0.2 });
        px(x - 1, y - 2, C("#ffffff"));
      }, { edge: C("#101c60") });
    }
    // 舞い落ちる光の粉
    for (let i = 0; i < 40; i++) {
      const s = ((f + hash(i, 5) * 48) % 48) / 48;
      const x = 26 + hash(i, 1) * 112 + Math.sin(s * TAU + i) * 3, y = 34 + hash(1, i) * 70 + s * 34;
      const c = C(i % 3 === 0 ? "#e4d0ff" : "#9cf0ff");
      if (Math.sin(s * Math.PI) > 0.3) {
        put(x, y, c);
        if (Math.sin(s * Math.PI) > 0.85) { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); put(x, y, C("#ffffff")); }
      }
    }
    twinkle(f, 0, 56, 62, 8, "#9cf0ff");
    twinkle(f, 14, 112, 56, 7, "#e4d0ff");
    twinkle(f, 27, 134, 118, 7, "#9cf0ff");
    twinkle(f, 38, 44, 82, 6, "#9cf0ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_subterranean_crystal_bridge_hi;
},
function(){
const card_shuffler_hand_hi = (() => {
  // 二束のカードが交差するリフル切り　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const SKIN = R("#6c2c30", "#a85040", "#d87c58", "#f4a67a", "#ffcaa0", "#ffe8cc");
  const SLEEVE = R("#0c1038", "#182060", "#2a3690", "#4454bc", "#7484e0");
  const CUFF = R("#8c84ac", "#c4bcd8", "#eeeaf6", "#ffffff");
  const RED = R("#4c0820", "#901228", "#cc2434", "#ee4c44", "#ff8c70");
  const CARD = R("#8880a8", "#bcb4d0", "#e6e0ee", "#fbf8ff", "#ffffff");
  const GOLD = R("#8c5410", "#d89820", "#ffd84c", "#fff6b0");

  // 4点で表す1枚の札。裏面の模様を面に沿って描く
  function card(q, dimK = 0) {
    const [a, b, c, d] = q;
    const n = Math.ceil(Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - d[0], c[1] - d[1])) * 1.4);
    const m = Math.ceil(Math.max(Math.hypot(d[0] - a[0], d[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1])) * 1.4);
    part(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u, x1 = d[0] + (c[0] - d[0]) * u, y1 = d[1] + (c[1] - d[1]) * u;
        for (let j = 0; j <= m; j++) {
          const v = j / m, x = Math.round(x0 + (x1 - x0) * v), y = Math.round(y0 + (y1 - y0) * v);
          const eu = Math.min(u, 1 - u), ev = Math.min(v, 1 - v);
          let col;
          if (eu < 0.09 || ev < 0.14) col = shade(CARD, 0.9 - u * 0.2 - dimK, x, y);
          else {
            const dm = Math.abs(u - 0.5) / 0.3 + Math.abs(v - 0.5) / 0.34;
            if (dm < 0.34) col = shade(GOLD, 0.8 - v * 0.4, x, y);
            else if (dm < 0.62) col = shade(CARD, 0.7 - dimK, x, y);
            else if (dm < 0.86) col = shade(RED, 0.3, x, y);
            else col = shade(RED, 0.68 - u * 0.24 - v * 0.14 - dimK + ((Math.floor(u * 12) + Math.floor(v * 8)) % 2 ? 0.14 : -0.04), x, y);
          }
          px(x, y, col);
        }
      }
    }, { edge: C("#3c0c28") });
  }
  // 重なった札の束。上端(ax,ay)から角度で傾ける
  function stack(cx, cy, mir, count) {
    const dir = [mir * 30, -13], side = [mir * 8, 27];
    const a = [cx - dir[0] / 2 - side[0] / 2, cy - dir[1] / 2 - side[1] / 2];
    const q = [a, [a[0] + dir[0], a[1] + dir[1]], [a[0] + dir[0] + side[0], a[1] + dir[1] + side[1]], [a[0] + side[0], a[1] + side[1]]];
    part(() => {
      for (let k = count; k >= 1; k--) {
        fill(q.map(p => [p[0], p[1] + k]), C(k % 2 ? "#e6e0ee" : "#8880a8"));
      }
    }, { edge: C("#3c0c28") });
    card(q);
  }
  function hand(mir, f) {
    const X = x => 82 + mir * (x - 82);
    stamp("palm" + mir, () => {
      // 手首と袖
      cap(X(14), 132, X(27), 116, 13, 13, SLEEVE, { tex: grainTex(0.18, 1.2) });
      cap(X(25), 118, X(32), 109, 13.4, 13, CUFF, { spec: 1 });
      disc(X(27), 121, 2.6, C("#ffd84c")); px(X(26), 120, C("#ffffff"));
      // 手のひら
      cap(X(33), 107, X(42), 90, 11.6, 14, SKIN, { spec: 0.6 });
      ell(X(44), 88, 15, 13, SKIN, { rot: -0.5 * mir, spec: 0.5 });
    }, mir * 8);
    // 奥の指
    stamp("fingers" + mir, () => {
      for (const [x0, y0, x1, y1, x2, y2] of [[40, 82, 39, 66, 47, 55], [48, 84, 50, 68, 59, 59], [54, 89, 61, 76, 70, 72]]) {
        cap(X(x0), y0, X(x1), y1, 6.4, 5.6, SKIN, { spec: 0.6 });
        cap(X(x1), y1, X(x2), y2, 5.6, 4.8, SKIN, { spec: 0.6 });
        line(X(x1 - 3), y1 + 1, X(x1 + 3), y1 + 3, C("#d87c58"));
      }
    }, mir * 8);
  }
  function thumb(mir, press) {
    const X = x => 90 - (1 - mir) * 8 + mir * (x - 82);
    part(() => {
      cap(X(36), 101, X(46), 101 - press, 8.2, 7, SKIN, { spec: 0.6 });
      cap(X(46), 101 - press, X(55), 96 - press * 1.4, 7, 5.2, SKIN, { spec: 0.6 });
      ell(X(54), 94.5 - press * 1.4, 4, 2.8, C("#ffd4cc"), { rot: -0.5 * mir });
      px(X(53), 93 - press * 1.4, C("#ffffff"));
      line(X(44), 96 - press, X(47), 105 - press, C("#d87c58"));
    }, { shadow: true });
  }
  function scene(f, T) {
    const k = f % 24;
    const press = Math.sin(k / 24 * TAU) * 1.6;
    hand(1, f); hand(-1, f);
    // 中央に積まれた混ざった束
    part(() => {
      for (let i = 9; i >= 1; i--) fill([[61, 124 + i], [103, 124 + i], [108, 134 + i], [56, 134 + i]], C(i % 2 ? (i % 4 === 1 ? "#cc2434" : "#e6e0ee") : "#8880a8"));
    }, { edge: C("#3c0c28") });
    card([[61, 122], [103, 122], [108, 134], [56, 134]]);
    stack(59, 66, 1, 9 - Math.floor(k / 5));
    stack(105, 66, -1, 9 - Math.floor((k + 2) / 5));
    // アーチを描いて落ちる札
    const falling = [];
    for (let i = 0; i < 8; i++) {
      const s = ((f + i * 3) % 24) / 24;
      falling.push({ s, mir: i % 2 ? -1 : 1 });
    }
    falling.sort((a, b) => b.s - a.s);
    for (const { s, mir } of falling) {
      const e = s * s;
      const cx = 82 - mir * (21 * (1 - s) * (1 - s) + 1), cy = 66 + e * 58 - Math.sin(s * Math.PI) * 8;
      const ang = mir * (-0.42 * (1 - s)), w = 15 + s * 5, h = 3.6 + Math.sin(s * Math.PI) * 2 + s * 1.4;
      card(rot(cx, cy, ang, [[-w, -h], [w, -h], [w + 3 * s, h], [-w - 3 * s, h]]), s * 0.08);
    }
    thumb(1, press); thumb(-1, -press);
    // 弧の軌道線
    const o = (f % 12);
    part(() => {
      for (let a = 0; a <= 1; a += 0.02) {
        if (((a * 24 - o * 0.5) % 4 + 4) % 4 > 2.2) continue;
        const x = 50 + a * 64, y = 40 - Math.sin(a * Math.PI) * 20;
        px(x, y, C("#ffffff")); px(x, y + 1, C("#a4d4ff"));
      }
    }, { edge: C("#3c5cac") });
    twinkle(f, 0, 82, 36, 8, "#ffd84c");
    twinkle(f, 12, 34, 40, 7, "#ffd84c");
    twinkle(f, 24, 130, 36, 7, "#ffd84c");
    twinkle(f, 36, 140, 82, 5, "#a4d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return card_shuffler_hand_hi;
},
function(){
const folding_mini_washer_hi = (() => {
  // 渦巻く水が回る折りたたみ小型洗濯機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const AQUA = R("#104860", "#1c7c94", "#34b0c0", "#64d8dc", "#a8f4ee", "#e4fffa");
  const WHITE = R("#5c6494", "#929cc4", "#c4cce6", "#eaeefa", "#ffffff");
  const WATER = R("#102c80", "#1c50bc", "#2c80e4", "#54b4f8", "#a4e4ff", "#ffffff");
  const STEEL = R("#242c4c", "#48547c", "#7884a8", "#b0bcd8", "#eef4ff");
  const CX = 82;

  // 蛇腹の一段。上が (y0, w0)、下が (y1, w1)
  function fold(y0, y1, w0, w1, m, addK) {
    for (let y = y0; y <= y1 + 14; y++) {
      for (let x = Math.ceil(CX - Math.max(w0, w1)); x <= CX + Math.max(w0, w1); x++) {
        const s0 = (x - CX) / w0, s1 = (x - CX) / w1;
        const top = y0 + 13 * Math.sqrt(Math.max(0, 1 - s0 * s0)) * (Math.abs(s0) <= 1 ? 1 : 0);
        const bot = y1 + 13 * Math.sqrt(Math.max(0, 1 - s1 * s1)) * (Math.abs(s1) <= 1 ? 1 : 0);
        if (y < top || y > bot) continue;
        const k = (y - top) / Math.max(1, bot - top);
        const w = w0 + (w1 - w0) * k, u = Math.max(-1, Math.min(1, (x - CX) / (w + 0.5)));
        let t = lit(u * 0.94, (w0 - w1) / (y1 - y0 + 4) * 0.3, Math.sqrt(1 - u * u * 0.9), 1.4) + addK;
        if (y < top + 1.5) t += 0.2;
        if (y > bot - 1.5) t -= 0.24;
        px(x, y, shade(m, t, x, y));
      }
    }
  }
  function tub() {
    fold(116, 128, 55, 52, AQUA, -0.02);
    fold(108, 116, 49, 55, WHITE, -0.04);
    fold(96, 108, 59, 49, AQUA, 0);
    fold(88, 96, 53, 59, WHITE, 0);
    fold(72, 88, 62, 53, AQUA, 0.04);
  }
  function water(f, T) {
    const cx = CX, cy = 72, rx = 55, ry = 17;
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.sqrt(u * u + v * v);
        if (d > 1) continue;
        const a = Math.atan2(v, u);
        const swirl = Math.sin(a * 3 + d * 10 - T * 4);
        const swirl2 = Math.sin(a * 2 - d * 17 + T * 6);
        let t = 0.42 + d * 0.16 - v * 0.14 + swirl * 0.2 + swirl2 * 0.07;
        if (swirl > 0.88 && d > 0.18 && d < 0.92) t = 0.95;
        if (d < 0.14) t = 0.08 + d * 1.6;
        if (d > 0.93) t = v < 0 ? 0.12 : 0.78;
        px(x, y, shade(WATER, t, x, y));
      }
    }
  }
  function bubble(x, y, r) {
    part(() => {
      ell(x, y, r, r, WHITE, { spec: 1.6, add: 0.1 });
      if (r > 2.6) { ell(x + r * 0.22, y + r * 0.22, r * 0.45, r * 0.45, C("#c4ecff")); px(x - r * 0.4, y - r * 0.45, C("#ffffff")); px(x - r * 0.4 + 1, y - r * 0.45, C("#ffffff")); }
    }, { edge: C("#2c60a8") });
  }
  function scene(f, T) {
    stamp("foot", () => {
      for (const x of [48, 116]) {
        cap(x, 138, x, 144, 9, 8, STEEL, { spec: 1 });
      }
    });
    stamp("tub", tub);
    stamp("rim", () => {
      ell(CX, 71, 65, 23, AQUA, { add: 0.12, spec: 1 });
      for (let a = 0.04; a < Math.PI; a += 0.008) {
        const x = CX + Math.cos(a) * 64, y = 71 + Math.sin(a) * 22;
        px(x, y, shade(WHITE, 0.9 - Math.cos(a) * 0.2, x | 0, y | 0)); px(x, y + 1, C("#929cc4"));
        for (let j = 2; j <= 5; j++) px(x, y + j, shade(AQUA, 0.58 - Math.cos(a) * 0.3 - j * 0.03, x | 0, y + j | 0));
      }
      ell(CX, 71.5, 57, 18.5, AQUA, { add: -0.28 });
    });
    water(f, T);
    // 水面から跳ねる波頭
    for (let i = 0; i < 3; i++) {
      const a = T * 2 + i * TAU / 3;
      const x = CX + Math.cos(a) * 36, y = 72 + Math.sin(a) * 10;
      const h = 6 + 3 * Math.sin(T * 4 + i * 2);
      part(() => {
        curve([[x - Math.sin(a) * -14, y - Math.cos(a) * 4], [x - Math.sin(a) * -4, y - h * 0.6], [x + Math.cos(a) * 2, y - h], [x + Math.sin(a) * -5, y - h * 0.5]], C("#a4e4ff"), 3);
        px(x + Math.cos(a) * 2, y - h - 1, C("#ffffff"));
      }, { edge: C("#1c50bc") });
    }
    // 泡
    for (let i = 0; i < 14; i++) {
      const a = T * (i % 2 ? 1 : 2) + i * 2.4, d = 0.3 + (i % 5) * 0.15;
      const x = CX + Math.cos(a) * 52 * d, y = 72 + Math.sin(a) * 15 * d;
      bubble(x, y, 2 + (i % 4) + Math.sin(T * 3 + i) * 0.7);
    }
    stamp("panel", () => {
      poly([[63, 116], [101, 116], [103, 122], [103, 134], [97, 139], [67, 139], [61, 134], [61, 122]], WHITE, { bevel: 0.3, lo: 0.3, hi: 0.9 });
      ell(74, 127, 7, 7, STEEL, { spec: 1.4 });
      ell(74, 127, 4.6, 4.6, WHITE, { spec: 1.4 });
      line(74, 123, 74, 127, C("#2c80e4"), 2);
      ell(90, 131, 3.4, 3.4, AQUA, { spec: 1.6 });
      line(68, 136, 96, 136, C("#929cc4"));
    });
    const on = f % 16 < 10;
    part(() => { ell(90, 122, 2.4, 2.4, on ? R("#1c7c3c", "#48e068", "#c0ffb8") : STEEL); if (on) px(89, 121, C("#ffffff")); });
    stamp("hose", () => {
      curve([[141, 90], [148, 98], [147, 114], [142, 124]], C("#48547c"), 7);
      curve([[141, 90], [148, 98], [147, 114], [142, 124]], C("#b0bcd8"), 3);
      cap(142, 124, 141, 131, 4.4, 4.4, AQUA, { spec: 1 });
      cap(136, 88, 143, 91, 4, 4, WHITE, { spec: 1 });
    });
    // 空に舞う泡
    const sky = [[34, 46, 6, 0], [56, 28, 4, 11], [104, 34, 7, 23], [130, 48, 4.4, 33], [80, 40, 3.4, 40], [122, 24, 3, 6]];
    for (const [x, y, r, ph] of sky) {
      const s = ((f + ph) % 48) / 48, e = Math.sin(s * Math.PI);
      if (e < 0.2) continue;
      bubble(x + Math.sin(s * 8 + ph) * 3, y + 12 - s * 24, r * (0.5 + e * 0.6));
    }
    twinkle(f, 2, 42, 64, 7, "#a4e4ff");
    twinkle(f, 18, 114, 76, 6, "#a4e4ff");
    twinkle(f, 34, 30, 100, 7, "#c4f4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_mini_washer_hi;
},
function(){
const envelope_moistener_roller_hi = (() => {
  // 封筒の糊を濡らす青いスポンジローラー　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const GLASS = R("#2c5888", "#5c92bc", "#94c4dc", "#cceaf4", "#ffffff");
  const WATER = R("#1c5ca8", "#3490d4", "#5cbcec", "#94dcf8", "#ccf4ff");
  const SPONGE = R("#102470", "#1c48b4", "#2c78e0", "#4ca8f4", "#8cd4fc", "#d4f4ff");
  const WHITE = R("#5c6494", "#929cc4", "#c4cce6", "#eaeefa", "#ffffff");
  const PAPER = R("#8c5c38", "#bc8c54", "#dcb474", "#f2d89c", "#fff0c8", "#fffbe8");
  const SEAL = R("#601020", "#a8202c", "#e04438", "#ff8c6c");
  const CX = 62;

  // 溝のある青いスポンジの円柱。phase で回転
  function roller(phase) {
    const x0 = 34, x1 = 90, cy = 36, r = 19;
    part(() => {
      for (let x = x0; x <= x1; x++) for (let y = cy - r; y <= cy + r; y++) {
        const v = (y - cy) / (r + 0.3);
        if (Math.abs(v) > 1) continue;
        const ang = Math.asin(v) + phase, z = Math.sqrt(1 - v * v);
        let t = lit(0, v, z, 0.6) + 0.04;
        const groove = ((ang / (TAU / 14)) % 1 + 1) % 1;
        if (groove < 0.18) t -= 0.24; else if (groove < 0.32) t += 0.14;
        const k = Math.floor(ang / (TAU / 56));
        const pore = hash(Math.floor((x - x0) / 2), ((k % 56) + 56) % 56);
        if (pore > 0.8) t -= 0.22; else if (pore < 0.14) t += 0.2;
        if (x < x0 + 3) t += 0.12;
        if (x > x1 - 4) t -= 0.14;
        px(x, y, shade(SPONGE, t, x, y));
      }
      ell(x1, cy, 5, r, SPONGE, { add: -0.14 });
      ell(x1, cy, 2.4, 9, SPONGE, { add: 0.1 });
    });
  }
  function scene(f, T) {
    stamp("bottle", () => {
      // 瓶の胴
      for (let y = 62; y <= 146; y++) {
        const top = y < 82 ? 17 + Math.sin(Math.min(1, (y - 62) / 20) * Math.PI / 2) * 19 : 36;
        const w = y > 138 ? 36 - (y - 138) * (y - 138) / 12 : top;
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
          const u = (x - CX) / w;
          let t = 0.78 - Math.abs(u + 0.2) * 0.26 - (y - 62) / 420;
          if (Math.abs(u) > 0.84) t = u < 0 ? 0.42 : 0.3;
          px(x, y, shade(GLASS, t, x, y));
        }
      }
    });
    // 中の水
    part(() => {
      for (let y = 78; y <= 141; y++) {
        const w = (y < 82 ? 30 : 32) - (y > 134 ? (y - 134) * (y - 134) / 6 : 0);
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
          const u = (x - CX) / w, surf = 84 + Math.sin(x * 0.17 + T * 2) * 1.8 + Math.sin(x * 0.31 - T) * 0.8;
          if (y < surf) continue;
          let t = 0.74 - (y - 84) / 130 - u * u * 0.34 - u * 0.1;
          if (noise(x * 0.09 + Math.sin(T) * 1.4, y * 0.12) > 0.66) t += 0.12;
          px(x, y, y < surf + 2 ? C("#e4fbff") : shade(WATER, t, x, y));
        }
      }
    }, { edge: C("#2c68a8") });
    // 水を吸い上げる芯と泡
    cap(CX, 62, CX + 1, 128, 4.6, 4.6, SPONGE, { tex: grainTex(0.3, 0.9), add: 0.12 });
    for (let i = 0; i < 7; i++) {
      const s = ((f + i * 7) % 48) / 48;
      const x = [38, 46, 78, 86, 50, 74, 42][i] + Math.sin(s * 11 + i) * 2, y = 134 - s * 46;
      const r = i % 3 === 0 ? 2.8 : 1.6;
      part(() => { ell(x, y, r, r, C("#ccf4ff")); if (r > 2) ell(x + 0.6, y + 0.6, 1.2, 1.2, C("#5cbcec")); px(x - 1, y - 1, C("#ffffff")); }, { edge: C("#1c5ca8") });
    }
    stamp("label", () => {
      poly([[43, 100], [81, 100], [81, 126], [43, 126]], WHITE, { bevel: 0.2, lo: 0.5, hi: 0.96 });
      line(46, 103, 78, 103, C("#2c78e0")); line(46, 123, 78, 123, C("#2c78e0"));
      ell(62, 116, 6.4, 6.4, SPONGE, { spec: 1.4 });
      fill([[56.5, 113.5], [62, 104.5], [67.5, 113.5]], (x, y) => shade(SPONGE, 0.66 - (x - 60) / 26, x, y));
      disc(59, 115, 1.6, C("#ffffff"));
    });
    // ガラスの照り返し
    cap(33, 88, 33, 130, 2.2, 2.2, C("#ffffff")); cap(33, 136, 35, 139, 1.6, 1.6, C("#ffffff"));
    line(39, 86, 39, 112, C("#ccf4ff")); cap(91, 92, 91, 124, 1.2, 1.2, C("#ccf4ff"));
    line(44, 70, 50, 66, C("#ffffff"), 2);
    stamp("collar", () => {
      lathe(CX, 57, 66, () => 22, WHITE, { spec: 1.6, tex: (x) => (x % 4 === 0 ? -0.2 : 0) });
      ell(CX, 57, 22, 4, WHITE, { add: 0.12 });
    });
    stamp("yoke", () => {
      for (const x of [28, 97]) {
        curve([[x < CX ? 44 : 80, 57], [x < CX ? 30 : 95, 52], [x, 36]], C("#48547c"), 8);
        curve([[x < CX ? 43 : 80, 56], [x < CX ? 29 : 93, 51], [x - 1, 36]], C("#c4cce6"), 3);
      }
    });
    roller(f / 48 * TAU * 2);
    stamp("caps", () => {
      for (const x of [28, 97]) {
        ell(x, 36, 6.4, 8, R("#6a3c10", "#b07818", "#ecb830", "#fff09c"), { spec: 1.6 });
        ell(x, 36, 2.6, 3.2, WHITE, { spec: 1 });
      }
    });
    // 封筒
    const nudge = Math.round(Math.max(0, Math.sin(T)) * 3);
    stamp("envelope", () => {
      poly([[88, 108], [149, 102], [152, 139], [92, 146]], PAPER, { lo: 0.42, hi: 0.86, tex: grainTex(0.14, 1.1) });
      // 開いたふた
      fill([[88, 108], [149, 102], [117, 80]], (x, y) => shade(PAPER, 0.84 - (y - 80) / 80 - (x - 117) / 260 + grainTex(0.12, 1.1)(x, y), x, y));
      curve([[93, 106], [117, 86], [144, 103]], C("#5cbcec"), 2);
      line(88, 108, 120, 128, C("#bc8c54")); line(149, 102, 122, 128, C("#bc8c54"));
      line(92, 145, 115, 125, C("#bc8c54")); line(151, 138, 127, 124, C("#bc8c54"));
      fill([[89, 108], [149, 103], [121, 129]], (x, y) => shade(PAPER, 0.6 - (y - 103) / 130, x, y));
      line(89, 109, 121, 129, C("#fff0c8")); line(121, 129, 148, 104, C("#8c5c38"));
      ell(120, 127, 6.4, 6.4, SEAL, { spec: 1.6 });
      ell(120, 127, 3, 3, SEAL, { add: -0.2 });
      px(118, 125, C("#ffd8c8"));
    }, -nudge, 0, { shadow: true });
    // こぼれる雫
    const s = (f % 24) / 24;
    const dx = 103 + s * 7, dy = 42 + s * s * 36;
    if (s < 0.9) {
      part(() => {
        const r = 3 + Math.min(1.4, s * 6);
        ell(dx, dy, r, r, WATER, { spec: 1.6, add: 0.14 });
        fill([[dx - r + 0.5, dy - 1], [dx - 1.5, dy - r - 5], [dx + r - 0.5, dy - 1]], C("#5cbcec"));
        px(dx - 1, dy - 1, C("#ffffff")); px(dx - 2, dy - 1, C("#ffffff")); px(dx - 1, dy, C("#ffffff"));
      }, { edge: C("#102470") });
    }
    twinkle(f, 14, 112, 66, 9, "#94dcf8");
    twinkle(f, 2, 24, 62, 6, "#94dcf8");
    twinkle(f, 30, 116, 30, 7, "#94dcf8");
    twinkle(f, 40, 146, 92, 6, "#ffe27a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return envelope_moistener_roller_hi;
},
function(){
const wall_mounted_drop_desk_hi = (() => {
  // 壁からぱたんと開く折りたたみ書き机　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const WOOD = R("#2c1014", "#541e16", "#86381a", "#b86022", "#dc8a38", "#f6b862", "#ffdc9c");
  const INNER = R("#1c0a14", "#381418", "#58241c", "#7c3820");
  const BRASS = R("#5a3010", "#9c6414", "#dca424", "#ffdc58", "#fff6c0");
  const PAPER = R("#a08c78", "#d4c4a8", "#f4ead4", "#ffffff");
  const BOOK = [R("#500c20", "#981c2c", "#dc3c38", "#ff8468"), R("#101c60", "#2040ac", "#3878e0", "#7cb8fc"), R("#0c3c2c", "#1c7440", "#38b054", "#8ce078"), R("#7c4008", "#c4780c", "#f8b824", "#ffe880")];
  const L = 28, Rr = 136, TOP = 24, HINGE = 104;

  function panel(pts, t0, ax, ay) {
    poly(pts, WOOD, { lo: t0 - 0.14, hi: t0 + 0.14, bevel: 0.26, tex: woodTex(ax, ay, 0.2) });
  }
  function cabinet() {
    panel([[L - 8, TOP - 8], [Rr + 8, TOP - 8], [Rr + 8, TOP], [L - 8, TOP]], 0.76, 1, 0);
    panel([[L, TOP], [Rr, TOP], [Rr, HINGE + 12], [L, HINGE + 12]], 0.5, 0, 1);
    // 中の奥板
    fill([[L + 8, TOP + 7], [Rr - 8, TOP + 7], [Rr - 8, HINGE], [L + 8, HINGE]], (x, y) => {
      let t = 0.62 - (x - L) / 300 + woodTex(0, 1, 0.22)(x, y);
      if (y < TOP + 13 || x < L + 13) t -= 0.34;
      return shade(INNER, t, x, y);
    });
    // 棚板と仕切り
    panel([[L + 8, 58], [Rr - 8, 58], [Rr - 8, 64], [L + 8, 64]], 0.66, 1, 0);
    panel([[84, 64], [90, 64], [90, HINGE], [84, HINGE]], 0.56, 0, 1);
    panel([[90, 82], [Rr - 8, 82], [Rr - 8, 87], [90, 87]], 0.62, 1, 0);
    line(L + 9, 65, 83, 65, C("#1c0a14"), 2); line(91, 88, Rr - 9, 88, C("#1c0a14"), 2);
    panel([[L - 3, HINGE], [Rr + 3, HINGE], [Rr + 3, HINGE + 6], [L - 3, HINGE + 6]], 0.72, 1, 0);
  }
  function book(x, w, h, m, lean) {
    part(() => {
      poly([[x + lean, 58 - h], [x + w + lean, 58 - h], [x + w, 58], [x, 58]], m, { g: [0.9, 0.1], lo: 0.28, hi: 0.9, bevel: 0.2 });
      line(x + lean * 0.8 + 1, 58 - h + 5, x + w + lean * 0.8 - 1, 58 - h + 5, C("#ffdc58"));
      line(x + lean * 0.2 + 1, 52, x + w + lean * 0.2 - 1, 52, C("#ffdc58"));
    });
  }
  function contents(f, T) {
    stamp("books", () => {
      book(43, 6, 24, BOOK[0], 0); book(50, 5, 20, BOOK[3], 0); book(56, 7, 26, BOOK[1], 0); book(64, 5, 22, BOOK[2], 0); book(71, 6, 21, BOOK[0], 5);
    }, 0, 0, { edge: 0 });
    stamp("plant", () => {
      poly([[104, 46], [120, 46], [117, 58], [107, 58]], R("#6c2814", "#ac4c24", "#e07c40", "#ffb478"), { bevel: 0.24, g: [0.8, 0.2] });
      line(103, 46, 121, 46, C("#ffb478"), 2);
      for (const [x, y, a] of [[106, 39, -0.8], [112, 34, 1.57], [119, 39, 0.7], [104, 45, -0.2], [121, 45, 0.3], [115, 42, 1.1]]) {
        ell(x, y, 6, 3.4, BOOK[2], { rot: a, spec: 0.8 });
        line(x - Math.cos(a) * 4, y - Math.sin(a) * 4, x + Math.cos(a) * 3, y + Math.sin(a) * 3, C("#8ce078"));
      }
    });
    stamp("jar", () => {
      lathe(45, 82, HINGE - 1, s => 8 - (s < 0.14 ? 1.4 : 0), BOOK[1], { spec: 1.6 });
      for (const [x, c, h] of [[41, "#ffdc58", 16], [45, "#dc3c38", 20], [49, "#f4ead4", 14]]) {
        cap(x, 82, x + (x - 45) * 0.5, 82 - h + 4, 1.6, 1.6, C(c));
        disc(x + (x - 45) * 0.5, 82 - h + 3, 1.8, C("#541e16"));
      }
    });
    stamp("letters", () => {
      for (const [x, y, m] of [[58, 84, PAPER], [62, 88, R("#8c5c38", "#dcb474", "#fff0c8")]]) {
        poly([[x, y], [x + 18, y - 2], [x + 20, y + 14], [x + 2, y + 16]], m, { lo: 0.45, hi: 0.95, bevel: 0.15 });
        line(x, y, x + 10, y + 7, C("#a08c78")); line(x + 18, y - 2, x + 10, y + 7, C("#a08c78"));
      }
      ell(72, 96, 2.8, 2.8, BOOK[0], { spec: 1 });
    });
    stamp("boxes", () => {
      for (const [x, w, m] of [[94, 15, BOOK[3]], [111, 15, BOOK[0]]]) {
        poly([[x, 91], [x + w, 91], [x + w, HINGE], [x, HINGE]], m, { lo: 0.25, hi: 0.72, bevel: 0.24 });
        fill([[x + 4, 95], [x + w - 4, 95], [x + w - 4, 99], [x + 4, 99]], C("#f4ead4"));
      }
      poly([[97, 74], [110, 74], [110, 82], [97, 82]], BOOK[1], { bevel: 0.24 });
    });
    // 振り子の小さな置時計
    part(() => {
      ell(120, 73, 9, 9, BRASS, { spec: 1.4 });
      ell(120, 73, 6.4, 6.4, PAPER, { add: 0.2 });
      const a = f / 48 * TAU - 1.57;
      line(120, 73, 120 + Math.cos(a) * 5, 73 + Math.sin(a) * 5, C("#981c2c"));
      line(120, 73, 123, 71, C("#1c0a14"));
      disc(120, 73, 1.2, C("#1c0a14"));
    });
  }
  // 天板。open=0 で閉じ、1 で水平
  function door(open) {
    const a = open * Math.PI / 2;
    const H = 72, rise = Math.cos(a), out = Math.sin(a);
    const endY = HINGE + 4 - H * rise + out * 34;
    const flare = out * 13;
    const q = [[L + 1 - flare, endY], [Rr - 1 + flare, endY], [Rr - 1, HINGE + 4], [L + 1, HINGE + 4]];
    if (Math.abs(endY - HINGE - 4) > 2) {
      part(() => {
        const inner = endY > HINGE + 4;
        panel(q, inner ? 0.78 : 0.62, 1, 0);
        const lerp = (u, v) => {
          const xa = q[3][0] + (q[0][0] - q[3][0]) * v, xb = q[2][0] + (q[1][0] - q[2][0]) * v;
          return [xa + (xb - xa) * u, HINGE + 4 + (endY - HINGE - 4) * v];
        };
        const trim = [lerp(0.07, 0.1), lerp(0.93, 0.1), lerp(0.93, 0.86), lerp(0.07, 0.86), lerp(0.07, 0.1)];
        path(trim, C("#541e16"), 2);
        path(trim.map(p => [p[0] + 1, p[1] + 2]), C("#f6b862"), 1);
        if (inner) {
          // 開いた面の緑の下敷きと便箋
          const pad = [lerp(0.2, 0.2), lerp(0.66, 0.2), lerp(0.66, 0.76), lerp(0.2, 0.76)];
          if (out > 0.6) {
            poly(pad, BOOK[2], { lo: 0.24, hi: 0.5, bevel: 0.2 });
            poly([lerp(0.27, 0.28), lerp(0.53, 0.26), lerp(0.55, 0.68), lerp(0.29, 0.7)], PAPER, { lo: 0.6, hi: 0.95, bevel: 0.1 });
            for (const v of [0.38, 0.48, 0.58]) line(lerp(0.3, v)[0], lerp(0.3, v)[1], lerp(0.5, v)[0], lerp(0.5, v)[1], C("#3878e0"));
            line(lerp(0.73, 0.3)[0], lerp(0.73, 0.3)[1], lerp(0.84, 0.66)[0], lerp(0.84, 0.66)[1], C("#981c2c"), 3);
            disc(lerp(0.84, 0.66)[0], lerp(0.84, 0.66)[1], 1.8, C("#ffdc58"));
          }
        } else {
          const k = lerp(0.5, 0.78);
          ell(k[0], k[1], 4.4, 4.4 * rise + 1, BRASS, { spec: 1.6 });
          px(k[0] - 1, k[1] - 1, C("#fff6c0"));
        }
      }, { shadow: true });
    }
    // 天板の厚み
    part(() => {
      poly([[q[0][0], endY], [q[1][0], endY], [q[1][0], endY + 6], [q[0][0], endY + 6]], WOOD, { lo: 0.46, hi: 0.86, bevel: 0.3, tex: woodTex(1, 0, 0.14) });
      if (out > 0.5) {
        const mx = 82;
        poly([[mx - 9, endY + 1], [mx + 9, endY + 1], [mx + 9, endY + 5], [mx - 9, endY + 5]], BRASS, { bevel: 0.3 });
      }
    });
  }
  function scene(f, T) {
    stamp("cab", cabinet);
    contents(f, T);
    const k = f % 48;
    const ease = s => s * s * (3 - 2 * s);
    let open;
    if (k < 6) open = 0;
    else if (k < 16) open = Math.min(1, Math.pow((k - 6) / 9, 1.8));
    else if (k < 19) open = 1 - [0.07, 0.04, 0.01][k - 16];
    else if (k < 34) open = 1;
    else if (k < 45) open = 1 - ease((k - 34) / 11);
    else open = 0;
    // 支えの鎖
    const a = open * Math.PI / 2, endY = HINGE + 4 - 72 * Math.cos(a) + Math.sin(a) * 34;
    stamp("trim", () => {
      for (const x of [L + 16, Rr - 16]) {
        poly([[x - 4, HINGE + 1], [x + 4, HINGE + 1], [x + 4, HINGE + 9], [x - 4, HINGE + 9]], BRASS, { bevel: 0.3 });
        disc(x, HINGE + 5, 1, C("#5a3010"));
      }
      for (const x of [L - 3, Rr + 3]) disc(x, TOP - 4, 2.4, C("#ffdc58"));
      // 壁掛けの下の腕木
      for (const [x, m] of [[L + 8, 1], [Rr - 8, -1]]) {
        fill([[x - 3, HINGE + 12], [x + 3, HINGE + 12], [x + 3, 138], [x - 3, 138]], (px0, py) => shade(WOOD, 0.45 - (px0 - x) / 16, px0, py));
        curve([[x, 134], [x + m * 6, 128], [x + m * 16, HINGE + 12]], C("#86381a"), 5);
        curve([[x, 132], [x + m * 6, 126], [x + m * 14, HINGE + 12]], C("#dc8a38"), 2);
      }
    });
    door(open);
    if (open > 0.4) {
      for (const [x0, x1] of [[L + 3, L - 8], [Rr - 3, Rr + 8]]) {
        part(() => {
          const n = 9;
          for (let i = 0; i <= n; i++) {
            const s = i / n, x = x0 + (x1 - x0) * s, y = 66 + (endY - 66) * s;
            ell(x, y, 2, 2.8, BRASS, { spec: 1.4 });
          }
          ell(x0, 66, 3.4, 3.4, BRASS, { spec: 1 }); ell(x1, endY, 3.4, 3.4, BRASS, { spec: 1 });
        }, { edge: C("#3c1808") });
      }
    }
    if (k >= 15 && k < 21) {
      const r = k - 14;
      for (const m of [-1, 1]) part(() => {
        line(82 + m * (60 + r), 147, 82 + m * (66 + r), 150, C("#ffd44c"), 2);
        line(82 + m * (58 + r), 133, 82 + m * (66 + r), 131, C("#ffd44c"), 2);
      }, { edge: C("#8c5010") });
    }
    twinkle(f, 20, 120, 68, 7, "#ffe27a");
    twinkle(f, 30, 58, 36, 6, "#ffe27a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wall_mounted_drop_desk_hi;
},
function(){
const broadcast_field_monitor_hi = (() => {
  // 日除けフード付きの撮影現場モニター機　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const BODY = R("#0a0a16", "#161828", "#282c40", "#3e445c", "#5c6480", "#8c94b0");
  const HOOD = R("#05050e", "#0e0f1c", "#1c1e30", "#2e3248", "#4a5068", "#7880a0");
  const STEEL = R("#2c3450", "#56607e", "#8894b0", "#c4d0e4", "#ffffff");
  const BARS = [["#f4f4f8", "#c8ccd8"], ["#f8e438", "#c8ac18"], ["#34dcec", "#14a0c0"], ["#3cd454", "#1c9834"], ["#e848d8", "#ac20a4"], ["#ee3838", "#b01828"], ["#3858ec", "#1c2cac"]];
  const SX = 34, SY = 54, SW = 98, SH = 62;

  function screenArt(f, T) {
    const roll = (f * 2) % SH;
    for (let y = 0; y < SH; y++) {
      for (let x = 0; x < SW; x++) {
        const bar = Math.floor(x / 14), X = SX + x, Y = SY + y;
        let c;
        if (y < 44) {
          c = C(BARS[bar][y > 34 ? 1 : 0]);
          const sheen = Math.sin((x + y * 0.5) * 0.09 - T * 2);
          if (sheen > 0.86) c = mix(c, C("#ffffff"), 0.34);
          if (x % 14 === 0) c = mix(c, C("#ffffff"), 0.22);
          if (x % 14 === 13) c = mix(c, C("#000000"), 0.2);
        } else if (y < 50) {
          c = C(["#3858ec", "#181828", "#e848d8", "#181828", "#34dcec", "#181828", "#f4f4f8"][bar]);
        } else {
          const g = Math.floor(x / 7);
          const v = Math.round(g / 13 * 255);
          c = pack(v, v, Math.min(255, v + 8));
        }
        if (y % 3 === 2) c = mix(c, C("#000018"), 0.16);
        const d = (y - roll + SH) % SH;
        if (d < 4) c = mix(c, C("#ffffff"), 0.22 - d * 0.04);
        px(X, Y, c);
      }
    }
    // 中央の合わせマーク
    for (let a = 0; a < TAU; a += 0.04) px(83 + Math.cos(a) * 15, 78 + Math.sin(a) * 15, C("#ffffff"));
    line(62, 78, 74, 78, C("#ffffff")); line(92, 78, 104, 78, C("#ffffff")); line(83, 58, 83, 69, C("#ffffff")); line(83, 87, 83, 97, C("#ffffff"));
    // 四隅の枠表示
    for (const [x, y, dx, dy] of [[38, 58, 1, 1], [127, 58, -1, 1], [38, 93, 1, -1], [127, 93, -1, -1]]) {
      line(x, y, x + dx * 8, y, C("#ffffff"), 2); line(x, y, x, y + dy * 6, C("#ffffff"), 2);
    }
    // 音量の目盛り
    for (let i = 0; i < 2; i++) {
      const lv = 4 + Math.round(3.5 + 3 * Math.sin(T * 3 + i * 2) + 1.4 * Math.sin(T * 7 + i));
      for (let k = 0; k < 12; k++) {
        const on = k < lv;
        fill([[120 + i * 5, 96 - k * 3], [123 + i * 5, 96 - k * 3], [123 + i * 5, 97 - k * 3], [120 + i * 5, 97 - k * 3]], C(on ? (k > 8 ? "#ff5040" : k > 6 ? "#ffe040" : "#48f068") : "#202438"));
      }
    }
  }
  function scene(f, T) {
    stamp("stand", () => {
      cap(82, 128, 82, 142, 7, 7, STEEL, { spec: 1.4 });
      poly([[58, 141], [106, 141], [118, 148], [46, 148]], BODY, { bevel: 0.34, lo: 0.34, hi: 0.86 });
      cap(76, 134, 88, 134, 5, 5, BODY, { spec: 1 });
      disc(74, 134, 3, C("#c4d0e4")); disc(90, 134, 3, C("#c4d0e4"));
      px(73, 133, C("#ffffff")); px(89, 133, C("#ffffff"));
    });
    stamp("case", () => {
      poly([[22, 42], [144, 42], [144, 131], [22, 131]], BODY, { bevel: 0.3, lo: 0.24, hi: 0.68, tex: grainTex(0.08, 1.4) });
      poly([[31, 51], [135, 51], [135, 119], [31, 119]], HOOD, { lo: 0.05, hi: 0.16, bevel: 0.1 });
    });
    screenArt(f, T);
    stamp("hood", () => {
      // 上ひさし
      poly([[22, 44], [144, 44], [152, 24], [14, 24]], HOOD, { lo: 0.36, hi: 0.74, bevel: 0.26, g: [0.2, 0.8], tex: grainTex(0.14, 1.6) });
      poly([[27, 44], [139, 44], [134, 53], [32, 53]], HOOD, { lo: 0.05, hi: 0.2, bevel: 0.14 });
      // 左右のつば
      poly([[14, 24], [23, 44], [32, 53], [32, 117], [22, 130], [13, 116]], HOOD, { lo: 0.3, hi: 0.72, bevel: 0.26, g: [0.9, 0.1], tex: grainTex(0.14, 1.6) });
      poly([[152, 24], [143, 44], [134, 53], [134, 117], [144, 130], [153, 116]], HOOD, { lo: 0.16, hi: 0.48, bevel: 0.26, g: [0.9, 0.1], tex: grainTex(0.14, 1.6) });
      line(14, 25, 151, 25, C("#7880a0")); line(23, 45, 143, 45, C("#4a5068"));
      for (let x = 24; x <= 142; x += 4) { px(x, 29, C("#7880a0")); px(150 - (x - 24) * 0.9, 40, C("#4a5068")); }
      for (const [x, y] of [[26, 46], [140, 46], [19, 114], [147, 114]]) { ell(x, y, 2.6, 2.6, STEEL, { spec: 1.4 }); px(x, y, C("#2c3450")); }
    });
    stamp("controls", () => {
      for (let i = 0; i < 4; i++) {
        poly([[50 + i * 11, 122], [58 + i * 11, 122], [58 + i * 11, 127], [50 + i * 11, 127]], STEEL, { bevel: 0.3, lo: 0.2, hi: 0.6 });
      }
      for (const x of [37, 126]) {
        ell(x, 124.5, 5.6, 5.6, STEEL, { spec: 1.6, tex: (a, b) => ((a + b) & 1 ? 0.08 : -0.06) });
        line(x, 120, x, 124, C("#ee3838"), 2);
      }
      for (let x = 100; x <= 116; x += 4) line(x, 122, x, 128, C("#0a0a16"), 2);
    });
    // 電源の緑灯
    part(() => { disc(95, 124.5, 2, C(f % 48 < 40 ? "#48f068" : "#187c38")); px(94, 123, C("#d8ffd8")); });
    // 録画ランプ
    const on = f % 24 < 14;
    stamp("lampBase", () => {
      poly([[70, 20], [96, 20], [98, 27], [68, 27]], STEEL, { bevel: 0.3 });
    });
    part(() => {
      ell(83, 17, 9, 8, on ? R("#8c0818", "#e01c28", "#ff5848", "#ffb0a0", "#fff0e8") : R("#2c040c", "#580c18", "#841c24", "#b04448"), { spec: 1.8 });
      if (on) { px(79, 13, C("#ffffff")); px(80, 13, C("#ffffff")); px(79, 14, C("#ffffff")); }
    });
    if (on) {
      const r = (f % 24) % 7;
      part(() => {
        for (const m of [-1, 1]) {
          line(83 + m * (13 + r * 0.6), 17, 83 + m * (19 + r * 0.6), 17, C("#ff5848"), 2);
          line(83 + m * (12 + r * 0.5), 12 - r * 0.3, 83 + m * (16 + r * 0.6), 9 - r * 0.3, C("#ff5848"), 2);
        }
      }, { edge: C("#70101c") });
    }
    twinkle(f, 8, 40, 30, 6, "#a4c4ff");
    twinkle(f, 30, 130, 62, 7, "#a4c4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return broadcast_field_monitor_hi;
},
function(){
const kepler_ellipse_orbit_hi = (() => {
  // 焦点の太陽を回る楕円軌道の惑星模型　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const BRASS = R("#48200c", "#86480e", "#c48414", "#eeb828", "#ffe05c", "#fff6b8");
  const SUN = R("#c43c0c", "#ee6c10", "#ff9c18", "#ffc828", "#ffe860", "#fffcc8");
  const SEA = R("#0c1858", "#14389c", "#2064d4", "#3c9cf0", "#84d4fc", "#e0f8ff");
  const LAND = R("#0c4430", "#1c8440", "#4cc050", "#a4ec70");
  const WOOD = R("#2c1014", "#541e18", "#86381e", "#b66028", "#e09448");

  const CX = 83, CY = 70, A = 58, B = 37, TILT = -0.1, E = Math.sqrt(1 - (B * B) / (A * A));
  function orbit(an) {
    const x = Math.cos(an) * A, y = Math.sin(an) * B;
    return [CX + x * Math.cos(TILT) - y * Math.sin(TILT), CY + x * Math.sin(TILT) + y * Math.cos(TILT)];
  }
  // ケプラー方程式を解いて、時刻 s(0〜1) の離心近点角を得る（近日点は太陽側）
  function anomaly(s) {
    const M = s * TAU;
    let an = M;
    for (let i = 0; i < 24; i++) an -= (an - E * Math.sin(an) - M) / (1 - E * Math.cos(an));
    return an + Math.PI;
  }
  const FOCUS = () => [CX - A * E * Math.cos(TILT), CY - A * E * Math.sin(TILT)];
  function ring(from, to) {
    for (let a = from; a <= to; a += 0.02) {
      const [x, y] = orbit(a);
      const up = Math.sin(a);
      cap(x, y, x, y, 2.4 + up * 0.6, 2.4 + up * 0.6, BRASS, { spec: 1.6, add: up * 0.08 });
    }
  }
  function sun(f, T) {
    const [x, y] = FOCUS();
    part(() => {
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + T / 6, len = (i % 2 ? 22 : 26) + Math.sin(T * 3 + i * 1.7) * 2;
        fill([[x + Math.cos(a - 0.2) * 13, y + Math.sin(a - 0.2) * 13], [x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a + 0.2) * 13, y + Math.sin(a + 0.2) * 13]], (px0, py) => shade(SUN, 0.82 - (Math.hypot(px0 - x, py - y) - 14) / 20, px0, py));
      }
    }, { edge: C("#a42c08") });
    part(() => {
      ell(x, y, 16, 16, SUN, { add: 0.2, spec: 1, tex: (a, b) => (noise(a * 0.26 + Math.sin(T) * 2, b * 0.26 + Math.cos(T) * 2) - 0.5) * 0.5 });
      ell(x - 6, y - 7, 3.4, 2.4, C("#fffcc8"), { rot: -0.7 });
    }, { edge: C("#b83c0c") });
  }
  function planet(x, y, f, r) {
    part(() => {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const u = i / (r + 0.3), v = j / (r + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        const z = Math.sqrt(1 - d);
        const lon = Math.atan2(u, z) / TAU + f / 48;
        const n = noise(((lon * 8) % 8 + 8) % 8, v * 3.2 + 2);
        const t = lit(u, v, z, 1.4) + 0.05;
        const cloud = noise(((lon * 12 + 5) % 12 + 12) % 12, v * 7) > 0.74;
        px(x + i, y + j, cloud ? shade(SEA, t + 0.45, x + i | 0, y + j | 0) : n > 0.56 ? shade(LAND, t, x + i | 0, y + j | 0) : shade(SEA, t, x + i | 0, y + j | 0));
      }
    }, { edge: C("#0c1450"), shadow: true });
  }
  function scene(f, T) {
    stamp("stand", () => {
      lathe(CX, 140, 149, s => 42 - (1 - s) * (1 - s) * 7, WOOD, { tex: woodTex(1, 0, 0.14) });
      ell(CX, 140, 35, 5, WOOD, { add: 0.2, tex: woodTex(1, 0, 0.18) });
      lathe(CX, 112, 138, s => 5 + Math.pow(Math.abs(s - 0.45) * 2, 3) * 8 + (s > 0.8 ? (s - 0.8) * 50 : 0), BRASS, { spec: 1.6 });
      ell(CX, 138, 20, 4, BRASS, { spec: 1 });
      cap(CX, 106, CX, 114, 3, 3, BRASS, { spec: 1.6 });
      poly([[62, 143], [102, 143], [102, 147], [62, 147]], BRASS, { bevel: 0.3 });
    });
    stamp("back", () => ring(Math.PI, TAU), 0, 0, { edge: C("#4c2408") });
    const [sx, sy] = FOCUS();
    const s = (f % 48) / 48, an = anomaly(s), [x, y] = orbit(an);
    const behind = Math.sin(an) < 0;
    // 面積速度の扇形
    part(() => {
      const past = [];
      for (let k = 0; k <= 10; k++) past.push(orbit(anomaly(((f - 5 * k / 10) % 48 + 48) % 48 / 48)));
      fill([[sx, sy], ...past], (px0, py) => (((px0 + py) & 1) ? C("#8cc4ff") : 0));
      line(sx, sy, x, y, C("#3c9cf0"));
    }, { edge: 0 });
    // もう一つの焦点と長軸
    const fx = CX * 2 - sx, fy = CY * 2 - sy;
    for (let k = 0; k <= 1; k += 1 / 34) {
      const a = orbit(Math.PI), b = orbit(0);
      px(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, C("#7884b4"));
    }
    part(() => { ell(fx, fy, 3.6, 3.6, BRASS, { spec: 1.4 }); px(fx, fy, C("#48200c")); });
    if (behind) planet(x, y, f, 9);
    sun(f, T);
    stamp("front", () => ring(0, Math.PI), 0, 0, { edge: C("#4c2408") });
    stamp("joints", () => {
      for (const a of [0, Math.PI]) { const p = orbit(a); ell(p[0], p[1], 4.6, 4.6, BRASS, { spec: 1.8 }); }
      const p = orbit(Math.PI / 2);
      cap(p[0], p[1], CX, 108, 2.6, 2.6, BRASS, { spec: 1.6 });
      ell(p[0], p[1], 4, 4, BRASS, { spec: 1.4 });
      ell(CX, 108, 5, 5, BRASS, { spec: 1.8 });
    });
    // 軌跡の点
    for (let k = 1; k <= 6; k++) {
      const q = orbit(anomaly(((f - k * 1.3) % 48 + 48) % 48 / 48));
      if (Math.hypot(q[0] - x, q[1] - y) > 9) part(() => disc(q[0], q[1], 2.6 - k * 0.3, C("#c4ecff")), { edge: C("#1c5cac") });
    }
    if (!behind) planet(x, y, f, 10);
    for (const [px0, py, ph] of [[24, 30, 0], [140, 108, 10], [112, 22, 21], [30, 112, 31], [146, 40, 39]]) twinkle(f, ph, px0, py, 6, "#c4dcff");
    for (const [x0, y0, ph] of [[58, 20, 0], [134, 26, 1], [18, 74, 2], [122, 122, 3], [46, 128, 4], [90, 14, 5]]) {
      if (Math.sin(T * 2 + ph * 1.3) > -0.2) part(() => disc(x0, y0, 1.2, C("#fff6b8")), { edge: C("#8c6c14") });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kepler_ellipse_orbit_hi;
},
function(){
const scapula_wing_bone_hi = (() => {
  // 背中で滑る左右の肩甲骨　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const BONE = R("#5c3430", "#906450", "#c0986c", "#e4c694", "#faead0", "#fffcf0");
  const RIB = R("#3c2440", "#644460", "#8c6c80", "#b4969c", "#d8c0b8");
  const DISC = R("#2c3c6c", "#4c6ca0", "#7ca4cc", "#b8d8ec");
  const CARTI = R("#3c5c88", "#6c98bc", "#a4cce0", "#e0f4fc");

  function tubeCurve(pts, r0, r1, m, o) {
    const s = spline(pts, 10);
    for (let i = 0; i < s.length - 1; i++) {
      const r = r0 + (r1 - r0) * i / (s.length - 1);
      cap(s[i][0], s[i][1], s[i + 1][0], s[i + 1][1], r, r, m, o);
    }
  }
  function ribcage() {
    for (let i = 0; i < 7; i++) {
      const y = 34 + i * 15.4, w = 36 + Math.sin((i + 1) / 8 * Math.PI) * 26;
      for (const m of [-1, 1]) {
        part(() => tubeCurve([[82 + m * 7, y], [82 + m * w * 0.55, y - 5], [82 + m * w * 0.9, y + 5], [82 + m * w, y + 18]], 3.6, 2.4, RIB, { spec: 0.4, add: 0.04 }));
      }
    }
  }
  function spine() {
    for (let i = 0; i < 10; i++) {
      const y = 22 + i * 13, w = 8 + i * 0.55;
      part(() => ell(82, y + 6.6, w - 1.5, 3, DISC, { spec: 1 }));
      part(() => {
        // 横突起と椎骨
        for (const m of [-1, 1]) cap(82 + m * 4, y, 82 + m * (w + 5), y - 2, 3.4, 2.6, BONE, { spec: 0.6 });
        ell(82, y, w, 5.4, BONE, { spec: 0.8, tex: grainTex(0.14, 0.8) });
      }, { shadow: true });
      part(() => {
        cap(82, y - 2, 82, y + 5, 3.4, 2, BONE, { spec: 1.2, add: 0.08 });
        px(81, y - 3, C("#fffcf0"));
      });
    }
  }
  // 右の肩甲骨（左は鏡映し）。a は外側への回転角
  function scapula(m, a, slide) {
    const pivot = [34, 54];
    const tr = p => {
      const q = rot(pivot[0], pivot[1], -a, [[p[0] - pivot[0], p[1] - pivot[1]]])[0];
      return [82 + m * (q[0] + slide), q[1]];
    };
    const T = pts => pts.map(tr);
    const smooth = T(spline([[17, 48], [30, 43], [44, 46], [55, 44], [62, 51], [60, 62], [52, 70], [43, 90], [31, 112], [25, 122], [20, 118], [17, 100], [14, 74], [17, 48]], 6));
    part(() => {
      const mid = tr([31, 74]), R0 = 38;
      fill(smooth, (x, y) => {
        const u = (x - mid[0]) / R0, v = (y - mid[1]) / 52;
        let t = 0.62 - u * 0.2 - v * 0.24 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.16;
        // 中央の薄い窪み
        const d = Math.hypot(u * 1.5, (y - mid[1] - 14) / 30);
        if (d < 0.7) t -= (0.7 - d) * 0.34;
        return shade(BONE, t, x, y);
      });
      for (let i = 0; i < smooth.length - 1; i++) {
        const p = smooth[i], q = smooth[i + 1];
        cap(p[0], p[1], q[0], q[1], 2.2, 2.2, BONE, { spec: 0.6, add: 0.04 });
      }
      // 筋の走る跡
      for (const [s0, s1, e0, e1] of [[18, 66, 40, 62], [19, 80, 37, 72], [20, 94, 36, 82], [22, 106, 32, 94]]) {
        curve([tr([s0, s1]), tr([(s0 + e0) / 2, (s1 + e1) / 2 + 2]), tr([e0, e1])], C("#c0986c"));
        curve([tr([s0 + 1, s1 + 2]), tr([(s0 + e0) / 2 + 1, (s1 + e1) / 2 + 4]), tr([e0 + 1, e1 + 2])], C("#faead0"));
      }
    }, { shadow: true });
    // 肩甲棘と肩峰
    part(() => {
      const ridge = [tr([16, 66]), tr([32, 60]), tr([47, 52]), tr([57, 41]), tr([66, 38])];
      tubeCurve(ridge, 2.6, 5.4, BONE, { spec: 1.2, add: 0.1 });
      const tip = tr([66, 39]);
      ell(tip[0], tip[1], 6.4, 5, BONE, { spec: 1.2, rot: -0.3 * m });
    }, { shadow: true });
    part(() => {
      const g = tr([57, 58]);
      ell(g[0], g[1], 6.6, 9.4, BONE, { spec: 1, rot: -0.35 * m });
      ell(g[0] + m, g[1] + 1, 3.6, 6, CARTI, { spec: 1.6, rot: -0.35 * m });
      const c = tr([52, 45]), c2 = tr([60, 49]);
      cap(c[0], c[1], c2[0], c2[1], 3.6, 2.8, BONE, { spec: 1 });
    });
    return tr;
  }
  function scene(f, T) {
    stamp("ribs", ribcage, 0, 0, { shadow: false });
    stamp("spine", spine);
    const k = 0.5 - 0.5 * Math.cos(T);
    const a = k * 0.34, slide = k * 4;
    const trs = [scapula(1, a, slide), scapula(-1, a, slide)];
    // 動きを示す弧の矢印
    const going = f < 24, glow = Math.sin(((f % 24) / 24) * Math.PI);
    if (glow > 0.3) {
      for (const m of [-1, 1]) {
        part(() => {
          const pts = spline([[82 + m * 32, 130], [82 + m * 45, 131], [82 + m * 57, 124], [82 + m * 63, 112]], 10);
          const n = Math.round((pts.length - 1) * Math.min(1, glow * 1.2));
          const seq = going ? pts : pts.slice().reverse();
          for (let i = 0; i < n; i++) line(seq[i][0], seq[i][1], seq[i + 1][0], seq[i + 1][1], C("#6ccbf4"), 3);
          const tip = seq[n], pre = seq[Math.max(0, n - 4)];
          const ang = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
          fill([[tip[0] + Math.cos(ang) * 6, tip[1] + Math.sin(ang) * 6], [tip[0] + Math.cos(ang + 2.3) * 6, tip[1] + Math.sin(ang + 2.3) * 6], [tip[0] + Math.cos(ang - 2.3) * 6, tip[1] + Math.sin(ang - 2.3) * 6]], C("#b4ecff"));
        }, { edge: C("#1c5c9c") });
      }
    }
    const t1 = trs[0]([66, 36]), t2 = trs[1]([66, 36]), b1 = trs[0]([26, 118]);
    twinkle(f, 16, t1[0], t1[1], 8, "#b4ecff");
    twinkle(f, 20, t2[0], t2[1], 8, "#b4ecff");
    twinkle(f, 36, b1[0], b1[1], 6, "#ffe27a");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return scapula_wing_bone_hi;
},
function(){
const vaccine_vial_carrier_hi = (() => {
  // 小瓶が整然と並ぶ保冷ワクチン運搬箱　12fps・48コマ
  const N = 164, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const pool = [], cache = new Map(), memo = {};
  let cur = main, ox = 0, oy = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function C(h) {
    let v = memo[h];
    if (v === undefined) { const n = parseInt(h.slice(1), 16); v = memo[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return v;
  }
  function mix(a, b, t) {
    const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + ((b >> 8 & 255) - g) * t), Math.round(bl + ((b >> 16 & 255) - bl) * t));
  }
  // 暗い順の色指定から多段階の色帯を作る
  function R(...stops) {
    const src = stops.map(C), n = (src.length - 1) * 2 + 1, out = [];
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, i >> 1);
      out.push(mix(src[k], src[k + 1], i / 2 - k));
    }
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, t, x, y) {
    const i = Math.round(t * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.7);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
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
  // 質感（明るさの増減を返す）
  function grainTex(amp, s = 0.7) { return (x, y) => (noise(x * s, y * s) - 0.5) * amp; }
  function woodTex(ax, ay, amp = 0.16) {
    return (x, y) => {
      const al = x * ax + y * ay, ac = y * ax - x * ay;
      const w = ac * 0.3 + noise(al * 0.05, ac * 0.16) * 2.6;
      return (w - Math.floor(w) < 0.17 ? -amp : 0.01) + (noise(al * 0.09, ac * 0.8) - 0.5) * amp;
    };
  }
  function brushTex(ax, ay, amp = 0.14) {
    return (x, y) => (noise((x * ax + y * ay) * 0.07, (y * ax - x * ay) * 0.9) - 0.5) * amp;
  }

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function lit(nx, ny, nz, spec) {
    let t = 0.13 + 0.82 * Math.max(0, -0.48 * nx - 0.6 * ny + 0.64 * nz);
    if (nx * 0.6 + ny * 0.8 > 0.78) t += 0.11;
    if (spec) { const h = -0.28 * nx - 0.36 * ny + 0.89 * nz; if (h > 0.94) t += (h - 0.94) * 9 * spec; }
    return t;
  }
  // 楕円体。ramp に単色を渡すと平塗り
  function ell(cx, cy, rx, ry, r, o = {}) {
    const ca = Math.cos(o.rot || 0), sa = Math.sin(o.rot || 0), M = Math.ceil(Math.max(rx, ry)) + 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(cy - M); y <= cy + M; y++) {
      for (let x = Math.floor(cx - M); x <= cx + M; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / (rx + 0.3), v = (dy * ca - dx * sa) / (ry + 0.3), d = u * u + v * v;
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(u * ca - v * sa, u * sa + v * ca, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  // 太さの変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, r, o = {}) {
    const M = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const flat = typeof r === "number";
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.3, d = (ex * ex + ey * ey) / (w * w);
        if (d > 1) continue;
        if (flat) { px(x, y, r); continue; }
        let t = lit(ex / w, ey / w, Math.sqrt(1 - d), o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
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
  // 多角形を走査して fn(x,y) の色で塗る
  function fill(p, fn) {
    let lo = 1e9, hi = -1e9;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    const flat = typeof fn === "number";
    for (let y = Math.ceil(lo - 0.5); y <= hi + 0.5; y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, flat ? fn : fn(x, y));
      }
    }
  }
  // 平面の板。g は明るさの傾き、bevel は面取りの光
  function poly(p, r, o = {}) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    const lo = o.lo === undefined ? 0.28 : o.lo, hi = o.hi === undefined ? 0.82 : o.hi;
    const g = o.g || [0.4, 0.6], bev = o.bevel === undefined ? 0.2 : o.bevel;
    fill(p, (x, y) => {
      let t = hi - (hi - lo) * ((x - a) / (c - a || 1) * g[0] + (y - b) / (d - b || 1) * g[1]);
      if (bev) {
        if (!inside(p, x - 1.4, y - 1.7)) t += bev;
        else if (!inside(p, x + 1.5, y + 1.9)) t -= bev;
      }
      if (o.tex) t += o.tex(x, y);
      return shade(r, t, x, y);
    });
  }
  // 回転体。wf(s) は上端0〜下端1の半幅
  function lathe(cx, y0, y1, wf, r, o = {}) {
    for (let y = Math.round(y0); y <= y1; y++) {
      const s = (y - y0) / (y1 - y0), w = wf(s);
      if (w <= 0) continue;
      const k = (wf(Math.min(1, s + 0.03)) - wf(Math.max(0, s - 0.03))) / (0.06 * (y1 - y0));
      const q = 1 / Math.sqrt(1 + k * k);
      for (let x = Math.ceil(cx - w); x <= cx + w; x++) {
        const u = (x - cx) / (w + 0.3), z = Math.sqrt(Math.max(0, 1 - u * u));
        let t = lit(u * q, -k * q, z * q, o.spec);
        if (o.tex) t += o.tex(x, y);
        px(x, y, shade(r, t + (o.add || 0), x, y));
      }
    }
  }
  function disc(x, y, rad, c) { ell(x, y, rad, rad, c); }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor((w - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) px(x, y, c);
      else if (w <= 3) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, c); }
      else disc(x, y, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // 点列をなめらかに結ぶ
  function spline(p, seg = 8) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < seg; s++) {
        const t = s / seg, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }
  function curve(p, c, w = 1) { path(spline(p), c, w); }
  function ink(c) { return pack(20 + (c & 255) * 0.22 | 0, 9 + (c >> 8 & 255) * 0.17 | 0, 27 + (c >> 16 & 255) * 0.23 | 0); }

  // 別の層へ描いてから輪郭と落ち影を付ける
  function render(draw) {
    const buf = pool.pop() || new Uint32Array(N * N);
    const keep = [cur, bx0, by0, bx1, by1];
    cur = buf; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const box = [bx0, by0, bx1, by1];
    [cur, bx0, by0, bx1, by1] = keep;
    return { buf, box };
  }
  function compose(L, edge, shadow, emit) {
    const { buf, box } = L, [x0, y0, x1, y1] = box;
    if (x1 < x0) { pool.push(buf); return; }
    for (let y = y0 - 1; y <= y1 + 3; y++) {
      for (let x = x0 - 1; x <= x1 + 2; x++) {
        if (x < 0 || y < 0 || x >= N || y >= N) continue;
        const i = y * N + x;
        if (buf[i]) { emit(i, buf[i], 0); continue; }
        if (edge !== 0) {
          const n = buf[i - N] || buf[i - 1] || buf[i + 1] || buf[i + N];
          if (n) { emit(i, edge === undefined ? ink(n) : edge, 0); continue; }
        }
        if (shadow && (buf[i - 2 * N - 1] || buf[i - 3 * N - 1])) emit(i, 0, 1);
      }
    }
    for (let y = y0; y <= y1; y++) buf.fill(0, y * N + x0, y * N + x1 + 1);
    pool.push(buf);
  }
  function dim(c) { return pack((c & 255) * 0.72 | 0, (c >> 8 & 255) * 0.66 | 0, (c >> 16 & 255) * 0.8 | 0); }
  function part(draw, o = {}) {
    const dst = cur;
    compose(render(draw), o.edge, o.shadow, (i, c, s) => {
      if (s) { if (dst[i]) dst[i] = dim(dst[i]); return; }
      dst[i] = c;
      const x = i % N, y = i / N | 0;
      if (x < bx0) bx0 = x;
      if (x > bx1) bx1 = x;
      if (y < by0) by0 = y;
      if (y > by1) by1 = y;
    });
  }
  // 動かない部品は一度だけ描いて使い回す
  function stamp(key, draw, dx = 0, dy = 0, o = {}) {
    let S = cache.get(key);
    if (!S) {
      const a = ox, b = oy; ox = oy = 0;
      const idx = [], col = [], sh = [];
      compose(render(draw), o.edge, o.shadow !== false, (i, c, s) => { if (s) sh.push(i); else { idx.push(i); col.push(c); } });
      ox = a; oy = b;
      S = { idx: Int32Array.from(idx), col: Uint32Array.from(col), sh: Int32Array.from(sh) };
      cache.set(key, S);
    }
    const d = (Math.round(dy) + oy) * N + Math.round(dx) + ox;
    for (let i = 0; i < S.sh.length; i++) { const j = S.sh[i] + d; if (main[j]) main[j] = dim(main[j]); }
    for (let i = 0; i < S.idx.length; i++) main[S.idx[i] + d] = S.col[i];
  }
  function off(dx, dy, draw) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); draw(); ox = a; oy = b;
  }
  function rot(cx, cy, a, pts) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  // 十字のきらめき
  function glint(x, y, r, c = "#ffe27a", edge) {
    r = Math.round(r); x = Math.round(x); y = Math.round(y);
    if (r < 1) return;
    part(() => {
      const W = C("#ffffff"), T = C(c);
      for (let i = -r; i <= r; i++) {
        const col = Math.abs(i) > r * 0.55 ? T : W;
        px(x + i, y, col); px(x, y + i, col);
      }
      const k = Math.floor(r / 3);
      for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) px(x + a, y + b, W);
      if (r > 4) { px(x - 2, y - 2, T); px(x + 2, y - 2, T); px(x - 2, y + 2, T); px(x + 2, y + 2, T); }
    }, { edge: edge === undefined ? C("#6a3f7a") : edge });
  }
  function twinkle(f, at, x, y, r, c, edge) {
    const t = ((f - at) % 48 + 48) % 48;
    if (t < 14) glint(x, y, r * Math.sin((t + 0.6) / 14.4 * Math.PI), c, edge);
  }

  const BLUE = R("#0c1650", "#14348c", "#1e5cc4", "#3488e8", "#6cbcfa", "#c0ecff");
  const FOAM = R("#546098", "#8490c0", "#b4c0e0", "#dce4f8", "#ffffff");
  const GLASS = R("#3c6c94", "#74a8c4", "#acd4e2", "#e0f6f8", "#ffffff");
  const STEEL = R("#2c3450", "#56607e", "#8894b0", "#c4d0e4", "#ffffff");
  const LIQ = [R("#0c6c60", "#1cb49c", "#7cecd0"), R("#5c2090", "#9c48d0", "#d8a0f8"), R("#a85408", "#ee9414", "#ffd468"), R("#a01850", "#e4407c", "#ff9cbc"), R("#1c4cb4", "#3888ec", "#9cd0ff"), R("#2c7c24", "#58bc38", "#b8ec80")];

  function lid() {
    // 後ろへ開いたふた
    poly([[30, 24], [134, 24], [138, 30], [138, 82], [26, 82], [26, 30]], BLUE, { bevel: 0.3, lo: 0.32, hi: 0.8 });
    poly([[36, 32], [128, 32], [130, 34], [130, 76], [34, 76], [34, 34]], BLUE, { bevel: 0.2, lo: 0.14, hi: 0.3 });
    poly([[42, 39], [122, 39], [122, 72], [42, 72]], FOAM, { bevel: 0.24, lo: 0.3, hi: 0.78, tex: grainTex(0.22, 0.9) });
    for (let i = 0; i < 6; i++) ell(50 + i * 13, 55, 5, 11, FOAM, { add: -0.16 });
    // 雪の結晶の印
    ell(82, 55, 14, 14, BLUE, { add: 0.1, spec: 1 });
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + Math.PI / 2;
      line(82, 55, 82 + Math.cos(a) * 11, 55 + Math.sin(a) * 11, C("#ffffff"), 2);
      for (const s of [-0.7, 0.7]) line(82 + Math.cos(a) * 6.5, 55 + Math.sin(a) * 6.5, 82 + Math.cos(a) * 6.5 + Math.cos(a + s) * 4, 55 + Math.sin(a) * 6.5 + Math.sin(a + s) * 4, C("#ffffff"));
    }
    for (const x of [48, 116]) poly([[x - 7, 79], [x + 7, 79], [x + 7, 86], [x - 7, 86]], STEEL, { bevel: 0.3 });
  }
  function vial(x, y, m, i, f) {
    part(() => {
      lathe(x, y - 30, y + 14, s => (s < 0.1 ? 4.6 : s < 0.22 ? 4.6 + (s - 0.1) * 26 : 7.7), GLASS, { spec: 2, add: 0.1 });
      const top = y - 8 + Math.sin(f / 48 * TAU * 2 + i) * 0.8;
      lathe(x, top, y + 12, () => 6.2, m, { spec: 1.2, add: 0.08 });
      ell(x, top, 6.2, 1.6, m, { add: 0.35 });
      fill([[x - 6, y - 18], [x + 6, y - 18], [x + 6, y - 11], [x - 6, y - 11]], C("#fbfdff"));
      line(x - 4, y - 16, x + 3, y - 16, C("#56607e")); line(x - 4, y - 13, x + 1, y - 13, C("#8894b0"));
      line(x - 5, y - 20, x - 5, y + 8, C("#ffffff"), 2);
    }, { edge: C("#14285c") });
    part(() => {
      lathe(x, y - 39, y - 30, s => (s < 0.3 ? 5.2 : 6), STEEL, { spec: 2, tex: (a) => (a % 3 === 0 ? -0.16 : 0) });
      ell(x, y - 39, 5.2, 1.8, STEEL, { add: 0.3 });
      line(x - 6, y - 31, x + 6, y - 31, C("#2c3450"));
    });
  }
  function puff(x, y, r) {
    part(() => {
      ell(x, y, r, r * 0.72, FOAM, { add: 0.22 });
      ell(x - r * 0.8, y + 1, r * 0.55, r * 0.42, FOAM, { add: 0.2 });
      ell(x + r * 0.8, y + 1.5, r * 0.6, r * 0.45, FOAM, { add: 0.14 });
    }, { edge: C("#7c9cd0") });
  }
  function scene(f, T) {
    stamp("lid", lid);
    stamp("cavity", () => {
      poly([[22, 84], [142, 84], [150, 106], [14, 106]], BLUE, { bevel: 0.3, lo: 0.55, hi: 0.95 });
      fill([[29, 87], [135, 87], [141, 105], [23, 105]], (x, y) => shade(BLUE, 0.04 + (y - 87) / 90, x, y));
      fill([[31, 94], [133, 94], [139, 105], [25, 105]], (x, y) => shade(FOAM, 0.34 - (x - 82) / 400 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.24, x, y));
    });
    // 6本の薬瓶（奥3本と手前3本）
    for (let i = 0; i < 3; i++) vial(53 + i * 29, 94, LIQ[i], i, f);
    for (let i = 0; i < 3; i++) vial(39 + i * 29 + (i === 2 ? 0 : 0), 104, LIQ[i + 3], i + 3, f);
    stamp("box", () => {
      poly([[14, 106], [150, 106], [146, 142], [140, 148], [24, 148], [18, 142]], BLUE, { bevel: 0.32, lo: 0.2, hi: 0.78, g: [0.7, 0.3], tex: grainTex(0.07, 1.2) });
      poly([[14, 104], [150, 104], [150, 111], [14, 111]], BLUE, { bevel: 0.3, lo: 0.62, hi: 0.98 });
      for (const x of [30, 134]) {
        poly([[x - 6, 108], [x + 6, 108], [x + 6, 124], [x - 6, 124]], STEEL, { bevel: 0.34 });
        poly([[x - 3, 113], [x + 3, 113], [x + 3, 120], [x - 3, 120]], STEEL, { bevel: 0.2, lo: 0.1, hi: 0.4 });
      }
      poly([[56, 118], [108, 118], [108, 140], [56, 140]], FOAM, { bevel: 0.24, lo: 0.5, hi: 0.96 });
      // 医療の十字
      fill([[64, 121], [71, 121], [71, 126], [76, 126], [76, 132], [71, 132], [71, 137], [64, 137], [64, 132], [59, 132], [59, 126], [64, 126]], (x, y) => shade(BLUE, 0.62 - (y - 121) / 50, x, y));
      for (let i = 0; i < 3; i++) line(82, 124 + i * 5, 103 - (i === 2 ? 9 : 0), 124 + i * 5, C("#8490c0"), 2);
      line(22, 143, 142, 143, C("#0c1650")); line(22, 144, 142, 144, C("#6cbcfa"));
    });
    // 縁の霜
    stamp("frost", () => {
      for (let i = 0; i < 46; i++) {
        const x = 18 + i * 2.8, h = 1 + hash(i, 8) * 3.4;
        ell(x, 111 + h * 0.4, 2, h * 0.7, FOAM, { add: 0.2 });
      }
    }, 0, 0, { edge: C("#5c84c4"), shadow: false });
    // あふれ出る冷気
    for (let i = 0; i < 10; i++) {
      const s = ((f + i * 48 / 10) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const base = 82 + side * (34 + (i % 5) * 7);
      const x = base + side * s * 9 + Math.sin(s * 6 + i) * 3, y = 105 + s * s * 36 - Math.sin(s * Math.PI) * 6;
      const r = Math.sin(s * Math.PI) * (i % 3 === 0 ? 8 : 6);
      if (r > 2) puff(Math.max(22, Math.min(142, x)), y, r);
    }
    for (const [x, y, ph] of [[53, 56, 0], [97, 62, 9], [68, 70, 18], [111, 68, 27], [82, 58, 36]]) twinkle(f, ph, x, y + 8, 5, "#a4e4ff");
    for (let i = 0; i < 6; i++) {
      const s = ((f + i * 8) % 48) / 48;
      const x = [18, 148, 16, 146, 22, 142][i] + Math.sin(s * 7 + i) * 2, y = 96 - s * 66 - (i > 3 ? 8 : 0);
      if (Math.sin(s * Math.PI) > 0.4) part(() => {
        line(x - 2, y, x + 2, y, C("#c0ecff")); line(x, y - 2, x, y + 2, C("#c0ecff")); px(x, y, C("#ffffff"));
      }, { edge: C("#2c60b0") });
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); cur = main; ox = oy = 0;
    scene(f, f / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vaccine_vial_carrier_hi;
}
]);
