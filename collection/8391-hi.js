window.pixelBatch("8391-hi",[
function(){
const food_turkish_simit_ring_hi = (() => {
  // 焙煎ごまがびっしり付くねじり輪パン　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const bread = R("3e1606 68280a 8e3e0e b45a14 d67c1e eea02e fcc24c ffe084");
    const seed = R("a87434 d8b070 f6dca0 fff6d4");
    const cx = 82, cy = 97, ax = 46, ay = 33;
    still("ring", () => {
      // 影側の厚み
      for (let y = 30; y <= 156; y++) for (let x = 8; x <= 156; x++) {
        const u = (x - cx) / ax, v = (y - cy) / ay, r = Math.hypot(u, v);
        if (r < 0.2) continue;
        const a = Math.atan2(v, u);
        const d = (r - 1) * (ax + ay) / 2;
        const tw = a * 9 + d * 0.13;
        const half = 19.5 + Math.abs(Math.sin(tw)) * 2.5;
        if (Math.abs(d) > half) continue;
        const q = d / half, z = Math.sqrt(1 - q * q);
        // 二本の生地のねじれ
        const s = Math.sin(a * 9 + q * 2.6);
        const groove = Math.abs(s) < 0.2;
        const nx = q * Math.cos(a), ny = q * Math.sin(a);
        let l = 0.2 + Math.max(0, -0.4 * nx - 0.55 * ny + 0.62 * z) * 0.72 + Math.sqrt(Math.abs(s)) * 0.12 - 0.06;
        l += (noise(x * 0.3, y * 0.3) - 0.5) * 0.2 + TX.grain(x, y) * 0.5;
        if (groove) l -= 0.24;
        else if (s > 0) l += 0.04;
        px(x, y, pick(bread, l, x, y, 0.5));
      }
    }, bread[0]);
    // 白ごま
    still("seeds", () => {
      for (let j = 0; j < 9; j++) for (let i = 0; i < 40; i++) {
        const a = (i + hash(i, j) * 0.8 + (j & 1) * 0.5) / 40 * TAU, d = (j - 4) * 4 + (hash(j, i) - 0.5) * 3;
        const k = 1 + d / ((ax + ay) / 2);
        const x = Math.round(cx + Math.cos(a) * ax * k), y = Math.round(cy + Math.sin(a) * ay * k);
        const s = Math.sin(a * 9 + d / 20 * 2.6);
        if (Math.abs(s) < 0.3 || hash(i * 3, j * 5) > 0.55) continue;
        const lit = Math.sin(a) * d < 0 || j < 3 ? 1 : 0;
        const rot = hash(i, j + 20) > 0.5 ? 1 : -1;
        rect(x, y, 3, 2, seed[1 + lit]); px(x, y - (rot > 0 ? 1 : 0), seed[2 + lit]); px(x + 1, y, seed[2 + lit]);
        px(x + 3, y + (rot > 0 ? 1 : 0), seed[lit]); rect(x, y + 2, 3, 1, bread[1]);
      }
    }, 0);
    // きらり
    [[48, 80, 0], [112, 74, 0.33], [104, 124, 0.66], [56, 120, 0.5]].forEach(([x, y, ph]) => {
      const k = frac(t / 48 + ph);
      if (k < 0.3) star(x, y, 7 * Math.sin(k / 0.3 * Math.PI), seed[3], bread[3]);
    });
    steam(50, 60, 50, t, 0, 4); steam(82, 54, 50, t, 0.4, 5); steam(114, 60, 50, t, 0.72, 4);
    steam(68, 54, 40, t, 0.6, 3); steam(98, 54, 40, t, 0.15, 3);
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return food_turkish_simit_ring_hi;
},
function(){
const hockey_goal_horn_light_hi = (() => {
  // 得点時に赤く回るホッケーのゴール灯　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const red = R("2e0208 56060e 860c16 bc161c e82c24 ff5a3c ff9a6c ffe0c0 ffffff");
    const steel = R("20233a 3a3f5a 5a617c 838ba4 adb5c8 d6dce8 ffffff");
    const gold = R("7a4a10 b47c1c e0ac30 ffd860 fff6b4");
    const spin = t / 24 * TAU;
    // 放射する赤い光
    part(() => {
      for (const off of [0, Math.PI]) {
        const a = spin + off, c = Math.cos(a), depth = Math.sin(a);
        if (Math.abs(c) < 0.25) continue;
        const s = Math.sign(c), len = 10 + Math.abs(c) * 14;
        for (let i = -1; i <= 1; i++) {
          const x0 = 82 + s * 46, y0 = 56 + i * 14;
          poly([[x0, y0 - 2], [x0 + s * len, y0 + i * len * 0.5 - 4], [x0 + s * len, y0 + i * len * 0.5 + 4], [x0, y0 + 2]],
            (x, y) => Math.abs(x - x0) > len * 0.65 && (x + y) & 1 ? 0 : red[depth > 0 ? 5 : 4]);
        }
      }
    }, red[2]);
    // ドーム
    part(() => {
      const top = bez([46, 90], [44, 2], [120, 2], [118, 90], 40);
      poly(top, (x, y) => {
        const u = (x - 82) / 37, v = (y - 58) / 36;
        const z = Math.sqrt(Math.max(0, 1 - u * u - Math.min(0, v) ** 2 * 0.8));
        let l = 0.14 + Math.max(0, -0.35 * u - 0.3 * v + 0.6 * z) * 0.45;
        // 回転する反射光
        for (const off of [0, Math.PI]) {
          const a = spin + off;
          if (Math.sin(a) < -0.25) continue;
          const bx = 82 + Math.cos(a) * 30;
          const d = Math.hypot((x - bx) / 17, (y - 62) / 26);
          if (d < 1) l += (1 - d) * 0.85 * (0.5 + 0.5 * Math.max(0, Math.sin(a)));
        }
        if (Math.abs(u) > 0.86) l += 0.08;
        return pick(red, l, x, y, 0.6);
      });
      path(bez([54, 74], [52, 30], [66, 22], [74, 21], 20), red[6], 3);
      oval(62, 34, 2.5, 4, red[8]);
    }, red[0]);
    // 保護格子
    part(() => {
      const bar = p => { path(p, steel[3], 3); path(p.map(q => [q[0] - 1, q[1] - 1]), steel[5]); };
      bar(bez([43, 90], [41, -3], [123, -3], [121, 90], 50));
      bar(bez([62, 90], [56, 4], [78, 14], [82, 18], 40));
      bar(bez([102, 90], [108, 4], [86, 14], [82, 18], 40));
      bar([[82, 16], [82, 90]]);
      bar(bez([45, 52], [62, 62], [102, 62], [119, 52], 30));
      bar(bez([48, 36], [66, 44], [98, 44], [116, 36], 30));
      bar(bez([44, 72], [62, 82], [102, 82], [120, 72], 30));
    }, steel[0]);
    part(() => oval(82, 14, 7, 5, ball(80, 12, 9, 7, steel)), steel[0]);
    // 台座
    still("base", () => {
      rect(34, 88, 97, 13, cyl(34, 131, steel, TX.brush));
      rect(34, 88, 97, 2, steel[6]); rect(34, 99, 97, 2, steel[1]);
      for (let x = 42; x < 126; x += 13) { rect(x, 92, 5, 5, gold[2]); rect(x, 92, 2, 2, gold[4]); rect(x + 3, 95, 2, 2, gold[0]); }
      rect(66, 101, 33, 18, cyl(66, 99, steel));
      for (let y = 105; y < 118; y += 4) rect(68, y, 29, 1, steel[1]);
    }, steel[0]);
    // ホーン
    const puff = t % 12 < 6 ? 1 : 0;
    part(() => {
      poly([[70, 116], [94, 116], [112 + puff, 142], [52 - puff, 142]], cyl(52, 112, steel, TX.brush));
      oval(82, 142, 31 + puff, 10, cyl(50, 114, steel));
      oval(82, 142, 25 + puff, 7, steel[0]);
      oval(82, 144, 17, 4, steel[1]);
      ring(82, 142, 28 + puff, 8.5, 1, steel[6]);
      rect(68, 118, 29, 4, cyl(68, 97, gold));
    }, steel[0]);
    // 音の線
    for (let i = 0; i < 3; i++) {
      const k = frac(t / 24 + i / 3), r = 36 + k * 30;
      if (k > 0.92) continue;
      for (const s of [-1, 1]) part(() => {
        const p = [];
        for (let j = -6; j <= 6; j++) { const a = j * 0.06; p.push([82 + s * Math.cos(a) * r, 126 + Math.sin(a) * r * 0.9]); }
        path(p, k < 0.5 ? rgb("#ffffff") : rgb("#c4cadc"), k < 0.6 ? 2 : 1);
      }, steel[2]);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hockey_goal_horn_light_hi;
},
function(){
const medieval_chaperon_hood_hi = (() => {
  // 垂れ尾が優雅な中世の深紅頭巾フード　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const red = R("24040e 460818 6c1020 941a28 be2a30 de4438 f46c50 ff9c74");
    const gold = R("6a3c0c a46c18 d69c28 f8cc48 fff09a");
    const wv = (y, x) => sn(t, 1, -(y * 0.055)) * Math.max(0, (y - 56) / 90) * 9;
    // 垂れ尾布
    part(() => {
      const L = [], Rr = [];
      for (let y = 46; y <= 144; y += 4) {
        const k = (y - 46) / 98, o = wv(y);
        L.push([104 + k * 10 - Math.sin(k * 3) * 6 + o, y]);
        Rr.push([138 + Math.sin(k * 2.6) * 9 - k * 6 + o, y + 2]);
      }
      const o = wv(150);
      const p = L.concat([[111 + o, 154], [118 + o, 146], [124 + o, 155], [130 + o, 147], [137 + o, 152]], Rr.slice().reverse());
      poly(p, (x, y) => {
        const off = wv(y), u = x - off - 122 - (y - 46) * 0.04;
        const fold = Math.sin(u * 0.27 + Math.sin(y * 0.045) * 2 - t / 48 * TAU) * 0.22;
        return pick(red, 0.48 + fold - (y - 46) * 0.0014 + TX.weave(x, y), x, y);
      });
      path(L, red[6], 2);
      path(Rr.map(q => [q[0] - 4, q[1]]), gold[2], 2);
    }, red[0]);
    // 肩ケープ
    part(() => {
      const hem = [];
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const x = 22 + i * 10.6, y = 116 + Math.sin(i / n * Math.PI) * 16 + sn(t, 1, i * 0.7) * 1.5;
        hem.push([x, y]);
        if (i < n) hem.push([x + 5.3, y + 14 + sn(t, 1, i * 0.7 + 0.4) * 2]);
      }
      poly([[40, 66], [112, 66]].concat(hem.slice().reverse()), (x, y) => {
        const fold = Math.sin((x - 74) * 0.2 / (1 + (y - 66) * 0.012)) * 0.2;
        return pick(red, 0.56 + fold - (x - 74) * 0.003 - (y - 66) * 0.002 + TX.weave(x, y), x, y);
      });
      path(hem.map(q => [q[0], q[1] - 5]), gold[2], 2);
      path(hem.map(q => [q[0], q[1] - 7]), gold[4]);
    }, red[0]);
    // 顔の開口部
    still("open", () => {
      oval(66, 84, 25, 30, grad(52, 60, 82, 110, red, 0.02, 0.3));
      ring(66, 84, 29, 34, 6, grad(40, 50, 94, 120, red, 0.85, 0.3, TX.weave));
      ring(66, 84, 30, 35, 1, gold[2]);
      ring(66, 84, 23, 28, 1, red[5]);
    }, red[0]);
    // 巻き輪
    still("roll", () => {
      for (let y = 8; y <= 90; y++) for (let x = 14; x <= 150; x++) {
        const u = (x - 78) / 50, v = (y - 45) / 23;
        const r = Math.hypot(u, v), a = Math.atan2(v, u);
        const d = (r - 0.95) * 36;
        const half = 17;
        if (Math.abs(d) > half) continue;
        const q = d / half, z = Math.sqrt(1 - q * q);
        const s = Math.sin(a * 8 + q * 2.2);
        let l = 0.14 + Math.max(0, -0.4 * q * Math.cos(a) - 0.6 * q * Math.sin(a) + 0.6 * z) * 0.74 + TX.weave(x, y);
        if (Math.abs(s) < 0.17) l -= 0.22;
        else if (s > 0.8) l += 0.1;
        px(x, y, pick(red, l, x, y, 0.6));
      }
    }, red[0]);
    still("crown", () => {
      oval(78, 41, 25, 9, ball(72, 34, 34, 18, red, TX.weave));
      path(bez([58, 40], [68, 34], [86, 46], [100, 38]), red[1], 2);
    }, red[0]);
    // 金の留め飾り
    part(() => {
      oval(48, 60, 9, 9, ball(45, 57, 12, 12, gold));
      ring(48, 60, 6, 6, 1, gold[1]);
      oval(48, 60, 3.5, 3.5, ball(47, 59, 5, 5, R("0e2a70 1c54b8 3c90ec a8e4ff")));
    }, gold[0]);
    const g = frac(t / 48);
    if (g < 0.3) star(45, 57, 8 * Math.sin(g / 0.3 * Math.PI), gold[4], gold[1]);
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return medieval_chaperon_hood_hi;
},
function(){
const russian_mors_berry_cup_hi = (() => {
  // 深い赤のベリーが沈む冷たいモルス杯　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const juice = R("2e0214 56061e 840c2a b21436 da2444 f44c60 ff8890");
    const glass = R("4e6a92 7a9abc a8c6de d2e8f4 f0fbff ffffff");
    const berry = R("3c0410 6e0a18 a8121e dc2424 ff5038 ff9878");
    const wave = x => 58 + Math.sin(x * 0.09 - t / 48 * TAU) * 2.5 + sn(t, 2) * (x - 72) * 0.02;
    const wall = y => y < 104 ? 33 + (y - 28) * 0.02 : 34.5 + (y - 104) * (y - 104) * 0.009 + (y - 104) * 0.1;
    still("mat", () => {
      oval(74, 142, 54, 12, grad(20, 130, 128, 154, R("6a3c14 9a6226 c8903c eabc64 fce098"), 0.95, 0.2, TX.wood));
      ring(74, 141, 46, 9, 1, rgb("#8a5620"));
    }, rgb("#3c200a"));
    // 取っ手
    still("handle", () => {
      const p = bez([104, 58], [152, 48], [146, 118], [100, 116], 40);
      path(p, glass[2], 10);
      path(p.map(q => [q[0] - 2, q[1] - 2]), glass[5], 2);
      path(p.map(q => [q[0] + 2, q[1] + 2]), glass[1], 2);
    }, glass[0]);
    // ガラス本体
    part(() => {
      for (let y = 30; y <= 140; y++) {
        const half = 74 - wall(y);
        const h = y > 134 ? 74 - wall(y) - (y - 134) * 2.4 : half;
        for (let x = Math.round(74 - h); x <= 74 + h; x++) {
          const u = (x - 74) / h;
          if (y >= wave(x) && y < 132 && Math.abs(u) < 0.91) {
            let l = 0.28 + Math.max(0, Math.cos((u + 0.3) * 1.4)) * 0.45 - (y - 90) * 0.002 + (noise(x * 0.08, y * 0.08 + t * 0) - 0.5) * 0.12;
            if (y < wave(x) + 3) l = 0.93;
            else if (y < wave(x) + 7) l += 0.14;
            px(x, y, pick(juice, l, x, y));
          } else {
            let l = 0.72 - u * 0.2;
            if (Math.abs(u) > 0.91) l = u < 0 ? 0.92 : 0.3;
            if (y >= 132) l = 0.4 + Math.cos(u * 4) * 0.22;
            px(x, y, pick(glass, l, x, y));
          }
        }
      }
    }, glass[0]);
    // 沈むクランベリー
    const spots = [[50, 122], [66, 124], [82, 123], [96, 121], [58, 113], [75, 112], [90, 112], [99, 107], [66, 102], [48, 110], [84, 101]];
    spots.forEach(([x, y], i) => {
      const dy = i > 7 ? sn(t, 1, i) * 2.5 : sn(t, 2, i) * 0.6;
      part(() => {
        oval(x, y + dy, 7.5, 7, ball(x - 1, y + dy - 1, 9, 8.5, berry));
        oval(x - 3, y - 3 + dy, 1.5, 1.2, rgb("#ffe0d8"));
        px(x + 2, y - 3 + dy, berry[0]); px(x + 3, y - 4 + dy, berry[0]);
      }, berry[0]);
    });
    // 氷
    for (const [x, y, a] of [[58, 60, -0.35], [89, 62, 0.4]]) {
      const bob = sn(t, 2, x) * 2.5, c = Math.cos(a + sn(t, 1, y) * 0.1), s = Math.sin(a + sn(t, 1, y) * 0.1);
      const pt = (u, v) => [x + u * c - v * s, y + bob + u * s + v * c];
      part(() => {
        const q = [pt(-13, -12), pt(12, -13), pt(14, 11), pt(-12, 13)];
        poly(q, (a2, b2) => {
          const under = b2 > wave(a2) + 1;
          if (under) return (a2 + b2) & 1 ? juice[5] : rgb("#ff9cac");
          return pick(glass, 0.9 - (b2 - y - bob + 12) * 0.012 - (a2 - x) * 0.008, a2, b2);
        });
        path([pt(-10, -9), pt(8, -10)], glass[5], 2);
        path([pt(-10, -9), pt(-9, 6)], glass[5], 2);
        path([pt(-4, 2), pt(8, -1), pt(9, 7)], under => glass[3]);
      }, rgb("#7a2a4a"));
    }
    // 飲み口と反射
    part(() => {
      ring(74, 30, 41.5, 6, 2, grad(32, 26, 116, 36, glass, 1, 0.45));
      line(40, 40, 41, 96, glass[5], 3);
      line(40, 104, 44, 118, glass[5], 2);
      line(107, 66, 107, 96, glass[4], 2);
    }, 0);
    // ミントの葉
    for (const [x, y, x2, y2] of [[48, 28, 22, 16], [50, 28, 46, 8]]) {
      const sw = sn(t, 1, x) * 1.5;
      part(() => {
        const mx = (x + x2) / 2, my = (y + y2) / 2, nx = (y2 - y) * 0.4, ny = (x - x2) * 0.4;
        const leaf = R("1c4a20 2e742c 4aa238 74c848 aee870");
        poly([[x, y], [mx + nx, my + ny], [x2 + sw, y2], [mx - nx, my - ny]], grad(x2, y2, x, y, leaf, 0.95, 0.35, TX.grain));
        line(x, y, x2 + sw, y2, leaf[4]);
      }, rgb("#10300e"));
    }
    // 水滴
    for (let i = 0; i < 9; i++) {
      const k = frac(t / 48 + i * 0.111), x = 46 + (i * 23) % 58, y = 50 + (i * 31) % 50 + (i < 4 ? k * 24 : 0);
      part(() => { rect(x, y, 2, 3, glass[3]); px(x, y, glass[5]); px(x + 1, y + 3, glass[1]); }, 0);
    }
    for (const [x, y, ph] of [[37, 56, 0], [112, 44, 0.4], [102, 92, 0.7]]) {
      const k = frac(t / 48 + ph);
      if (k < 0.3) star(x, y, 7 * Math.sin(k / 0.3 * Math.PI), glass[5], glass[1]);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return russian_mors_berry_cup_hi;
},
function(){
const toy_pretend_postbox_hi = (() => {
  // 木製手紙が揃うおままごと郵便箱　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const red = R("40060e 6c0e14 9c161a cc2a22 ee4830 ff7450 ffaa80");
    const paper = R("a89070 ccb894 e8dcc0 f8f2e2 ffffff");
    const gold = R("7a4a10 b47c1c e0ac30 ffd860 fff6b4");
    const wood = R("5a3418 86542a b47c40 d8a45c f0c884");
    const heart = (x, y, c, d) => {
      rect(x - 3, y - 2, 3, 3, c); rect(x + 1, y - 2, 3, 3, c); rect(x - 4, y - 1, 9, 2, c);
      rect(x - 3, y + 1, 7, 1, c); rect(x - 2, y + 2, 5, 1, c); rect(x - 1, y + 3, 3, 1, c); px(x, y + 4, c);
      px(x - 2, y - 1, d);
    };
    const envelope = (x, y, w, h) => {
      rect(x, y, w, h, grad(x, y, x + w, y + h, paper, 0.95, 0.55, TX.wood));
      path([[x + 1, y + 1], [x + w / 2, y + h * 0.56], [x + w - 2, y + 1]], paper[0]);
      path([[x + 1, y + h - 2], [x + w * 0.34, y + h * 0.45]], paper[1]);
      path([[x + w - 2, y + h - 2], [x + w * 0.66, y + h * 0.45]], paper[1]);
      rect(x, y + h - 2, w, 2, paper[1]);
      heart(Math.round(x + w / 2), Math.round(y + h * 0.54), red[3], red[6]);
    };
    still("post", () => {
      rect(50, 128, 64, 10, cyl(50, 114, wood, TX.woodV));
      rect(42, 136, 80, 9, cyl(42, 122, wood, TX.wood));
      rect(44, 48, 76, 82, cyl(44, 120, red, TX.woodV));
      for (const x of [56, 108]) line(x, 52, x, 126, red[1]);
      // 丸屋根
      const dome = bez([36, 50], [40, 4], [124, 4], [128, 50], 40);
      poly(dome, ball(78, 48, 52, 40, red, TX.wood));
      rect(36, 46, 93, 8, cyl(36, 128, red));
      rect(36, 46, 93, 2, red[6]); rect(36, 53, 93, 2, red[1]);
      path(bez([48, 40], [54, 22], [70, 17], [78, 17], 16), red[6], 2);
    }, rgb("#2e040a"));
    still("trim", () => {
      oval(82, 13, 6, 6, ball(80, 11, 8, 8, gold));
      rect(78, 17, 9, 4, gold[2]);
      rect(58, 63, 48, 15, cyl(58, 106, gold, TX.brush));
      rect(62, 67, 40, 7, rgb("#240408"));
      rect(64, 86, 36, 30, grad(64, 86, 100, 116, gold, 0.9, 0.4));
      rect(68, 90, 28, 22, rgb("#fff4d8"));
      heart(82, 99, red[3], red[6]);
      rect(74, 107, 16, 2, gold[1]);
      for (const [x, y] of [[50, 58], [114, 58], [50, 122], [114, 122]]) { oval(x, y, 2.5, 2.5, gold[3]); px(x - 1, y - 1, gold[4]); }
    }, red[0]);
    // 旗
    const wag = t > 24 && t < 42 ? Math.sin((t - 24) / 6 * Math.PI) * 0.3 : 0;
    part(() => {
      const x0 = 121, y0 = 80, a = -Math.PI / 2 + 0.35 + wag;
      const x = x0 + Math.cos(a) * 36, y = y0 + Math.sin(a) * 36;
      line(x0, y0, x, y, wood[2], 3);
      const nx = -Math.sin(a), ny = Math.cos(a);
      poly([[x, y], [x + nx * 16, y + ny * 16], [x + nx * 16 - Math.cos(a) * 15, y + ny * 16 - Math.sin(a) * 15], [x - Math.cos(a) * 15, y - Math.sin(a) * 15]], grad(x, y - 4, x + 18, y + 14, gold, 0.95, 0.4));
      oval(x0, y0, 4, 4, ball(x0 - 1, y0 - 1, 5, 5, gold));
    }, rgb("#4a2a08"));
    // 投函される封筒
    const k = t < 26 ? t / 26 : -1;
    if (k >= 0) {
      const e = k * k * (3 - 2 * k);
      const w = 30, h = 20, x = 67, y = 32 + e * 39;
      part(() => {
        envelope(x, y, w, h);
        for (let j = Math.max(Math.round(y), 71); j < y + h + 2; j++) for (let i = x - 2; i < x + w + 2; i++) if (i >= 0) temp[j * N + i] = 0;
      }, rgb("#4a2a20"));
    } else if (t < 34) {
      for (const [x, y] of [[55, 62], [110, 62], [82, 56]]) star(x, y, 7 * Math.sin((t - 25) / 10 * Math.PI), gold[4], gold[1]);
    } else {
      const u = (t - 34) / 14, y = 32 - (1 - u) * 14;
      if (u > 0.15) part(() => envelope(67, y, 30, 20), rgb("#4a2a20"));
    }
    // 手前の手紙3枚
    [[12, 126, 40, 25], [62, 130, 40, 23], [112, 125, 40, 25]].forEach(([x, y, w, h], i) => {
      const hop = Math.max(0, Math.sin((t - 30 - i * 4) / 8 * Math.PI)) * ((t - 30 - i * 4) >= 0 && (t - 30 - i * 4) < 8 ? 4 : 0);
      part(() => envelope(x, y - hop, w, h), rgb("#4a2a20"));
    });
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return toy_pretend_postbox_hi;
},
function(){
const porcelain_bird_trinket_box_hi = (() => {
  // 小鳥が蓋に乗る白磁と金縁の小物入れ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const china = R("5e5c86 8886ac b2b2cc d8d8e8 efeff8 ffffff");
    const gold = R("5a2e08 8e540e c4861c eeb630 ffdc60 fff6b0 ffffff");
    const blue = R("0c1c5c 16368e 2260c4 3890ec 66bcff b4e2ff");
    const u = t < 10 || t > 40 ? 0 : t < 18 ? (t - 10) / 8 : t > 32 ? (40 - t) / 8 : 1;
    const lift = Math.round(u * u * (3 - 2 * u) * 17);
    // 足と本体
    for (const x of [44, 82, 120]) part(() => oval(x, x === 82 ? 147 : 144, 8, 7, ball(x - 2, 142, 10, 9, gold)), gold[0]);
    still("box", () => {
      const l = bez([22, 100], [24, 132], [44, 146], [82, 146]), r = bez([82, 146], [120, 146], [140, 132], [142, 100]);
      poly(l.concat(r), ball(76, 96, 68, 54, china, TX.grain));
      // 金彩の唐草
      for (const s of [-1, 1]) {
        path(bez([82, 126], [82 + s * 16, 112], [82 + s * 34, 140], [82 + s * 50, 118], 30), gold[2], 2);
        path(bez([82 + s * 34, 127], [82 + s * 36, 115], [82 + s * 46, 112], [82 + s * 44, 120], 14), gold[2]);
        for (const [dx, dy] of [[18, 119], [30, 134], [50, 110]]) { oval(82 + s * dx, dy, 3, 3, R("c2507c ee80a4 ffc0d4")[1]); px(82 + s * dx - 1, dy - 1, rgb("#fff0f4")); }
      }
      oval(82, 125, 7, 8, ball(79, 121, 10, 11, blue)); ring(82, 125, 9, 10, 2, gold[3]); oval(79, 122, 2, 2, blue[5]);
    }, rgb("#32305c"));
    // 口と中の光
    part(() => {
      oval(82, 99, 62, 15, grad(30, 84, 134, 114, gold, 0.85, 0.3));
      oval(82, 99, 55, 11, gold[0]);
      if (lift > 1) oval(82, 101, 50, 8, (x, y) => pick(gold, 0.98 - Math.hypot((x - 82) / 62, (y - 103) / 12) * 0.5, x, y));
    }, gold[0]);
    if (lift > 3) for (let i = 0; i < 7; i++) {
      const x = 40 + i * 14, h = lift * (0.7 + 0.5 * Math.abs(Math.sin(i * 2 + t * 0.5)));
      for (let k = 0; k < h; k++) rect(x + (k >> 2) * (i - 3) * 0.4, 97 - k, 3, 1, gold[k < h * 0.5 ? 5 : 4]);
    }
    // 蓋
    const Y = -lift;
    part(() => {
      const top = bez([22, 94 + Y], [28, 66 + Y], [136, 66 + Y], [142, 94 + Y], 40);
      poly(top.concat(bez([142, 94 + Y], [126, 108 + Y], [38, 108 + Y], [22, 94 + Y], 40)), ball(74, 96 + Y, 72, 34, china, TX.grain));
      path(bez([24, 95 + Y], [40, 109 + Y], [124, 109 + Y], [140, 95 + Y], 40), gold[3], 4);
      path(bez([24, 94 + Y], [40, 107 + Y], [124, 107 + Y], [140, 94 + Y], 40), gold[5]);
      path(bez([36, 90 + Y], [48, 74 + Y], [116, 74 + Y], [128, 90 + Y], 30), gold[2]);
      for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; oval(82 - Math.cos(a) * 46, 90 + Y + Math.sin(a) * 8, 1.5, 1.5, gold[3]); }
      oval(50, 85 + Y, 9, 3, china[5]);
      oval(82, 74 + Y, 20, 5, grad(62, 70 + Y, 102, 80 + Y, gold, 0.95, 0.35));
    }, rgb("#32305c"));
    // 青い小鳥
    const tail = sn(t, 2) * 2 + (lift > 2 ? -3 : 0);
    const by = Y + (t >= 42 && t < 46 ? -2 : 0);
    part(() => {
      poly([[92, 56 + by], [126, 34 + by + tail], [132, 42 + by + tail], [124, 46 + by + tail], [128, 52 + by + tail], [96, 66 + by]], grad(94, 62, 130, 40, blue, 0.7, 0.3, TX.fur));
      line(98, 60 + by, 124, 43 + by + tail, blue[4]);
    }, blue[0]);
    part(() => {
      oval(82, 57 + by, 20, 16, ball(76, 52 + by, 25, 21, blue, TX.fur));
    }, blue[0]);
    part(() => oval(75, 63 + by, 12, 9, ball(72, 60 + by, 16, 13, china, TX.fur)), 0);
    part(() => oval(70, 40 + by, 15, 14, ball(66, 36 + by, 19, 18, blue, TX.fur)), blue[0]);
    part(() => oval(65, 46 + by, 8, 5, ball(63, 44 + by, 11, 8, china)), 0);
    part(() => {
      const flap = lift > 8 ? Math.round(sn(t, 8) * 7) : 0;
      const w = bez([78, 52 + by], [88, 40 + by - flap], [106, 52 + by - flap], [110, 64 + by - flap], 18).concat(bez([110, 64 + by - flap], [98, 68 + by], [84, 68 + by], [78, 52 + by], 18));
      poly(w, grad(78, 46, 108, 68, blue, 0.85, 0.2, TX.fur));
      for (let i = 0; i < 3; i++) path(bez([84 + i * 3, 56 + i * 3 + by], [94, 56 + i * 3 + by - flap * 0.5], [102, 60 + i * 2 + by - flap], [108, 63 + by - flap + i], 10), blue[4]);
    }, blue[0]);
    part(() => {
      poly([[57, 39 + by], [44, 43 + by], [57, 47 + by]], gold[3]);
      line(46, 43 + by, 57, 43 + by, gold[1]);
    }, gold[0]);
    part(() => {
      if (t >= 36 && t < 39) line(61, 39 + by, 67, 39 + by, blue[0], 2);
      else { oval(64, 38 + by, 3, 3.5, rgb("#0a0a20")); rect(62, 36 + by, 2, 2, rgb("#ffffff")); }
      rect(68, 45 + by, 4, 2, rgb("#ff90b0"));
    }, 0);
    for (const x of [75, 87]) part(() => { line(x, 71 + by, x, 76 + by, gold[2], 2); line(x - 4, 76 + by, x + 3, 76 + by, gold[2]); }, gold[0]);
    for (const [x, y, ph] of [[30, 56, 0], [142, 70, 0.33], [40, 30, 0.66], [130, 22, 0.5]]) {
      const k = frac(t / 48 + ph);
      if (k < 0.35) star(x, y, 8 * Math.sin(k / 0.35 * Math.PI), gold[5], gold[2]);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return porcelain_bird_trinket_box_hi;
},
function(){
const raw_flax_linen_sheaf_hi = (() => {
  // 黄金色に干された亜麻の長い繊維束　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const flax = R("4a2a0a 70440e 9a6616 c28c24 e0b03c f4d066 ffe998 fff8d0");
    const twine = R("3c1a0c 6a3418 96542a c07c44 e0a86c");
    const cx = 82, cy = 82;
    // 繊維の束。上下の先端ほど風になびく
    const strand = (i, n, back) => {
      const u = i / (n - 1) * 2 - 1, h = hash(i, back ? 3 : 8), h2 = hash(i, back ? 5 : 13);
      const wind = (k, amp) => Math.sin(t / 48 * TAU - k * 3 + u * 1.3 + h * 1.5) * amp * k * k + k * k * 5;
      const pts = [];
      for (let s = 0; s <= 40; s++) {
        const q = s / 40;
        const y = 14 + h2 * 16 + q * (134 - h2 * 16 + h * 5);
        const d = (y - cy) / 66;
        let spread = 9 + Math.pow(Math.abs(d), 1.4) * (d < 0 ? 46 : 40);
        const twist = Math.exp(-d * d * 14) * Math.sin(u * 2 + d * 7) * 7;
        const k = d < 0 ? Math.min(1, -d) : Math.min(1, d) * 0.55;
        pts.push([cx + u * spread + twist + wind(k, 6) + Math.sin(q * 9 + h * 9) * 1.2, y]);
      }
      const base = (back ? 0.32 : 0.58) - u * 0.16;
      for (let s = 1; s <= 40; s++) {
        const l = base + Math.sin(s * 0.21 + h * 6) * 0.18 + (h2 - 0.5) * 0.24;
        const c = pick(flax, l, i, s, 0.4);
        line(pts[s - 1][0], pts[s - 1][1], pts[s][0], pts[s][1], c, s > 4 && s < 37 ? 2 : 1);
        if (!back && h > 0.6 && s > 5 && s < 36) px(pts[s][0] - 1, pts[s][1], flax[6]);
      }
    };
    part(() => { for (let i = 0; i < 26; i++) strand(i, 26, true); }, flax[0]);
    for (let g = 0; g < 7; g++) part(() => { for (let i = g * 3; i < g * 3 + 3; i++) strand(i, 21, false); }, flax[1]);
    // 中央の結び紐
    part(() => {
      for (let j = 0; j < 4; j++) {
        const y = 74 + j * 5.5;
        const p = bez([cx - 15, y - 1], [cx - 6, y + 6], [cx + 6, y + 7], [cx + 16, y - 3], 24);
        for (const q of p) rect(q[0], q[1], 2, 5, twine[1]);
        for (let i = 0; i < p.length; i++) rect(p[i][0], p[i][1] + 1, 2, 3, twine[(i >> 1) % 2 ? 3 : 2]);
        path(p.map(q => [q[0], q[1] + 1]).slice(3, 14), twine[4]);
      }
    }, twine[0]);
    part(() => {
      const s = sn(t) * 3;
      const a = bez([cx + 10, 92], [cx + 26, 96], [cx + 24 + s, 110], [cx + 34 + s, 120], 20);
      const b = bez([cx + 8, 94], [cx + 14, 106], [cx + 10 + s, 114], [cx + 16 + s, 128], 20);
      for (const p of [a, b]) { path(p, twine[2], 4); path(p.map(q => [q[0] - 1, q[1] - 1]), twine[4]); const e = p[20]; for (let k = -2; k <= 2; k++) line(e[0], e[1], e[0] + k * 2, e[1] + 7, twine[3]); }
      oval(cx + 11, 92, 7, 6, ball(cx + 9, 90, 9, 8, twine, TX.weave));
    }, twine[0]);
    // そよ風と舞う繊維
    for (let i = 0; i < 5; i++) {
      const k = frac(t / 48 + i * 0.2), x = 96 + k * 46, y = 26 + i * 25 + Math.sin(k * TAU + i) * 6;
      if (k > 0.1 && k < 0.85) part(() => path([[x, y], [x + 4, y - 1], [x + 9, y + 1]], flax[5]), flax[2]);
    }
    for (const [x, y, ph] of [[58, 40, 0], [104, 62, 0.4], [70, 122, 0.7]]) {
      const k = frac(t / 48 + ph);
      if (k < 0.3) star(x, y, 6 * Math.sin(k / 0.3 * Math.PI), flax[7], flax[2]);
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_flax_linen_sheaf_hi;
},
function(){
const chinese_bianzhong_bells_hi = (() => {
  // 朱塗り木枠に青銅鐘が並ぶ古代の編鐘　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const red = R("2c0408 520a10 80141a ae2020 d63a28 f26a44 ffa070");
    const gold = R("5a300a 8a540e c0861c ecb630 ffdc62 fff4ae");
    const bronze = R("0e2420 183e34 265c4a 3a7c60 569c78 7cbc94 b4dcb4");
    const patina = [rgb("#4ab0a0"), rgb("#88d8c0")];
    still("frame", () => {
      for (const x of [20, 135]) {
        rect(x, 24, 10, 115, cyl(x, x + 10, red, TX.woodV));
        rect(x - 1, 46, 12, 4, cyl(x - 1, x + 11, gold)); rect(x - 1, 112, 12, 4, cyl(x - 1, x + 11, gold));
        poly([[x - 7, 148], [x - 4, 138], [x + 14, 138], [x + 17, 148]], grad(x - 7, 138, x + 17, 148, red, 0.8, 0.2));
        rect(x - 4, 137, 18, 3, gold[3]);
      }
      for (const y of [30, 88]) {
        rect(14, y, 137, 11, cylH(y, y + 11, red, TX.wood));
        rect(14, y + 1, 137, 1, gold[4]); rect(14, y + 9, 137, 1, gold[1]);
        for (let x = 36; x < 130; x += 16) path([[x, y + 5], [x + 3, y + 3], [x + 6, y + 5], [x + 9, y + 7], [x + 12, y + 5]], gold[3]);
      }
      rect(28, 135, 108, 5, cylH(135, 140, red));
    }, rgb("#1c0204"));
    // 龍の頭飾り
    for (const s of [-1, 1]) still("dragon" + s, () => {
      const X = v => 82 + s * (v - 5);
      const neck = bez([X(48), 34], [X(56), 18], [X(64), 28], [X(62), 16], 20);
      path(neck, gold[2], 8); path(neck.map(q => [q[0] - 1, q[1] - 2]), gold[4], 2);
      oval(X(62), 17, 9, 7, ball(X(62) - 2, 14, 12, 10, gold));
      poly([[X(68), 16], [X(76), 14], [X(75), 19], [X(68), 21]], gold[3]);
      line(X(69), 23, X(75), 23, gold[2], 2);
      line(X(60), 12, X(54), 8, gold[4], 2); line(X(64), 11, X(62), 8, gold[3], 2);
      rect(X(64) - 1, 14, 3, 3, rgb("#3a0808")); px(X(64), 14, rgb("#ffffff"));
      for (const [dx, dy] of [[50, 26], [56, 22], [46, 29]]) line(X(dx), dy, X(dx - 3), dy - 6, gold[3], 2);
    }, gold[0]);
    part(() => {
      oval(82, 24, 9, 7, ball(79, 21, 12, 10, gold));
      oval(82, 24, 3, 3, rgb("#c02828")); px(81, 23, rgb("#ffc0b0"));
    }, gold[0]);
    // 鐘（上段3・下段3、大きさ違い）
    const bells = [[46, 41, 0.72], [82, 41, 0.8], [118, 41, 0.9], [46, 99, 0.95], [82, 99, 1.02], [118, 99, 1.08]];
    const hit = Math.floor(t / 8);
    bells.forEach(([x0, y0, s], i) => {
      const age = ((t - i * 8) + 48) % 48;
      const a = age < 16 ? Math.sin(age / 16 * TAU * 1.5) * 0.17 * (1 - age / 16) : 0;
      const w = 14 * s, h = 30 * s;
      const pt = (u, v) => [x0 + u * Math.cos(a) - v * Math.sin(a), y0 + u * Math.sin(a) + v * Math.cos(a)];
      part(() => {
        line(x0, y0, ...pt(0, 8), gold[2], 2);
        ring(...pt(0, 7), 4, 4, 2, gold[3]);
      }, gold[0]);
      part(() => {
        const q = [pt(-w * 0.72, 10), pt(w * 0.72, 10), pt(w * 0.86, 10 + h * 0.5), pt(w * 1.08, 10 + h), pt(w * 0.5, 10 + h - 4), pt(0, 10 + h - 5), pt(-w * 0.5, 10 + h - 4), pt(-w * 1.08, 10 + h), pt(-w * 0.86, 10 + h * 0.5)];
        poly(q, (x, y) => {
          const dx = x - x0 + (y - y0) * a, u = dx / (w * 1.1);
          let l = 0.16 + Math.max(0, Math.cos((u + 0.4) * 1.3)) * 0.66 + (noise(x * 0.22, y * 0.22) - 0.5) * 0.24;
          if (u > 0.8) l += 0.14;
          if (noise(x * 0.17 + 9, y * 0.17) > 0.73) return patina[u < 0 ? 1 : 0];
          return pick(bronze, l, x, y);
        });
        path([pt(-w * 0.74, 14), pt(w * 0.74, 14)], gold[3], 2);
        path([pt(-w * 0.92, 10 + h * 0.66), pt(w * 0.92, 10 + h * 0.66)], gold[2], 2);
        for (let r = 0; r < 2; r++) for (let k = -2; k <= 2; k++) {
          const p = pt(k * w * 0.3, 19 + r * 5 * s);
          rect(p[0] - 1, p[1] - 1, 2, 2, gold[k < 0 ? 4 : 2]); px(p[0], p[1] + 1, bronze[0]);
        }
        const m = pt(0, 10 + h * 0.8); oval(m[0], m[1], 3 * s, 2.5 * s, age < 8 ? gold[5] : gold[2]);
      }, bronze[0]);
      // 金の音の輪
      if (age > 0 && age < 14) {
        const c = pt(0, 10 + h * 0.6), r = w + 3 + age * 0.8;
        part(() => {
          for (let k = 0; k < 64; k++) {
            const q = k / 64 * TAU;
            if (Math.abs(Math.sin(q)) > 0.72 || (age > 9 && k & 1)) continue;
            rect(c[0] + Math.cos(q) * r, c[1] + Math.sin(q) * r * 0.8, 2, 2, gold[age < 7 ? 5 : 4]);
          }
        }, gold[1]);
      }
    });
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return chinese_bianzhong_bells_hi;
},
function(){
const rattlesnake_tail_rattle_hi = (() => {
  // 節が震えて鳴るガラガラヘビの尾　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const ivory = R("3c2416 644022 906630 b89048 d6b86c ecd898 fbf0c4 ffffff");
    const hide = R("1e1208 3c2610 5e3e1a 84602a aa8440 cca864 e8cc90");
    const dia = R("120a06 2a1a0c 46300e 604418");
    const shake = [0, 2, 0, -2][t % 4] * (t < 36 ? 1 : 0.5);
    // 尾の胴（鱗と菱形模様）
    still("body", () => {
      const p = bez([28, 137], [28, 104], [46, 96], [70, 92], 60);
      for (let y = 60; y <= 156; y++) for (let x = 8; x <= 90; x++) {
        let best = 1e9, k = 0;
        for (let i = 0; i <= 60; i += 2) {
          const d = (x - p[i][0]) ** 2 + (y - p[i][1]) ** 2;
          if (d < best) { best = d; k = i; }
        }
        const w = 17 - k / 60 * 6, d = Math.sqrt(best);
        if (d > w) continue;
        const i0 = Math.max(0, k - 2), i1 = Math.min(60, k + 2);
        const tx = p[i1][0] - p[i0][0], ty = p[i1][1] - p[i0][1], L = Math.hypot(tx, ty);
        const side = ((x - p[k][0]) * -ty + (y - p[k][1]) * tx) / L;
        const along = k * 1.5 + ((x - p[k][0]) * tx + (y - p[k][1]) * ty) / L;
        const q = side / w;
        const nx = (x - p[k][0]) / w, ny = (y - p[k][1]) / w, z = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let l = 0.18 + Math.max(0, -0.45 * nx - 0.55 * ny + 0.65 * z) * 0.74;
        const u = (along + side) / 5, v = (along - side) / 5;
        const edge = frac(u) < 0.2 || frac(v) < 0.2;
        const dm = Math.abs(frac(along / 24) - 0.5) * 2.4 + Math.abs(q) * 1.1;
        if (dm < 0.85) px(x, y, pick(dia, l + (edge ? -0.25 : 0.1), x, y));
        else if (dm < 1.08) px(x, y, pick(ivory, l - 0.05, x, y));
        else px(x, y, pick(hide, l + (edge ? -0.2 : frac(u) > 0.75 ? 0.12 : 0), x, y));
      }
    }, hide[0]);
    // 八段の輪節（付け根から先端へ）
    const base = [68, 92], tip = [138, 30];
    const dx = tip[0] - base[0], dy = tip[1] - base[1], L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const segs = 8;
    for (let i = 0; i < segs; i++) {
      const k = i / segs;
      const s = shake * Math.pow((i + 1) / segs, 1.3) * 2.4 * (i & 1 ? 1 : 0.75);
      const d = i * (L / segs) + 4;
      const x = base[0] + ux * d - uy * s, y = base[1] + uy * d + ux * s;
      const w = 15.5 - k * 9.5, h = 8.5 - k * 2.6;
      part(() => {
        for (let b = Math.floor(y - 18); b <= y + 18; b++) for (let a = Math.floor(x - 18); a <= x + 18; a++) {
          const along = (a - x) * ux + (b - y) * uy, side = -(a - x) * uy + (b - y) * ux;
          const q = along / h, r = side / w;
          if (Math.pow(Math.abs(q), 2.4) + r * r > 1) continue;
          // 中央のくびれで二つの張り出しを作る
          const ridge = Math.cos(q * Math.PI * 1.5 + 0.5);
          const nz = Math.sqrt(Math.max(0, 1 - r * r));
          let l = 0.12 + Math.max(0, 0.6 * r * 0.9 * (-1) + 0.66 * nz) * 0.7 + ridge * 0.14 + (noise(side * 0.9, along * 0.2 + i) - 0.5) * 0.2;
          if (q < -0.55) l -= 0.22;
          if (Math.abs(q - 0.08) < 0.14) l -= 0.24;
          px(a, b, pick(ivory, l + 0.04, a, b));
        }
      }, ivory[0]);
    }
    part(() => {
      const s = shake * 2.6;
      const x = base[0] + ux * (L + 6) - uy * s, y = base[1] + uy * (L + 6) + ux * s;
      oval(x, y, 4.5, 4.5, ball(x - 1, y - 1, 6, 6, ivory));
    }, ivory[0]);
    // 震えの残像と音の線
    const f = t % 4 < 2;
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
      const d = 22 + j * 17 + ((j + (side > 0 ? 1 : 0)) & 1) * 4;
      const off = (25 - j * 2 + (f === !!(j & 1) ? 4 : 0)) * side;
      const x = base[0] + ux * d - uy * off, y = base[1] + uy * d + ux * off;
      const len = 6 + ((j + (f ? 1 : 0)) % 3) * 2;
      part(() => path(bez([x - ux * len, y - uy * len], [x - uy * side * 3, y + ux * side * 3], [x - uy * side * 3, y + ux * side * 3], [x + ux * len, y + uy * len], 14), rgb("#ffffff"), 2), rgb("#7c74a0"));
    }
    for (let i = 0; i < 6; i++) {
      const k = frac(t / 24 + i / 6), a = -0.75 + (i - 2.5) * 0.55, r = 12 + k * 7;
      const x = 133 + Math.cos(a) * r, y = 34 + Math.sin(a) * r;
      if (k < 0.7) part(() => line(x, y, x + Math.cos(a) * 5, y + Math.sin(a) * 5, rgb("#fff4c0"), 2), rgb("#a07830"));
    }
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rattlesnake_tail_rattle_hi;
},
function(){
const rummikub_color_tile_rack_hi = (() => {
  // 色記号牌を並べる木製タイル立て　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  const TAU = Math.PI * 2;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const R = s => s.split(" ").map(h => rgb("#" + h));
  const INK = rgb("#251a2e");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < Math.round(h); j++) for (let i = 0; i < Math.round(w); i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function ring(cx, cy, rx, ry, w, c) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      const u = x - cx, v = y - cy;
      if ((u / (rx + 0.3)) ** 2 + (v / (ry + 0.3)) ** 2 > 1) continue;
      if (rx > w && ry > w && (u / (rx - w + 0.3)) ** 2 + (v / (ry - w + 0.3)) ** 2 <= 1) continue;
      px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t, k0 = s * s * s, k1 = 3 * s * s * t, k2 = 3 * s * t * t, k3 = t * t * t;
      out.push([a[0] * k0 + b[0] * k1 + c[0] * k2 + d[0] * k3, a[1] * k0 + b[1] * k1 + c[1] * k2 + d[1] * k3]);
    }
    return out;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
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
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  // 質感は明るさの増減
  const TX = {
    none: () => 0,
    grain: (x, y) => (hash(x, y) - 0.5) * 0.14,
    stone: (x, y) => (noise(x * 0.16, y * 0.16) - 0.5) * 0.3 + (hash(x, y) > 0.94 ? 0.16 : hash(x, y) < 0.07 ? -0.18 : 0),
    wood: (x, y) => { const w = (y + noise(x * 0.05, y * 0.12) * 9) % 6; return (w < 1.1 ? -0.17 : w < 2.1 ? 0.07 : 0) + (noise(x * 0.08, y * 0.9) - 0.5) * 0.16; },
    woodV: (x, y) => TX.wood(y, x),
    brush: (x, y) => (noise(x * 0.07, y * 0.9) - 0.5) * 0.18,
    fur: (x, y) => (noise(x * 0.85 + y * 0.2, y * 0.25) - 0.5) * 0.3,
    weave: (x, y) => (((x + y) % 4 < 2) !== ((x - y + 400) % 4 < 2) ? -0.08 : 0.04),
    velvet: (x, y) => (hash(x, y) > 0.8 ? 0.2 : hash(x, y) < 0.18 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.14
  };
  // 左上光源の球面
  function ball(cx, cy, rx, ry, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * z);
      if (v > 0.5 && u * u + v * v > 0.74) l += 0.12;
      return pick(ramp, l + tex(x, y), x, y);
    };
  }
  // 縦向き円柱（x0〜x1）
  function cyl(x0, x1, ramp, tex = TX.none) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((u + 0.38) * 1.2)) + (u > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 横向き円柱（y0〜y1）
  function cylH(y0, y1, ramp, tex = TX.none) {
    return (x, y) => {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, 0.1 + 0.85 * Math.max(0, Math.cos((v + 0.42) * 1.2)) + (v > 0.86 ? 0.12 : 0) + tex(x, y), x, y);
    };
  }
  // 直線グラデーション。始点が明るさ a、終点が b
  function grad(x0, y0, x1, y1, ramp, a = 0.9, b = 0.2, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    return (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      return pick(ramp, a + (b - a) * t + tex(x, y), x, y);
    };
  }
  // 太さが変化する丸棒（立体陰影つき）
  function limb(x0, y0, r0, x1, y1, r1, ramp, tex = TX.none) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, M = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - M); y <= Math.max(y0, y1) + M; y++)
      for (let x = Math.floor(Math.min(x0, x1) - M); x <= Math.max(x0, x1) + M; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const w = r0 + (r1 - r0) * s + 0.3, u = (x - x0 - s * dx) / w, v = (y - y0 - s * dy) / w, q = u * u + v * v;
        if (q > 1) continue;
        px(x, y, pick(ramp, 0.16 + 0.82 * Math.max(0, -0.46 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) + tex(x, y), x, y));
      }
  }
  // 別の層に描いて輪郭を付け、本体へ重ねる
  function part(draw, edge = INK, e = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const t = edge ? e : 0;
    for (let y = Math.max(1, by0 - t); y <= Math.min(N - 2, by1 + t); y++)
      for (let x = Math.max(1, bx0 - t); x <= Math.min(N - 2, bx1 + t); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= t; k++)
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
      }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 動かない部品は一度だけ描いて再利用する
  const kept = {};
  function still(id, draw, edge = INK, e = 1) {
    let s = kept[id];
    if (!s) {
      const back = main.slice();
      main.fill(0);
      part(draw, edge, e);
      const idx = [], col = [];
      for (let i = 0; i < main.length; i++) if (main[i]) { idx.push(i); col.push(main[i]); }
      s = kept[id] = [Int32Array.from(idx), Uint32Array.from(col)];
      main.set(back);
    }
    const a = s[0], b = s[1];
    for (let i = 0; i < a.length; i++) main[a[i]] = b[i];
  }
  // t は 0〜47。n は1周あたりの往復回数
  const sn = (t, n = 1, ph = 0) => Math.sin(t / 48 * TAU * n + ph);
  const frac = v => v - Math.floor(v);
  function star(x, y, r, c, edge = INK) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const w = Math.max(0, Math.round((r - Math.abs(i)) * 0.3));
        rect(x + i, y - w, 1, 2 * w + 1, c);
        rect(x - w, y + i, 2 * w + 1, 1, c);
      }
      rect(x - 1, y - 1, 3, 3, rgb("#ffffff"));
    }, edge);
  }
  // 立ちのぼる湯気
  function steam(x, y0, h, t, ph, amp = 4) {
    const k = frac(t / 48 + ph), c = R("b9b4d0 dcd9ea fbfaff");
    const len = Math.round(h * 0.55 * Math.sin(Math.PI * k));
    if (len < 4) return;
    part(() => {
      for (let i = 0; i < len; i++) {
        const y = y0 - k * h * 0.55 - i, u = i / len;
        const xx = x + Math.sin(y * 0.14 + ph * 9) * amp;
        const w = u < 0.2 || u > 0.8 ? 1 : u < 0.35 || u > 0.65 ? 2 : 3;
        rect(xx, y, w, 1, c[w - 1]);
      }
    }, rgb("#8d86a8"));
  }

  const art = t => {
    const wood = R("3a1a08 5e2e10 87481a b06a28 d28e3e ecb260 fcd890");
    const ivory = R("8a7458 b8a47e dccba4 f2e8cc fffaea ffffff");
    const colors = [R("5a0812 a01420 d82c30 ff6a58"), R("0c1c60 16389c 2464d4 58a4ff"), R("6a3c04 b47208 e8a414 ffd44c"), R("0c0a14 201c2c 3a3450 6a6488")];
    still("stand", () => {
      // 側板
      for (const [x, s] of [[13, 1], [139, -1]]) {
        poly([[x, 38], [x + 12, 38], [x + 14, 142], [x - 2, 142]], cyl(x - 2, x + 14, wood, TX.woodV));
        oval(x + 6, 38, 6, 4, wood[5]);
      }
      rect(22, 44, 120, 50, grad(0, 44, 0, 94, wood, 0.28, 0.45, TX.wood));
      rect(22, 98, 120, 34, grad(0, 98, 0, 132, wood, 0.22, 0.42, TX.wood));
    }, wood[0]);
    const tile = (x, y, c, kind) => {
      rect(x, y, 22, 37, ivory[1]);
      rect(x, y, 20, 35, grad(x, y, x + 20, y + 35, ivory, 0.95, 0.55, TX.grain));
      rect(x + 1, y + 1, 18, 1, ivory[5]); rect(x + 1, y + 1, 1, 32, ivory[5]);
      const cx = x + 10, cy = y + 13, k = colors[c];
      {
        if (kind === 0) { poly([[cx, cy - 8], [cx + 7, cy], [cx, cy + 8], [cx - 7, cy]], k[2]); poly([[cx, cy - 8], [cx - 7, cy], [cx, cy]], k[3]); poly([[cx, cy + 8], [cx + 7, cy], [cx, cy]], k[1]); }
        else if (kind === 1) { oval(cx, cy - 4, 3.6, 3.6, k[2]); oval(cx - 4, cy + 2, 3.6, 3.6, k[2]); oval(cx + 4, cy + 2, 3.6, 3.6, k[1]); rect(cx - 1, cy, 3, 8, k[2]); rect(cx - 3, cy + 7, 7, 2, k[1]); px(cx - 1, cy - 6, k[3]); px(cx - 5, cy, k[3]); }
        else if (kind === 2) { rect(cx - 6, cy - 6, 13, 13, k[2]); rect(cx - 6, cy - 6, 13, 2, k[3]); rect(cx - 6, cy - 6, 2, 13, k[3]); rect(cx - 5, cy + 5, 12, 2, k[1]); rect(cx - 2, cy - 2, 5, 5, ivory[4]); }
        else { poly([[cx, cy - 8], [cx + 8, cy + 6], [cx - 8, cy + 6]], k[2]); line(cx, cy - 7, cx - 7, cy + 5, k[3], 2); rect(cx - 7, cy + 5, 15, 2, k[1]); }
      }
      ring(cx, y + 28, 3.5, 3, 1, k[2]);
    };
    const rows = [[57, [[0, 0], [1, 1], [2, 2], [3, 3], [0, 1]]], [96, [[2, 0], [3, 1], [1, 2], [0, 3], [2, 3]]]];
    rows.forEach(([y, list], r) => {
      list.forEach(([c, k], i) => {
        const age = ((t - (r * 5 + i) * 4) + 48) % 48;
        const hop = age < 8 ? Math.round(Math.sin(age / 8 * Math.PI) * 11) : 0;
        const x = 26 + i * 23;
        part(() => tile(x, y - hop, c, k), rgb("#3c2410"));
        if (age >= 2 && age < 7) {
          star(x + 20, y - hop - 2, 5, rgb("#fff0a0"), rgb("#b46a14"));
        }
      });
      // 棚板（牌の下端を支える）
      still("lip" + r, () => {
        const ly = y + 34;
        rect(20, ly, 124, 5, cylH(ly - 2, ly + 5, wood.slice(2), TX.wood));
        rect(20, ly + 5, 124, 7, grad(0, ly + 5, 0, ly + 12, wood, 0.55, 0.2, TX.wood));
        for (const x of [26, 138]) { oval(x, ly + 7, 2, 2, wood[0]); px(x - 1, ly + 6, wood[6]); }
      }, wood[0]);
    });
    still("foot", () => {
      rect(11, 141, 19, 9, cylH(141, 150, wood, TX.wood));
      rect(134, 141, 19, 9, cylH(141, 150, wood, TX.wood));
      rect(28, 136, 108, 5, cylH(136, 141, wood));
    }, wood[0]);
  };

  const frames = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!frames[f]) {
      main.fill(0);
      art(f);
      frames[f] = main.slice();
    }
    screen.set(frames[f]);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return rummikub_color_tile_rack_hi;
}
]);
