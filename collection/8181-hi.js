window.pixelBatch("8181-hi",[
function(){
const vorticella_spring_stalk_hi = (() => {
  // 柄がバネのように縮むツリガネムシ　12fps・48コマ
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
  const BODY = "1c5a78 2a86a0 48b4c4 7ed8d8 b6f0e8 e8fffa";
  const STALK = "1a4e70 2c7c9c 4cb0c4 8edce0 d8fbf6";
  const BASE = "1c4418 34681f 57902a 88bc38 c0e05c";
  function scene(f, p) {
    // 伸びる→一気に縮む→ゆっくり戻る
    let c = 0;
    if (f >= 22 && f < 26) c = [0.45, 0.85, 1.08, 0.96][f - 22];
    else if (f >= 26 && f < 32) c = 1;
    else if (f >= 32) c = 1 - (f - 32) / 16;
    const sway = Math.sin(p * 2) * 2 * (1 - c);
    const len = 66 - 36 * c, baseY = 134, neckY = baseY - len, cx = 82;
    still("moss", () => {
      ell(82, 142, 38, 9, BASE, { tex: TX.leaf });
      ell(62, 139, 16, 8, BASE, { tex: TX.leaf });
      ell(102, 140, 17, 7, BASE, { tex: TX.leaf });
      for (let i = 0; i < 26; i++) {
        const x = 52 + hash(i, 4) * 60, y = 135 + hash(5, i) * 11;
        ell(x, y, 2.6, 2, i % 3 ? BASE : "34681f 57902a 88bc38 d8f07a", {});
      }
      ell(82, 134, 7, 4, STALK);
    }, "#12300e");
    // らせん柄（奥→手前）
    const turns = 5.5, amp = 7 + 7 * c, steps = 150;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const q = i / steps, a = q * turns * TAU;
      const env = Math.min(1, q * 7, (1 - q) * 7);
      pts.push([cx + Math.sin(a) * amp * env + sway * (1 - q), baseY - len * q + Math.cos(a) * 3.2 * env, Math.cos(a)]);
    }
    for (let front = 0; front < 2; front++) {
      part(() => {
        let run = [];
        const flushRun = () => {
          if (run.length > 1) {
            tube(run, front ? 3.4 : 2.8, front ? 3.4 : 2.8, front ? STALK : "0e3048 1a4e70 2c7c9c 4cb0c4", { sh: 1 });
          }
          run = [];
        };
        for (let i = 0; i <= steps; i += 2) {
          if ((pts[i][2] > 0) === (front === 1)) run.push(pts[i]);
          else flushRun();
        }
        flushRun();
      }, "#0e2e44");
    }
    const hx = cx + sway, top = neckY - 42 + c * 6;
    const rw = 35 + c * 3;
    // 繊毛（奥）
    function cilia(back) {
      part(() => {
        for (let i = 0; i < 30; i++) {
          const a = i / 30 * TAU + p * 2 / 3;
          if ((Math.sin(a) < 0) !== back) continue;
          const beat = Math.sin(p * 6 + i * 1.3);
          const x = hx + Math.cos(a) * (rw - 1), y = top + Math.sin(a) * 9;
          const ex = x + Math.cos(a) * 9 + beat * 3, ey = y - 5 + Math.sin(a) * 4 - Math.abs(beat) * 1.5 + c * 5;
          tube([[x, y], [(x + ex) / 2 + Math.cos(a) * 3, (y + ey) / 2], [ex, ey]], 1.7, 0.8, back ? "2c7c9c 4cb0c4 8edce0" : BODY, {});
        }
      }, "#1a4664");
    }
    cilia(true);
    part(() => {
      // 釣鐘型の体
      const h = neckY - top;
      area(hx - 40, top, hx + 40, neckY + 4, BODY, (x, y) => {
        const q = (y - top) / h;
        if (q < 0 || q > 1.04) return null;
        const w = rw * Math.pow(Math.max(0, 1 - Math.pow(q, 2.3)), 0.62) + 3.5 * Math.min(1, q * 1.5);
        const u = (x - hx) / w;
        if (Math.abs(u) > 1) return null;
        let t = 0.7 - u * 0.24 - q * 0.18 - Math.pow(Math.abs(u), 6) * 0.3;
        if (u > 0.82) t += 0.3;
        return t;
      }, TX.soft);
      ell(hx, top, rw + 1.5, 10, "1c5a78 48b4c4 9ee6e2 e8fffa");
      ell(hx, top + 1, rw - 6, 6, "0e3a58 1c5a78 2a86a0 48b4c4");
      ell(hx, top + 2, rw - 17, 3, "08233a 0e3a58 1c5a78");
    }, "#123854");
    part(() => {
      const h = neckY - top;
      // 馬蹄形の大核と食胞
      const nuc = curve([[hx - 16, top + h * 0.36], [hx - 17, top + h * 0.62], [hx - 4, top + h * 0.72], [hx + 9, top + h * 0.62], [hx + 6, top + h * 0.44]]);
      tube(nuc, 4.4, 3.4, "3c2470 5c3c9c 8462c4 b494e4 e0ccff", { sh: 1 });
      for (let i = 0; i < 6; i++) {
        const q = i / 6 * TAU + p, x = hx + Math.cos(q) * (14 - i % 2 * 5) + 3, y = top + h * 0.45 + Math.sin(q) * h * 0.17;
        ell(x, y, 3.2 - (i % 3) * 0.6, 3.2 - (i % 3) * 0.6, i % 3 ? "2a7a4a 46a858 86d870 d0ffa8" : "a85a18 d8862c f8b850 ffe6a0", { sh: 1 });
      }
      ell(hx + 16, top + h * 0.3, 6, 6, "5ab0c8 9ee6e2 e8fffa ffffff", { sh: 1.5 });
    }, "#1c5a78");
    part(() => {
      line(curve([[hx - rw + 6, top + 12], [hx - rw + 10, top + 24], [hx - 14, neckY - 8]]), "#ffffff", 2);
    }, "");
    cilia(false);
    // 水中の粒
    part(() => {
      for (let i = 0; i < 7; i++) {
        const a = p + i * 0.9;
        const x = [30, 136, 38, 130, 48, 122, 26][i] + Math.cos(a) * 3, y = [52, 44, 94, 90, 122, 116, 74][i] + Math.sin(a) * 4;
        disc(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#a8ecf4");
      }
    }, "#2c7c9c");
    if (f >= 23 && f < 28) {
      part(() => {
        for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
          const y = neckY + 10 + k * 9;
          line([[hx + s * 28, y - 16 + k * 2], [hx + s * 31, y - 6]], "#e8fffa", 2);
        }
      }, "#2c7c9c");
    }
    twinkle(f, 4, hx - 22, top + 16, 6, "#a8fff0");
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
return vorticella_spring_stalk_hi;
},
function(){
const peat_bog_sphagnum_pool_hi = (() => {
  // 紅茶色の水溜まりと赤苔の湿原床　12fps・48コマ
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
  const PEAT = "1c0e0a 331a10 4c2a18 663c22 82512e a06c40";
  const MOSSG = "14401c 246428 3c8c2c 68b434 a4d84a e0f67c";
  const MOSSR = "4c0c24 7c1632 ac2638 d84a3c f47c4c ffb474";
  const AMBER = "3a1404 642606 93400a c4640e e89420 ffc44c ffeaa0";
  function tuft(x, y, s, m, seed) {
    s *= 1.22;
    part(() => {
      ell(x, y + 2, 8 * s, 5.5 * s, m, { b: -0.12, tex: TX.leaf });
      // 星形の頭状枝
      for (let k = 0; k < 9; k++) {
        const a = k / 9 * TAU + seed, px = x + Math.cos(a) * 6 * s, py = y + Math.sin(a) * 3.8 * s;
        tube([[x, y - 1], [px, py]], 2.4 * s, 1.1 * s, m, { b: 0.04 - Math.sin(a) * 0.14 });
      }
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * TAU + seed * 2;
        ell(x + Math.cos(a) * 2.4 * s, y - 1 + Math.sin(a) * 1.6 * s, 1.8 * s, 1.5 * s, m, { b: 0.16 });
      }
      put(Math.round(x), Math.round(y - 2), col("#fff6b0"));
    }, m === MOSSR ? "#3c0a1c" : "#0f3014");
  }
  function sedge(x, y, h, lean) {
    part(() => {
      for (let k = -2; k <= 2; k++) {
        const hh = h - Math.abs(k) * 5, ex = x + k * 6 + lean;
        tube(curve([[x + k * 1.5, y], [x + k * 3 + lean * 0.3, y - hh * 0.6], [ex, y - hh]]), 1.7, 0.7, "2c5418 4c7c20 80ac2c bcd850 eef8a0", {});
        if (!(k & 1)) ell(ex, y - hh - 1, 2.2, 3.4, "4a2408 8a4a14 c07c28 eab458", {});
      }
    }, "#1c340c");
  }
  const clumps = [
    [46, 70, 1, 1], [66, 62, 1.1, 0], [88, 60, 0.95, 1], [108, 66, 1.15, 0], [126, 76, 1, 1],
    [30, 82, 1.05, 0], [138, 90, 0.95, 0], [34, 98, 1.15, 1], [130, 104, 1.2, 1],
    [50, 110, 1.1, 0], [70, 117, 1.25, 1], [93, 119, 1.15, 0], [113, 115, 1.05, 1], [20, 92, 0.8, 1], [146, 98, 0.75, 1], [57, 66, 0.8, 0], [99, 62, 0.8, 1], [119, 71, 0.8, 0], [38, 76, 0.8, 1], [42, 106, 0.8, 0], [60, 115, 0.8, 1], [82, 121, 0.85, 1], [104, 118, 0.8, 0], [122, 110, 0.8, 0], [140, 98, 0.8, 1]
  ];
  function scene(f, p) {
    still("block", () => {
      poly([[10, 92], [82, 126], [82, 154], [10, 120]], PEAT, { t: 0.55, g: 0.3, tex: TX.stone });
      poly([[82, 126], [154, 92], [154, 120], [82, 154]], PEAT, { t: 0.32, g: 0.25, tex: TX.stone });
      // 泥炭の地層と根
      line([[11, 101], [46, 118], [82, 136]], "#82512e", 2);
      line([[82, 137], [118, 120], [153, 102]], "#663c22", 2);
      line([[11, 111], [40, 123], [82, 145]], "#1c0e0a", 2);
      line([[82, 146], [120, 127], [153, 112]], "#1c0e0a", 2);
      for (let i = 0; i < 12; i++) {
        const x = 16 + i * 11.6, top = x < 82 ? 92 + (x - 10) * 0.47 : 126 - (x - 82) * 0.47;
        line(curve([[x, top + 3], [x + (hash(i, 1) - 0.5) * 8, top + 11], [x + (hash(i, 2) - 0.5) * 10, top + 17 + hash(i, 3) * 6]]), x < 82 ? "#c49058" : "#9a6a3c", 1);
      }
      poly([[82, 58], [154, 92], [82, 126], [10, 92]], "14401c 246428 3c8c2c 5ca030", { t: 0.5, g: 0.5, tex: TX.leaf, bv: 1 });
    }, "#120806");
    sedge(46, 68, 42, -5 + Math.round(Math.sin(p) * 2));
    sedge(116, 64, 38, 4 + Math.round(Math.sin(p + 2) * 2));
    for (let i = 0; i < 5; i++) still("t" + i, () => tuft(clumps[i][0], clumps[i][1], clumps[i][2], clumps[i][3] ? MOSSR : MOSSG, i), "");
    still("water", () => {
      area(30, 68, 134, 116, AMBER, (x, y) => {
        const u = (x - 82) / 47, v = (y - 91) / 21, w = u * u + v * v + (noise(x * 0.14, y * 0.14) - 0.5) * 0.3;
        if (w > 1) return null;
        return 0.3 + w * 0.22 + v * 0.22 - (v < -0.45 ? 0.2 : 0);
      }, TX.soft);
      ell(64, 99, 6, 3, PEAT);
      ell(101, 86, 4, 2, PEAT);
    }, "#2a1004");
    part(() => {
      // ゆれる水面
      for (let k = 0; k < 3; k++) {
        const t = ((f + k * 16) % 48) / 48, rx = 6 + t * 30, ry = 2 + t * 11, pts = [];
        for (let i = 0; i <= 28; i++) {
          const a = i / 28 * TAU;
          const x = 85 + Math.cos(a) * rx, y = 93 + Math.sin(a) * ry;
          pts.push([x, y]);
          if (i % 14 === 13) pts.push([x, y]);
        }
        const c = t < 0.4 ? "#ffd870" : t < 0.7 ? "#eca030" : "#c4640e";
        line(pts.slice(1, 12), c, 1);
        line(pts.slice(16, 25), c, 1);
      }
      for (let k = 0; k < 4; k++) {
        const x = 56 + k * 17 + Math.sin(p * 2 + k * 2) * 4, y = 82 + (k % 2) * 17;
        line([[x, y], [x + 9, y]], "#ffeaa0", 1);
        line([[x + 2, y + 2], [x + 6, y + 2]], "#ffc44c", 1);
      }
    }, "");
    for (let i = 5; i < clumps.length; i++) still("t" + i, () => tuft(clumps[i][0], clumps[i][1], clumps[i][2], clumps[i][3] ? MOSSR : MOSSG, i), "");
    // 朝露
    const dew = [[46, 68], [108, 63], [34, 95], [70, 114], [130, 101], [93, 117], [66, 60], [126, 74]];
    dew.forEach((d, i) => {
      still("dew" + i, () => { disc(d[0], d[1], 1.6, 1.6, "#bfeaff"); put(d[0] - 1, d[1] - 1, col("#ffffff")); }, "#2c6088");
      twinkle(f, i * 6, d[0], d[1], 6, "#bfeaff");
    });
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
return peat_bog_sphagnum_pool_hi;
},
function(){
const bg_scottish_heather_loch_hi = (() => {
  // 紫のヒース咲く丘と霧の古城湖景　12fps・48コマ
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
  const SKY = "4a5490 6a74b0 8c98cc b4bce0 d8d8ee f6e6e8";
  const STONE = "2c2840 484260 686080 8c84a0 b4aec0 dcd6de";
  const HEATHER = "3c1450 682076 98309a c44cb4 e478cc ffb4e8";
  const X0 = 13, X1 = 150, Y0 = 17, Y1 = 147;
  const clip = (x, y) => {
    const ix = Math.max(X0 + 8 - x, 0, x - (X1 - 8)), iy = Math.max(Y0 + 8 - y, 0, y - (Y1 - 8));
    return x >= X0 && x <= X1 && y >= Y0 && y <= Y1 && ix * ix + iy * iy <= 68;
  };
  const hillY = x => 112 - 9 * Math.sin((x - 10) / 143 * Math.PI * 1.3 + 0.5) + Math.sin(x * 0.11) * 3;
  function inside_(x0, y0, x1, y1, m, fn, tex) {
    area(x0, y0, x1, y1, m, (x, y) => clip(x, y) ? fn(x, y) : null, tex);
  }
  function pset(x, y, c) { if (clip(x, y)) put(x, y, col(c)); }
  function cloud(x, y, s) {
    const blobs = [[0, 0, 13, 5], [-11, 2, 9, 4], [12, 2, 10, 4], [3, -3, 8, 5], [-4, -2, 7, 4]];
    inside_(x - 30, y - 14, x + 30, y + 10, "9ca4d0 c4c8e6 e8e6f4 ffffff", (px, py) => {
      let best = null;
      for (const b of blobs) {
        const u = (px - x - b[0] * s) / (b[2] * s), v = (py - y - b[1] * s) / (b[3] * s);
        if (u * u + v * v <= 1) { const t = 0.72 - v * 0.34 - u * 0.08; if (best === null || t > best) best = t; }
      }
      return best;
    });
  }
  function scene(f, p) {
    still("sky", () => {
      inside_(X0, Y0, X1, 82, SKY, (x, y) => (y - Y0) / 66 + (noise(x * 0.03, y * 0.1) - 0.5) * 0.18);
    }, "");
    part(() => {
      const d = f / T * 160;
      for (const c of [[20, 30, 1.05], [100, 24, 0.8], [132, 46, 0.6]]) {
        const x = ((c[0] + d) % 160 + 160) % 160;
        cloud(x, c[1], c[2]);
        cloud(x - 160, c[1], c[2]);
      }
    }, "");
    still("mountains", () => {
      const far = x => 66 - 20 * Math.max(0, 1 - Math.abs(x - 34) / 40) - 14 * Math.max(0, 1 - Math.abs(x - 76) / 30) - 10 * Math.max(0, 1 - Math.abs(x - 138) / 34) + noise(x * 0.14, 3) * 4;
      inside_(X0, 36, X1, 82, "383c70 50548c 6c70a4 8c8cbc aca8d0", (x, y) => {
        const h = far(x);
        if (y < h) return null;
        return 0.62 - (y - h) / 60 + (far(x + 3) > h ? 0.16 : -0.08) + (noise(x * 0.2, y * 0.08 - x * 0.1) - 0.5) * 0.3;
      });
      const near = x => 76 - 14 * Math.max(0, 1 - Math.abs(x - 12) / 46) - 9 * Math.max(0, 1 - Math.abs(x - 62) / 26) + noise(x * 0.2, 8) * 3;
      inside_(X0, 56, X1, 82, "241c48 38306c 4c4484 645898", (x, y) => y < near(x) ? null : 0.6 - (y - near(x)) / 40 + (noise(x * 0.3, y * 0.3) - 0.5) * 0.3);
    }, "");
    still("loch", () => {
      inside_(X0, 80, X1, 128, "2c3870 40549c 5a74b8 809cd0 b4c8e8 e8f0fc", (x, y) => {
        let t = 0.62 - (y - 80) / 90 + (noise(x * 0.06, y * 0.7) - 0.5) * 0.45;
        if (Math.abs(x - 108) < 20 - (y - 90) * 0.4 && y > 88 && ((y >> 1) & 1)) t -= 0.28;
        return t;
      });
    }, "");
    still("island", () => {
      inside_(78, 80, 140, 96, "14281c 24442a 3c6434 648840", (x, y) => {
        const u = (x - 108) / 28, v = (y - 90) / 6;
        return u * u + v * v > 1 ? null : 0.55 - v * 0.4 - u * 0.15;
      }, TX.leaf);
    }, "#141e28");
    still("castle", () => {
      const block = (x, y, w, h, tb) => {
        inside_(x, y, x + w - 1, y + h - 1, STONE, (px, py) => {
          let t = tb - (px - x) / w * 0.3;
          if (py % 4 === 0 || (px + (py >> 2) % 2 * 3) % 6 === 0) t -= 0.14;
          return t;
        }, TX.stone);
      };
      const teeth = (x, y, w) => { for (let i = x; i < x + w; i += 5) block(i, y - 3, 3, 3, 0.72); };
      block(96, 68, 28, 22, 0.62); teeth(96, 68, 28);
      block(90, 58, 12, 32, 0.74); teeth(89, 58, 14);
      block(118, 52, 14, 38, 0.66);
      poly([[115, 52], [125, 36], [135, 52]], "2a1838 46285c 6c4488 9868b0", { t: 0.5, g: 0.6 });
      block(105, 60, 8, 10, 0.55); teeth(104, 60, 10);
      for (const w of [[94, 66], [94, 76], [123, 60], [123, 72], [108, 76], [116, 76], [100, 76]]) { rect(w[0], w[1], 3, 5, "#2c2038"); rect(w[0], w[1] + 1, 2, 3, "#ffd45c"); put(w[0] + 1, w[1] - 1, col("#2c2038")); }
      rect(105, 82, 6, 8, "#2c1c18"); rect(106, 80, 4, 2, "#2c1c18");
      line([[125, 36], [125, 26]], "#2c2038", 1);
    }, "#1c1630");
    part(() => {
      const w = Math.sin(p * 2) * 2;
      poly([[126, 26], [137, 28 + w * 0.5], [126, 33]], "7c1220 c02c30 f0664a", { t: 0.6, g: 0.4, bv: 1 });
      for (let i = 0; i < 14; i++) {
        const x = 18 + hash(i, 2) * 126 + Math.sin(p + i) * 4, y = 86 + hash(3, i) * 28;
        const l = 3 + (i % 4) * 2;
        for (let k = 0; k < l; k++) pset(Math.round(x) + k, Math.round(y), i % 3 ? "#e8f0fc" : "#b4c8e8");
      }
    }, "");
    // ゆっくり流れる朝霧
    part(() => {
      const d = f / T * 72;
      inside_(X0, 78, X1, 104, "c8d0ec e6eaf8 ffffff", (x, y) => {
        let best = null;
        for (const b of [[84, 0, 5.5, 26], [96, 36, 4, 20]]) {
          const q = (((x - d - b[1]) % 72) + 72) % 72 - 36;
          const u = q / b[3], v = (y - b[0] - Math.sin((x - d) * TAU / 36) * 2) / b[2];
          const s = 1 - u * u - v * v;
          if (s > 0 && (s > 0.4 || (x + y) % 2 === 0)) best = 0.45 + s * 0.5 - v * 0.15;
        }
        return best;
      });
    }, "");
    still("hill", () => {
      inside_(X0, 96, X1, Y1, "1c2c18 30481c 4c6420 748028 a09438", (x, y) => y < hillY(x) ? null : 0.72 - (y - hillY(x)) / 46 + (noise(x * 0.35, y * 0.12) - 0.5) * 0.4);
      inside_(X0, 96, X1, Y1, HEATHER, (x, y) => {
        const d = y - hillY(x);
        if (d < 1) return null;
        const n = noise(x * 0.13, y * 0.2);
        if (n < 0.44) return null;
        return 0.2 + (n - 0.44) * 1.6 - d / 110 + (hash(x, y >> 1) > 0.8 ? 0.3 : 0);
      });
    }, "#141c10");
    // そよぐ花穂
    const spikes = [];
    for (let i = 0; i < 46; i++) spikes.push([14 + (i * 37 % 137) + hash(i, 9) * 3, 118 + (i * 11 % 34) + hash(9, i) * 3]);
    spikes.sort((a, b) => a[1] - b[1]);
    part(() => {
      for (const q of spikes) {
        const s = 0.55 + (q[1] - 112) / 50, h = 17 * s;
        const sw = Math.sin(p * 2 + q[0] * 0.06) * 3 * s;
        for (let k = 0; k < h; k++) {
          const t = k / h, x = Math.round(q[0] + sw * t * t), y = Math.round(q[1] - k);
          pset(x, y, t < 0.3 ? "#24381a" : "#4c6420");
          if (t > 0.34) {
            const w = t > 0.9 ? 0 : 1;
            if (k % 3 !== 2) { for (let j = -w - (k % 2); j <= w + ((k + 1) % 2); j++) pset(x + j, y, j < 0 ? "#f49ad8" : j === 0 ? "#c44cb4" : "#8c2a90"); }
            else pset(x, y, "#682076");
          }
        }
        pset(Math.round(q[0] + sw), Math.round(q[1] - h), "#ffd4f0");
      }
    }, "");
    still("rocks", () => {
      for (const r of [[30, 141, 10, 6], [132, 138, 8, 5], [141, 142, 5, 4]]) inside_(r[0] - 11, r[1] - 7, r[0] + 11, r[1] + 7, STONE, (x, y) => {
        const u = (x - r[0]) / r[2], v = (y - r[1]) / r[3];
        return u * u + v * v > 1 ? null : 0.6 - u * 0.25 - v * 0.35;
      }, TX.stone);
    }, "#1c1630");
    part(() => {
      for (let i = 0; i < 2; i++) {
        const x = 46 + i * 16 + Math.sin(p + i) * 5, y = 40 + i * 8 + Math.cos(p * 2 + i) * 2, w = Math.sin(p * 4 + i * 2) * 3;
        line([[x - 5, y - w], [x - 2, y - 1], [x, y + 1], [x + 2, y - 1], [x + 5, y - w]], "#2c2848", 1);
      }
    }, "");
    // 額縁
    still("frame", () => {
      area(X0 - 3, Y0 - 3, X1 + 3, Y1 + 3, "2c2038 483458 6c5480 9880a8", (x, y) => {
        if (clip(x, y)) return null;
        let near = false;
        for (let k = 1; k <= 3 && !near; k++) near = clip(x - k, y) || clip(x + k, y) || clip(x, y - k) || clip(x, y + k) || clip(x - k, y - k) && k < 3 || clip(x + k, y + k) && k < 3;
        return near ? (x + y < 160 ? 0.85 : 0.35) : null;
      });
    }, "#1c1228");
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
return bg_scottish_heather_loch_hi;
},
function(){
const table_crumb_sweeper_hi = (() => {
  // パン屑をくるくる集める銀の卓上くず取り　12fps・48コマ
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
  const SILVER = "333854 5a6384 868fae b4bcd2 dde3ef ffffff";
  const CLOTH = "7a2a3c a8485a d0747c eaa8a4 f8d4c8 fff2e8";
  const BRUSH = "5a3408 8c5a14 bc8624 e0b044 fbdc7c";
  const CRUMB = "5a2c08 965414 d08c2c f4c058 ffe8a0";
  function crumb(x, y, r, seed) {
    part(() => {
      ell(x, y, r, r * 0.75, CRUMB, { a: seed, tex: TX.fry });
      ell(x + r * 0.5, y - r * 0.3, r * 0.5, r * 0.45, CRUMB, { tex: TX.fry });
    }, "#4a2208");
  }
  function scene(f, p) {
    const sx = Math.round(-11 * Math.cos(p));
    const dir = Math.sin(p);
    still("cloth", () => {
      poly([[22, 114], [142, 114], [149, 143], [15, 143]], CLOTH, { t: 0.72, g: 0.3, tex: TX.cloth });
      poly([[15, 143], [149, 143], [148, 151], [16, 151]], CLOTH, { t: 0.36, g: 0.2, tex: TX.cloth });
      line([[25, 118], [139, 118]], "#a8485a", 1);
      line([[19, 138], [145, 138]], "#a8485a", 2);
      for (let x = 24; x < 142; x += 8) { line([[x, 145], [x, 149]], "#f8d4c8", 2); }
    }, "#4a1826");
    // 残ったパン屑（ブラシが来ると吸い込まれる）
    const crumbs = [[28, 131, 4.2], [38, 123, 2.6], [135, 130, 4], [126, 122, 2.8], [140, 137, 2.4], [24, 139, 2.2]];
    crumbs.forEach((c, i) => {
      const left = c[0] < 82;
      // 近づく端の時刻で消え、反対側へ行った後に戻る
      const t = (f - (left ? 0 : 24) + 48) % 48;
      const near = left ? 50 + sx : 114 + sx;
      if (t > 40 && t < 48 || t < 3) {
        const q = t > 40 ? (t - 40) / 11 : (t + 8) / 11;
        const x = c[0] + (near - c[0]) * q, y = c[1] - Math.sin(q * Math.PI) * 10 - q * 6;
        crumb(x, y, c[2] * (1 - q * 0.45), i);
      } else if (t >= 3 && t < 18) {
        return;
      } else {
        const g0 = Math.min(1, (t - 18) / 5);
        crumb(c[0], c[1], Math.max(1, c[2] * (t >= 18 ? g0 : 1)), i);
      }
    });
    ox = sx;
    still("shadow", () => { disc(82, 133, 48, 5, "#a8485a"); }, "");
    // 回転ブラシ
    part(() => {
      const spin = -p * 5;
      tube([[50, 113], [114, 113]], 13, 13, BRUSH, {
        band: (s, side) => Math.sin(s * 0.7 + Math.asin(Math.max(-1, Math.min(1, side))) * 3 + spin) * 0.24 + (hash(s | 0, 7) - 0.5) * 0.25
      });
      for (let i = 0; i < 32; i++) {
        const x = 50 + i * 2, l = 3 + ((i + (f >> 1)) % 3);
        line([[x, 124], [x + (dir > 0 ? -2 : 2), 124 + l]], i & 1 ? "#e0b044" : "#8c5a14", 1);
      }
    }, "#3a2004");
    // 両端の車輪
    for (const x of [40, 124]) {
      part(() => {
        ell(x, 115, 15, 15, "14121f 2a2840 48465e 6e6c88 9a98b4", { sh: 1 });
        ell(x, 115, 8, 8, SILVER, { sh: 1.5 });
        const a = sx / 9;
        for (let k = 0; k < 4; k++) {
          const q = a + k * TAU / 4;
          line([[x, 115], [x + Math.cos(q) * 6, 115 + Math.sin(q) * 6]], "#5a6384", 2);
        }
        ell(x, 115, 2.6, 2.6, SILVER, { sh: 1.5 });
      }, "#0e0c18");
    }
    still("box", () => {
      area(22, 56, 142, 110, SILVER, (x, y) => {
        // 丸みのある上蓋
        const u = (x - 82) / 53;
        const top = 60 + Math.pow(Math.abs(u), 5) * 22;
        const bot = 107 - Math.pow(Math.abs(u), 8) * 8;
        if (Math.abs(u) > 1 || y < top || y > bot) return null;
        const v = (y - top) / (bot - top);
        let t = v < 0.18 ? 0.9 - v : v < 0.44 ? 0.7 - (v - 0.18) * 0.6 : v < 0.52 ? 0.95 : v < 0.8 ? 0.34 + (v - 0.52) * 0.5 : 0.62 - (v - 0.8) * 1.6;
        t += -u * 0.14 + (Math.abs(u + 0.62) < 0.06 ? 0.26 : 0) - (Math.abs(u) > 0.9 ? 0.18 : 0);
        return t;
      }, TX.brush);
      line([[33, 99], [131, 99]], "#5a6384", 1);
      line([[33, 101], [131, 101]], "#ffffff", 1);
      // 彫金の飾り
      ell(82, 85, 14, 10, SILVER, { sh: 1 });
      ell(82, 85, 10, 7, "5a6384 868fae b4bcd2 dde3ef", { b: -0.1 });
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8;
        ell(82 + Math.cos(a) * 4.4, 85 + Math.sin(a) * 3.2, 2.4, 1.8, SILVER, { b: 0.12 });
      }
      ell(82, 85, 2.4, 2, "8a5a14 c08a24 ffe58a fffbe0");
      for (const x of [38, 126]) { ell(x, 92, 3, 3, SILVER, { sh: 2 }); put(x - 1, 91, col("#ffffff")); }
      for (let x = 46; x <= 62; x += 5) line([[x, 94], [x + 2, 80]], "#868fae", 1);
      for (let x = 102; x <= 118; x += 5) line([[x, 80], [x + 2, 94]], "#868fae", 1);
    }, "#1c1c34", sx, 0);
    still("handle", () => {
      const h = curve([[54, 62], [56, 40], [68, 33], [96, 33], [108, 40], [110, 62]], 8);
      tube(h, 5.4, 5.4, SILVER, { sh: 1.6 });
      tube([[68, 33], [96, 33]], 7, 7, "3a1c10 5e3018 8a4c24 b87038 e8a460", { sh: 1, tex: TX.wood });
      ell(54, 62, 8, 4, SILVER, { sh: 1 });
      ell(110, 62, 8, 4, SILVER, { sh: 1 });
    }, "#1c1c34", sx, 0);
    ox = 0;
    // 舞う屑
    part(() => {
      const fx = 82 + sx + (dir > 0 ? 45 : -45);
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 3) % 12) / 12;
        const x = fx + (dir > 0 ? 1 : -1) * (12 - t * 16), y = 128 - i * 3 - Math.sin(t * Math.PI) * 6;
        if (Math.abs(dir) > 0.4) disc(x, y, 1, 1, "#f4c058");
      }
    }, "#7a4410");
    twinkle(f, 6, 44 + sx, 70, 7, "#cfe4ff");
    twinkle(f, 28, 96 + sx, 33, 6, "#cfe4ff");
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
return table_crumb_sweeper_hi;
},
function(){
const fx_crimson_lantern_embers_hi = (() => {
  // 赤い提灯火が連なり昇る幻想火効果　12fps・48コマ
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
  const FIRE = "8c0c20 c01c22 ea3a1c ff701c ffa82c ffdc50 fff8b8 ffffff";
  const SMOKE = "2c1428 48203c 6c3050 924458 b4606c";
  const COAL = "14080c 2c1014 4c1818 7c2418 b83c14 f4781c ffc844";
  const path_ = u => [82 + Math.sin(u * TAU * 1.35 + 0.4) * (34 - u * 8), 134 - u * 104];
  function orb(u, i, p, f) {
    const q = path_(u), x = q[0], y = q[1];
    const grow = Math.min(1, u * 6 + 0.3) * (u > 0.82 ? 1 - (u - 0.82) * 2.6 : 1);
    const R = 15.5 * grow;
    if (R < 3) return;
    const wob = Math.sin(p * 4 + i * 2.1);
    // 淡い光の輪（市松の点描）
    part(() => {
      const H = R + 8;
      for (let py = Math.floor(y - H); py <= y + H; py++) for (let px = Math.floor(x - H); px <= x + H; px++) {
        const d = Math.hypot(px - x, py - y);
        if (d > H || d < R) continue;
        const k = (d - R) / 8;
        if (k < 0.4 ? ((px + py) & 1) === 0 : (px % 3 === 0 && py % 3 === 0)) put(px, py, col(k < 0.4 ? "#ff6a2c" : "#e8342c"));
      }
    }, "");
    // 煙の尾
    const tail = [];
    for (let k = 0; k <= 10; k++) {
      const v = u - k * 0.018;
      if (v < -0.02) break;
      const a = path_(v);
      tail.push([a[0] + Math.sin(k * 0.9 - p * 3 + i) * k * 0.45, a[1] + k * 1.6]);
    }
    if (tail.length > 2) part(() => {
      tube(tail, R * 0.56, 0.9, SMOKE, { b: 0.08, tex: TX.soft });
      tube(tail.slice(0, 6), R * 0.34, 0.8, "8c0c20 c01c22 ea3a1c ff701c", { b: 0.15 });
    }, "#2c0c24");
    part(() => {
      area(x - R - 4, y - R * 2.3, x + R + 4, y + R + 1, FIRE, (px, py) => {
        let dx = px - x;
        const dy = py - y;
        let d;
        if (dy >= 0) d = Math.hypot(dx, dy) / R;
        else {
          const h = R * (1.95 + wob * 0.18), k = -dy / h;
          if (k >= 1) return null;
          dx -= Math.sin(k * 3.4 + p * 4 + i) * k * R * 0.34;
          const w = R * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - k * 0.42);
          d = Math.hypot(dx / w, k * 0.55);
        }
        if (d > 1) return null;
        const core = Math.hypot((px - x + 1) / R, (py - y - R * 0.18) / (R * 1.15));
        return 1.04 - core * 0.92 + (noise(px * 0.25 + i, (py + f * 3) * 0.16) - 0.5) * 0.26;
      });
    }, "#6c0818");
    part(() => {
      disc(x - R * 0.34, y - R * 0.1, R * 0.11, R * 0.2, "#ffffff");
    }, "");
  }
  function scene(f, p) {
    // 熾火の台座
    still("coals", () => {
      const lumps = [[58, 146, 13, 7], [104, 146, 14, 7], [82, 148, 18, 7], [70, 141, 11, 6], [94, 141, 12, 6]];
      lumps.forEach((c, i) => {
        ell(c[0], c[1], c[2], c[3], COAL, { b: -0.22, tex: TX.stone });
        line(curve([[c[0] - c[2] * 0.6, c[1]], [c[0] - 2, c[1] - 2 + (i % 2) * 3], [c[0] + 3, c[1] + 1], [c[0] + c[2] * 0.55, c[1] - 1]]), "#f4781c", 1);
        put(c[0], c[1] - 1, col("#ffc844"));
      });
    }, "#10040a");
    const list = [];
    for (let i = 0; i < 5; i++) list.push({ u: (i / 5 + f / T) % 1, i });
    list.sort((a, b) => b.u - a.u);
    for (const q of list) orb(q.u, q.i, p, f);
    // こぼれる火の粉
    for (let k = 0; k < 22; k++) {
      const t = (f / T * 2 + hash(k, 5)) % 1;
      const u = hash(k, 11), a = path_(u);
      const x = a[0] + (hash(k, 3) - 0.5) * 44 + Math.sin(t * TAU + k) * 4;
      const y = a[1] + 14 - t * 24;
      if (y < 6 || y > 152 || t > 0.85) continue;
      part(() => {
        const c = t < 0.3 ? "#fff3a0" : t < 0.6 ? "#ffa82c" : "#ea3a1c";
        if (t < 0.45 && k % 3 === 0) disc(x, y, 1.3, 1.3, c);
        else { rect(x, y, 2, 2, c); }
      }, "#7c1018");
    }
    twinkle(f, 0, 82, 138, 8, "#ffc844");
    twinkle(f, 24, 62, 144, 5, "#ffc844");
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
return fx_crimson_lantern_embers_hi;
},
function(){
const food_agedashi_tofu_hi = (() => {
  // 大根おろしと出汁が香る揚げ出し豆腐　12fps・48コマ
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
  const INDIGO = "0a0e30 141c52 223076 34489c 5470c4 8ca6e4";
  const FRY = "4c1c04 7c3406 ac540a d47c14 eea428 fcc84c ffe488";
  const DAIKON = "8a93ac b8c0d2 dce2ea f4f6f6 ffffff";
  const DASHI = "4a1e02 7a3a04 a85c08 d0861a eab038 ffd870";
  const NEGI = "0e401c 1e6a28 38962c 68c038 b0e860";
  function cube(x, y, seed) {
    // 揚げ衣の豆腐：上面・左面・右面
    const jag = (ax, ay, i) => [ax + (hash(i, seed) - 0.5) * 2.6, ay + (hash(seed, i) - 0.5) * 2.6];
    part(() => {
      poly([jag(x - 24, y, 1), jag(x - 3, y + 8, 2), jag(x - 3, y + 33, 3), jag(x - 13, y + 32, 9), jag(x - 23, y + 25, 4)], FRY, { t: 0.56, g: 0.36, bv: 3, tex: TX.fry });
      poly([jag(x - 3, y + 8, 2), jag(x + 24, y - 1, 5), jag(x + 23, y + 24, 6), jag(x + 10, y + 31, 10), jag(x - 3, y + 33, 3)], FRY, { t: 0.36, g: 0.34, bv: 2, tex: TX.fry });
      poly([jag(x - 24, y, 1), jag(x - 2, y - 11, 7), jag(x + 24, y - 1, 5), jag(x - 3, y + 8, 2)], FRY, { t: 0.78, g: 0.3, bv: 2, tex: TX.fry });
      line([jag(x - 22, y + 1, 11), jag(x - 3, y + 8, 2), jag(x + 22, y, 12)], "#ffe488", 1);
    }, "#3a1402");
  }
  function oroshi(x, y) {
    part(() => {
      for (const b of [[0, 0, 14, 8], [-6, -4, 8, 7], [5, -5, 9, 7], [0, -9, 7, 6], [-9, 2, 6, 4], [9, 2, 7, 4]]) {
        ell(x + b[0], y + b[1], b[2], b[3], DAIKON, { b: 0.08, tex: TX.stone });
      }
      for (let i = 0; i < 16; i++) {
        const a = x - 9 + hash(i, x) * 18, b = y - 11 + hash(x, i) * 12;
        line([[a, b], [a + 2, b + 1]], i % 2 ? "#ffffff" : "#c8d0e0", 1);
      }
    }, "#6a7090");
  }
  function negi(x, y, a) {
    part(() => {
      ell(x, y, 4.6, 3.4, NEGI, { a });
      disc(x, y, 1.6, 1, "#d8f8a0");
      put(Math.round(x), Math.round(y), col("#38962c"));
    }, "#08300c");
  }
  function scene(f, p) {
    const w = Math.sin(p * 2);
    still("foot", () => {
      poly([[56, 136], [108, 136], [104, 151], [60, 151]], INDIGO, { t: 0.4, g: 0.7 });
      line([[60, 148], [104, 148]], "#d8c8a8", 2);
    }, "#060820");
    still("bowl", () => {
      area(8, 92, 156, 146, INDIGO, (x, y) => {
        const u = (x - 82) / 72, v = (y - 101) / 44;
        if (v < 0 || u * u + v * v > 1) return null;
        let t = 0.52 - u * 0.34 - v * 0.24 + (u * u + v * v > 0.88 && u > 0.2 ? 0.16 : 0);
        if (Math.hypot(u + 0.6, v - 0.26) < 0.1) t += 0.4;
        return t;
      });
      // 白い青海波の文様
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 9; i++) {
          const x = 24 + i * 14.5 + row * 7, y = 122 + row * 9 - Math.pow((x - 82) / 72, 2) * 14;
          if (Math.abs(x - 82) > 58 - row * 16) continue;
          for (const r of [6.5, 3.5]) {
            const pts = [];
            for (let k = 0; k <= 8; k++) pts.push([x - Math.cos(k / 8 * Math.PI) * r, y - Math.sin(k / 8 * Math.PI) * r]);
            line(pts, x < 70 ? "#e8f0ff" : x < 108 ? "#b4c4f0" : "#7c90cc", 1);
          }
        }
      }
      ell(82, 101, 72, 23, "223076 34489c 5470c4 8ca6e4 d8e4ff");
      ell(82, 102, 66, 19, "060820 0a0e30 141c52 223076");
    }, "#050618");
    part(() => {
      area(18, 86, 146, 122, DASHI, (x, y) => {
        const u = (x - 82) / 64, v = (y - 104) / 16.5;
        if (u * u + v * v > 1) return null;
        return 0.42 - u * 0.16 + v * 0.16 + (noise(x * 0.08 + Math.sin(p) * 1.2, y * 0.3 + Math.cos(p) * 0.8) - 0.5) * 0.4;
      });
    }, "");
    cube(61, 74, 3);
    cube(108, 71, 8);
    oroshi(60, 70);
    oroshi(107, 67);
    for (const q of [[55, 57, 0.3], [64, 61, -0.6], [50, 66, 0.9], [104, 53, -0.2], [113, 58, 0.7], [101, 63, -0.9], [34, 108, 0.4], [132, 111, -0.5]]) {
      negi(q[0], q[1] + (Math.abs(q[0] - 82) > 40 ? Math.round(w) : 0), q[2]);
    }
    // 手前の出汁面
    part(() => {
      area(18, 100, 146, 122, DASHI, (x, y) => {
        const u = (x - 82) / 64, v = (y - 104) / 16.5;
        if (u * u + v * v > 1) return null;
        const front = 108 + Math.sin(x * 0.18 + p * 2) * 1.6 - Math.pow((x - 82) / 64, 2) * 4;
        if (y < front) return null;
        return 0.5 - u * 0.18 + (y - front < 2 ? 0.4 : (noise(x * 0.1 - Math.sin(p), y * 0.4) - 0.5) * 0.3);
      });
      for (let k = 0; k < 4; k++) {
        const x = 34 + k * 30 + Math.sin(p * 2 + k * 1.7) * 5, y = 112 + (k % 2) * 4;
        line([[x, y], [x + 10, y]], "#ffe8a0", 1);
      }
    }, "");
    still("lip", () => {
      const pts = [];
      for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI; pts.push([82 + Math.cos(a) * 69, 101 + Math.sin(a) * 21]); }
      tube(pts, 3.4, 3.4, "223076 34489c 5470c4 8ca6e4 d8e4ff", { sh: 1.2 });
    }, "#0a0e30");
    steam(36, 66, 44, f / T, 0.1, 3);
    steam(84, 44, 34, f / T, 0.5, 2.6);
    steam(132, 62, 46, f / T, 0.8, 3);
    twinkle(f, 10, 36, 106, 6);
    twinkle(f, 34, 122, 109, 5);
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
return food_agedashi_tofu_hi;
},
function(){
const web_anchor_heading_link_hi = (() => {
  // 見出し横に鎖マークが灯る見出しリンク　12fps・48コマ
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
  const PANEL = "9aa4c4 c2cae0 e2e7f4 f4f6fc ffffff";
  const FRAME = "2c3258 484f7c 6c74a4 9aa2c8 c8cee8";
  const BLUE = "0c2470 1544b0 1f68e0 3c96fc 7cc4ff d4f0ff";
  const INK = "1c2244 2c3560 444f80 6872a0";
  function rounded(x0, y0, x1, y1, r, m, o) {
    const p = [];
    for (const c of [[x1 - r, y0 + r, -1], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 1], [x0 + r, y0 + r, 2]]) {
      for (let k = 0; k <= 4; k++) {
        const a = (c[2] + k / 4) * Math.PI / 2;
        p.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
      }
    }
    poly(p, m, o);
  }
  // 角丸の鎖の輪（ななめ）
  function link(cx, cy, part_) {
    const ca = Math.cos(-0.785), sa = Math.sin(-0.785), half = 10, r = 11, pts = [];
    const add = (u, v) => pts.push([cx + u * ca - v * sa, cy + u * sa + v * ca]);
    for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + k / 10 * Math.PI; add(half + Math.cos(a) * r, Math.sin(a) * r); }
    for (let k = 0; k <= 10; k++) { const a = Math.PI / 2 + k / 10 * Math.PI; add(-half + Math.cos(a) * r, Math.sin(a) * r); }
    pts.push(pts[0]);
    const use = part_ === 1 ? pts.slice(0, 12) : pts;
    tube(use, 5.6, 5.6, BLUE, { sh: 1.5 });
  }
  function bar(x, y, w, h, m, hi) {
    rounded(x, y, x + w, y + h, h / 2, m, { t: 0.55, g: 0.35, bv: 2 });
    if (hi) line([[x + h / 2, y + 2], [x + w - h / 2, y + 2]], hi, 1);
  }
  function scene(f, p) {
    const hop = f < 16 ? Math.round(Math.sin(f / 16 * Math.PI) * 9) : f < 22 ? Math.round(Math.sin((f - 16) / 6 * Math.PI) * 3) : 0;
    const blink = f >= 14 && f < 44 ? 0.5 - 0.5 * Math.cos((f - 14) / 10 * TAU) : 0;
    still("pane", () => {
      rounded(11, 22, 153, 144, 9, FRAME, { t: 0.55, g: 0.5, bv: 3 });
      rounded(15, 40, 149, 140, 6, PANEL, { t: 0.82, g: 0.3, bv: 2 });
      for (let i = 0; i < 3; i++) {
        const c = ["8c1c2c d8404c ff7c78 ffd0c8", "8c5c08 d89c14 ffc83c fff0b0", "14601c 2ca838 5cdc58 ccffc0"][i];
        ell(23 + i * 11, 31, 3.8, 3.8, c, { sh: 1.5 });
      }
      rounded(60, 27, 144, 36, 4, PANEL, { t: 0.7, g: 0.2, bv: 1 });
      line([[66, 31], [100, 31]], "#9aa4c4", 2);
      disc(137, 31, 2, 2, "#6c74a4");
      line([[139, 33], [141, 34]], "#6c74a4", 1);
      // 本文の行
      for (const l of [[24, 110, 116], [24, 119, 92], [24, 128, 106]]) bar(l[0], l[1], l[2], 4, "a8b0cc c2cae0 d4daec");
    }, "#161a38");
    part(() => {
      const k = Math.round(blink * 4);
      const tint = ["e2e7f4 e2e7f4", "d8e6fc d8e6fc", "c8e0fc c8e0fc", "b4d6fc b4d6fc", "9ccaff 9ccaff"][k];
      rounded(64, 51, 145, 73, 7, tint, { bv: 0 });
    }, "");
    still("bars", () => {
      bar(70, 56, 68, 12, INK, "#9aa2c8");
      bar(70, 80, 56, 8, INK, "#9aa2c8");
      bar(24, 96, 82, 7, "444f80 6872a0 8c96c0 b4bcdc");
      bar(112, 96, 28, 7, "444f80 6872a0 8c96c0 b4bcdc");
    }, "#10142c");
    still("halo", () => {
      disc(43, 71, 24, 24, "#dceaff");
      disc(43, 71, 18, 18, "#cfe2ff");
    }, "#a8c4f4");
    // 鎖の記号（二つの輪が噛み合う）
    const y = 71 - hop;
    part(() => link(35, y + 9), "#08143c");
    part(() => link(52, y - 8), "#08143c");
    part(() => link(35, y + 9, 1), "");
    part(() => {
      line([[29, y + 8], [36, y + 1]], "#d4f0ff", 2);
      line([[51, y - 15], [57, y - 13]], "#d4f0ff", 2);
    }, "");
    if (f >= 14 && f < 30) {
      part(() => {
        const t = (f - 14) / 16, R = 24 + t * 6;
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * TAU + 0.3;
          line([[43 + Math.cos(a) * R, 71 + Math.sin(a) * R], [43 + Math.cos(a) * (R + 6 * (1 - t) + 1), 71 + Math.sin(a) * (R + 6 * (1 - t) + 1)]], "#3c96fc", 2);
        }
      }, "");
    }
    // 指差しカーソル
    const k = 0.5 - 0.5 * Math.cos(p);
    const mx = Math.round(100 - 46 * k), my = Math.round(108 - 36 * k);
    part(() => {
      poly([[mx, my], [mx, my + 30], [mx + 7, my + 23], [mx + 12, my + 35], [mx + 19, my + 32], [mx + 14, my + 21], [mx + 23, my + 20]], "7880a8 b8c0dc e8ecf8 ffffff", { t: 0.86, g: 0.5, bv: 2 });
    }, "#0c1030");
    twinkle(f, 12, 58, y - 20, 7, "#8fd0ff");
    twinkle(f, 34, 132, 58, 6, "#8fd0ff");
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
return web_anchor_heading_link_hi;
},
function(){
const animal_klipspringer_hi = (() => {
  // つま先立ちで岩頭に立つ小さな羚羊　12fps・48コマ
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
  const COAT = "241404 46280a 6a4410 8e661c b08c32 ccae54 e6d488";
  const BELLY = "6a5434 9a825c c4ae86 e6d6ae fff4d4";
  const HORN = "1c100c 38221a 5a3c2c 80604a ac8c70";
  const ROCK = "1c1a2c 302c42 48445a 646078 868298 aca8bc";
  const DARK = "0c0608 1c1014 342428 54404c";
  // 斑の入った毛並み
  const grizzle = (x, y) => TX.fur(x, y) + (hash(x >> 1, (y + x) >> 2) > 0.86 ? 0.2 : hash((x + 1) >> 1, y >> 1) < 0.12 ? -0.18 : 0);
  function leg(x0, y0, kx, ky, x1, y1, far) {
    const m = far ? "1c0e04 301c08 46280a 6a4410 8e661c" : COAT;
    part(() => {
      tube([[x0, y0], [kx, ky]], 6.4, 3.4, m, { tex: grizzle });
      tube([[kx, ky], [x1, y1]], 3.4, 2.4, m, { tex: TX.fur });
      // つま先立ちの筒形の蹄
      poly([[x1 - 3.4, y1 - 2], [x1 + 3, y1 - 2], [x1 + 2.4, y1 + 7], [x1 - 2.6, y1 + 7]], DARK, { t: 0.55, g: 0.6, bv: 1 });
    }, "#180c04");
  }
  function ear(x, y, a, far) {
    part(() => {
      const ca = Math.cos(a), sa = Math.sin(a);
      ell(x + sa * 13, y - ca * 13, 9, 15, far ? "241404 46280a 6a4410 8e661c" : COAT, { a, tex: TX.fur });
      ell(x + sa * 13.5, y - ca * 13.5, 5.6, 11, "3a1c18 6a3c30 9a6858 c89888 eac4ac", { a });
      for (const d of [-2, 1, 3]) line([[x + sa * 5 + ca * d, y - ca * 5 + sa * d], [x + sa * (17 - Math.abs(d)) + ca * d * 1.3, y - ca * (17 - Math.abs(d)) + sa * d * 1.3]], "#fff0cc", 1);
      line([[x + sa * 24, y - ca * 24], [x + sa * 28, y - ca * 28]], "#241404", 3);
    }, "#1c0c04");
  }
  function scene(f, p) {
    const tw = f >= 8 && f < 16 ? Math.sin((f - 8) / 8 * TAU) * 0.28 : 0;
    const tw2 = f >= 30 && f < 38 ? Math.sin((f - 30) / 8 * TAU) * 0.3 : 0;
    const wag = f >= 16 && f < 40 ? Math.sin((f - 16) / 6 * TAU) * 5 : 0;
    const breath = Math.round(0.5 - 0.5 * Math.cos(p * 2));
    still("rock", () => {
      poly([[30, 152], [44, 137], [58, 133], [66, 122], [100, 121], [112, 129], [130, 133], [146, 152]], ROCK, { t: 0.48, g: 0.45, bv: 3, tex: TX.stone });
      poly([[66, 122], [100, 121], [104, 130], [84, 134], [60, 131]], ROCK, { t: 0.74, g: 0.3, tex: TX.stone });
      poly([[104, 130], [130, 133], [146, 152], [112, 152]], ROCK, { t: 0.3, g: 0.3, tex: TX.stone });
      line([[84, 134], [90, 142], [86, 152]], "#1c1a2c", 1);
      line([[60, 131], [56, 142], [46, 147]], "#1c1a2c", 1);
      line([[112, 130], [112, 140], [118, 146]], "#1c1a2c", 1);
      for (const m of [[50, 137, 8, 3], [126, 134, 7, 2.6], [40, 149, 9, 3]]) ell(m[0], m[1], m[2], m[3], "1c3814 34581c 58802c 8cac44", { tex: TX.leaf });
    }, "#0e0c18");
    leg(76, 88, 80, 104, 79, 117, true);
    leg(110, 90, 117, 103, 100, 117, true);
    part(() => {
      const tx = 130 + wag * 0.5;
      tube([[121, 72], [tx, 68 - Math.abs(wag) * 0.4], [tx + 6 + wag * 0.4, 62 - Math.abs(wag) * 0.3]], 6, 3, COAT, { tex: TX.fur });
    }, "#1c0c04");
    still("body", () => {
      ell(97, 83, 30, 22, COAT, { a: -0.1, tex: grizzle });
      ell(111, 80, 19, 20, COAT, { tex: grizzle });
      ell(80, 87, 18, 19, COAT, { tex: grizzle });
      ell(93, 98, 20, 7, BELLY, { b: -0.05, tex: TX.fur });
    }, "#1c0c04");
    leg(84, 93, 91, 108, 90, 118, false);
    leg(115, 87, 127, 105, 111, 118, false);
    part(() => {
      // 首と胸
      tube([[80, 88], [66, 64 + breath]], 16, 11, COAT, { tex: grizzle });
      tube([[68, 84], [60, 68]], 6, 5, BELLY, { b: -0.04, tex: TX.fur });
    }, "");
    const hy = breath;
    ear(70, 44 + hy, 0.82 + tw2, true);
    part(() => {
      tube([[58, 38 + hy], [57, 28 + hy], [59, 19 + hy]], 3, 1, HORN, { band: s => ((s % 4) < 1.2 && s < 12 ? -0.25 : 0), sh: 1 });
      tube([[68, 38 + hy], [70, 29 + hy], [74, 21 + hy]], 3, 1, HORN, { band: s => ((s % 4) < 1.2 && s < 12 ? -0.25 : 0), sh: 1 });
    }, "#140a06");
    part(() => {
      ell(59, 53 + hy, 20, 17, COAT, { tex: grizzle });
      tube([[52, 57 + hy], [36, 66 + hy]], 12, 7, COAT, { tex: TX.fur });
      ell(37, 69 + hy, 8, 5, BELLY, { a: -0.4 });
      ell(50, 68 + hy, 10, 5, BELLY, { a: -0.35, b: -0.08, tex: TX.fur });
    }, "#1c0c04");
    part(() => {
      ell(31, 65 + hy, 4.4, 3.8, DARK, { sh: 1.5 });
      line([[33, 72 + hy], [39, 73 + hy], [44, 71 + hy]], "#46280a", 1);
      // 目と涙腺
      const shut = f >= 42 && f < 45;
      ell(55, 50 + hy, 7.6, 7, "8a6a30 c4a058 f0d890 fff4c8");
      if (shut) {
        ell(55, 50 + hy, 5.6, 5.4, COAT);
        line(curve([[50, 50 + hy], [55, 53 + hy], [60, 50 + hy]]), "#140804", 2);
      } else {
        ell(55, 50 + hy, 5.4, 5.6, DARK);
        rect(52, 47 + hy, 3, 3, "#ffffff");
        rect(57, 53 + hy, 2, 1, "#c8a878");
      }
      line(curve([[48, 47 + hy], [54, 42 + hy], [62, 45 + hy]]), "#241404", 2);
      line([[49, 55 + hy], [45, 59 + hy]], "#180c04", 2);
    }, "");
    ear(70, 47 + hy, 1.22 + tw, false);
    ear(52, 41 + hy, -0.62 - tw2 * 0.7, false);
    twinkle(f, 20, 122, 134, 6, "#d8d4f0");
    // そよぐ草
    part(() => {
      for (const b of [[46, 136], [128, 134]]) {
        for (let k = -2; k <= 2; k++) {
          const s = Math.sin(p * 2 + k + b[0]) * 1.6;
          tube([[b[0] + k * 2, b[1]], [b[0] + k * 4 + s, b[1] - 13 + Math.abs(k) * 3]], 1.6, 0.6, "2c4c14 58802c 90b440 cce470", {});
        }
      }
    }, "#14280a");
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
return animal_klipspringer_hi;
},
function(){
const gymnastics_vault_table_hi = (() => {
  // 青い曲線台の体操競技用跳馬台　12fps・48コマ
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
  const BLUE = "081650 0e2c84 1550bc 2480e8 4cb0fc 98dcff e8fbff";
  const WHITE = "4c5274 7c84a4 b0b8d0 dce0ec f6f8fc ffffff";
  const STEEL = "2a2e46 4c5478 7880a4 a8b0cc d8deee";
  function scene(f, p) {
    // 手をついて沈み、ふっくら戻る
    let d = 0;
    if (f >= 8 && f < 16) d = Math.sin((f - 8) / 16 * Math.PI) * 9;
    else if (f >= 16 && f < 20) d = 9;
    else if (f >= 20 && f < 40) { const t = (f - 20) / 20; d = 9 * Math.cos(t * Math.PI * 2.5) * (1 - t) * (1 - t); }
    still("base", () => {
      poly([[20, 134], [144, 134], [155, 146], [9, 146]], BLUE, { t: 0.66, g: 0.4, tex: TX.soft });
      poly([[9, 146], [155, 146], [154, 154], [10, 154]], BLUE, { t: 0.3, g: 0.25 });
      line([[24, 139], [140, 139]], "#98dcff", 1);
      for (const x of [26, 138]) { ell(x, 142, 5, 2.6, STEEL, { sh: 1.5 }); put(x - 2, 141, col("#ffffff")); }
      ell(82, 136, 30, 6, WHITE, { b: -0.06 });
    }, "#04081e");
    still("pillar", () => {
      area(60, 80, 104, 137, WHITE, (x, y) => {
        const w = 14 + Math.pow(Math.max(0, (y - 112) / 25), 2) * 12 + Math.pow(Math.max(0, (94 - y) / 14), 2) * 8;
        const u = (x - 82) / w;
        if (Math.abs(u) > 1 || y < 82 || y > 136) return null;
        return 0.66 - u * 0.32 - Math.pow(Math.abs(u), 5) * 0.2 + (Math.abs(u + 0.5) < 0.09 ? 0.3 : 0);
      }, TX.brush);
      for (const y of [106, 110]) line([[69, y], [95, y]], "#7c84a4", 1);
      poly([[75, 115], [89, 115], [89, 126], [75, 126]], BLUE, { t: 0.55, g: 0.5, bv: 1 });
      disc(82, 120, 3, 3, "#e8fbff");
      disc(82, 120, 1, 1, "#1550bc");
    }, "#20243c");
    still("neck", () => {
      poly([[44, 74], [120, 74], [108, 88], [56, 88]], STEEL, { t: 0.5, g: 0.6 });
      line([[48, 76], [116, 76]], "#d8deee", 2);
      for (const x of [60, 104]) ell(x, 82, 3, 3, WHITE, { sh: 1.5 });
    }, "#14162a");
    // 流線型クッション（天面だけがたわむ）
    part(() => {
      area(8, 30, 156, 84, BLUE, (x, y) => {
        const u = (x - 83) / 72;
        if (Math.abs(u) > 1) return null;
        const bend = d * Math.max(0, 1 - Math.pow((x - 72) / 52, 2));
        const round = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.5);
        const top = 57 - 17 * round - u * 6 + bend;
        const lip = top + 15 * Math.max(0.2, round) - bend * 0.35;
        const bot = 62 + 16 * round - u * 2;
        if (y < top || y > bot) return null;
        if (y < lip) {
          const v = (y - top) / (lip - top);
          return 0.76 - u * 0.14 - v * 0.16 + (v < 0.14 ? 0.2 : 0) + (Math.abs(u + 0.45) < 0.2 && Math.abs(v - 0.36) < 0.13 ? 0.2 : 0);
        }
        const v = (y - lip) / (bot - lip);
        return 0.48 - v * 0.32 - u * 0.12 + (v < 0.1 ? 0.34 : 0) + (v > 0.88 ? 0.14 : 0);
      }, TX.skin);
    }, "#040a2c");
    part(() => {
      // 縫い目と白いライン
      const seam = [], stripe = [];
      for (let x = 16; x <= 150; x += 4) {
        const u = (x - 83) / 72, round = Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.5);
        const bend = d * Math.max(0, 1 - Math.pow((x - 72) / 52, 2));
        const top = 57 - 17 * round - u * 6 + bend;
        seam.push([x, top + 15 * Math.max(0.2, round) - bend * 0.35]);
        stripe.push([x, 66 + 7 * round - u * 3]);
      }
      line(stripe, "#f6f8fc", 3);
      for (let i = 0; i < seam.length; i++) line([[seam[i][0], seam[i][1] + 3], [seam[i][0] + 1, seam[i][1] + 3]], "#98dcff", 1);
    }, "");
    // 手形の粉
    if (f >= 14 && f < 34) {
      part(() => {
        const t = (f - 14) / 20;
        for (let i = 0; i < 9; i++) {
          const s = i < 5 ? -1 : 1, k = i < 5 ? i : i - 5;
          const x = 72 + s * (14 + k * 4 + t * 20), y = 42 + d - Math.sin(t * Math.PI) * (6 + k * 4) + t * 6;
          const r = (1 - t) * (3.4 - (k % 3));
          if (r > 0.6) disc(x, y, r, r, "#ffffff");
        }
      }, "#8c94bc");
    }
    twinkle(f, 28, 46, 46, 8, "#bfe8ff");
    twinkle(f, 40, 124, 44, 6, "#bfe8ff");
    twinkle(f, 2, 77, 96, 6, "#bfe8ff");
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
return gymnastics_vault_table_hi;
},
function(){
const indian_kurta_embroidered_hi = (() => {
  // 首元に金糸刺繍が光る生成りクルタ　12fps・48コマ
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
  const CREAM = "8a6840 ae8c60 ceb084 e6cea4 f6e6c4 fffbea";
  const GOLD = "5a3404 8c5a08 c08a10 ecb828 ffe060 fffac0";
  const RUBY = "600818 a01428 e03848 ff8c90";
  function bead(x, y, r) {
    ell(x, y, r, r, GOLD, { sh: 1.6 });
  }
  function scene(f, p) {
    const sway = Math.sin(p) * 4;
    const sh = (y) => sway * Math.pow(Math.max(0, (y - 60) / 90), 2);
    // 袖
    part(() => {
      const s = Math.sin(p - 0.7) * 2;
      for (const side of [-1, 1]) {
        const X = d => 82 + side * d + s;
        poly([[82 + side * 27, 24], [82 + side * 46, 30], [X(65), 96], [X(48), 101], [82 + side * 28, 54]], CREAM, { t: side < 0 ? 0.66 : 0.48, g: 0.36, bv: 3, tex: TX.cloth });
        line(curve([[82 + side * 36, 36], [82 + side * 45, 62], [X(54), 90]]), "#ae8c60", 1);
        line([[82 + side * 33, 52], [82 + side * 40, 60]], "#ae8c60", 1);
      }
    }, "#4a2c10");
    part(() => {
      const s = Math.sin(p - 0.7) * 2;
      for (const side of [-1, 1]) {
        const a = [82 + side * 46.5 + s, 90], b = [82 + side * 65 + s, 95];
        tube([[a[0], a[1] + 4], [b[0] - side, b[1] + 1]], 2.6, 2.6, GOLD, { sh: 1.2, band: q => ((q % 4) < 1.4 ? -0.28 : 0) });
        line([[a[0], a[1] - 2], [b[0] - side * 2, b[1] - 5]], "#c08a10", 1);
      }
    }, "#4a2c10");
    // 身頃（裾が揺れる）
    part(() => {
      area(40, 20, 124, 154, CREAM, (x, y) => {
        if (y < 20 || y > 152) return null;
        const c = 82 + sh(y);
        const w = y < 30 ? 20 + (y - 20) * 0.9 : y < 66 ? 29 - (y - 30) * 0.08 : 26 + (y - 66) * 0.15;
        const u = (x - c) / w;
        if (Math.abs(u) > 1) return null;
        const hem = 148 + Math.sin(u * 4 + p * 2) * 1.6 + u * u * 1.5;
        if (y > hem) return null;
        if (y < 25 && Math.abs(x - 82) < 11) return null;
        let t = 0.66 - u * 0.2 - Math.pow(Math.abs(u), 6) * 0.18;
        const fold = Math.sin(u * 8 + 0.6 + sh(y) * 0.25);
        if (y > 80) t += fold * 0.13 * Math.min(1, (y - 80) / 30);
        if (y > 44 && y < 62 && Math.abs(Math.abs(u) - 0.86 + (y - 44) * 0.004) < 0.05) t -= 0.2;
        // 裾のスリット
        if (y > 118 && Math.abs(Math.abs(x - c) - (w - 5)) < (y - 118) * 0.07) t = 0.12;
        return t;
      }, TX.cloth);
    }, "#4a2c10");
    // 立ち襟
    still("collar", () => {
      ell(82, 23, 12, 6, "4a2c10 6c4c28 8a6840 ae8c60");
      poly([[69, 16], [75, 21], [82, 23], [89, 21], [95, 16], [96, 26], [89, 31], [82, 33], [75, 31], [68, 26]], CREAM, { t: 0.7, g: 0.4, tex: TX.cloth });
      line([[69, 18], [75, 23], [82, 25], [89, 23], [95, 18]], "#ecb828", 2);
      line([[69, 25], [75, 30], [82, 31], [89, 30], [95, 25]], "#c08a10", 1);
    }, "#4a2c10");
    // 胸元の金糸刺繍
    still("yoke", () => {
      const drop = curve([[65, 29], [62, 48], [70, 62], [76, 80], [82, 88], [88, 80], [94, 62], [102, 48], [99, 29]], 8);
      tube(drop, 1.3, 1.3, GOLD, { sh: 1, band: q => ((q % 5) < 2 ? -0.22 : 0.08) });
      const inner = curve([[71, 32], [70, 46], [76, 58], [82, 68], [88, 58], [94, 46], [93, 32]], 8);
      line(inner, "#c08a10", 1);
      // 蔓と葉の文様
      for (const side of [-1, 1]) {
        for (const q of [[13, 36], [15, 46], [12, 55], [7, 66], [4, 75]]) {
          ell(82 + side * q[0], q[1], 2.8, 1.3, GOLD, { a: side * 0.8 });
          disc(82 + side * (q[0] - 5), q[1] + 3, 1, 1, "#ecb828");
        }
        line(curve([[82 + side * 9, 35], [82 + side * 12, 42], [82 + side * 7, 50], [82 + side * 10, 56], [82 + side * 4, 62]]), "#8c5a08", 1);
      }
      line([[82, 33], [82, 90]], "#c08a10", 3);
      line([[81, 34], [81, 88]], "#ffe060", 1);
      for (const y of [40, 50, 60, 70]) { bead(82, y, 2); }
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ell(82 + Math.cos(a) * 5.5, 82 + Math.sin(a) * 5.5, 2, 2, GOLD, { sh: 1 }); }
      ell(82, 82, 2.6, 2.6, RUBY, { sh: 1.6 });
      for (const q of drop.filter((_, i) => i % 6 === 3)) disc(q[0] + (q[0] < 82 ? -4 : 4), q[1], 1, 1, "#c08a10");
    }, "#6a4008");
    part(() => {
      const pts = [], pts2 = [];
      for (let x = -35; x <= 35; x += 2) {
        const c = 82 + sh(140) + x;
        const hem = 148 + Math.sin(x / 35 * 4 + p * 2) * 1.6;
        if (Math.abs(x) < 31) { pts.push([c, hem - 6]); pts2.push([c, hem - 10 + ((x >> 1) & 1) * 2]); }
      }
      line(pts, "#ecb828", 2);
      line(pts2, "#c08a10", 1);
      for (let i = 1; i < pts.length; i += 3) disc(pts[i][0], pts[i][1] - 9, 1, 1, "#c08a10");
    }, "");
    twinkle(f, 2, 70, 56, 7);
    twinkle(f, 14, 93, 40, 6);
    twinkle(f, 26, 82, 82, 8);
    twinkle(f, 36, 74, 23, 5);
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
return indian_kurta_embroidered_hi;
}
]);
