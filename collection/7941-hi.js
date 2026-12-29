window.pixelBatch("7941-hi",[
function(){
const bg_moonlit_windmill_canal_hi = (() => {
  // 月夜の運河と風車　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const SKY = R("080828 0e1040 161c5a 202c74 2e428c 44609e 6482b0");
  const MOON = R("b89a50 e0c870 f8e898 fff6c4 fffef0");
  const SIL = R("04030e 0a0818 141028 221c3c 342c54");
  const WATER = R("060a24 0c143a 142250 1e346a 325088 5878a8");
  const LIT = R("b86010 f09820 ffc840 ffe880 fffbd0");
  const FRAMEX = 10, FRAMEY = 10, FS = 144, HZ = 102;
  const inFrame = (x, y) => {
    const dx = Math.max(FRAMEX + 9 - x, x - (FRAMEX + FS - 10), 0), dy = Math.max(FRAMEY + 9 - y, y - (FRAMEY + FS - 10), 0);
    return dx * dx + dy * dy <= 90;
  };
  const art = (t, a) => {
    part(() => {
      for (let y = FRAMEY; y < FRAMEY + FS; y++) for (let x = FRAMEX; x < FRAMEX + FS; x++) {
        if (!inFrame(x, y)) continue;
        if (y < HZ) {
          const glow = Math.max(0, 1 - Math.hypot(x - 112, y - 42) / 56);
          px(x, y, pick(SKY, 0.04 + (y - 10) / 125 + glow * glow * 0.6 + (noise(x * 0.04, y * 0.11) - 0.5) * 0.2, x, y));
        } else {
          px(x, y, pick(WATER, 0.6 - (y - HZ) / 80 + (noise(x * 0.06, y * 0.5) - 0.5) * 0.24, x, y));
        }
      }
    }, { key: "sky", line: "#05040f", rim: 0 });
    // 星
    for (let i = 0; i < 44; i++) {
      const x = 14 + Math.floor(hash(i, 41) * 134), y = 14 + Math.floor(hash(41, i) * 66);
      if (Math.hypot(x - 112, y - 42) < 30 || !inFrame(x, y)) continue;
      const k = (t + i * 11) % 24;
      px(x, y, C(k < 6 ? "#ffffff" : i % 3 ? "#8ca0d8" : "#d4dcff"));
      if (i % 6 === 0 && k < 8) { const c = C("#b4c4f4"); px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); }
    }
    // 満月
    part(() => {
      ell(112, 42, 23, 23, ball(106, 36, 46, 46, MOON, (x, y) => (noise(x * 0.11, y * 0.11) - 0.55) * 0.5));
      for (const [x, y, r] of [[104, 36, 4], [118, 49, 5], [121, 34, 2.5], [107, 52, 2], [114, 40, 1.5]]) {
        ell(x, y, r, r, lin(x - r, y - r, 0.2, x + r, y + r, 0.6, MOON, speck(0.2)));
        path(arc(x, y, r, r, 0, 1.8), C("#fffef0"));
      }
    }, { key: "moon", line: "#7c80b0", rim: 0.2 });
    // たなびく雲
    const cx = Math.sin(a) * 5;
    part(() => {
      for (const [x, y, rx] of [[92, 58, 20], [112, 60, 16], [130, 30, 13], [120, 29, 8]]) ell(x + cx, y, rx, 2.6, flat(x > 110 && y < 40 ? 0.85 : 0.6, SKY));
    }, { line: "", rim: 0.2 });
    // 遠景の町並み
    part(() => {
      poly([[10, 102], [10, 96], [30, 94], [60, 98], [84, 96], [92, 88], [99, 96], [104, 96], [104, 90], [112, 84], [120, 90], [120, 95], [128, 95], [128, 86], [133, 80], [138, 86], [138, 96], [153, 93], [153, 102]], flat(0.55, SIL));
      rect(132, 72, 2, 9, flat(0.55, SIL));
    }, { key: "town", line: "", rim: 0.25 });
    for (const [x, y, i] of [[108, 93, 0], [115, 93, 1], [132, 89, 2], [95, 95, 3], [146, 97, 4]]) {
      rect(x, y, 3, 3, C((t + i * 10) % 48 < 40 ? "#ffc840" : "#b86010"));
      for (let k = 0; k < 4; k++) rect(x + Math.round(Math.sin(a * 2 + k + i)), 108 + k * 4 + i % 2, 3, 1, C(k < 2 ? "#e8a838" : "#8c6838"));
    }
    // 水面の月影
    for (let y = HZ + 2; y < 150; y += 3) {
      const d = (y - HZ) / 48;
      const w = 20 - d * 7 + Math.sin(y * 1.7 + a * 3) * 6;
      const off = Math.sin(y * 0.55 - a * 2) * (2 + d * 5);
      for (let x = Math.round(112 + off - w); x <= 112 + off + w; x++) {
        const edge = Math.abs(x - 112 - off) / w;
        if (!inFrame(x, y) || noise(x * 0.3 + Math.sin(a) * 2, y) < edge * 0.75) continue;
        px(x, y, pick(MOON, 0.95 - edge * 0.6 - d * 0.35, x, y));
        if (edge < 0.45) px(x, y + 1, pick(MOON, 0.3 - d * 0.2, x, y + 1));
      }
    }
    for (let i = 0; i < 24; i++) {
      const y = HZ + 5 + Math.floor(hash(i, 51) * 40), x = 14 + Math.floor(hash(51, i) * 126) + Math.round(Math.sin(a + i) * 4);
      if (inFrame(x, y) && inFrame(x + 7, y)) rect(x, y, 4 + i % 4, 1, C(i % 2 ? "#5878a8" : "#325088"));
    }
    // 左岸
    part(() => {
      poly([[10, 100], [56, 101], [74, 108], [68, 113], [42, 115], [10, 124]], lin(20, 100, 0.8, 40, 124, 0.1, SIL, speck(0.3)));
      path([[11, 101], [56, 102], [73, 108]], C("#4a5488"), 2);
    }, { key: "bank", line: "#05040f", rim: 0 });
    // 風車小屋
    part(() => {
      poly([[28, 104], [33, 58], [55, 58], [62, 104]], lin(28, 70, 0.2, 62, 90, 0.75, SIL, (x, y) => (y % 5 === 0 ? -0.2 : 0) + (hash(x >> 2, y / 5 | 0) - 0.5) * 0.2));
      path([[55, 59], [61, 103]], C("#7c8cc4"), 2);
      poly([[29, 60], [34, 46], [44, 41], [55, 47], [59, 60]], lin(30, 46, 0.2, 58, 54, 0.8, SIL));
      path([[45, 42], [55, 48], [58, 59]], C("#8ca0d8"));
      cap(27, 82, 63, 82, 1.5, 1.5, flat(0.8, SIL));
      for (let x = 29; x <= 61; x += 8) rect(x, 82, 2, 7, flat(0.6, SIL));
    }, { key: "mill", line: "#05040f", rim: 0 });
    for (const [x, y] of [[41, 68], [48, 92], [36, 93]]) {
      part(() => { rect(x, y, 5, 7, lin(x, y, 0.95, x + 5, y + 8, 0.3, LIT)); path([[x + 2, y], [x + 2, y + 6]], C("#3a1808")); path([[x, y + 3], [x + 4, y + 3]], C("#3a1808")); }, { line: "#1a0c20", rim: 0 });
    }
    // 四枚羽根（48コマで90度）
    const ang = a / 4 + 0.32;
    part(() => {
      for (let i = 0; i < 4; i++) {
        const q = ang + i * Math.PI / 2, c = Math.cos(q), s = Math.sin(q);
        const P = (r, w) => [44 + c * r - s * w, 55 + s * r + c * w];
        cap(44, 55, P(32, 0)[0], P(32, 0)[1], 1.5, 1.2, flat(0.95, SIL));
        for (let r = 10; r <= 31; r += 5) path([P(r, 0), P(r, 9)], C("#5c5480"));
        path([P(10, 9), P(31, 9)], C("#8c88b8"));
        path([P(10, 5), P(31, 5)], C("#5c5480"));
      }
      ell(44, 55, 4, 4, ball(44, 55, 5, 5, R("221c3c 4a4470 8c88b8 d4dcff")));
    }, { line: "#05040f", rim: 0 });
    // 手前の小舟と花
    const by = Math.round(Math.sin(a * 2) * 1.2);
    part(() => {
      poly([[60, 126], [96, 126], [91, 135], [67, 135]], lin(62, 126, 0.85, 92, 136, 0.2, SIL, wood(0)));
      path([[59, 126], [97, 126]], C("#a0acdc"), 2);
      cap(78, 125, 78, 114, 1, 1, flat(0.9, SIL));
    }, { key: "boat", dy: by, line: "#05040f" });
    part(() => { ell(82, 118, 3, 4, ball(82, 118, 5, 6, LIT)); rect(79, 114, 7, 2, C("#3a1808")); }, { dy: by, line: "#3a1808", rim: 0 });
    for (let k = 0; k < 3; k++) rect(79 + Math.round(Math.sin(a * 3 + k)), 139 + k * 4 + by, 7 - k, 2, C(k ? "#b87820" : "#ffc840"));
    part(() => {
      for (let i = 0; i < 13; i++) {
        const x = 15 + i * 3.6, y = 142 - hash(i, 61) * 14 + i * 0.6, s = Math.sin(a + i) * 1.6;
        cap(x, 150, x + s, y, 1.2, 0.7, C("#14402c"));
        cap(x + 1, 149, x + 5, y + 5, 1.5, 0.4, C("#1c5438"));
        const c = [["#7a2450", "#c84878"], ["#8a6a18", "#e0b838"], ["#4c2a8a", "#8c64d0"]][i % 3];
        poly([[x + s - 3, y - 6], [x + s - 1, y - 3], [x + s, y - 7], [x + s + 1, y - 3], [x + s + 3, y - 6], [x + s + 2, y], [x + s - 2, y]], (px0) => C(c[px0 > x + s ? 1 : 0]));
      }
    }, { line: "#05040f", rim: 0.2 });
    // 流れ星
    if (t >= 30 && t < 40) {
      const k = t - 30;
      for (let i = 0; i < 12; i++) px(72 - k * 4 + i, 18 + k * 2 - Math.floor(i / 2), C(i < 4 ? "#ffffff" : "#7c90c8"));
    }
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_moonlit_windmill_canal_hi;
},
function(){
const hnefatafl_viking_board_hi = (() => {
  // 北欧タフル盤　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const FRAMEW = R("240c0c 42180e 682c14 944a1e bc7430 e0a850");
  const LIGHTW = R("8c5424 b4783a d29c54 e8bc74 f8d898 fff0c4");
  const DARKW = R("4a2010 6c3418 8e4c22 ac662e c88840");
  const IVORY = R("8c7468 bcac98 e0d4bc f6eeda ffffff");
  const EBONY = R("0c0814 1e1628 342a44 524668 7a6e94 aca2c4");
  const GOLD = R("5c2e04 9a5c0a d8960e ffc82c ffee80 fffbd8");
  const RED = R("4a0618 820c24 bc1826 e8402c ff7c54");
  const S0 = 18, X0 = 19, Y0 = 20;
  function pawn(col, row, ramp, key) {
    const cx = X0 + col * S0 + 9, cy = Y0 + row * S0 + 9;
    part(() => {
      ell(cx + 1, cy + 4, 7, 4, ball(cx - 2, cy + 3, 9, 6, ramp));
      poly([[cx - 6, cy + 4], [cx - 2, cy - 5], [cx + 3, cy - 5], [cx + 7, cy + 4]], cyl(cx, cy - 10, cx, cy + 6, 7, ramp));
      cap(cx - 3, cy - 3, cx + 3, cy - 3, 1.5, 1.5, cyl(cx - 3, cy - 3, cx + 3, cy - 3, 2.5, ramp));
      ell(cx, cy - 7, 4.5, 4.5, ball(cx - 1, cy - 8, 5.5, 5.5, ramp));
      px(cx - 2, cy - 9, ramp[ramp.length - 1]); px(cx - 1, cy - 9, ramp[ramp.length - 1]);
    }, { key, shadow: true, rim: 0.2 });
  }
  const art = (t, a) => {
    // 盤と厚み
    part(() => {
      rect(12, 139, 141, 12, lin(12, 138, 0.55, 12, 151, 0.12, FRAMEW, wood(0)));
      rect(12, 13, 141, 127, lin(12, 13, 0.92, 152, 140, 0.45, FRAMEW, wood(0)));
      rect(17, 18, 130, 118, C("#2a0e0c"));
    }, { key: "frame", rim: 0.3 });
    part(() => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const x = X0 + c * S0, y = Y0 + r * S0 - (r > 0 ? 0 : 0);
        const corner = (r === 0 || r === 6) && (c === 0 || c === 6);
        const center = r === 3 && c === 3;
        const ramp = corner || center ? RED : (r + c) % 2 ? DARKW : LIGHTW;
        const h = r === 6 ? 7 : 17;
        rect(x, y, 17, h, (px0, py0) => pick(ramp, (corner || center ? 0.55 : 0.64) + wood((r * 3 + c) % 2 ? 0.06 : -0.05)(px0 + c * 31, py0 + r * 17) + (px0 === x || py0 === y ? 0.22 : 0) - (px0 === x + 16 || py0 === y + 16 ? 0.22 : 0), px0, py0));
      }
    }, { key: "cells", line: "", rim: 0 });
    part(() => {
      for (const [c, r] of [[0, 0], [6, 0], [0, 6], [6, 6], [3, 3]]) {
        const x = X0 + c * S0 + 8, y = Y0 + r * S0 + (r === 6 ? 3 : 8), k = r === 6 ? 0.4 : 1;
        path([[x - 6, y], [x, y - 6 * k], [x + 6, y], [x, y + 6 * k], [x - 6, y]], C("#ffc82c"));
        path([[x - 4, y - 4 * k], [x + 4, y + 4 * k]], C("#ffee80")); path([[x + 4, y - 4 * k], [x - 4, y + 4 * k]], C("#ffee80"));
      }
      for (const [x, y] of [[14, 15], [150, 15], [14, 137], [150, 137]]) { ell(x, y, 2.5, 2.5, ball(x, y, 3, 3, GOLD)); }
      for (let x = 24; x < 144; x += 10) { path([[x, 15], [x + 3, 13], [x + 6, 15]], C("#e0a850")); path([[x, 146], [x + 3, 143], [x + 6, 146], [x + 3, 149], [x, 146]], C("#c48838")); }
    }, { key: "orn", line: "", rim: 0 });
    // 王の移動量
    const ease = k => k * k * (3 - 2 * k);
    const m = t < 8 ? 0 : t < 20 ? ease((t - 8) / 12) : t < 34 ? 1 : t < 46 ? 1 - ease((t - 34) / 12) : 0;
    const kx = X0 + 3 * S0 + 9, ky = Math.round(Y0 + 3 * S0 + 9 - m * S0);
    // 切り開いた道の光
    if (m > 0.1) {
      for (let y = ky + 12; y < Y0 + 3 * S0 + 16; y++) for (let x = kx - 6; x <= kx + 6; x++) if ((x + y + t) % 4 === 0) px(x, y, C("#ffee80"));
    }
    if (t >= 16 && t < 40) {
      const len = Math.min(34, (t - 16) * 4);
      for (let d = 12; d < len; d += 6) for (const s of [-1, 1]) { rect(kx + s * d - 1, ky + 4, 3, 3, C("#ffee80")); px(kx + s * d, ky + 5, C("#ffffff")); }
    }
    // 白の護り手と黒の攻め手
    for (const [c, r] of [[3, 1], [2, 3], [1, 3], [4, 3], [5, 3], [3, 4], [3, 5], [2, 2], [4, 4]]) if (!(c === 3 && r === 1)) pawn(c, r, IVORY, "w" + c + r);
    for (const [c, r] of [[2, 0], [3, 0], [4, 0], [0, 2], [0, 3], [0, 4], [6, 2], [6, 3], [6, 4], [2, 6], [3, 6], [4, 6], [1, 1], [5, 5]]) pawn(c, r, EBONY, "b" + c + r);
    // 黄金の王
    const pulse = 0.5 - 0.5 * Math.cos(a * 4);
    part(() => {
      for (let i = 0; i < 12; i++) {
        const q = i / 12 * TAU + a / 6, r0 = 12, r1 = 15 + (i % 2 ? pulse : 1 - pulse) * 6;
        path([[kx + Math.cos(q) * r0, ky - 4 + Math.sin(q) * r0], [kx + Math.cos(q) * r1, ky - 4 + Math.sin(q) * r1]], C(i % 2 ? "#ffee80" : "#ffffff"), 2);
      }
    }, { line: "#a86408", rim: 0 });
    part(() => {
      ell(kx, ky + 6, 10, 5, ball(kx - 3, ky + 4, 13, 8, GOLD));
      poly([[kx - 8, ky + 5], [kx - 3, ky - 8], [kx + 3, ky - 8], [kx + 8, ky + 5]], cyl(kx, ky - 14, kx, ky + 8, 9, GOLD, brushed));
      cap(kx - 4, ky - 6, kx + 4, ky - 6, 2, 2, cyl(kx - 4, ky - 6, kx + 4, ky - 6, 3, GOLD));
      ell(kx, ky - 11, 6, 6, ball(kx - 2, ky - 13, 8, 8, GOLD));
      poly([[kx - 7, ky - 15], [kx - 8, ky - 23], [kx - 4, ky - 18], [kx, ky - 25], [kx + 4, ky - 18], [kx + 8, ky - 23], [kx + 7, ky - 15]], lin(kx - 8, ky - 23, 1, kx + 8, ky - 14, 0.4, GOLD));
      rect(kx - 1, ky - 17, 3, 3, C("#e8402c")); px(kx - 1, ky - 17, C("#ffc8b0"));
      path([[kx - 5, ky + 2], [kx + 5, ky + 2]], C("#e8402c"), 2);
      px(kx - 2, ky - 12, C("#3a1c04")); px(kx + 2, ky - 12, C("#3a1c04"));
    }, { shadow: true, rim: 0.3 });
    twinkle(t, 18, kx + 6, ky - 22);
    twinkle(t, 40, 28, 28);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hnefatafl_viking_board_hi;
},
function(){
const electric_boot_warmer_tray_hi = (() => {
  // 温熱シューズマット　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const TRAY = R("14121e 24222e 383644 525062 74728a a09eb4");
  const BOOT = R("6a2c04 a85a04 e09008 ffbc14 ffdc48 fff49c");
  const SOLE = R("20100c 3c2018 603824 885434 b07c4c");
  const HEAT = R("c83c08 f06410 ff9424 ffbc50 ffe09c");
  const art = (t, a) => {
    // トレイ
    part(() => {
      poly([[30, 108], [134, 108], [154, 136], [10, 136]], lin(30, 106, 0.72, 134, 140, 0.28, TRAY, speck(0.07)));
      poly([[10, 136], [154, 136], [154, 146], [150, 150], [14, 150], [10, 146]], lin(10, 135, 0.6, 10, 152, 0.1, TRAY));
      path([[11, 137], [153, 137]], C("#a09eb4"), 2);
      path([[31, 109], [133, 109]], C("#a09eb4"));
      for (const x of [22, 134]) rect(x, 151, 10, 3, C("#14121e"));
    }, { key: "tray", rim: 0.3 });
    const heat = 0.5 + 0.5 * Math.sin(a * 2);
    for (let i = 0; i < 5; i++) {
      const y = 112 + i * 5, inset = 15 - (y - 108) * 0.71;
      const x0 = 30 + inset - 9, x1 = 134 - inset + 9;
      path([[x0 + 6, y], [x1 - 6, y]], C("#14121e"), 2);
      for (let x = Math.round(x0 + 8); x < x1 - 8; x++) px(x, y + 1, pick(HEAT, 0.18 + 0.5 * heat + Math.sin(x * 0.12 - a * 3 + i) * 0.2, x, y));
      path([[x0 + 7, y + 3], [x1 - 7, y + 3]], C("#74728a"));
    }
    // 電源灯
    part(() => {
      rect(134, 139, 14, 8, flat(0.2, TRAY));
      ell(141, 143, 3, 3, ball(140, 142, 4, 4, (t % 16) < 11 ? R("a00818 f0242c ff7c64 ffe0d0") : R("500818 900c20 c42430 ec6858")));
    }, { key: "lampbase" + ((t % 16) < 11 ? 1 : 0), rim: 0.2 });
    if ((t % 16) < 11) { for (const [x, y] of [[135, 143], [147, 143], [141, 137], [141, 149]]) rect(x, y, 2, 1, C("#ff9c88")); }
    part(() => { for (let x = 18; x < 40; x += 5) rect(x, 141, 3, 5, C("#14121e")); rect(56, 142, 34, 2, C("#74728a")); }, { key: "vent", line: "", rim: 0 });
    // 長靴
    const boot = (x, y, key) => part(() => {
      const paint = cyl(x + 16, y - 10, x + 16, y + 80, 22, BOOT);
      poly([[x + 3, y], [x + 33, y], [x + 32, y + 30], [x + 34, y + 46], [x + 46, y + 52], [x + 51, y + 60], [x + 50, y + 68], [x + 2, y + 68], [x + 1, y + 50], [x + 5, y + 34]], paint);
      cap(x + 4, y + 2, x + 32, y + 2, 3.5, 3.5, cyl(x + 4, y + 2, x + 32, y + 2, 5, BOOT));
      ell(x + 18, y + 1, 12, 2.5, C("#4a1c04"));
      poly([[x + 2, y + 66], [x + 51, y + 65], [x + 52, y + 72], [x + 48, y + 76], [x + 3, y + 76], [x + 1, y + 72]], lin(x, y + 64, 0.8, x + 10, y + 78, 0.15, SOLE));
      for (let k = 0; k < 8; k++) rect(x + 5 + k * 6, y + 74, 3, 3, C("#20100c"));
      path([[x + 9, y + 9], [x + 10, y + 32], [x + 8, y + 50]], C("#fff49c"), 3);
      path(bez([x + 7, y + 44], [x + 16, y + 49], [x + 26, y + 46], [x + 32, y + 42]), C("#a85a04"), 2);
      path(bez([x + 32, y + 52], [x + 40, y + 53], [x + 45, y + 57], [x + 47, y + 62]), C("#fff49c"), 2);
      rect(x + 6, y + 12, 25, 5, lin(x + 6, y + 11, 0.85, x + 31, y + 18, 0.3, SOLE));
      rect(x + 20, y + 11, 7, 7, C("#e8d8b0")); rect(x + 22, y + 13, 3, 3, C("#603824"));
    }, { key, shadow: true, rim: 0.3 });
    boot(60, 40, "bootB");
    boot(28, 48, "bootA");
    // 立ちのぼる温かな空気
    for (let i = 0; i < 6; i++) {
      const bx = [17, 26, 124, 138, 146, 116][i];
      const base = [112, 90, 106, 116, 92, 72][i];
      const k = ((t + i * 8) % 24) / 24;
      const y0 = base - k * 24;
      const len = 26 * Math.sin((k * 0.8 + 0.1) * Math.PI);
      const pts = [];
      for (let j = 0; j <= 16; j++) { const y = y0 - len * j / 16; pts.push([bx + Math.sin(y * 0.2 + i) * 4.2, y]); }
      part(() => { path(pts.slice(0, 9), C("#ff9c34"), 3); path(pts.slice(8), C("#ffc468"), 2); }, { line: "#c8540c", rim: 0 });
    }
    for (let i = 0; i < 8; i++) {
      const k = ((t * 2 + i * 12) % 48) / 48;
      const x = 24 + i * 17 + Math.sin(k * TAU + i) * 3, y = 104 - k * 74;
      if (x > 30 && x < 112 && y > 34) continue;
      part(() => { rect(x, y, 2, 2, C(k < 0.5 ? "#ffe09c" : "#ffb448")); }, { line: "#d86410", rim: 0 });
    }
    twinkle(t, 9, 40, 58);
    twinkle(t, 33, 96, 50);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_boot_warmer_tray_hi;
},
function(){
const sketch_viewfinder_frame_hi = (() => {
  // デッサン構図枠　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const BOARD = R("0a0812 16121e 262132 3c3650 595272 837ca0");
  const BRASS = R("4a2606 7e4e0a b47c12 e4ac22 ffd850 fff6b4");
  const art = (t, a) => {
    const s = Math.round((0.5 - 0.5 * Math.cos(a)) * 9);
    const tex = (x, y) => (hash(x, y) - 0.5) * 0.16 + (noise(x * 0.05, y * 0.4) - 0.5) * 0.12;
    // 右下のL字板（穴の右辺と下辺）
    const bx = s, by = s;
    part(() => {
      const paint = lin(40, 30, 0.6, 150, 150, 0.18, BOARD, tex);
      poly([[110, 36], [134, 36], [134, 136], [34, 136], [34, 112], [110, 112]].map(p => [p[0] + bx, p[1] + by]), paint);
      for (let k = 0; k < 17; k++) {
        const L = k % 4 === 0 ? 8 : 4;
        rect(111 + bx, 40 + by + k * 4.4, L, 1, C("#e8e4f8"));
        rect(40 + bx + k * 4.4, 113 + by, 1, L, C("#e8e4f8"));
      }
      path([[132 + bx, 39 + by], [132 + bx, 134 + by], [37 + bx, 134 + by]], C("#0a0812"), 2);
    }, { rim: 0.35 });
    // 糸の三分割線
    const hx0 = 46 - s, hy0 = 48 - s, hx1 = 110 + s, hy1 = 112 + s;
    part(() => {
      for (let k = 1; k <= 2; k++) {
        const x = Math.round(hx0 + (hx1 - hx0) * k / 3), y = Math.round(hy0 + (hy1 - hy0) * k / 3);
        rect(x, hy0, 1, hy1 - hy0, C("#e4ac22"));
        rect(hx0, y, hx1 - hx0, 1, C("#e4ac22"));
      }
      for (let i = 1; i <= 2; i++) for (let j = 1; j <= 2; j++) ell(hx0 + (hx1 - hx0) * i / 3, hy0 + (hy1 - hy0) * j / 3, 2, 2, C("#ffd850"));
    }, { line: "#6a4008", rim: 0 });
    // 左上のL字板（穴の左辺と上辺）
    part(() => {
      const paint = lin(10, 10, 0.78, 124, 124, 0.3, BOARD, tex);
      poly([[22, 24], [122, 24], [122, 48], [46, 48], [46, 124], [22, 124]].map(p => [p[0] - s, p[1] - s]), paint);
      for (let k = 0; k < 17; k++) {
        const L = k % 4 === 0 ? 8 : 4;
        rect(50 - s + k * 4.4, 48 - s - L, 1, L, C("#f8f4ff"));
        rect(46 - s - L, 52 - s + k * 4.4, L, 1, C("#f8f4ff"));
      }
      path([[25 - s, 121 - s], [25 - s, 27 - s], [119 - s, 27 - s]], C("#837ca0"), 2);
    }, { shadow: true, rim: 0.4 });
    // 真鍮のつまみと溝
    const knob = (x, y) => part(() => {
      ell(x, y, 8, 8, ball(x, y, 10, 10, BRASS));
      for (let i = 0; i < 16; i++) { const q = i / 16 * TAU; px(x + Math.cos(q) * 6.5, y + Math.sin(q) * 6.5, C("#7e4e0a")); }
      const q = a * 0.5 + 0.7;
      path([[x - Math.cos(q) * 4, y - Math.sin(q) * 4], [x + Math.cos(q) * 4, y + Math.sin(q) * 4]], C("#4a2606"), 2);
      rect(x - 4, y - 5, 2, 2, C("#fff6b4"));
    }, { shadow: true, rim: 0.3 });
    knob(122 + Math.round(s * 0.2), 36 - s);
    knob(34 - s, 124 + Math.round(s * 0.2));
    const g0 = (t % 24) * 7;
    for (let k = 0; k < 16; k++) {
      const x = 24 - s + g0 - k * 0.5, y = 30 - s + k;
      if (x > 24 - s && x < 118 - s) rect(x, y, 2, 1, C("#aca6c8"));
    }
    twinkle(t, 6, 34 - s, 34 - s, "#e8e4ff", "#3c3650");
    twinkle(t, 30, 134 + s, 136 + s);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sketch_viewfinder_frame_hi;
},
function(){
const bamboo_room_divider_hi = (() => {
  // 青竹の間仕切り　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const BAMBOO = R("0a2c1c 12482a 1e6c34 36943c 62bc48 9ce060 dcfc9c");
  const WOODR = R("2c100c 542414 884222 bc6c32 e4a05c");
  const ROPE = R("5a3414 8c5c28 c08c48 e8c07c fff0c4");
  const art = (t, a) => {
    const sw = Math.round(Math.sin(a) * 2), sway = sw / 2;
    const xs = [[18, 0], [60 + sw, 0], [104 - sw, 0], [146, 0]];
    const tops = [39, 27 + sway * 1.5, 41 - sway * 1.5, 29];
    const bots = [140, 150 + sway, 138 - sway, 148];
    for (let p = 0; p < 3; p++) {
      const x0 = xs[p][0], x1 = xs[p + 1][0], lightPanel = p % 2 === 0;
      const yT = x => tops[p] + (tops[p + 1] - tops[p]) * (x - x0) / (x1 - x0);
      const yB = x => bots[p] + (bots[p + 1] - bots[p]) * (x - x0) / (x1 - x0);
      part(() => {
        const n = 5, w = (x1 - x0) / n;
        for (let i = 0; i < n; i++) {
          const cx = x0 + w * (i + 0.5), r = w / 2 - 0.3;
          const y0 = yT(cx) - 4 + (i % 2) * 2, y1 = yB(cx) - 3;
                    for (let y = Math.round(y0); y <= y1; y++) {
            for (let x = Math.round(cx - r); x <= cx + r; x++) {
              const u = (x - cx) / r;
              let l = (lightPanel ? 0.62 : 0.44) + 0.36 * Math.cos((u + 0.4) * 1.5) - 0.2 + (noise(x * 0.9, y * 0.04) - 0.5) * 0.2;
              px(x, y, pick(BAMBOO, l, x, y));
            }
          }
          for (let k = 0; k < 4; k++) {
            const ny = y0 + 14 + hash(p * 7 + i, k) * 8 + k * 27;
            if (ny > y1 - 6) continue;
            cap(cx - r, ny, cx + r, ny, 1.2, 1.2, cyl(cx - r, ny, cx + r, ny, 2, BAMBOO));
            rect(cx - r, ny + 2, w - 1, 1, C("#0a2c1c"));
            px(cx - r + 2, ny - 1, C("#f4ffc8")); px(cx - r + 3, ny - 1, C("#f4ffc8"));
          }
          ell(cx, y0, r, 2, lin(cx - r, y0 - 2, 1, cx + r, y0 + 2, 0.6, R("9a8c3c d4c868 f8f0a8")));
        }
      }, { rim: 0.2, line: "#06180e", key: "pn" + p + "_" + sw });
      for (let i = 0; i < 5; i++) {
        if (((t * 3 + 144 - (p * 5 + i) * 9) % 144) >= 12) continue;
        const cx = x0 + (x1 - x0) * (i + 0.5) / 5 - 2;
        for (let y = Math.round(yT(cx) + 2); y < yB(cx) - 8; y++) if (y % 27 > 3) rect(cx, y, 2, 1, C("#dcfc9c"));
      }
      // 上下の横木と縄
      part(() => {
        for (const d of [12, -14]) {
          const ya = d > 0 ? tops[p] + d : bots[p] + d, yb = d > 0 ? tops[p + 1] + d : bots[p + 1] + d;
          cap(x0 + 1, ya, x1 - 1, yb, 3.5, 3.5, cyl(x0, ya, x1, yb, 4.5, WOODR, wood(Math.atan2(yb - ya, x1 - x0))));
          for (let i = 0; i < 5; i += 2) {
            const k = (i + 0.5) / 5, x = x0 + (x1 - x0) * k, y = ya + (yb - ya) * k;
            path([[x - 3, y - 4], [x + 3, y + 4]], C("#e8c07c"), 2);
            path([[x + 3, y - 4], [x - 3, y + 4]], C("#c08c48"), 2);
            px(x, y, C("#fff0c4"));
          }
        }
      }, { rim: 0.2, key: "rl" + p + "_" + sw });
    }
    // 折れ目の太い柱と足
    for (let i = 0; i < 4; i++) {
      const x = xs[i][0];
      part(() => {
        cap(x, tops[i] - 5, x, bots[i] - 1, 4, 4, cyl(x, tops[i], x, bots[i], 5, WOODR, wood(Math.PI / 2)));
        ell(x, tops[i] - 6, 5, 4, ball(x, tops[i] - 6, 6, 5, ROPE));
        rect(x - 4, bots[i] - 2, 9, 5, cyl(x, bots[i] - 5, x, bots[i] + 5, 6, WOODR));
        for (const y of [tops[i] + 12, bots[i] - 14]) for (let k = -2; k <= 2; k += 2) path([[x - 4, y + k], [x + 4, y + k]], C(k ? "#c08c48" : "#fff0c4"));
      }, { rim: 0.25, shadow: true, key: "po" + i + "_" + sw });
    }
    // 笹の葉
    const leaf = (x, y, ang, len) => part(() => {
      const q = ang + Math.sin(a * 2 + x * 0.1) * 0.12;
      const ex = x + Math.cos(q) * len, ey = y + Math.sin(q) * len, nx = -Math.sin(q) * len * 0.17, ny = Math.cos(q) * len * 0.17;
      poly([[x, y], [x + (ex - x) * 0.4 + nx, y + (ey - y) * 0.4 + ny], [ex, ey], [x + (ex - x) * 0.4 - nx, y + (ey - y) * 0.4 - ny]], lin(x + nx, y + ny, 0.95, x - nx, y - ny, 0.3, BAMBOO));
      path([[x, y], [x + (ex - x) * 0.8, y + (ey - y) * 0.8]], C("#dcfc9c"));
    }, { line: "#06180e", rim: 0.15 });
    path(bez([19, 33], [24, 21], [30, 21], [38, 23]), C("#62bc48"), 2);
    leaf(30, 21, -0.5, 20); leaf(35, 22, 0.25, 21); leaf(25, 23, -1.6, 10); leaf(36, 23, 0.95, 15);
    for (let i = 0; i < 2; i++) {
      const k = ((t + i * 24) % 48) / 48;
      const x = 62 + i * 46 + Math.sin(k * TAU * 2) * 9, y = 19 + k * 20 + i * 4;
      if (k < 0.85) leaf(x, y, k * 5 + i * 2, 11);
    }
    twinkle(t, 10, 59, 44, "#f4ffc8", "#1e6c34");
    twinkle(t, 34, 128, 60, "#f4ffc8", "#1e6c34");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bamboo_room_divider_hi;
},
function(){
const portable_dvd_flip_player_hi = (() => {
  // 回転画面の携帯ディスク再生機　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const SILVER = R("2a2844 4e5272 7c84a4 acb6ce d8e0f0 ffffff");
  const DARK = R("0a0814 161424 28243a 403a56 605a78");
  const DISC = R("5c6488 8c94b4 bcc4dc e4e8f8 ffffff");
  const HUE = [R("c81c50 ff4c6c ff98a4"), R("d8640c ff9420 ffc470"), R("c8a808 ffe030 fff8a0"), R("148c3c 30d060 a0fca0"), R("0c78b8 20b8f0 a0ecff"), R("4c2cb8 7c58f0 c4acff")];
  const art = (t, a) => {
    // 本体
    part(() => {
      poly([[30, 92], [134, 92], [155, 128], [9, 128]], lin(40, 88, 0.95, 120, 136, 0.45, SILVER, brushed));
      poly([[9, 128], [155, 128], [155, 142], [149, 149], [15, 149], [9, 142]], lin(9, 126, 0.55, 9, 151, 0.08, SILVER, brushed));
      path([[10, 129], [154, 129]], C("#f4f8ff"), 2);
      path([[31, 93], [133, 93]], C("#ffffff"));
      for (const x of [20, 134]) rect(x, 150, 12, 3, C("#161424"));
    }, { key: "base", rim: 0.3 });
    // ディスク
    part(() => {
      ell(72, 110, 40, 15, flat(0.25, DARK));
      const spin = a * 2;
      ell(72, 109, 36, 13, (x, y) => {
        let q = Math.atan2((y - 109) * 2.75, x - 72) - spin;
        q = ((q % Math.PI) + Math.PI) % Math.PI;
        const r = Math.hypot((x - 72) / 36, (y - 109) / 13);
        if (q < 0.9 && r > 0.34) return HUE[Math.floor(q / 0.15)][1];
        return pick(DISC, 0.75 - (x - 72) / 130 + (Math.floor(r * 14) % 2 ? 0.06 : -0.06), x, y);
      });
      ell(72, 109, 11, 4, flat(0.7, SILVER));
      ell(72, 109, 5, 2, C("#28243a"));
      ell(72, 108, 3, 1.4, C("#d8e0f0"));
    }, { line: "#161424", rim: 0 });
    // 操作ボタン
    part(() => {
      ell(131, 112, 11, 7, flat(0.3, DARK));
      ell(131, 111, 8, 5, ball(128, 109, 11, 8, SILVER));
      path([[127, 111], [135, 111]], C("#28243a"), 2); path([[131, 108], [131, 114]], C("#28243a"), 2);
      ell(122, 123, 4, 2.6, ball(121, 122, 5, 4, R("58081c 9a1426 d8302e f86848 ffb490")));
      ell(143, 123, 4, 2.6, ball(142, 122, 5, 4, R("58081c 9a1426 d8302e f86848 ffb490")));
      for (let x = 18; x < 38; x += 4) for (let y = 116; y < 124; y += 3) rect(x + (124 - y) / 2, y, 2, 1, C("#4e5272"));
    }, { key: "keys", rim: 0.2 });
    part(() => {
      for (const x of [20, 34, 48]) { rect(x, 135, 10, 7, lin(x, 135, 0.9, x + 10, 142, 0.3, SILVER)); rect(x + 3, 137, 4, 2, C("#28243a")); }
      rect(68, 137, 40, 4, C("#28243a")); rect(70, 138, 36, 1, C("#7c84a4"));
    }, { key: "front", rim: 0.2 });
    part(() => { ell(138, 139, 3, 2.5, ball(137, 138, 4, 3.5, (t % 24) < 16 ? R("0c6830 20c850 80ff9c e8fff0") : R("083818 107030 20a048 60d080"))); }, { line: "#08200c", rim: 0 });
    // 回転軸
    part(() => {
      cap(82, 82, 82, 97, 8, 10, cyl(82, 70, 82, 110, 11, SILVER, brushed));
      ell(82, 97, 15, 5, ball(78, 95, 18, 8, DARK));
      cap(82, 84, 82, 95, 4, 4, cyl(82, 80, 82, 100, 5, SILVER));
    }, { key: "hinge", shadow: true });
    // 首を振る液晶
    const yaw = Math.sin(a) * 0.34;
    const w = 60 * Math.cos(yaw), tilt = Math.sin(yaw) * 9;
    const L = 82 - w, Rg = 82 + w;
    const yT = x => 14 + tilt * (x - 82) / w, yB = x => 80 - tilt * 0.4 * (x - 82) / w;
    part(() => {
      poly([[L, yT(L)], [Rg, yT(Rg)], [Rg, yB(Rg)], [L, yB(L)]], lin(L, 14, 0.9, Rg, 84, 0.25, SILVER, brushed));
    }, { rim: 0.35, shadow: true });
    part(() => {
      for (let x = Math.ceil(L + 6); x <= Rg - 6; x++) {
        const top = Math.round(yT(x) + 6), bot = Math.round(yB(x) - 7), u = (x - 82) / w;
        for (let y = top; y <= bot; y++) {
          const v = (y - top) / (bot - top);
          const flow = u * 3 + v * 2.2 + Math.sin(u * 4 + a) * 0.5 + Math.sin(v * 5 - a * 2) * 0.35 - a / TAU * 6;
          const k = ((Math.floor(flow) % 6) + 6) % 6, f = flow - Math.floor(flow);
          px(x, y, pick(HUE[k], 0.25 + f * 0.65 - Math.max(0, v - 0.75), x, y));
        }
      }
    }, { line: "#0a0814", rim: 0 });
    // 再生印
    const cy = (yT(82) + yB(82)) / 2;
    part(() => { ell(82, cy, 14 * Math.cos(yaw), 14, ball(78, cy - 4, 22, 22, R("9ca2c0 ccd2e6 eef2ff ffffff"))); }, { line: "#28243a", rim: 0 });
    part(() => { poly([[82 - 4 * Math.cos(yaw), cy - 8], [82 + 8 * Math.cos(yaw), cy], [82 - 4 * Math.cos(yaw), cy + 8]], C("#4c2cb8")); }, { line: "", rim: 0.2 });
    // 進行バー
    const py = x => Math.round(yB(x) - 11);
    for (let x = Math.ceil(L + 12); x < Rg - 12; x++) rect(x, py(x), 1, 3, C(x < L + 12 + (2 * w - 24) * (t / 48) ? "#ffffff" : "#28243a"));
    path([[L + 9, yT(L + 9) + 26], [L + 24, yT(L + 24) + 9]], C("#ffffff"), 2);
    path([[L + 9, yT(L + 9) + 36], [L + 14, yT(L + 14) + 30]], C("#ffffff"));
    for (let x = 78; x <= 86; x += 4) px(x, yB(x) - 3, C("#20c850"));
    twinkle(t, 6, L + 6, yT(L + 6) + 2, "#d8e8ff", "#4e5272");
    twinkle(t, 26, 96, 106);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return portable_dvd_flip_player_hi;
},
function(){
const coriolis_turntable_arc_hi = (() => {
  // コリオリの回転実験盤　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const BLUE = R("08164c 0c2880 1444b4 2068dc 3c94f4 74bcff c0e4ff");
  const METAL = R("22203c 40405e 686c8c 9ca2c0 d8def0 ffffff");
  const RED = R("4a0418 8c0c20 d02028 ff4c38 ff9070 ffd8c8");
  const WOODR = R("2c100c 542414 884222 bc6c32 e4a05c");
  const CX = 82, CY = 80, RX = 67, RY = 45;
  const art = (t, a) => {
    // 台座
    part(() => {
      ell(CX, 142, 46, 11, flat(0.2, METAL));
      ell(CX, 138, 46, 11, lin(40, 128, 0.9, 124, 150, 0.2, METAL, brushed));
      cap(CX, 112, CX, 136, 15, 17, cyl(CX, 100, CX, 150, 19, METAL, brushed));
      for (const x of [46, 118]) ell(x, 140, 3, 2, ball(x - 1, 139, 4, 3, METAL));
    }, { key: "stand" });
    // 盤の厚み
    part(() => {
      const side = cyl(CX, 0, CX, 160, RX + 4, BLUE);
      ell(CX, CY + 13, RX, RY, side);
      rect(CX - RX, CY, RX * 2 + 1, 13, side);
    }, { key: "side", shadow: true });
    part(() => {
      ell(CX, CY, RX, RY, lin(30, 36, 0.92, 134, 128, 0.36, BLUE, speck(0.06)));
      path(arc(CX, CY, RX - 3, RY - 2, 0, TAU, 80), C("#c0e4ff"), 2);
      path(arc(CX, CY + 7, RX, RY, 0.1, Math.PI - 0.1, 60), C("#0c2880"), 2);
    }, { key: "top", rim: 0.3 });
    const spin = a / 8;
    const P = (r, q) => [CX + Math.cos(q) * r * (RX - 4), CY + Math.sin(q) * r * (RY - 3)];
    // 回る目盛り
    for (let i = 0; i < 8; i++) {
      const q = spin + i * TAU / 8;
      for (let r = 0.2; r < 0.9; r += 0.035) { const p = P(r, q); px(p[0], p[1], C("#2068dc")); px(p[0] + 1, p[1], C("#74bcff")); }
    }
    for (let i = 0; i < 32; i++) { const p = P(0.93, spin + i * TAU / 32); rect(p[0] - 1, p[1] - 1, i % 4 ? 2 : 3, i % 4 ? 2 : 3, C(i % 4 ? "#74bcff" : "#ffffff")); }
    for (const r of [0.36, 0.64]) path(arc(CX, CY, r * RX, r * RY, 0, TAU, 60), (x, y) => ((x + y) % 4 < 2 ? C("#3c94f4") : 0));
    // 中心軸
    part(() => {
      ell(CX, CY, 12, 8, ball(CX - 3, CY - 2, 15, 11, METAL));
      ell(CX, CY - 1, 6, 4, flat(0.2, METAL));
      ell(CX, CY - 2, 3.5, 2.4, ball(CX - 1, CY - 3, 5, 4, METAL));
    }, { key: "axis", rim: 0.2 });
    // 曲がる軌跡と球
    const curve = k => P(k, 2.9 - 2.2 * k);
    const prog = Math.min(1, t / 36);
    const fade = t > 36 ? (t - 36) / 12 : 0;
    for (let k = 0.14; k <= prog - 0.08; k += 0.075) {
      if (k < fade * 1.15) continue;
      const p = curve(k);
      part(() => { ell(p[0], p[1], 2.6, 2, C("#ffffff")); }, { line: "#0c2880", rim: 0 });
    }
    // 直線の予想路
    for (let k = 0.14; k < 0.98; k += 0.03) { if (Math.floor(k * 33) % 2) continue; const p = P(k, 2.9); px(p[0], p[1], C("#ffee80")); px(p[0] + 1, p[1], C("#ffee80")); }
    let ball0 = curve(prog), r = 9 * Math.min(1, 0.55 + prog), drop = 0;
    if (t > 36) { const k = (t - 36) / 6; if (k < 1) { drop = k * k * 16; ball0 = [ball0[0] + k * 4, ball0[1]]; r = 9 * (1 - k * 0.6); } else r = 0; }
    if (t >= 42) { ball0 = [CX, CY - 2]; r = (t - 41) * 0.8; drop = -Math.sin((t - 42) / 6 * Math.PI) * 8; }
    if (r > 1) {
      const bx = ball0[0], by = ball0[1] - r * 0.7 + drop;
      if (drop <= 0.5) ell(bx + 3, ball0[1] + 2, r * 0.9, r * 0.4, C("#0c2880"));
      part(() => {
        ell(bx, by, r, r, ball(bx - 1, by - 1, r + 2, r + 2, RED));
        ell(bx - r * 0.35, by - r * 0.45, r * 0.25, r * 0.18, C("#ffffff"));
      }, { line: "#3a0418", rim: 0.1 });
    }
    // 回転の向きを示す矢印
    part(() => {
      const pts = arc(CX, CY - 2, RX + 3, RY + 8, Math.PI * 1.16, Math.PI * 1.4, 16);
      path(pts, C("#ffee80"), 4);
      const e = pts[16];
      poly([[e[0] - 2, e[1] - 8], [e[0] + 10, e[1] - 2], [e[0], e[1] + 5]], C("#ffee80"));
    }, { line: "#8a4c08", key: "arrow" });
    part(() => {
      const pts = arc(CX, CY - 2, RX + 3, RY + 8, Math.PI * 1.16, Math.PI * 1.4, 16);
      const i = t % 16;
      rect(pts[i][0] - 1, pts[i][1] - 1, 3, 3, C("#ffffff"));
    }, { line: "", rim: 0 });
    twinkle(t, 4, 42, 62, "#c0e4ff", "#1444b4");
    twinkle(t, 26, 124, 100, "#c0e4ff", "#1444b4");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return coriolis_turntable_arc_hi;
},
function(){
const spinal_reflex_arc_hi = (() => {
  // 脊髄の反射弓断面　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const WHITE = R("8c5c60 bc8c80 e4bca0 f8dcbc fff0d4 fffcee");
  const GREY = R("30082c 541448 7c2864 a44480 c86c9c e8a0bc");
  const SENS = R("08245c 0c4ca0 1880d8 40b4f8 a0e4ff");
  const MOTOR = R("5c0820 a01430 e03438 ff7054 ffb898");
  const MUSC = R("4c0a14 80141c b42a2c dc4c40 f47c60 ffb094");
  const SKIN = R("7c3430 b45c48 e08c68 f8b890 ffdcb8");
  const art = (t, a) => {
    const CX = 82, CY = 60;
    // 脊髄の輪切り
    part(() => {
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const q = i / 48 * TAU;
        const notch = 1 - 0.2 * Math.max(0, 1 - Math.abs(q - Math.PI / 2) / 0.24) - 0.07 * Math.max(0, 1 - Math.abs(q - Math.PI * 1.5) / 0.2);
        pts.push([CX + Math.cos(q) * 54 * notch, CY + Math.sin(q) * 46 * notch]);
      }
      poly(pts, ball(CX - 6, CY - 6, 70, 62, WHITE, (x, y) => (hash(x >> 1, y >> 1) > 0.82 ? -0.14 : 0) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.14));
      path([[CX, CY + 16], [CX, CY + 37]], C("#8c5c60"), 2);
      path([[CX, CY - 43], [CX, CY - 16]], C("#bc8c80"));
    }, { key: "cord", rim: 0.35, shadow: true });
    // 蝶形の灰白質
    part(() => {
      const half = [[0, -6], [8, -11], [17, -24], [26, -33], [32, -30], [27, -17], [22, -5], [25, 5], [35, 15], [34, 27], [24, 31], [13, 23], [8, 10], [0, 7]];
      const paint = ball(CX - 8, CY - 8, 50, 46, GREY, speck(0.22));
      poly(half.map(p => [CX + p[0], CY + p[1]]).concat(half.slice().reverse().map(p => [CX - p[0], CY + p[1]])), paint);
      ell(CX, CY, 3.5, 3.5, C("#fff0d4")); ell(CX, CY, 1.8, 1.8, C("#541448"));
    }, { key: "grey", line: "#541448", rim: 0.25 });
    for (const [x, y] of [[-24, 20], [-18, 24], [-28, 16], [24, 20], [18, 24], [28, 16], [-22, -22], [22, -22]]) { rect(CX + x, CY + y, 2, 2, C("#f4c4d8")); }
    // 経路
    const sensA = bez([20, 124], [6, 92], [11, 34], [30, 30], 30);
    const sensB = bez([30, 30], [46, 24], [52, 30], [60, 34], 16);
    const inter = bez([60, 34], [84, 52], [82, 66], [106, 80], 24);
    const motor = bez([106, 80], [144, 86], [146, 102], [130, 124], 30);
    const tube = (pts, ramp, r, key) => part(() => {
      for (let i = 1; i < pts.length; i++) cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r, r, cyl(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r + 0.6, ramp));
    }, { key, rim: 0.15, shadow: true });
    tube(sensA, SENS, 3.2, "sa");
    tube(sensB, SENS, 3.2, "sb");
    tube(inter, R("2c5c10 4c8c18 7cbc24 b4e444 e8ff98"), 2.2, "in");
    tube(motor, MOTOR, 3.2, "mo");
    // 後根神経節
    part(() => {
      ell(30, 30, 12, 9, ball(27, 27, 15, 12, R("7c4c08 b47c14 e4ac2c ffd458 fff4a8")), 0.3);
      for (const [x, y] of [[26, 28], [33, 27], [30, 33]]) { ell(x, y, 2.6, 2.6, C("#1880d8")); px(x - 1, y - 1, C("#a0e4ff")); }
    }, { key: "gang", shadow: true });
    for (const [p, c] of [[[60, 34], "#7cbc24"], [[106, 80], "#e03438"]]) part(() => { ell(p[0], p[1], 5, 5, ball(p[0] - 1, p[1] - 1, 6, 6, R("7c4c08 e4ac2c ffd458 fff4a8"))); ell(p[0], p[1], 2, 2, C(c)); }, { key: "syn" + p[0] });
    // 皮膚の受容器
    const hit = t < 6;
    part(() => {
      poly([[11, 132], [44, 132], [44, 150], [13, 150]], lin(14, 130, 0.85, 32, 154, 0.2, SKIN, speck(0.14)));
      rect(11, 132, 34, 5, cyl(11, 134, 46, 134, 4, SKIN));
      for (let x = 14; x < 42; x += 7) path([[x, 141], [x + 3, 143]], C("#b45c48"));
      ell(20, 128, 7, 5, ball(18, 126, 9, 7, SENS));
      ell(20, 128, 3, 2, C("#a0e4ff"));
    }, { key: "skin" });
    // 針の刺激
    const poke = hit ? 0 : t > 40 ? (48 - t) * 1.2 : 9;
    part(() => {
      const x = 26 + poke, y = 124 - poke;
      cap(x, y, x + 14, y - 14, 0.6, 2, cyl(x, y, x + 14, y - 14, 3, R("40405e 9ca2c0 d8def0 ffffff")));
      ell(x + 17, y - 17, 5, 5, ball(x + 16, y - 18, 7, 7, MOTOR));
    }, { shadow: true });
    if (hit) for (let i = 0; i < 6; i++) { const q = i * TAU / 6 + 0.4, r = 7 + t; part(() => path([[24 + Math.cos(q) * r, 126 + Math.sin(q) * r * 0.8], [24 + Math.cos(q) * (r + 4), 126 + Math.sin(q) * (r + 4) * 0.8]], C("#ffee80"), 2), { line: "#a86408", rim: 0 }); }
    // 筋肉
    const tw = t >= 36 && t < 46 ? Math.round(Math.sin((t - 36) / 10 * Math.PI) * 5) : 0;
    part(() => {
      const x0 = 96 + tw, x1 = 147 - tw, mid = (x0 + x1) / 2;
      cap(90, 140, x0 + 4, 140, 3, 4, cyl(90, 140, 100, 140, 5, WHITE));
      cap(x1 - 4, 140, 151, 140, 4, 3, cyl(143, 140, 153, 140, 5, WHITE));
      const h = 13 + tw * 0.8;
      ell(mid, 140, (x1 - x0) / 2, h, (x, y) => {
        const s = (y - 140) / h;
        const fiber = Math.sin(s * 11 + Math.sin((x - mid) / (x1 - x0) * 3) * 1.2);
        return pick(MUSC, 0.62 - s * 0.32 + (fiber > 0.6 ? 0.2 : fiber < -0.6 ? -0.2 : 0) + ((x & 3) === 0 ? -0.07 : 0), x, y);
      });
    }, { rim: 0.3, shadow: true });
    part(() => { for (const [x, y] of [[126, 127], [131, 130], [137, 128]]) { path([[130, 122], [x, y]], C("#ff7054"), 2); ell(x, y, 2, 2, C("#ffd458")); } }, { line: "#5c0820", dy: tw ? -tw : 0 });
    // 走る電気信号
    const route = sensA.concat(sensB.slice(1), inter.slice(1), motor.slice(1));
    const n = route.length - 1;
    for (let j = 0; j < 3; j++) {
      const k = (((t - j * 4 + 48) % 48) / 40);
      if (k > 1) continue;
      for (let tail = 5; tail >= 0; tail--) {
        const s = k * n - tail * 1.7;
        if (s < 0) continue;
        const i = Math.min(n - 1, Math.floor(s)), f = s - i;
        const x = route[i][0] + (route[i + 1][0] - route[i][0]) * f, y = route[i][1] + (route[i + 1][1] - route[i][1]) * f;
        if (tail === 0) part(() => { ell(x, y, 4, 4, C("#ffd430")); ell(x, y, 2, 2, C("#ffffff")); }, { line: "#8a4c04", rim: 0 });
        else rect(x - 1, y - 1, tail < 3 ? 3 : 2, tail < 3 ? 3 : 2, C(tail < 3 ? "#fff29c" : "#ffc41c"));
      }
    }
    if (tw > 1) for (const [x, y, d] of [[104, 122, -1], [146, 124, 1], [108, 153, -1], [142, 154, 1]]) part(() => path([[x, y], [x + d * 4, y + (y > 140 ? 3 : -4)]], C("#ffee80"), 2), { line: "#a86408", rim: 0 });
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spinal_reflex_arc_hi;
},
function(){
const medical_triage_tags_hi = (() => {
  // 救急トリアージ札　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const CARD = R("8c88a8 b8b4cc dcd8e8 f4f2fa ffffff");
  const BANDS = [R("08381c 0c6830 14a048 34d064 90f8a0"), R("8a5204 c88c08 f8c010 ffe040 fff8a0"), R("52041c 940c24 d41c2c ff4c44 ff9c8c"), R("07060e 161420 282438 423c58 686284")];
  const STRING = R("5a3414 8c5c28 c08c48 e8c07c fff0c4");
  const art = (t, a) => {
    const ang = Math.sin(a) * 0.11, PX = 82, PY = 21;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (u, v) => [PX + u * ca - v * sa, PY + u * sa + v * ca];
    // 吊り紐
    const hole = T(0, 16);
    part(() => {
      path(bez([hole[0] - 2, hole[1]], [62, 24], [70, 8], [82, 10]), C("#c08c48"), 3);
      path(bez([hole[0] + 2, hole[1]], [102, 24], [94, 8], [82, 10]), C("#e8c07c"), 3);
      ell(82, 13, 4, 4, ball(81, 12, 5, 5, STRING));
      path([[81, 11], [76, 8 + Math.sin(a * 2)]], C("#8c5c28"), 2);
      path([[83, 11], [90, 9 - Math.sin(a * 2)]], C("#8c5c28"), 2);
    });
    // 札（傾きを逆算して1点ずつ塗る）
    const HW = 34, TOP = 8, BOT = 129;
    part(() => {
      for (let y = 18; y <= 160; y++) for (let x = 30; x <= 134; x++) {
        const u = (x - PX) * ca + (y - PY) * sa, v = (y - PY) * ca - (x - PX) * sa;
        const au = Math.abs(u);
        if (au > HW || v < TOP || v > BOT) continue;
        if (v < TOP + 10 && au > HW - (TOP + 10 - v)) continue;
        if (v > BOT - 3 && au > HW - (v - (BOT - 3))) continue;
        if (u * u + (v - 16) * (v - 16) < 14) continue;
        const shade = -u / 170 + (noise(u * 0.4, v * 0.4) - 0.5) * 0.08;
        let c;
        if (v < 56) {
          c = pick(CARD, 0.82 + shade + Math.sin((u + v) * 0.05 + a) * 0.08, x, y);
          const ring = u * u + (v - 16) * (v - 16);
          if (ring < 46) c = C(ring < 28 ? "#8c88a8" : "#c0bcd4");
          if ((v > 26 && v < 28.5 && au < 27) || (v > 49 && v < 50.5 && u > -27 && u < 4)) c = C("#8c88a8");
          if (v > 32 && v < 45 && u > -28 && u < 28) {
            const edge = v < 33.5 || v > 43.5 || u < -26.5 || u > 26.5 || Math.abs(u + 9) < 0.7 || Math.abs(u - 9) < 0.7;
            if (edge) c = C("#58547c");
            else if (u < -12 && Math.abs(u + 18 - (v - 38) * 0.8) < 1.2) c = C("#1644a8");
          }
          if (v > 47 && v < 53 && u > 9 && u < 28 && (Math.floor(u * 0.8) % 2)) c = C("#161420");
        } else {
          const b = Math.min(3, Math.floor((v - 56) / 18.25));
          const lv = v - 56 - b * 18.25;
          let l = 0.58 + shade * 1.6 + (lv < 3 ? 0.22 : lv > 15 ? -0.2 : 0);
          c = pick(BANDS[b], l, x, y);
          if (lv < 1.2) c = Math.floor((u + 40) / 3) % 2 ? C("#f4f2fa") : C("#282438");
          const iu = u + 17, iv = lv - 9.8;
          const icon = b === 0 ? (Math.abs(iv - (iu < -1 ? iu * 0.8 + 1.5 : -iu * 0.8 - 0.1)) < 1.6 && Math.abs(iu) < 7)
            : b === 1 ? (Math.abs(iu) < 6 && (Math.abs(iv + 3) < 1.4 || Math.abs(iv - 2.5) < 1.4))
              : b === 2 ? ((Math.abs(iu) < 2.2 && Math.abs(iv) < 6.5) || (Math.abs(iv) < 2.2 && Math.abs(iu) < 6.5))
                : (Math.abs(Math.abs(iu) - Math.abs(iv)) < 1.4 && Math.abs(iu) < 6);
          if (icon) c = C(b === 1 ? "#5c3404" : "#ffffff");
          if (au > 2 && u > 0 && u < 27 && ((lv > 7 && lv < 9) || (lv > 12 && lv < 13.5 && u < 19))) c = C(b === 1 ? "#8a5204" : "#dcd8e8");
        }
        px(x, y, c);
      }
    }, { rim: 0.35, shadow: true });
    // 光の帯
    const sweep = (t % 48) * 5 - 60;
    for (let v = 12; v < 124; v++) {
      const u = sweep - v * 0.45 + 18;
      if (Math.abs(u) < HW - 4) { const p = T(u, v); rect(p[0], p[1], 2, 1, C("#ffffff")); }
    }
    // 風の筋
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const x = i % 2 ? 118 + k * 14 : 16 + k * 14, y = 46 + i * 27;
      if (k > 0.1 && k < 0.85) part(() => { path(bez([x, y], [x + 5, y - 3], [x + 10, y + 3], [x + 16, y]), C("#d8ecff"), 2); }, { line: "#5474a8", rim: 0 });
    }
    twinkle(t, 12, T(-28, 20)[0], T(-28, 20)[1], "#d8e8ff", "#58547c");
    twinkle(t, 34, T(27, 74)[0], T(27, 74)[1]);
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medical_triage_tags_hi;
},
function(){
const wooden_sock_blocker_hi = (() => {
  // 木製の靴下型板　12fps・48コマ
  const N = 164, NN = N * N, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(NN), temp = new Uint32Array(NN);
  let g = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const cache = new Map(), memo = {};

  function rgb(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function C(h) {
    let c = memo[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = memo[h] = rgb(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, k) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return rgb(r + ((b & 255) - r) * k | 0, gg + ((b >> 8 & 255) - gg) * k | 0, bb + ((b >> 16 & 255) - bb) * k | 0);
  }
  // 暗い順の色列を中間色つきの階調にする
  function R(s) {
    const src = s.split(" ").map(h => C("#" + h)), out = [];
    for (let i = 0; i < src.length - 1; i++) out.push(src[i], mix(src[i], src[i + 1], 0.5));
    out.push(src[src.length - 1]);
    return out;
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y) {
    const i = Math.floor(l * ramp.length + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.8);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  // 図形。塗りは色の数値か (x, y) から色を返す関数（0は塗らない）
  function px(x, y, p) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof p === "number" ? p : p(x, y);
    if (!v) return;
    g[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, p) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, p);
  }
  function ell(cx, cy, rx, ry, p, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang), m = Math.max(rx, ry) + 1;
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / a, v = ((y - cy) * ca - (x - cx) * sa) / b;
        if (u * u + v * v <= 1) px(x, y, p);
      }
    }
  }
  function poly(pts, p) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, p);
    }
  }
  // 太さが変わる丸端の線
  function cap(x0, y0, x1, y1, r0, r1, p) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, m = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s + 0.2;
        if (ex * ex + ey * ey <= w * w) px(x, y, p);
      }
    }
  }
  function path(pts, p, w = 1) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      if (w > 1) { cap(a[0], a[1], b[0], b[1], (w - 1) / 2, (w - 1) / 2, p); continue; }
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) px(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, p);
    }
  }
  function bez(a, b, c, d, n = 20) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      out.push([0, 1].map(k => s * s * s * a[k] + 3 * s * s * t * b[k] + 3 * s * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 28) {
    const out = [];
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return out;
  }
  function turn(x, y, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c];
  }
  function inside(pts, x, y) {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }

  // 陰影（左上からの光）。tex は明るさの増減を返す質感
  function ball(cx, cy, rx, ry, ramp, tex) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.08 + 0.92 * Math.max(0, -0.45 * u - 0.55 * v + 0.66 * z);
      if (v > 0.55 && u > 0.1) l += 0.09;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function cyl(x0, y0, x1, y1, r, ramp, tex) {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    if (-0.6 * nx - 0.8 * ny < 0) { nx = -nx; ny = -ny; }
    return (x, y) => {
      const s = Math.max(-1, Math.min(1, ((x - x0) * nx + (y - y0) * ny) / r));
      let l = 0.12 + 0.82 * Math.max(0, Math.cos((s - 0.4) * 1.25));
      if (s < -0.75) l += 0.12;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function lin(x0, y0, l0, x1, y1, l1, ramp, tex) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const l = l0 + (l1 - l0) * k;
      return pick(ramp, tex ? l + tex(x, y) : l, x, y);
    };
  }
  function flat(l, ramp, tex) { return (x, y) => pick(ramp, tex ? l + tex(x, y) : l, x, y); }
  const speck = (a = 0.2) => (x, y) => (noise(x * 0.3, y * 0.3) - 0.5) * a + (hash(x, y) > 0.94 ? a * 0.7 : hash(x, y) < 0.06 ? -a * 0.7 : 0);
  const wood = (ang = 0) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => {
      const u = x * c + y * s, v = y * c - x * s, w = v * 0.23 + noise(u * 0.035, v * 0.12) * 4;
      return (w - Math.floor(w) < 0.17 ? -0.17 : 0.02) + (noise(u * 0.09, v * 0.8) - 0.5) * 0.13;
    };
  };
  const brushed = (x, y) => (noise(x * 0.06, y * 0.8) - 0.5) * 0.18;
  const weave = (x, y) => (((x + y) & 3) === 0 ? -0.09 : ((x - y) & 3) === 0 ? 0.07 : 0) + (noise(x * 0.12, y * 0.12) - 0.5) * 0.14;
  const grainy = (x, y) => (noise(x * 0.45, y * 0.45) - noise(x * 0.45 - 0.5, y * 0.45 - 0.5)) * 0.42;

  // 部品を別の層に描き、面取りの光と輪郭を付けて重ねる。key があれば描画結果を使い回す
  function part(draw, o = {}) {
    let L = o.key && cache.get(o.key);
    if (!L) {
      const prev = g;
      g = temp; bx0 = by0 = N; bx1 = by1 = 0;
      draw();
      g = prev;
      L = { idx: [], col: [], ol: [], oc: [] };
      const rim = o.rim === undefined ? 0.25 : o.rim, fixed = o.line ? C(o.line) : 0;
      const white = C("#fffdf0"), deep = C("#1d1038");
      for (let y = Math.max(1, by0 - 1); y <= Math.min(N - 2, by1 + 1); y++) {
        for (let x = Math.max(1, bx0 - 1); x <= Math.min(N - 2, bx1 + 1); x++) {
          const i = y * N + x, c = temp[i];
          if (c) {
            let v = c;
            if (rim) {
              const hi = !temp[i - N] || !temp[i - N * 2] || !temp[i - 2];
              const lo = !temp[i + N] || !temp[i + N * 2] || !temp[i + 2];
              if (hi && !lo) v = mix(c, white, rim);
              else if (lo && !hi) v = mix(c, deep, rim);
            }
            L.idx.push(i); L.col.push(v);
          } else if (o.line !== "") {
            const n = temp[i - N] || temp[i - 1] || temp[i + 1] || temp[i + N];
            if (n) { L.ol.push(i); L.oc.push(fixed || rgb((n & 255) * 0.26 + 14 | 0, (n >> 8 & 255) * 0.18 + 7 | 0, (n >> 16 & 255) * 0.28 + 24 | 0)); }
          }
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      if (o.key) cache.set(o.key, L);
    }
    const d = (o.dy || 0) * N + (o.dx || 0);
    if (o.shadow) {
      for (let k = 0; k < L.idx.length; k++) {
        const j = L.idx[k] + d + N * 3 + 2, c = g[j];
        if (c) g[j] = (0xff000000 | (c - ((c >>> 2) & 0x003f3f3f))) >>> 0;
      }
    }
    for (let k = 0; k < L.ol.length; k++) g[L.ol[k] + d] = L.oc[k];
    for (let k = 0; k < L.idx.length; k++) g[L.idx[k] + d] = L.col[k];
  }
  function star(x, y, r, color = "#ffe66d", edge = "#9a5a1c") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      const c = C(color), w = C("#ffffff");
      for (let i = -r; i <= r; i++) { const p = Math.abs(i) > r * 0.55 ? c : w; px(x + i, y, p); px(x, y + i, p); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, w);
    }, { line: edge, rim: 0 });
  }
  function twinkle(t, at, x, y, color, edge) {
    const k = (t - at + 48) % 48;
    if (k < 10) star(x, y, [1, 2, 4, 5, 6, 5, 4, 3, 2, 1][k], color, edge);
  }

  const WOODR = R("6a3a18 965c28 c08440 dcaa66 f0ca8c fbe4b4 fff6dc");
  const HOOK = R("2a2844 4e5272 7c84a4 acb6ce d8e0f0 ffffff");
  const YARN = R("58081c 9a1426 d8302e f86848 ffb490");
  const art = (t, a) => {
    const step = Math.round(Math.sin(a) * 7), ang = step / 7 * 0.08, PX = 86, PY = 15;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const T = (u, v) => [PX + u * ca - v * sa, PY + u * sa + v * ca];
    // 型板の外形（吊り点を原点にした座標）
    const sock = [[-25, 25], [25, 25], [28, 30], [27, 56], [28, 76], [31, 92], [30, 108], [23, 119], [11, 126], [-7, 129], [-28, 133], [-44, 134], [-56, 130], [-62, 121], [-60, 111], [-51, 104], [-37, 101], [-26, 93], [-23, 80], [-24, 52], [-28, 30]];
    const heart = (u, v) => { const x = u / 14, y = -(v - 52) / 13; const k = x * x + y * y - 1; return k * k * k - x * x * y * y * y; };
    part(() => {
      for (let y = 30; y <= 160; y++) for (let x = 6; x <= 140; x++) {
        const u = (x - PX) * ca + (y - PY) * sa, v = (y - PY) * ca - (x - PX) * sa;
        if (!inside(sock, u, v) || heart(u, v) <= 0) continue;
        const w = u * 0.26 + Math.sin(v * 0.045) * 2 + noise(u * 0.09, v * 0.025) * 3.4;
        const f = w - Math.floor(w);
        let l = 0.72 - u * 0.0035 - (v - 80) * 0.0018 + (f < 0.14 ? -0.22 : f < 0.24 ? -0.08 : 0) + (noise(u * 0.8, v * 0.1) - 0.5) * 0.16;
        const knot = Math.hypot(u - 12, (v - 96) * 0.6);
        if (knot < 6) l -= knot < 2.5 ? 0.45 : (Math.floor(knot) % 2 ? 0.25 : 0);
        const hv = heart(u * 0.84, 52 + (v - 52) * 0.84);
        if (hv <= 0) l += (u + v - 52) < 0 ? -0.34 : 0.22;
        if (!inside(sock, u - 4, v - 5)) l += 0.2;
        else if (!inside(sock, u + 5, v + 5)) l -= 0.24;
        px(x, y, pick(WOODR, l, x, y));
      }
    }, { line: "#3a1808", rim: 0.3, key: "sock" + step });
    // かかと・つま先の目印と上端の焼き印
    for (const pts of [[[31, 107], [20, 106], [15, 113], [15, 123]], [[-45, 103], [-40, 114], [-42, 124], [-49, 132]], [[-23, 32], [23, 32]]]) {
      const b = pts.map(p => T(p[0], p[1]));
      const line = b.length === 4 ? bez(b[0], b[1], b[2], b[3]) : b;
      path(line, (x, y) => ((x + y) % 5 < 3 ? C("#8a4c1c") : 0), 2);
    }
    // 吊り穴と紐の結び
    const hole = T(0, 39);
    part(() => { ell(hole[0], hole[1] - 4, 0.1, 0.1, C("#3a1808")); }, { line: "" });
    // 金属フック
    part(() => {
      path(arc(PX, 14, 7, 5.5, Math.PI * 0.85, Math.PI * 2.4), cyl(PX - 10, 10, PX + 10, 10, 11, HOOK), 4);
      const n0 = T(0, 3), n1 = T(0, 26);
      cap(n0[0], n0[1], n1[0], n1[1], 2.2, 2.2, cyl(n0[0], n0[1], n1[0], n1[1], 3, HOOK));
      ell(T(0, 9)[0], T(0, 9)[1], 4, 3, ball(T(0, 9)[0] - 1, T(0, 9)[1] - 1, 5, 4, HOOK));
      ell(n1[0], n1[1] + 2, 6, 4, ball(n1[0] - 2, n1[1], 8, 6, R("7a4a08 b47c12 e4ac22 ffd850 fff6b4")));
    }, { shadow: true });
    // 赤い毛糸のちょう結び
    const sway = Math.sin(a - 0.8) * 3;
    const k0 = T(16, 26);
    part(() => {
      path(bez(k0, [k0[0] - 10, k0[1] - 10], [k0[0] - 14, k0[1] + 6], k0), C("#d8302e"), 3);
      path(bez(k0, [k0[0] + 10, k0[1] - 10], [k0[0] + 14, k0[1] + 6], k0), C("#d8302e"), 3);
      path(bez(k0, [k0[0] + 2, k0[1] + 10], [k0[0] - 4 + sway, k0[1] + 14], [k0[0] - 2 + sway, k0[1] + 23]), C("#f86848"), 3);
      path(bez(k0, [k0[0] + 6, k0[1] + 8], [k0[0] + 8 + sway, k0[1] + 12], [k0[0] + 10 + sway, k0[1] + 19]), C("#d8302e"), 3);
      ell(k0[0], k0[1], 3, 3, ball(k0[0] - 1, k0[1] - 1, 4, 4, YARN));
    }, { line: "#3a0418", shadow: true });
    // そよ風と舞う葉
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % 48) / 48;
      const x = i < 2 ? 14 + k * 10 : 118 + k * 12, y = [50, 92, 40, 82][i];
      if (k > 0.08 && k < 0.8) part(() => {
        path(bez([x, y], [x + 6, y - 4], [x + 11, y + 4], [x + 18, y]), C("#d8ecff"), 2);
        path(arc(x + 18, y - 3, 3, 3, Math.PI * 0.5, -Math.PI * 0.9), C("#d8ecff"), 2);
      }, { line: "#5474a8", rim: 0 });
    }
    const lk = t / 48;
    const lx = 116 + Math.sin(lk * TAU) * 14 + 8, ly = 122 + Math.sin(lk * TAU * 2) * 8;
    part(() => {
      const q = a * 2;
      const c = Math.cos(q) * 7, s = Math.sin(q) * 7;
      poly([[lx - c, ly - s], [lx - s * 0.5, ly + c * 0.5], [lx + c, ly + s], [lx + s * 0.5, ly - c * 0.5]], lin(lx - 6, ly - 6, 0.95, lx + 6, ly + 6, 0.3, R("1a5c2c 2e8a34 58b83c a0e060 d8fc9c")));
      path([[lx - c, ly - s], [lx + c, ly + s]], C("#e8ffb8"));
    }, { line: "#0c2820" });
    twinkle(t, 8, T(-48, 112)[0], T(-48, 112)[1]);
    twinkle(t, 30, PX - 6, 15, "#d8e8ff", "#4e5272");
  };

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    g = main;
    art(t, t / 48 * TAU);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_sock_blocker_hi;
}
]);
