window.pixelBatch("7981-hi",[
function(){
const ceramic_match_striker_hi = (() => {
  // 擦り面とマッチが一体化した小さな陶器壺　12fps・48コマ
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

  const BLUE = R("#0c1040", "#162272", "#2340a8", "#3a6cd4", "#68a4f0", "#c4e4ff");
  const CLAY = R("#4a2418", "#864428", "#b8683a", "#da9656", "#f4c48a");
  const WOOD = R("#6a3c22", "#a86c38", "#dca45c", "#f8d496", "#fff2cc");
  const HEAD = R("#4a0818", "#8c101e", "#cc2826", "#f25c36", "#ffa05c");
  const COAST = R("#2c1418", "#56281e", "#86452a", "#b56c38");
  const FIRE = R("#e8481c", "#ff9a20", "#ffd840", "#fff6b0");

  const CX = 82;
  function potW(y) {
    const s = (y - 66) / 78;
    return 25 + 27 * Math.sin(Math.PI * Math.min(1, s * 0.86 + 0.07)) - (s > 0.9 ? (s - 0.9) * 30 : 0);
  }
  function stick(x0, y0, x1, y1, lean) {
    const tx = x1 + lean;
    cap(x0, y0, tx, y1, 2.6, 2.6, WOOD, { tex: woodTex(0, 1, 0.12) });
    const dx = tx - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    cap(tx - ux * 2, y1 - uy * 2, tx + ux * 8, y1 + uy * 8, 5.4, 6, HEAD, { spec: 1.6 });
    px(tx + ux * 7 - 2, y1 + uy * 7 - 2, C("#ffd8c0")); px(tx + ux * 7 - 1, y1 + uy * 7 - 3, C("#ffffff")); px(tx + ux * 7 - 2, y1 + uy * 7 - 3, C("#ffffff"));
  }
  function scene(f, T) {
    stamp("coaster", () => {
      lathe(CX, 137, 147, s => 56 - s * s * 8, COAST, { tex: woodTex(1, 0, 0.16) });
      ell(CX, 137, 56, 8, COAST, { add: 0.16, tex: woodTex(1, 0.1, 0.2) });
      for (let r = 14; r < 54; r += 11) for (let a = 0; a < 6.3; a += 0.03) if (noise(a * 3, r) > 0.35) px(CX + Math.cos(a) * r, 137 + Math.sin(a) * r / 7, C("#86452a"));
    });
    stamp("mouthBack", () => {
      ell(CX, 67, 29, 8.5, BLUE, { add: 0.1 });
      ell(CX, 68, 23, 5.8, C("#0a0c2c"));
    });
    const sway = Math.sin(T) * 1.4;
    part(() => stick(66, 70, 48, 30, sway), { shadow: true });
    part(() => stick(98, 70, 120, 34, -sway), { shadow: true });
    part(() => stick(76, 70, 68, 22, sway * 0.6), { shadow: true });
    part(() => stick(90, 72, 100, 25, -sway * 0.7), { shadow: true });
    part(() => stick(83, 73, 84, 17, sway * 0.3), { shadow: true });
    stamp("pot", () => {
      lathe(CX, 68, 144, s => potW(68 + s * 76 - 2), BLUE, { spec: 1.6, tex: grainTex(0.1, 0.16) });
      // 釉薬の垂れ
      for (let x = 34; x <= 130; x++) {
        const u = (x - CX) / potW(108);
        if (Math.abs(u) > 1) continue;
        const d = 100 + 3 * Math.sin(x * 0.23) + noise(x * 0.3, 2) * 7;
        px(x, d, shade(BLUE, 0.85 - Math.abs(u + 0.35) * 0.5, x, d));
        px(x, d + 1, C("#0c1040"));
      }
    });
    stamp("band", () => {
      // 素焼きの擦り帯
      for (let y = 108; y <= 134; y++) {
        for (let x = 24; x <= 140; x++) {
          const bulge = 5 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 53) ** 2));
          const yy = y + bulge - 4, w = potW(Math.min(144, yy)) + 0.6;
          const u = (x - CX) / w;
          if (Math.abs(u) > 1) continue;
          let t = lit(u, 0.08, Math.sqrt(1 - u * u), 0) + 0.05;
          const h = hash(x, y);
          t += h > 0.82 ? 0.24 : h < 0.18 ? -0.24 : (noise(x * 0.4, y * 0.4) - 0.5) * 0.2;
          if (y === 108 || y === 109) t += 0.26;
          if (y >= 133) t -= 0.3;
          px(x, yy, shade(CLAY, t, x, y));
        }
      }
      // こすった跡
      for (const [x, y, l] of [[56, 122, 17], [70, 116, 22], [88, 126, 14], [76, 130, 10]]) {
        line(x, y, x + l, y - 6, C("#4a2418"), 2);
        line(x + 1, y + 2, x + l + 1, y - 4, C("#f4c48a"));
      }
    });
    stamp("lip", () => {
      for (let i = 0; i <= 90; i++) {
        const a = i / 90 * Math.PI, x = CX - Math.cos(a) * 28, y = 68 + Math.sin(a) * 8.5;
        const u = -Math.cos(a);
        disc(x, y, 3.6, shade(BLUE, 0.6 - u * 0.26 + Math.sin(a) * 0.1, x | 0, y | 0));
      }
      curve([[58, 70], [66, 74], [78, 76]], C("#c4e4ff"), 2);
    });
    stamp("shine", () => {
      curve([[45, 92], [40, 102], [41, 111]], C("#c4e4ff"), 4);
      curve([[46, 90], [42, 98], [42, 106]], C("#ffffff"), 2);
      ell(50, 83, 2.4, 3.4, C("#ffffff"), { rot: 0.6 });
      line(118, 88, 122, 97, C("#68a4f0"), 2);
      // 白い釉の点描模様
      for (const [x, y] of [[62, 90], [100, 86], [84, 94]]) {
        for (let k = 0; k < 5; k++) ell(x + Math.cos(k * 1.257 - 1.57) * 4.4, y + Math.sin(k * 1.257 - 1.57) * 3.8, 2.4, 2, C("#c4e4ff"), { rot: k * 1.257 - 1.57 });
        disc(x, y, 1.5, C("#ffd840"));
      }
    });
    // ほのかに灯る一本
    const tipX = 84 + Math.sin(T) * 0.42 + 0.1, tipY = 13;
    const glow = Math.max(0, Math.sin((f - 14) / 20 * Math.PI)) * (f >= 14 && f <= 34 ? 1 : 0);
    if (glow > 0.2) {
      part(() => {
        const h = 5 + glow * 7, lick = Math.sin(f * 1.9) * 1.4;
        fill([[tipX - 4.5, tipY + 1], [tipX - 2, tipY - h * 0.55], [tipX + lick, tipY - h], [tipX + 3, tipY - h * 0.45], [tipX + 4.5, tipY + 1], [tipX, tipY + 4]], (x, y) => shade(FIRE, 0.95 - (tipY + 3 - y) / (h + 5) - Math.abs(x - tipX) / 14, x, y));
        ell(tipX, tipY + 1, 2.2, 3, C("#fff6b0"));
      }, { edge: C("#a42c14") });
    }
    twinkle(f, 22, 98, 18, 9, "#ffd840", C("#a44a14"));
    twinkle(f, 2, 124, 62, 6, "#9cd0ff");
    twinkle(f, 34, 36, 70, 5, "#9cd0ff");
    for (let i = 0; i < 4; i++) {
      const s = ((f + i * 12) % 48) / 48;
      if (s < 0.75) part(() => disc(84 + (i % 2 ? 1 : -1) * (10 + s * 26) + Math.sin(s * 9) * 3, 24 - s * 12 + i * 3, 1.4, C("#ffd840")), { edge: C("#b0481c") });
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
return ceramic_match_striker_hi;
},
function(){
const fx_dandelion_wish_drift_hi = (() => {
  // 柔らかな光粒と白い綿毛がふわりと舞う癒やし風　12fps・48コマ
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

  const WIND = R("#2e8c74", "#56bc94", "#94e4b8", "#d4fbe0", "#ffffff");
  const FLUFF = R("#7c86b8", "#aab4da", "#d6def4", "#f4f8ff", "#ffffff");
  const SEED = R("#4a2a18", "#86521e", "#bc8430", "#e4b458", "#fbe29a");
  const GLOW = R("#d88a18", "#f8bc2c", "#ffe264", "#fff8b8", "#ffffff");

  // 風の流れ：左下から右上へ
  function streamY(x, k, T) {
    const s = (x - 14) / 136;
    return [124, 142, 92][k] - s * [92, 74, 70][k] + Math.sin(s * 6.5 - T + k * 2.1) * [11, 8, 9][k];
  }
  function ribbon(k, x0, x1, width, f, T) {
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const e = Math.sin((x - x0) / (x1 - x0) * Math.PI);
        const y = streamY(x, k, T), h = Math.max(0.6, width * e);
        for (let j = -h; j <= h; j++) {
          const flow = Math.sin((x * 0.11) - T * 3 + k * 1.7 + j * 0.16);
          let t = 0.56 - j / (h * 2.6) + flow * 0.24;
          if (Math.abs(j) > h - 1) t -= 0.14;
          px(x, y + j, shade(WIND, t, x, Math.round(y + j)));
        }
      }
    }, { edge: C("#1e6458") });
  }
  function seed(cx, cy, r, tilt, spin, i) {
    const nx = Math.sin(tilt), ny = -Math.cos(tilt);
    const bx = cx - nx * r * 0.9, by = cy - ny * r * 0.9;
    const tips = [];
    for (let k = 0; k < 13; k++) {
      const a = -1.45 + k / 12 * 2.9, depth = Math.cos(k * 2.4 + spin);
      const len = r * (0.82 + 0.28 * hash(k, i)) * (1 - 0.12 * Math.abs(depth));
      const ang = tilt + a * (1 + 0.12 * Math.sin(spin + k));
      tips.push([cx + Math.sin(ang) * len, cy - Math.cos(ang) * len, depth]);
    }
    part(() => {
      for (const [x, y, d] of tips) {
        const col = d > 0 ? C("#f4f8ff") : C("#c2cceb");
        line(cx, cy, x, y, col);
        ell(x, y, 2.3, 2.3, FLUFF, { add: d * 0.1 });
        for (let j = -1; j <= 1; j += 2) {
          const a = Math.atan2(y - cy, x - cx) + j * 0.9;
          line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, col);
        }
      }
      ell(cx, cy, 3, 3, FLUFF, { spec: 1 });
    }, { edge: C("#4a5890") });
    // 軸と種
    part(() => {
      line(cx, cy, bx - nx * 4, by - ny * 4, C("#e4b458"));
      cap(bx - nx * 4, by - ny * 4, bx - nx * 11, by - ny * 11, 2.6, 1, SEED, { spec: 1 });
    }, { edge: C("#3c2040") });
  }
  function scene(f, T) {
    ribbon(1, 26, 136, 3.4, f, T);
    ribbon(0, 14, 150, 4.6, f, T);
    ribbon(2, 30, 142, 2.6, f, T);
    // 六つの綿毛：流れに沿って少しずつ進みながら回る
    const base = [[33, 109, 15], [62, 72, 19], [92, 100, 14], [104, 45, 19], [130, 71, 13], [56, 36, 13]];
    base.forEach(([x, y, r], i) => {
      const ph = T + i * 1.3;
      const dx = Math.sin(ph) * 6, dy = Math.cos(ph * 2) * 2.4 - Math.sin(ph) * 4;
      seed(x + dx, y + dy, r, 0.45 * Math.sin(ph + 1) + 0.18, T * 2 + i * 2, i);
    });
    // 温かな光の粒
    const dots = [[20, 92], [44, 134], [80, 130], [118, 116], [142, 46], [126, 24], [78, 28], [26, 62], [110, 82], [146, 98]];
    dots.forEach(([x, y], i) => {
      const s = ((f + i * 14) % 48) / 48, env = Math.sin(s * Math.PI);
      const r = 0.8 + env * (i % 3 === 0 ? 4 : 2.6);
      const gx = x + s * 9 - 5, gy = y - s * 11 + 5;
      part(() => {
        ell(gx, gy, r, r, GLOW, { add: 0.2 });
        if (r > 3) { line(gx - r - 2, gy, gx + r + 2, gy, C("#fff8b8")); line(gx, gy - r - 2, gx, gy + r + 2, C("#fff8b8")); disc(gx, gy, 1.4, C("#ffffff")); }
      }, { edge: C("#b0681c") });
    });
    // 舞う小さな花びらと葉
    for (let i = 0; i < 5; i++) {
      const s = ((f + i * 9.6) % 48) / 48;
      const x = 20 + s * 124, y = streamY(x, i % 2, T) + (i - 2) * 5;
      const a = s * TAU * 3 + i;
      part(() => ell(x, y, 4.2, 1.2 + Math.abs(Math.sin(a)) * 1.6, R("#3c8c34", "#74c444", "#c4ee70"), { rot: a * 0.4 }), { edge: C("#1c5434") });
    }
    twinkle(f, 0, 134, 36, 8, "#ffe264");
    twinkle(f, 17, 38, 52, 7, "#94e4b8");
    twinkle(f, 33, 96, 132, 7, "#ffe264");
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
return fx_dandelion_wish_drift_hi;
},
function(){
const toy_popcorn_popper_walker_hi = (() => {
  // 押すと透明ドームで玉が跳ねる手押し玩具　12fps・48コマ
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

  const WHITE = R("#545888", "#8a90bc", "#bcc4e2", "#e8ecfa", "#ffffff");
  const BLUE = R("#101c58", "#1c3c9c", "#2c68d0", "#4c9cee", "#8ccafc", "#e0f4ff");
  const RED = R("#500c24", "#94182c", "#d42e30", "#f66040", "#ffa878");
  const YEL = R("#8a4410", "#cc7e0c", "#f6b81c", "#ffe04c", "#fff8b4");
  const GRN = R("#0c4434", "#1a7a40", "#30b050", "#6cda64", "#c0f89c");
  const GLASS = R("#4c86b0", "#84bcd8", "#b8e0ee", "#e6f8fc", "#ffffff");
  const WOOD = R("#4a2418", "#86491f", "#c07a30", "#eaae50", "#ffdc8c");

  const DX = 100, DY = 84, DR = 37;
  function wheel(cx, cy, r, a, key) {
    stamp(key, () => {
      ell(cx, cy, r, r, BLUE, { spec: 1 });
      ell(cx, cy, r - 5, r - 5, BLUE, { add: -0.2 });
      for (let i = 0; i < 40; i++) {
        const t = i / 40 * TAU;
        if (i % 2) line(cx + Math.cos(t) * (r - 3), cy + Math.sin(t) * (r - 3), cx + Math.cos(t) * r, cy + Math.sin(t) * r, C("#1c3c9c"));
      }
      ell(cx, cy, r - 7, r - 7, YEL, { spec: 1 });
    });
    for (let i = 0; i < 5; i++) {
      const t = a + i / 5 * TAU;
      ell(cx + Math.cos(t) * (r - 11.5), cy + Math.sin(t) * (r - 11.5), 2.6, 2.6, C("#d42e30"));
      px(cx + Math.cos(t) * (r - 11.5) - 1, cy + Math.sin(t) * (r - 11.5) - 1, C("#ffa878"));
    }
    ell(cx, cy, 4.2, 4.2, WHITE, { spec: 1 });
    disc(cx + Math.cos(a) * 1.6, cy + Math.sin(a) * 1.6, 1, C("#545888"));
  }
  function ball(x, y, r, m) {
    part(() => {
      ell(x, y, r, r, m, { spec: 2 });
      disc(x - r * 0.36, y - r * 0.4, 1.3, C("#ffffff"));
    });
  }
  function scene(f, T) {
    // 押し棒
    stamp("stick", () => {
      cap(29, 30, 82, 108, 5, 5, WHITE, { spec: 1.2 });
      for (let k = 0.12; k < 0.9; k += 0.2) cap(29 + 53 * k, 30 + 78 * k, 29 + 53 * (k + 0.05), 30 + 78 * (k + 0.05), 5.4, 5.4, RED);
    });
    stamp("handle", () => {
      cap(19, 38, 40, 23, 7, 7, RED, { spec: 1.3 });
      cap(19, 38, 22, 36, 8, 8, YEL, { spec: 1 }); cap(37, 25, 40, 23, 8, 8, YEL, { spec: 1 });
    });
    wheel(64, 126, 17, T * 2 + 0.6, "farL");
    stamp("base", () => {
      lathe(DX, 108, 124, s => 40 - s * s * 5, RED, { spec: 1.4 });
      lathe(DX, 114, 118, () => 40.5, WHITE, { spec: 1 });
      ell(DX, 108, 40, 7, RED, { add: 0.18 });
      ell(DX, 106, 36, 5.5, C("#500c24"));
      for (let i = -3; i <= 3; i++) { const x = DX + i * 11, y = 121 - Math.abs(i) * 0.6; disc(x, y, 1.8, C("#ffe04c")); px(x - 1, y - 1, C("#fff8b4")); }
    });
    // ドームの中の空
    stamp("domeBack", () => {
      for (let y = DY - DR; y <= DY + 23; y++) {
        for (let x = DX - DR; x <= DX + DR; x++) {
          const d = Math.hypot(x - DX, y - DY) / DR;
          if (d > 1) continue;
          let t = 0.9 - d * d * 0.42 - (y - DY) / 220;
          if (y > DY + 14) t -= 0.14;
          px(x, y, shade(GLASS, t, x, y));
        }
      }
      for (let i = -2; i <= 2; i++) curve([[DX + i * 6, DY - DR + 3], [DX + i * 14, DY - 6], [DX + i * 12, DY + 20]], C("#b8e0ee"));
    });
    const balls = [[74, 10, 9.5, RED, 0, 30], [89, 7, 9, YEL, 17, 44], [106, 8, 9.5, BLUE, 6, 38], [122, 9, 9, GRN, 26, 26], [83, 1, 8, BLUE, 34, 20], [114, 2, 8.5, RED, 40, 34], [97, 14, 8, GRN, 12, 14]];
    balls.forEach(([x, lift, r, m, ph, amp], i) => {
      const k = ((f + ph) % 24) / 24, hop = 4 * k * (1 - k);
      let bx = x + Math.sin(T * (i % 2 ? 1 : 2) + i) * 3;
      let by = 101 - lift * 0.4 - hop * amp * 1.05;
      const dx = bx - DX, dy = by - DY, d = Math.hypot(dx, dy), lim = DR - r - 1.5;
      if (d > lim) { bx = DX + dx / d * lim; by = DY + dy / d * lim; }
      ball(bx, by, r, m);
      if (k < 0.08 || k > 0.94) line(bx - 6, 108, bx + 6, 108, C("#ffffff"));
    });
    stamp("domeFront", () => {
      for (let a = 0; a < TAU; a += 0.012) {
        const x = DX + Math.cos(a) * DR, y = DY + Math.sin(a) * DR;
        if (y > DY + 23) continue;
        const l = -Math.cos(a) * 0.5 - Math.sin(a) * 0.6;
        px(x, y, shade(GLASS, 0.45 + l * 0.6, x | 0, y | 0));
        px(DX + Math.cos(a) * (DR - 1), DY + Math.sin(a) * (DR - 1), shade(GLASS, 0.6 + l * 0.5, x | 0, y | 0));
      }
      for (let i = 0; i <= 60; i++) {
        const a = 3.45 + i / 60 * 1.05, w = Math.sin(i / 60 * Math.PI) * 3.4;
        for (let j = 0; j <= w; j++) px(DX + Math.cos(a) * (DR - 5 - j), DY + Math.sin(a) * (DR - 5 - j), C("#ffffff"));
      }
      for (let i = 0; i <= 12; i++) { const a = 4.72 + i * 0.012; px(DX + Math.cos(a) * (DR - 5), DY + Math.sin(a) * (DR - 5), C("#ffffff")); }
      curve([[DX + 26, DY + 8], [DX + 30, DY - 2], [DX + 29, DY - 10]], C("#e6f8fc"), 2);
    }, 0, 0, { edge: C("#1c3c6c"), shadow: false });
    stamp("cap", () => {
      lathe(DX, 39, 50, s => 6 + s * s * 10, RED, { spec: 1.4 });
      ell(DX, 38, 6, 3.6, YEL, { spec: 1 });
    });
    stamp("axle", () => {
      cap(72, 128, 128, 128, 4, 4, WOOD, { tex: woodTex(1, 0, 0.14) });
      poly([[78, 122], [122, 122], [118, 130], [82, 130]], BLUE, { bevel: 0.25 });
    });
    wheel(72, 130, 19, T * 2, "wheelL");
    wheel(128, 130, 19, T * 2 + 0.35, "wheelR");
    // 床を転がる風
    for (let i = 0; i < 3; i++) {
      const s = ((f + i * 8) % 24) / 24;
      const x = 40 - s * 22, y = 140 + i * 3 - s * 5;
      if (s < 0.8) part(() => ell(x, y, 3.6 * (1 - s), 3 * (1 - s), WHITE), { edge: C("#7480ac") });
    }
    twinkle(f, 4, 138, 48, 7, "#8ccafc");
    twinkle(f, 24, 62, 58, 6, "#ffe04c");
    twinkle(f, 36, 146, 104, 5, "#ffa878");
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
return toy_popcorn_popper_walker_hi;
},
function(){
const orient_control_flag_hi = (() => {
  // 紅白の三角旗が立つオリエンテーリング点　12fps・48コマ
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

  const POLE = R("#4c5280", "#848cb4", "#bcc6e0", "#eaeefa", "#ffffff");
  const RED = R("#50081c", "#8e1226", "#c8202a", "#ee4434", "#ff7c50", "#ffb488");
  const CLOTH = R("#646a9c", "#98a0c8", "#c8d0ea", "#eef2fc", "#ffffff");
  const STEEL = R("#20243c", "#444e6c", "#727e9e", "#aab8d0", "#eef4ff");
  const LEAF = R("#0c3430", "#1a5c34", "#348a34", "#66b83c", "#a8e050", "#e0fc90");
  const ROCK = R("#2c2438", "#50465c", "#7a7084", "#a89eaa", "#d4ccd0");
  const DIRT = R("#2c1418", "#52281c", "#7c4424", "#a86a34");

  function blade(x, y, len, lean, w) {
    const tx = x + lean, ty = y - len;
    fill([[x - w, y], [x + lean * 0.35 - w * 0.6, y - len * 0.6], [tx, ty], [x + lean * 0.35 + w * 0.6, y - len * 0.55], [x + w, y]], (px0, py) => {
      const s = (y - py) / len;
      return shade(LEAF, 0.25 + s * 0.62 - (px0 > x + lean * s * s ? 0.18 : 0), px0, py);
    });
  }
  // 布一枚。上辺・下辺が風で波打ち、斜めに紅白で分かれる
  function face(p0, p1, q0, q1, T, ph, dimK) {
    const n = 44;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const w = Math.sin(u * 4.2 - T * 2 + ph) * 4 * u, w2 = Math.sin(u * 4.2 - T * 2 + ph - 0.7) * 4.6 * u;
      const ax = p0[0] + (p1[0] - p0[0]) * u, ay = p0[1] + (p1[1] - p0[1]) * u + w;
      const bx = q0[0] + (q1[0] - q0[0]) * u, by = q0[1] + (q1[1] - q0[1]) * u + w2;
      const slope = Math.cos(u * 4.2 - T * 2 + ph) * Math.min(1, u * 2.4);
      const m = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.3);
      for (let j = 0; j <= m; j++) {
        const v = j / m, x = Math.round(ax + (bx - ax) * v), y = Math.round(ay + (by - ay) * v);
        const red = v > 1 - u;
        let t = 0.66 - slope * 0.24 - v * 0.14 - dimK + ((x + y * 2) % 5 === 0 ? -0.07 : 0) + ((x * 2 - y) % 7 === 0 ? 0.05 : 0);
        if (v < 0.07) t += 0.2;
        if (v > 0.93) t -= 0.16;
        if (Math.abs(v - (1 - u)) < 0.028) t += 0.2;
        const c = shade(red ? RED : CLOTH, t, x, y);
        px(x, y, c); px(x + 1, y, c);
      }
    }
  }
  function scene(f, T) {
    stamp("mound", () => {
      fill([[24, 146], [34, 136], [58, 130], [84, 128], [112, 132], [134, 138], [142, 146], [112, 150], [58, 150]], (x, y) => {
        let t = 0.82 - (y - 128) / 28 - (x - 80) / 300 + (noise(x * 0.3, y * 0.5) - 0.5) * 0.4;
        if (y > 141) return shade(DIRT, t + 0.25, x, y);
        return shade(LEAF, t * 0.9, x, y);
      });
      ell(116, 142, 11, 7, ROCK, { tex: grainTex(0.3, 0.6) }); ell(130, 146, 6, 4, ROCK); ell(40, 143, 7, 5, ROCK, { tex: grainTex(0.3, 0.6) });
      line(110, 139, 117, 141, C("#50465c"));
    });
    stamp("pole", () => {
      cap(76, 24, 76, 136, 4.2, 4.2, POLE, { spec: 1.4 });
      for (const y of [112, 124]) cap(76, y, 76, y + 5, 4.6, 4.6, RED, { spec: 1 });
      cap(76, 96, 76, 102, 5.4, 5.4, STEEL, { spec: 1 });
    });
    stamp("knob", () => {
      ell(76, 19, 6, 6, R("#8a4a10", "#d89018", "#ffd03c", "#fff6a8"), { spec: 1.6 });
      cap(76, 25, 76, 28, 5.4, 5.4, STEEL, { spec: 1 });
    });
    // 三角柱の布マーカー（奥の面→左右の面）
    part(() => face([44, 44], [76, 31], [44, 90], [76, 101], T, 1.4, 0.3));
    part(() => face([76, 33], [132, 38], [76, 99], [128, 93], T, 0, 0));
    part(() => face([44, 44], [76, 33], [44, 90], [76, 99], T, 2.6, 0.12), { shadow: true });
    stamp("seam", () => {
      cap(76, 32, 76, 100, 1.8, 1.8, POLE, { spec: 1 });
      for (const y of [34, 66, 97]) { disc(76, y, 2.6, C("#444e6c")); px(75, y - 1, C("#eef4ff")); }
    });
    // ひもで下がるパンチ
    const a = Math.sin(T * 2 - 0.8) * 0.22;
    const P = rot(77, 99, a, [[14, 22]])[0];
    part(() => curve([[78, 101], [84, 112 + a * 4], [P[0], P[1] - 4]], C("#f4a430"), 2));
    part(() => {
      poly(rot(P[0], P[1], a - 0.15, [[-7, -5], [7, -7], [9, 6], [-5, 9]]), RED, { bevel: 0.3 });
      poly(rot(P[0], P[1], a - 0.15, [[-5, 9], [9, 6], [10, 11], [-3, 14]]), STEEL, { bevel: 0.3 });
      for (let i = 0; i < 6; i++) {
        const q = rot(P[0], P[1], a - 0.15, [[-2 + (i % 3) * 4, 14 + (i > 2 ? 2 : 0)]])[0];
        px(q[0], q[1], C("#aab8d0")); px(q[0], q[1] + 1, C("#727e9e"));
      }
      ell(P[0], P[1], 3, 3, POLE, { spec: 1 });
    }, { shadow: true });
    // 草むら
    const w = Math.sin(T * 2) * 2.6;
    part(() => {
      [[60, 22, -9], [66, 30, -3], [72, 20, 4], [84, 25, 7], [90, 18, 11], [56, 14, -12], [96, 13, 6]].forEach(([x, l, lean], i) => blade(x, 140, l, lean + w * (0.5 + hash(i, 1)), 3.2));
      [[36, 16, -5], [42, 22, 2], [48, 13, 6], [106, 17, -4], [126, 20, 5], [132, 13, 9]].forEach(([x, l, lean], i) => blade(x, 142, l, lean + w * (0.4 + hash(i, 9)), 2.6));
    });
    for (const [x, y, k] of [[52, 139, 0], [101, 136, 1]]) {
      part(() => {
        for (let i = 0; i < 5; i++) ell(x + Math.cos(i * 1.257) * 3.4 + (w > 1 ? 1 : 0), y + Math.sin(i * 1.257) * 2.8, 2.6, 2.4, k ? CLOTH : R("#b06a14", "#f4b820", "#fff080"));
        disc(x + (w > 1 ? 1 : 0), y, 1.6, C(k ? "#f4b820" : "#c8202a"));
      });
    }
    // 森の風と舞う葉
    for (let i = 0; i < 4; i++) {
      const s = ((f + i * 12) % 48) / 48;
      const x = 16 + s * 128, y = [48, 112, 74, 24][i] + Math.sin(s * 9 + i) * 8;
      part(() => {
        ell(x, y, 5, 1.6 + Math.abs(Math.cos(s * TAU * 3)) * 1.8, LEAF, { rot: s * 8 + i, add: 0.15 });
        line(x - 4, y, x + 4, y, C("#1a5c34"));
      });
    }
    for (const [x, y, ph] of [[17, 62, 0], [112, 70, 24], [20, 104, 12]]) {
      const s = ((f + ph) % 48) / 48;
      if (s < 0.6) part(() => curve([[x + s * 16, y], [x + 8 + s * 16, y - 2], [x + 16 + s * 16, y]], C("#c4ecf8"), 2), { edge: C("#5c8cb4") });
    }
    twinkle(f, 18, 70, 14, 6, "#ffe04c");
    twinkle(f, 40, 122, 30, 6, "#ffb488");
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
return orient_control_flag_hi;
},
function(){
const knitted_fingerless_mitts_hi = (() => {
  // 指先が自由な編み込み柄のアームカバー　12fps・48コマ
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

  const RED = R("#3c0618", "#700c22", "#a8162a", "#d42a30", "#ee5040", "#ff8a6c");
  const WHITE = R("#8a80aa", "#b8b0cc", "#dcd6e8", "#f8f4fa", "#ffffff");
  const SKIN = R("#8a3c38", "#c06a50", "#e8966c", "#fbc09a", "#ffdfc0", "#fff2e0");

  // 北欧柄（高さ方向に並ぶ模様）。u,v は編み目の番号
  function pattern(u, v) {
    const au = Math.abs(u);
    if (v === 3 || v === 6 || v === 28 || v === 31) return true;
    if (v === 4 || v === 5) return ((u + 40) % 4 < 2) === (v === 4);
    if (v === 29 || v === 30) return ((u + 40) % 4 < 2) === (v === 30);
    // 雪の結晶
    const dv = v - 17, ad = Math.abs(dv);
    if (au <= 8 && ad <= 8) {
      if ((au === 0 && ad <= 8) || (dv === 0 && au <= 8)) return true;
      if (au === ad && au <= 5) return true;
      if (ad === 6 && au <= 2 && au > 0) return au === 1 || au === 2 ? au === 2 - 1 : false;
      if (au === 6 && ad <= 2 && ad > 0) return ad === 1;
      if ((au === 2 && ad === 7) || (au === 7 && ad === 2)) return true;
    }
    if ((v === 10 || v === 24) && (u + 41) % 6 === 0) return true;
    return (v === 9 || v === 11 || v === 23 || v === 25) && ((u + 41) % 6 === 0) && au > 8;
  }
  // mir=1 なら親指が右、-1 なら左
  function mitt(mir) {
    const L = (x, y) => [x * mir, y];
    // 指先
    const fingers = [[-18, 17, 8], [-6, 9, 9], [6, 11, 9], [17, 21, 8]];
    for (const [fx, top, w] of fingers) {
      part(() => {
        cap(fx * mir, top + 8, fx * mir * 0.95, 46, w - 2.6, w - 2, SKIN, { spec: 0.6 });
        ell(fx * mir, top + 5, 2.6, 3.4, C("#ffd0c4"));
        px(fx * mir - 1, top + 3, C("#ffffff"));
        line(fx * mir - 3, top + 17, fx * mir + 3, top + 17, C("#c06a50"));
      });
    }
    // 指の付け根のリブ
    for (const [fx, , w] of fingers) {
      part(() => {
        const top = fx === -18 || fx === 17 ? 37 : 33;
        fill([L(fx - w + 2.5, top), L(fx + w - 2.5, top), L(fx + w - 2, 52), L(fx - w + 2, 52)], (x, y) => {
          const u = (x * mir - fx) / (w - 1.5);
          return shade(RED, lit(u * mir, 0, Math.sqrt(Math.max(0, 1 - u * u)), 0) + (((x + 100) % 3 === 0) ? -0.18 : 0.04) + (y < top + 3 ? 0.18 : 0), x, y);
        });
      });
    }
    // 手の甲から手首
    const outline = [[-27, 46], [-9, 43], [10, 43], [25, 47], [26, 64], [22, 90], [20, 114], [22, 142], [-21, 142], [-20, 114], [-24, 90], [-28, 64]].map(p => L(p[0], p[1]));
    part(() => {
      fill(outline, (x, y) => {
        const lx = x * mir;
        const half = y < 64 ? 27 : y < 114 ? 27 - (y - 64) * 0.13 : 20.5 + (y - 114) * 0.06;
        const u = Math.max(-1, Math.min(1, (x - (y > 90 ? 0 : -mir)) / (half + 1)));
        let t = lit(u * 0.94, 0, Math.sqrt(1 - u * u * 0.88), 0) * 0.92 + 0.06;
        const ribbed = y < 52 || y > 116;
        if (ribbed) {
          const m = ((lx + 100) % 5);
          t += m === 0 ? -0.24 : m === 1 ? 0.1 : 0;
          if (y === 52 || y === 116) t -= 0.3;
          if (y === 46 || y === 117) t += 0.15;
          const stripe = y > 126 && y < 134;
          return shade(stripe ? WHITE : RED, t + (stripe ? 0.12 : 0), x, y);
        }
        // 編み目（V字）
        const col = Math.floor((lx + 60) / 2), sub = ((lx + 60) % 4);
        const row = Math.floor((y - 53 + (sub === 1 || sub === 2 ? 1 : 0)) / 2);
        const on = pattern(col - 30, row);
        const vee = (y - 53 + (sub === 1 || sub === 2 ? 1 : 0)) % 2;
        t += vee ? -0.1 : 0.04;
        if (sub === 3) t -= 0.08;
        return shade(on ? WHITE : RED, on ? t + 0.14 : t, x, y);
      });
    }, { shadow: true });
    // 親指
    part(() => {
      cap(32 * mir, 62, 37 * mir, 52, 6, 5.6, SKIN, { spec: 0.6 });
      ell(38 * mir, 50, 2.4, 3, C("#ffd0c4"), { rot: 0.5 * mir });
      px(38 * mir - 1, 48, C("#ffffff"));
    });
    part(() => {
      cap(19 * mir, 92, 31 * mir, 66, 10.5, 8.2, RED, { tex: (x, y) => ((y + (x * mir > 25 ? 1 : 0)) % 3 === 0 ? -0.12 : 0.02) });
      for (let k = -7; k <= 7; k += 3) line((31 + k * 0.9) * mir, 66 + k * 0.45, (33 + k * 0.9) * mir, 62 + k * 0.45, C("#f8f4fa"));
    }, { shadow: true });
    // 手首の毛糸のふち
    part(() => {
      for (let i = -20; i <= 20; i += 5) ell(i + 0.5, 142, 3.4, 3.4, RED, { tex: grainTex(0.3, 1.2) });
    });
  }
  function scene(f, T) {
    const s = Math.sin(T), tilt = s * 0.035;
    const lean = y => Math.round((142 - y) * tilt);
    // 手袋は一度だけ描き、揺れは行ごとの横ずらしで表す
    const draw = (cx, mir, dx) => {
      let L = cache.get(cx);
      if (!L) {
        L = [];
        const got = new Uint32Array(N * N);
        compose(render(() => off(cx, 2, () => mitt(mir))), undefined, false, (i, c) => { got[i] = c; });
        for (let i = 0; i < N * N; i++) if (got[i]) L.push([i % N, i / N | 0, got[i]]);
        cache.set(cx, L);
      }
      for (const [x, y, c] of L) px(x + lean(y) * mir + dx, y, c);
    };
    const d = Math.round(Math.max(0, s) * 2);
    draw(47, 1, -d + 1);
    draw(117, -1, d - 1);
    // 温もりのハート
    const beat = f % 24, big = beat < 4 || (beat > 6 && beat < 10) ? 1.16 : 1;
    const hy = 18 + Math.sin(T * 2) * 2.4;
    part(() => {
      ell(82 - 4.5 * big, hy, 5.4 * big, 5.4 * big, R("#c02c58", "#f4587c", "#ff94a8"), { spec: 1 });
      ell(82 + 4.5 * big, hy, 5.4 * big, 5.4 * big, R("#c02c58", "#f4587c", "#ff94a8"), { spec: 1 });
      fill([[82 - 10 * big, hy + 2], [82 + 10 * big, hy + 2], [82, hy + 13 * big]], (x, y) => shade(R("#a81c48", "#e43c68", "#ff6c8c"), 0.8 - (x - 74) / 24, x, y));
      px(82 - 6, hy - 2, C("#ffffff")); px(82 - 5, hy - 3, C("#ffffff")); px(82 - 6, hy - 3, C("#ffffff"));
    });
    for (let i = 0; i < 6; i++) {
      const k = ((f + i * 8) % 48) / 48;
      const x = 82 + (i % 2 ? 1 : -1) * (4 + (i % 3) * 2) + Math.sin(k * 7 + i) * 3, y = 138 - k * 96;
      const r = Math.sin(k * Math.PI) * 2.4;
      if (r > 0.6 && y > 40) part(() => disc(x, y, r, C(i % 2 ? "#ffd070" : "#ffb0a0")), { edge: C("#a44c3c") });
    }
    twinkle(f, 6, 82, 92, 7, "#ffe27a");
    twinkle(f, 24, 16, 30, 6, "#ffb0c0");
    twinkle(f, 38, 148, 32, 6, "#ffb0c0");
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
return knitted_fingerless_mitts_hi;
},
function(){
const chrysanthemum_flower_tea_hi = (() => {
  // 黄色い菊花が開く透き通るガラス菊花茶　12fps・48コマ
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

  const GLASS = R("#3c6a94", "#6c9cbc", "#a4ccdc", "#d8f0f4", "#ffffff");
  const TEA = R("#b06c14", "#d89c20", "#f0c440", "#fbe068", "#fff4a8", "#fffbd8");
  const PETAL = R("#8c3c08", "#cc6c08", "#f4a00c", "#ffcc20", "#ffe85c", "#fff9bc");
  const LEAF = R("#1c4420", "#3c7c2c", "#70b040", "#b0e068");
  const WOOD = R("#2c1014", "#541f18", "#843a1e", "#b35f2a", "#dc8c42", "#f8bc6c");
  const CX = 82, TOP = 52, BOT = 126;
  const cupW = y => {
    const s = Math.max(0, Math.min(1, (y - TOP) / (BOT - TOP)));
    return 58 - s * s * s * 24 - s * 3;
  };
  // 細長くとがった花びらを外側から順に重ねる
  function petals(cx, cy, r, open, turn) {
    const layers = [[12, 1, 3.3, 0, ["#e07c08", "#f8a814"]], [10, 0.72, 2.9, 0.31, ["#f8b414", "#ffd42c"]], [7, 0.45, 2.4, 0.1, ["#ffdc34", "#fff07c"]]];
    part(() => {
      for (const [n, k, w, ph, cols] of layers) {
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + ph + turn;
          const len = r * k * (0.88 + 0.2 * open), lift = (1 - k) * 4 + (1 - open) * k * 3;
          const dx = Math.cos(a) * len, dy = Math.sin(a) * len * 0.7;
          const L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
          const at = (s, o) => [cx + dx * s + nx * o, cy - lift + dy * s + ny * o - s * s * (1 - open) * 3];
          const pts = [at(0, 0), at(0.45, w * 0.7), at(0.78, w), at(1.04, 0), at(0.78, -w), at(0.45, -w * 0.7)];
          fill(pts, C(cols[i & 1]));
          fill([at(0.2, 0), at(0.8, -w * 0.75), at(1.0, 0)], C(cols[1]));
          curve([pts[0], pts[1], pts[2], pts[3]], C("#a84c04"));
          line(at(0.35, 0)[0], at(0.35, 0)[1], at(0.82, 0)[0], at(0.82, 0)[1], C("#fff9bc"));
        }
      }
      ell(cx, cy - 5, 4, 3, C("#a84c04"));
      ell(cx, cy - 5, 3, 2.1, PETAL, { tex: (x, y) => ((x + y) & 1 ? 0.2 : -0.16) });
    }, { edge: C("#7a3404") });
  }
  function scene(f, T) {
    stamp("saucer", () => {
      lathe(CX, 134, 144, s => 66 - s * s * 9, WOOD, { tex: woodTex(1, 0, 0.14) });
      ell(CX, 133, 66, 11, WOOD, { add: 0.14, tex: woodTex(1, 0.05, 0.2) });
      ell(CX, 133, 52, 8, WOOD, { add: -0.08, tex: woodTex(1, 0.05, 0.16) });
      curve([[24, 130], [44, 124], [66, 122]], C("#f8bc6c"));
      curve([[30, 139], [60, 143], [104, 143]], C("#f8bc6c"));
    });
    stamp("back", () => {
      // 茶の本体
      for (let y = TOP + 10; y <= BOT - 2; y++) {
        const w = cupW(y) - 4;
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
          const u = (x - CX) / w, s = (y - TOP - 10) / 62;
          let t = 0.84 - s * 0.34 - u * u * 0.34 + (u < -0.4 ? 0.08 : 0) + (noise(x * 0.08, y * 0.1) - 0.5) * 0.2;
          px(x, y, shade(TEA, t, x, y));
        }
      }
      // 上の空いたガラス
      for (let y = TOP; y < TOP + 10; y++) {
        const w = cupW(y) - 2;
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) px(x, y, shade(GLASS, 0.78 - Math.abs(x - CX) / w * 0.3, x, y));
      }
      ell(CX, BOT - 3, cupW(BOT) - 3, 6, TEA, { add: -0.14 });
    });
    stamp("surface", () => {
      ell(CX, TOP + 10, cupW(TOP + 10) - 3, 7.5, TEA, { add: 0.2 });
      ell(CX, TOP + 11, cupW(TOP + 10) - 12, 4.6, TEA, { add: 0.05 });
    }, 0, 0, { edge: C("#c8881c"), shadow: false });
    // ゆらぐ水面の輪
    for (let k = 0; k < 2; k++) {
      const s = ((f + k * 24) % 48) / 48, rx = 8 + s * 36;
      for (let a = 0; a < TAU; a += 0.05) if (noise(a * 4, k * 9) > 0.4) px(CX + Math.cos(a) * rx, TOP + 10 + Math.sin(a) * rx * 0.13, C("#fffbd8"));
    }
    const flowers = [[86, 79, 20, 32], [59, 106, 21, 0], [106, 107, 19.5, 16]];
    flowers.forEach(([x, y, r, ph], i) => {
      const p = (f + ph) / 48 * TAU;
      const open = 0.5 + 0.5 * Math.sin(p);
      const bx = x + Math.sin(p + 1.3) * 1.8, by = y + Math.cos(p) * 2.2;
      part(() => {
        ell(bx - r * 0.62, by + r * 0.52, r * 0.42, r * 0.17, LEAF, { rot: 0.4 + Math.sin(p) * 0.14 });
        line(bx - r * 0.92, by + r * 0.42, bx - r * 0.3, by + r * 0.62, C("#b0e068"));
      });
      petals(bx, by, r, open, Math.sin(p) * 0.09 + i * 0.4);
    });
    // 泡と散った花びら
    for (let i = 0; i < 7; i++) {
      const s = ((f + i * 7) % 48) / 48;
      const x = [44, 80, 122, 54, 114, 92, 70][i] + Math.sin(s * 12 + i) * 2, y = 120 - s * 52;
      const r = i % 3 === 0 ? 2.4 : 1.4;
      part(() => { ell(x, y, r, r, C("#fff4a8")); px(x, y, C("#ffffff")); }, { edge: C("#c8881c") });
    }
    for (const [x, y, a] of [[40, 80, 0.5], [122, 78, -0.7], [78, 118, 0.2]]) {
      ell(x + Math.sin(T + x) * 2, y + Math.cos(T + y) * 1.6, 4.4, 1.6, PETAL, { rot: a + Math.sin(T) * 0.3 });
    }
    // 手前のガラス
    part(() => {
      for (let y = TOP; y <= BOT; y++) {
        const w = cupW(y);
        for (let j = 0; j < 4; j++) {
          px(CX - w + j, y, shade(GLASS, [0.3, 0.85, 1, 0.55][j], (CX - w) | 0, y));
          px(CX + w - j, y, shade(GLASS, [0.15, 0.4, 0.75, 0.45][j], (CX + w) | 0, y));
        }
      }
      for (let x = CX - cupW(BOT); x <= CX + cupW(BOT); x++) {
        const u = (x - CX) / cupW(BOT), h = 8 * Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = BOT; y <= BOT + h; y++) px(x, y, shade(GLASS, y > BOT + h - 2 ? 0.25 : 0.75 - u * 0.4 - (y - BOT) / 30, x | 0, y));
      }
    }, { edge: C("#244c74") });
    part(() => {
      for (let a = 0; a < TAU; a += 0.01) {
        const x = CX + Math.cos(a) * 58, y = TOP + Math.sin(a) * 9;
        px(x, y, shade(GLASS, 0.82 - Math.cos(a) * 0.18, x | 0, y | 0));
        px(x, y + 1, shade(GLASS, 0.55, x | 0, y | 0));
        px(x, y + 2, shade(GLASS, Math.sin(a) > 0 ? 0.95 : 0.3, x | 0, y | 0));
      }
    }, { edge: C("#3c6a94") });
    cap(34, 66, 37, 104, 2.4, 2.4, C("#ffffff")); cap(38, 110, 40, 116, 2, 2, C("#ffffff"));
    line(42, 66, 44, 90, C("#d8f0f4")); cap(128, 70, 126, 92, 1.2, 1.2, C("#ffffff"));
    // 湯気：細くゆれる筋が立ちのぼる
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const bx = [60, 84, 106][i], y0 = 40 - p * 16, len = Math.sin(p * Math.PI) * 24;
      if (len < 6) continue;
      part(() => {
        for (let j = 0; j <= len; j++) {
          const y = y0 - j, x = bx + Math.sin(y * 0.24 + T * 2 + i * 2) * 4.5;
          const w = j > len * 0.2 && j < len * 0.75 ? 2 : 1;
          for (let k = 0; k < w; k++) px(x + k, y, C(k ? "#cfe0f4" : "#ffffff"));
        }
      }, { edge: C("#8ca4c8") });
    }
    twinkle(f, 12, 128, 44, 7, "#fff29a");
    twinkle(f, 36, 30, 48, 6, "#c4ecf8");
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
return chrysanthemum_flower_tea_hi;
},
function(){
const brass_crescent_hairpin_hi = (() => {
  // 揺れる小さな星鎖が付いた三日月の簪飾り　12fps・48コマ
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

  const GOLD = R("#3c1810", "#723810", "#ac6c14", "#dc9e1e", "#fbd240", "#fff4a4", "#ffffe4");
  const RUBY = R("#4c0828", "#981444", "#e03864", "#ff8ca4", "#ffe0e8");

  const M = [72, 62], RO = 50;          // 三日月の外円
  const I = [97, 50], RI = 39;          // くりぬく円
  function moon() {
    for (let y = M[1] - RO; y <= M[1] + RO; y++) {
      for (let x = M[0] - RO; x <= M[0] + RO; x++) {
        const d = Math.hypot(x - M[0], y - M[1]), e = Math.hypot(x - I[0], y - I[1]);
        if (d > RO + 0.3 || e < RI) continue;
        // 縁に沿った丸みを作る
        const a = RO - d, b = e - RI, w = a + b;
        const k = w < 1 ? 0 : (a - b) / w;
        const near = a < b;
        const dx = near ? (x - M[0]) / d : (I[0] - x) / e, dy = near ? (y - M[1]) / d : (I[1] - y) / e;
        const s = Math.min(0.96, Math.abs(k));
        let t = lit(dx * s, dy * s, Math.sqrt(1 - s * s), 1.2) + 0.05 + brushTex(0.7, 0.7, 0.16)(x, y);
        px(x, y, shade(GOLD, t, x, y));
      }
    }
  }
  function star(x, y, r, a) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const t = -Math.PI / 2 + a + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r;
      pts.push([x + Math.cos(t) * q, y + Math.sin(t) * q]);
    }
    part(() => {
      for (let i = 0; i < 10; i++) {
        const lv = [0.95, 0.72, 0.82, 0.42, 0.55, 0.28, 0.45, 0.5, 0.68, 0.86][i];
        fill([[x, y], pts[i], pts[(i + 1) % 10]], (px0, py) => shade(GOLD, lv, px0, py));
      }
      ell(x, y, r * 0.2, r * 0.2, RUBY, { spec: 1.5 });
    });
  }
  function chain(x, y, len, a, r, spin) {
    const n = Math.floor(len / 6);
    let px0 = x, py = y;
    part(() => {
      for (let i = 0; i < n; i++) {
        const bend = a * (0.4 + i / n * 0.8);
        px0 += Math.sin(bend) * 6; py += Math.cos(bend) * 6;
        if (i % 2) { ell(px0, py - 3, 2.6, 4, GOLD, { rot: -bend }); ell(px0, py - 3, 0.8, 2, C("#3c1810"), { rot: -bend }); }
        else cap(px0 - Math.sin(bend) * 5, py - Math.cos(bend) * 5, px0 - Math.sin(bend), py - Math.cos(bend), 1.5, 1.5, GOLD, { spec: 1 });
      }
    }, { edge: C("#4c2010") });
    star(px0 + Math.sin(a) * r, py + Math.cos(a) * r, r, -a + spin);
    return [px0 + Math.sin(a) * r, py + Math.cos(a) * r];
  }
  function scene(f, T) {
    stamp("pin", () => {
      // 簪の脚
      cap(60, 98, 18, 146, 5, 1.2, GOLD, { spec: 1.5 });
      for (let k = 0; k < 6; k++) {
        const x = 55 - k * 3.2, y = 103.7 + k * 3.66;
        line(x - 3, y - 3, x + 3, y + 3, C("#723810"), 2);
        line(x - 2, y - 4, x + 3, y + 1, C("#fff4a4"));
      }
    });
    stamp("moon", moon);
    stamp("engrave", () => {
      // 毛彫りの唐草
      for (let i = 0; i <= 90; i++) {
        const a = 1.25 + i / 90 * 2.75, q = 43 + Math.sin(i * 0.33) * 2.6;
        px(M[0] + Math.cos(a) * q, M[1] + Math.sin(a) * q, C("#723810"));
        px(M[0] + Math.cos(a) * q, M[1] + Math.sin(a) * q + 1, C("#fff4a4"));
      }
      for (let i = 0; i < 7; i++) {
        const a = 1.45 + i * 0.4, x = M[0] + Math.cos(a) * 43, y = M[1] + Math.sin(a) * 43;
        ell(x, y, 2.2, 2.2, GOLD, { spec: 2 }); px(x - 1, y - 1, C("#ffffe4"));
      }
    }, 0, 0, { edge: 0, shadow: false });
    stamp("collar", () => {
      cap(56, 100, 66, 108, 5.5, 5.5, GOLD, { spec: 1.4 });
      ell(61, 102, 9, 9, GOLD, { spec: 1.4 });
      ell(61, 102, 5.6, 5.6, RUBY, { spec: 2 });
      ell(59, 100, 1.6, 1.6, C("#ffffff"));
    });
    stamp("hooks", () => {
      for (const [x, y] of [[84, 111], [105, 101], [118, 86]]) { ell(x, y, 4, 4, GOLD, { spec: 1 }); ell(x, y, 1.6, 1.6, C("#3c1810")); }
    });
    const s1 = chain(84, 114, 14, Math.sin(T) * 0.2, 10.5, Math.sin(T * 2) * 0.14);
    const s2 = chain(105, 104, 18, Math.sin(T - 1.1) * 0.24, 9.5, Math.sin(T * 2 + 2) * 0.18);
    const s3 = chain(118, 89, 36, Math.sin(T - 2.2) * 0.15, 10.5, Math.sin(T * 2 + 4) * 0.16);
    // 輝き
    const g = (f % 48) / 24;
    if (g < 1) {
      const a = 1.0 + g * 3.3;
      glint(M[0] + Math.cos(a) * 46, M[1] + Math.sin(a) * 46, Math.sin(g * Math.PI) * 9, "#fff4a4", C("#a4641c"));
    }
    twinkle(f, 2, s1[0] + 6, s1[1] - 4, 9, "#ffe27a");
    twinkle(f, 18, s3[0] - 3, s3[1] - 5, 8, "#ffe27a");
    twinkle(f, 32, s2[0] + 5, s2[1] + 2, 7, "#ffb0c0");
    twinkle(f, 12, 122, 24, 8, "#ffe27a");
    twinkle(f, 28, 98, 54, 6, "#c4ecff");
    twinkle(f, 40, 138, 50, 6, "#ffb0c0");
    for (let i = 0; i < 6; i++) {
      const k = ((f + i * 8) % 48) / 48;
      const x = 96 + i * 9 - (i % 2) * 6, y = 22 + i * 7 + k * 14;
      if (Math.sin(k * Math.PI) > 0.45) part(() => disc(x, y, 1.4, C("#fbd240")), { edge: C("#8c4c14") });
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
return brass_crescent_hairpin_hi;
},
function(){
const dragonfly_wing_foil_hi = (() => {
  // 虹色に透き通る精霊の薄い羽根膜素材　12fps・48コマ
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

  const GOLD = R("#4a2410", "#8a5416", "#c89024", "#f4c844", "#fff29c");
  // 干渉色の環（青紫→青→水色→淡緑→また青紫）
  const HUES = ["#8a6ce0", "#6c88f0", "#58b4f4", "#5cdce0", "#80f0bc", "#b8f8a4", "#80f0bc", "#5cdce0", "#58b4f4", "#8c90f4", "#b488ec", "#d490e0"].map(C);
  const WHITE = C("#ffffff"), DEEP = C("#2c2468");

  // むら模様は変わらないので一度だけ計算する
  let NZ = null;
  function haze() {
    if (!NZ) { NZ = new Float32Array(N * N); for (let i = 0; i < N * N; i++) NZ[i] = (noise((i % N) * 0.05, (i / N | 0) * 0.05) - 0.5) * 0.9; }
    return NZ;
  }
  // 翅：根元(rx,ry)から角度 a へ伸びる
  function wing(rx, ry, a, len, wid, f, ph, seed) {
    const ca = Math.cos(a), sa = Math.sin(a);
    const half = s => wid * Math.pow(Math.sin(Math.PI * Math.min(1, Math.pow(s, 0.8) * 0.96 + 0.012)), 0.62) * (0.62 + 0.38 * Math.min(1, s * 1.7));
    const HW = [];
    for (let i = 0; i <= 100; i++) HW.push(half(i / 100));
    const nz = haze();
    const at = (s, v) => [rx + ca * s * len - sa * v, ry + sa * s * len + ca * v];
    const top = [], bot = [];
    for (let i = 0; i <= 28; i++) { const s = i / 28; top.push(at(s, -half(s))); bot.push(at(s, half(s))); }
    const outline = top.concat(bot.slice().reverse());
    part(() => {
      fill(outline, (x, y) => {
        const dx = x - rx, dy = y - ry;
        const s = (dx * ca + dy * sa) / len, v = (dy * ca - dx * sa) / (HW[Math.max(0, Math.min(100, s * 100 | 0))] + 0.5);
        const band = s * 1.35 + v * 0.34 + nz[y * N + x] - f / 48 + ph;
        const k = ((band % 1) + 1) % 1 * HUES.length, i = Math.floor(k);
        let c = mix(HUES[i], HUES[(i + 1) % HUES.length], Math.round((k - i) * 3) / 3);
        // 翅脈で区切られた小室ごとの艶
        const cu = s * 13 + v * 1.6, cv = v * 4 + Math.sin(s * 9) * 0.6;
        const cell = hash(Math.floor(cu) + seed, Math.floor(cv));
        if (cell > 0.66) c = mix(c, WHITE, 0.3);
        else if (cell < 0.24) c = mix(c, DEEP, 0.16);
        const gl = (s * 1.1 - v * 0.3) - ((f / 48 * 2 + ph) % 2) + 0.2;
        if (gl > 0 && gl < 0.09) c = mix(c, WHITE, 0.72);
        if (Math.abs(v) > 0.86) c = mix(c, v < 0 ? WHITE : DEEP, 0.3);
        if (((x + y) & 1) && Math.abs(v) < 0.3 && s > 0.55) c = mix(c, WHITE, 0.22);
        return c;
      });
    }, { edge: C("#5a3420") });
    // 金の網脈
    part(() => {
      const vein = (pts, w) => curve(pts.map(p => at(p[0], p[1] * half(p[0]))), C("#c89024"), w);
      for (let k = 2; k <= 11; k++) {
        const s = k / 12.6;
        vein([[s - 0.055, -0.02], [s, -0.5], [s + 0.075, -0.95]], 1);
        vein([[s - 0.02, 0.16], [s + 0.035, 0.56], [s + 0.11, 0.93]], 1);
        px(at(s + 0.035, half(s) * -0.52)[0], at(s + 0.035, half(s) * -0.52)[1], C("#fff29c"));
      }
      vein([[0.02, -0.1], [0.25, -0.5], [0.55, -0.55], [0.82, -0.46], [0.97, -0.2]], 2);
      vein([[0.02, 0.06], [0.2, 0.06], [0.45, 0.1], [0.7, 0.02], [0.96, 0]], 2);
      vein([[0.05, 0.14], [0.22, 0.56], [0.46, 0.62], [0.72, 0.55], [0.92, 0.4]], 1);
      for (let i = 0; i < outline.length; i++) {
        const p = outline[i], q = outline[(i + 1) % outline.length];
        line(p[0], p[1], q[0], q[1], C(i < 28 ? "#f4c844" : "#c89024"), i < 24 ? 2 : 1);
      }
      vein([[0.05, -0.34], [0.35, -0.8], [0.6, -0.82]], 1);
      // 翅端の紋
      fill([at(0.77, -half(0.77) * 0.93), at(0.87, -half(0.87) * 0.9), at(0.855, -half(0.86) * 0.62), at(0.765, -half(0.77) * 0.64)], (x, y) => shade(GOLD, 0.55 - (x + y & 1) * 0.12, x, y));
    }, { edge: 0 });
  }
  function scene(f, T) {
    const q = Math.sin(T * 4) * 0.022 * (0.4 + 0.6 * Math.max(0, Math.sin(T)));
    const lift = Math.round(Math.sin(T) * 2);
    off(0, lift, () => {
      wing(46, 116, -1.27 - q, 102, 21, f, 0, 3);
      wing(50, 122, -0.36 + q, 100, 20, f, 0.42, 71);
      stamp("clasp", () => {
        ell(44, 122, 13, 13, GOLD, { spec: 1.4 });
        ell(44, 122, 8, 8, GOLD, { add: -0.26 });
        ell(44, 122, 6, 6, R("#1c2c78", "#3c68d0", "#6cc4f4", "#dcfaff"), { spec: 2 });
        px(42, 119, C("#ffffff")); px(41, 120, C("#ffffff")); px(42, 120, C("#ffffff"));
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; disc(44 + Math.cos(a) * 10.5, 122 + Math.sin(a) * 10.5, 1.2, C("#fff29c")); }
        cap(36, 132, 24, 142, 3.4, 1.2, GOLD, { spec: 1 });
        ell(23, 143, 3, 3, GOLD, { spec: 1 });
      });
    });
    for (let i = 0; i < 8; i++) {
      const k = ((f + i * 6) % 48) / 48;
      const x = [92, 114, 132, 78, 144, 70, 120, 96][i] + Math.sin(k * 6 + i) * 4;
      const y = [62, 78, 66, 26, 108, 138, 140, 92][i] - k * 14 + 7;
      const r = Math.sin(k * Math.PI) * 2.6;
      if (r > 0.7) part(() => disc(x, y, r, HUES[(i * 3) % 12]), { edge: C("#3c2c78") });
    }
    twinkle(f, 0, 70, 24, 8, "#b488ec");
    twinkle(f, 12, 138, 90, 8, "#5cdce0");
    twinkle(f, 24, 92, 74, 7, "#b8f8a4");
    twinkle(f, 36, 24, 92, 6, "#58b4f4");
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
return dragonfly_wing_foil_hi;
},
function(){
const waterphone_metal_bowl_hi = (() => {
  // 周囲に金属棒が並ぶ幻想的な水鳴楽器ウォーターフォン　12fps・48コマ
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

  const SILVER = R("#14182e", "#2c3454", "#4e5a80", "#8290b0", "#bac8de", "#eef6ff", "#ffffff");
  const BLUE = R("#143c94", "#2874d4", "#48b4f4", "#a4e8ff", "#ffffff");
  const CX = 82, CY = 112;

  // 磨いた金属の映り込み（横方向に強い明暗の縞）
  function chrome(u) {
    if (u < -0.9) return 0.3;
    if (u < -0.66) return 0.62;
    if (u < -0.42) return 0.98;
    if (u < -0.3) return 0.74;
    if (u < 0.12) return 0.55 - u * 0.2;
    if (u < 0.34) return 0.28;
    if (u < 0.62) return 0.46;
    if (u < 0.8) return 0.7;
    return 0.24;
  }
  function rodInfo(i) {
    const a = i / 15 * TAU + 0.21;
    const x = CX + Math.cos(a) * 57, y = CY - 3 + Math.sin(a) * 17;
    const h = 30 + ((i * 7) % 15) * 2.7 + (Math.sin(a) < 0 ? 8 : -4);
    return { x, y, h: Math.max(22, h), lean: Math.cos(a) * 0.14, front: Math.sin(a) > 0.1, i };
  }
  const RODS = Array.from({ length: 15 }, (_, i) => rodInfo(i)).sort((a, b) => a.y - b.y);
  function rod(r, f, T) {
    const sway = Math.sin(T * 4 + r.i * 2.2) * 2 * Math.pow(Math.max(0, Math.sin(T + r.i * 0.9)), 2);
    const tx = r.x + r.lean * r.h + sway, ty = r.y - r.h;
    part(() => {
      cap(r.x, r.y, tx, ty, 1.9, 1.9, SILVER, { spec: 2.4, add: 0.06 });
      cap(r.x, r.y - 1, r.x + r.lean * 4, r.y - 5, 3.4, 2.8, SILVER, { spec: 1 });
      ell(tx, ty, 3.2, 3.2, SILVER, { spec: 2.4, add: 0.1 });
      px(tx - 1, ty - 1, C("#ffffff"));
    });
  }
  function ripple(cx, cy, rx, ry, a0, a1, w) {
    part(() => {
      for (let a = a0; a <= a1; a += 0.012) {
        const e = Math.sin((a - a0) / (a1 - a0) * Math.PI), h = w * e;
        for (let j = 0; j <= h; j += 0.7) px(cx + Math.cos(a) * (rx - j), cy + Math.sin(a) * (ry - j), shade(BLUE, 0.35 + j / (h + 0.1) * 0.6, a * 40 | 0, j | 0));
      }
    }, { edge: C("#1c4ca4") });
  }
  function scene(f, T) {
    // 立ちのぼる音の波紋
    for (let k = 0; k < 3; k++) {
      const s = ((f + k * 16) % 48) / 48;
      const rx = 24 + s * 44, w = 4.4 * Math.sin(s * Math.PI);
      if (w < 1.2) continue;
      ripple(CX, 66 - s * 8, rx, rx * 0.72, Math.PI + 0.36, Math.PI + 1.08, w);
      ripple(CX, 66 - s * 8, rx, rx * 0.72, TAU - 1.08, TAU - 0.36, w);
    }
    RODS.filter(r => !r.front).forEach(r => rod(r, f, T));
    stamp("bowl", () => {
      // 下の椀
      for (let y = CY; y <= CY + 36; y++) {
        const s = (y - CY) / 36, w = 65 * Math.sqrt(Math.max(0, 1 - s * s * 0.84));
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) {
          const u = (x - CX) / w;
          let t = chrome(u) - s * 0.3 + brushTex(1, 0, 0.14)(x, y);
          if (y > CY + 30) t += 0.2;
          if (y > CY + 33) t -= 0.3;
          px(x, y, shade(SILVER, t, x, y));
        }
      }
      // 上の皿
      for (let y = CY - 22; y <= CY + 22; y++) for (let x = CX - 66; x <= CX + 66; x++) {
        const u = (x - CX) / 65.5, v = (y - CY) / 21.5, d = Math.sqrt(u * u + v * v);
        if (d > 1) continue;
        const ang = Math.atan2(v, u);
        let t = 0.54 + 0.24 * Math.sin(ang * 2 + 2.4) + 0.12 * Math.sin(ang * 5 + 1) + (noise(d * 40, 3) - 0.5) * 0.16;
        if (d > 0.91) t = 0.72 - u * 0.2 - v * 0.34;
        else if (d > 0.87) t = 0.2 + v * 0.3;
        px(x, y, shade(SILVER, t, x, y));
      }
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * TAU;
        const x = CX + Math.cos(a) * 62.5, y = CY + Math.sin(a) * 20;
        px(x, y, C("#ffffff")); px(x + 1, y + 1, C("#2c3454"));
      }
      for (const s of [9, 22]) {
        for (let a = 0.12; a < Math.PI - 0.12; a += 0.012) {
          const w = 65 * Math.sqrt(1 - (s / 36) ** 2 * 0.84);
          px(CX + Math.cos(a) * w * 0.99, CY + s + Math.sin(a) * 20 * (1 - s / 50), C("#2c3454"));
          px(CX + Math.cos(a) * w * 0.99, CY + s + 1 + Math.sin(a) * 20 * (1 - s / 50), C("#bac8de"));
        }
      }
    });
    // 中央の首
    stamp("neck", () => {
      ell(CX, CY - 3, 27, 9, SILVER, { add: 0.1, spec: 1 });
      ell(CX, CY - 6, 22, 7, SILVER, { add: -0.08 });
      for (let y = 34; y <= CY - 6; y++) {
        const w = 17 + (y > CY - 18 ? (y - CY + 18) * 0.34 : 0);
        for (let x = Math.ceil(CX - w); x <= CX + w; x++) px(x, y, shade(SILVER, chrome((x - CX) / w) + brushTex(0, 1, 0.12)(x, y), x, y));
      }
      for (const y of [44, 92]) {
        for (let x = CX - 18; x <= CX + 18; x++) {
          const yy = y + 4 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 18.5) ** 2));
          px(x, yy, C("#ffffff")); px(x, yy + 1, C("#8290b0")); px(x, yy + 2, C("#14182e"));
        }
      }
      ell(CX, 34, 19, 7, SILVER, { spec: 2, add: 0.12 });
      ell(CX, 34, 14, 4.6, C("#14182e"));
      ell(CX + 1, 35, 11, 3, C("#2c3454"));
    });
    // 首に映る青い光
    const sy = 40 + (f * 1.25) % 60;
    line(CX - 9, sy, CX - 9, sy + 8, C("#a4e8ff"), 2);
    line(CX + 11, 104 - sy * 0.5, CX + 11, 108 - sy * 0.5, C("#48b4f4"), 2);
    RODS.filter(r => r.front).forEach(r => rod(r, f, T));
    // 水が揺れる光
    for (let i = 0; i < 5; i++) {
      const x = CX - 46 + i * 23 + Math.sin(T * 2 + i * 1.7) * 6, y = CY + 10 + Math.sin(i * 1.4) * 4 + 7 * Math.sin(i / 4 * Math.PI);
      line(x - 3, y, x + 3, y, C("#48b4f4")); line(x - 1, y - 1, x + 2, y - 1, C("#a4e8ff"));
    }
    twinkle(f, 0, 34, 104, 8, "#a4e8ff");
    twinkle(f, 14, 130, 122, 7, "#a4e8ff");
    twinkle(f, 28, 74, 46, 7, "#d0c4ff");
    twinkle(f, 40, 140, 56, 6, "#a4e8ff");
    for (let i = 0; i < 4; i++) {
      const s = ((f + i * 12) % 48) / 48;
      const x = [26, 138, 48, 118][i] + Math.sin(s * 8) * 4, y = 60 - s * 38;
      if (Math.sin(s * Math.PI) > 0.35) part(() => { ell(x, y, 2.8, 2.2, C("#48b4f4")); line(x + 2, y, x + 2, y - 8, C("#48b4f4")); line(x + 2, y - 8, x + 5, y - 6, C("#48b4f4")); }, { edge: C("#143c94") });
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
return waterphone_metal_bowl_hi;
},
function(){
const train_departure_flap_board_hi = (() => {
  // 羽根板がぱたぱた回る駅の反転フラップ表示　12fps・48コマ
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

  const FRAME = R("#0c0e1c", "#1c2032", "#303650", "#4c546e", "#78829c", "#b4c0d4");
  const STEEL = R("#2c3450", "#56607e", "#8894b0", "#c4d0e4", "#ffffff");
  const BRASS = R("#6a3c10", "#b07818", "#ecb830", "#fff09c");
  const HUE = [
    R("#4a0c20", "#98182c", "#d83030", "#f8604c", "#ffa890"),
    R("#7c3008", "#c05c0c", "#f08c14", "#ffb834", "#ffe488"),
    R("#0c4030", "#16743c", "#2cac4c", "#5cd868", "#b4f8a0"),
    R("#101c60", "#1c3ca8", "#2c70dc", "#48a8f4", "#a4e4ff"),
    R("#6c6c8c", "#a4a8c4", "#d4d8e8", "#f4f6fc", "#ffffff"),
    R("#3c1464", "#642898", "#9448c8", "#c078ec", "#e8c0ff")
  ];
  const COLS = [36, 55, 74, 93, 112], ROWS = [48, 84], TW = 16, TH = 30;

  // 色札の上半分か下半分。h は見えている高さ
  function leaf(x, y, ci, top, h) {
    const m = HUE[ci], half = TH / 2;
    if (h < 1) return;
    const y0 = top ? y + half - h : y + half + 1;
    for (let j = 0; j < h; j++) {
      const s = j / h;
      for (let i = 0; i < TW; i++) {
        let t = (top ? 0.74 - s * 0.14 : 0.48 - s * 0.1) - i / TW * 0.18;
        if (i === 0) t += 0.2;
        if (i === TW - 1) t -= 0.22;
        if (j === 0) t += top ? 0.2 : -0.2;
        if (j >= h - 1 && !top) t -= 0.16;
        if (h < half - 1) t += top ? -(1 - h / half) * 0.3 : (1 - h / half) * 0.2;
        px(x + i, y0 + j, shade(m, t, x + i, y0 + j));
      }
    }
  }
  function tile(x, y, f, c, r) {
    // 左から順に波のように回る
    const delay = c * 3 + r * 7, k = ((f - delay) % 24 + 24) % 24;
    const epoch = Math.floor((((f - delay) % 48) + 48) % 48 / 24);
    const cycle = [(c + r * 2) % 6, (c * 2 + r + 3) % 6];
    const a = cycle[epoch], b = cycle[1 - epoch];
    const half = TH / 2;
    let prev = b, next = a, p = 1;
    const spin = k < 9;
    if (spin) {
      const step = Math.floor(k / 3);
      const seq = [b, (b + 2) % 6, (b + 4 + c) % 6, a];
      prev = seq[step]; next = seq[step + 1]; p = (k - step * 3 + 0.5) / 3;
    }
    leaf(x, y, next, true, half);
    leaf(x, y, spin ? prev : a, false, half);
    if (spin) {
      if (p < 0.5) leaf(x, y, prev, true, Math.round(half * Math.cos(p * Math.PI)));
      else {
        const h = Math.round(half * Math.sin((p - 0.5) * Math.PI));
        leaf(x, y, next, false, h);
        if (h > 2 && h < half) line(x, y + half + h + 1, x + TW - 1, y + half + h + 1, C("#ffffff"));
      }
    }
    line(x - 1, y + half, x + TW, y + half, C("#0c0e1c"));
    px(x - 1, y + half - 1, C("#c4d0e4")); px(x - 1, y + half + 1, C("#56607e"));
    px(x + TW, y + half - 1, C("#c4d0e4")); px(x + TW, y + half + 1, C("#56607e"));
  }
  function scene(f, T) {
    stamp("hangers", () => {
      for (const x of [44, 120]) {
        poly([[x - 11, 14], [x + 11, 14], [x + 11, 20], [x - 11, 20]], STEEL, { bevel: 0.3 });
        cap(x, 20, x, 34, 4, 4, STEEL, { spec: 1.6 });
        poly([[x - 8, 30], [x + 8, 30], [x + 8, 36], [x - 8, 36]], FRAME, { bevel: 0.3, lo: 0.5, hi: 0.9 });
        disc(x - 7, 17, 1.4, C("#2c3450")); disc(x + 7, 17, 1.4, C("#2c3450"));
      }
    });
    stamp("frame", () => {
      poly([[20, 34], [144, 34], [150, 40], [150, 136], [144, 142], [20, 142], [14, 136], [14, 40]], FRAME, { lo: 0.22, hi: 0.66, bevel: 0.32, tex: brushTex(1, 0, 0.1) });
      poly([[29, 43], [135, 43], [135, 119], [29, 119]], FRAME, { lo: 0.02, hi: 0.12, bevel: 0 });
      line(28, 42, 136, 42, C("#0c0e1c"), 2); line(28, 42, 28, 119, C("#0c0e1c"), 2);
      line(29, 120, 136, 120, C("#78829c")); line(136, 43, 136, 120, C("#78829c"));
      line(30, 81, 134, 81, C("#4c546e")); line(30, 80, 134, 80, C("#0c0e1c"));
      poly([[30, 124], [134, 124], [134, 136], [30, 136]], FRAME, { lo: 0.1, hi: 0.3, bevel: 0.22 });
      for (const [x, y] of [[21, 41], [143, 41], [21, 135], [143, 135], [22, 88], [142, 88]]) {
        ell(x, y, 3.2, 3.2, STEEL, { spec: 1.4 });
        line(x - 2, y + 1, x + 2, y - 1, C("#2c3450"));
      }
      for (let y = 56; y <= 74; y += 4) { line(18, y, 24, y, C("#0c0e1c")); line(140, y, 146, y, C("#0c0e1c")); line(18, y + 1, 24, y + 1, C("#78829c")); line(140, y + 1, 146, y + 1, C("#78829c")); }
    });
    ROWS.forEach((y, r) => COLS.forEach((x, c) => tile(x, y, f, c, r)));
    // 下段の表示灯とスピーカー
    for (let i = 0; i < 5; i++) {
      const on = (Math.floor(f / 4) % 5) === i;
      ell(40 + i * 10, 130, 3, 3, on ? HUE[1] : FRAME, { spec: 1, add: on ? 0.2 : 0.1 });
      if (on) { px(39 + i * 10, 128, C("#ffffff")); px(40 + i * 10, 128, C("#ffffff")); }
    }
    for (let x = 96; x <= 128; x += 4) { line(x, 126, x, 134, C("#0c0e1c"), 2); line(x + 2, 126, x + 2, 134, C("#4c546e")); }
    // 上の小さな丸灯
    const blink = f % 24 < 12;
    for (const [x, on] of [[72, blink], [92, !blink]]) {
      part(() => {
        ell(x, 28, 5, 5, BRASS, { spec: 1 });
        ell(x, 28, 3, 3, on ? HUE[0] : FRAME, { add: on ? 0.25 : 0 });
        if (on) px(x - 1, 27, C("#ffffff"));
      });
    }
    // ガラス面を走る光
    const s = (f % 48) * 4.6 - 40;
    for (let y = 44; y <= 118; y++) {
      const x = 30 + s + (118 - y) * 0.45;
      if (x > 30 && x < 130 && ((y & 1) === 0)) { px(x, y, C("#ffffff")); px(x + 3, y, C("#c4d0e4")); }
    }
    // ぱたぱたの音の線
    if (f % 24 < 14) {
      const d = (f % 24) % 6;
      for (const m of [-1, 1]) {
        part(() => {
          line(82 + m * 54, 26 - d * 0.5, 82 + m * 57, 20 - d * 0.6, C("#ffd44c"), 2);
          line(82 + m * 60, 29 - d * 0.4, 82 + m * 66, 25 - d * 0.5, C("#ffd44c"), 2);
          line(82 + m * 48, 25 - d * 0.5, 82 + m * 48, 19 - d * 0.6, C("#ffd44c"), 2);
        }, { edge: C("#8c5010") });
      }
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
return train_departure_flap_board_hi;
}
]);
