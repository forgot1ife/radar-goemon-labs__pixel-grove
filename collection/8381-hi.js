window.pixelBatch("8381-hi",[
function(){
const river_chain_ferry_hi = (() => {
  // 鎖を巻き取って対岸へ進む鉄鎖渡し船　12fps・48コマ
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
    const wood = R("3a1c14 5c2e1a 804422 a6602c ca8440 e4a85c f6cc86");
    const red = R("4e0e18 80181e b42a26 dc4830 f4704a ffa478");
    const iron = R("1e1c2c 34344a 54566c 7c8296 aab2c0 e0e6ee");
    const water = R("0e2c62 154a8c 1e6cb4 2e92d4 52b8e8 90dcf4 e4faff");
    const dx = Math.round(sn(t) * 6), dy = Math.round(sn(t, 2) * 1.5);
    const spin = t / 48 * TAU * 2;
    // 川面
    part(() => {
      for (let y = 116; y <= 150; y++) for (let x = 10; x <= 154; x++) {
        if (((x - 82) / 72) ** 2 + ((y - 132) / 19) ** 2 > 1) continue;
        const w = Math.sin(x * 0.17 + y * 0.55 - t / 48 * TAU * 2) + noise(x * 0.09, y * 0.3) * 1.4 - 0.7;
        px(x, y, pick(water, 0.5 - (y - 132) * 0.012 + (w > 0.9 ? 0.34 : w * 0.1), x, y, 0.6));
      }
    }, rgb("#0c1e48"));
    // 鎖（奥から手前の水面をくぐる）
    const chain = (x0, x1, y) => {
      for (let x = x0 + ((t * 0.75) % 9) - 9; x < x1; x += 9) {
        const yy = y + Math.round(Math.sin(x * 0.05) * 1.5);
        if (x < x0 - 1) continue;
        part(() => { ring(x + 3, yy, 4, 3, 2, ball(x + 2, yy - 2, 6, 5, iron)); rect(x + 6, yy - 1, 4, 2, iron[2]); }, iron[0]);
      }
    };
    chain(16, 142, 89);
    // 船体
    part(() => {
      const X = dx, Y = dy;
      poly([[30 + X, 106 + Y], [134 + X, 106 + Y], [124 + X, 132 + Y], [40 + X, 132 + Y]], grad(0, 106 + Y, 0, 134 + Y, wood, 0.75, 0.2, TX.wood));
      for (const y of [114, 123]) { line(34 + X, y + Y, 130 + X, y + Y, wood[0]); line(34 + X, y + 1 + Y, 130 + X, y + 1 + Y, wood[5]); }
      for (let x = 46; x < 124; x += 15) for (const y of [110, 119, 128]) { rect(x + X, y + Y, 2, 2, iron[1]); px(x + X, y + Y, iron[5]); }
      rect(28 + X, 101 + Y, 108, 7, cylH(101 + Y, 108 + Y, wood, TX.wood));
    });
    // 前後の赤い渡り板
    part(() => {
      for (const s of [-1, 1]) {
        const x = 82 + dx + s * 47;
        poly([[x - s * 4, 101 + dy], [x + s * 15, 86 + dy], [x + s * 19, 93 + dy], [x + s * 2, 110 + dy]], grad(x, 84, x, 112, red, 0.95, 0.35, TX.wood));
        for (let k = 1; k < 4; k++) line(x + s * (k * 5 - 4), 102 - k * 3.8 + dy, x + s * (k * 5), 108 - k * 3.8 + dy, red[1], 2);
        rect(x + s * 15 - 1, 85 + dy, 4, 4, iron[4]);
      }
    });
    // 手すりと小屋
    part(() => {
      const X = dx, Y = dy;
      rect(46 + X, 66 + Y, 36, 36, grad(46 + X, 66, 82 + X, 102, wood, 0.85, 0.4, TX.woodV));
      for (let x = 52; x < 82; x += 8) line(x + X, 68 + Y, x + X, 100 + Y, wood[1]);
      rect(52 + X, 74 + Y, 22, 17, R("10305a")[0]);
      rect(54 + X, 76 + Y, 18, 13, grad(54 + X, 76, 72 + X, 90, water, 0.98, 0.45));
      rect(62 + X, 74 + Y, 2, 17, wood[4]); rect(52 + X, 82 + Y, 22, 2, wood[4]);
    }, wood[0]);
    part(() => {
      const X = dx, Y = dy;
      poly([[38 + X, 68 + Y], [50 + X, 50 + Y], [78 + X, 50 + Y], [90 + X, 68 + Y]], grad(64, 48, 64, 70, red, 0.9, 0.3));
      for (let k = 0; k < 7; k++) line(42 + k * 7.4 + X, 67 + Y, 52 + k * 4 + X, 52 + Y, red[1]);
      rect(36 + X, 67 + Y, 56, 5, cylH(67 + Y, 72 + Y, red));
      rect(52 + X, 47 + Y, 24, 4, red[4]);
    });
    part(() => {
      for (let x = 90; x <= 126; x += 12) rect(x + dx, 86 + dy, 4, 16, cyl(x + dx, x + dx + 4, wood));
      rect(86 + dx, 83 + dy, 46, 4, cylH(83 + dy, 87 + dy, wood));
    }, wood[0]);
    // 旗
    part(() => {
      rect(71 + dx, 18 + dy, 3, 30, cyl(71 + dx, 74 + dx, iron));
      oval(72 + dx, 17 + dy, 3, 3, rgb("#ffd44a"));
      for (let i = 0; i < 26; i++) {
        const w = Math.sin(i * 0.3 - t / 48 * TAU * 3) * (i / 26) * 4;
        rect(74 + dx + i, 21 + dy + w + i * 0.12, 1, 15 - i * 0.3, i % 9 < 5 ? rgb(w > 1 ? "#ffe27a" : "#f0b428") : rgb(w > 1 ? "#ffc84a" : "#d88a1c"));
      }
    }, rgb("#4a2410"));
    // 鎖の案内輪
    for (const cx of [100, 124]) {
      const x = cx + dx, y = 100 + dy;
      part(() => {
        ring(x, y, 11, 11, 4, grad(x - 8, y - 10, x + 8, y + 10, iron, 0.98, 0.25, TX.brush));
        for (let i = 0; i < 4; i++) {
          const a = spin + i * TAU / 4;
          line(x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9, iron[4], 2);
          rect(x + Math.cos(a) * 10 - 1, y + Math.sin(a) * 10 - 1, 3, 3, iron[5]);
        }
        oval(x, y, 3, 3, ball(x, y, 4, 4, R("8a4a10 c07a18 eeae28 ffd850 fff6b0")));
      });
    }
    chain(90, 134, 89);
    // 手前の水面と引き波
    part(() => {
      for (let x = 24; x <= 140; x++) {
        const y = 129 + Math.round(Math.sin(x * 0.21 - t / 48 * TAU * 3) * 2) + dy;
        const half = Math.abs(x - 82 - dx);
        if (half > 50) continue;
        rect(x, y, 1, 3, water[x % 11 < 7 ? 6 : 5]);
        rect(x, y + 3, 1, 5, water[3]);
      }
    }, water[1]);
    for (let i = 0; i < 6; i++) {
      const k = frac(t / 24 + i * 0.31), s = i & 1 ? 1 : -1, x = 82 + dx + s * (46 + k * 14), y = 130 - Math.sin(k * Math.PI) * 10 + (i % 3) * 3;
      if (k < 0.85) part(() => { rect(x, y, 2, 2, water[6]); }, water[2]);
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
return river_chain_ferry_hi;
},
function(){
const korean_hanok_pavilion_hi = (() => {
  // 反り瓦屋根と木の縁側が美しい韓屋亭　12fps・48コマ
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
    const tile = R("15161f 25273a 383c52 50566e 6e768c 969eb0 c2c8d4");
    const wood = R("2e130e 4e2416 723a1e 98562a be7a3c dea05a");
    const red = R("3a1014 64201c 8a3424 b04c2c d47040");
    const stone = R("4c4852 6a6670 8a8690 aca8ae cecbcc e8e6e2");
    const paper = R("c87a28 e8a23a fcc456 ffdc7c ffeeaa fffad8");
    const flick = sn(t, 3) * 0.04 + sn(t, 5, 1) * 0.03;
    still("base", () => {
      rect(22, 130, 120, 8, cylH(128, 140, stone, TX.stone));
      rect(16, 138, 132, 12, grad(0, 138, 0, 150, stone, 0.7, 0.2, TX.stone));
      for (let x = 34; x < 148; x += 22) line(x, 139, x - 2, 149, stone[0]);
      for (let x = 48; x < 130; x += 28) line(x, 131, x, 137, stone[0]);
      rect(66, 145, 32, 5, cylH(145, 150, stone));
      for (const x of [34, 56, 104, 126]) rect(x - 4, 117, 9, 13, cyl(x - 4, x + 5, stone, TX.stone));
    });
    still("body", () => {
      rect(33, 58, 98, 52, grad(33, 58, 131, 112, wood, 0.5, 0.25, TX.woodV));
      rect(33, 58, 98, 8, cylH(58, 66, red));
      for (let x = 36; x < 130; x += 7) { rect(x, 60, 4, 3, rgb("#3a8a6a")); px(x + 1, 61, rgb("#ffd45a")); }
    });
    // 灯る格子戸
    part(() => {
      for (const x0 of [46, 68, 84, 106]) {
        const w = x0 === 68 || x0 === 84 ? 14 : 16;
        rect(x0 - 1, 69, w, 38, wood[1]);
        rect(x0 + 1, 71, w - 4, 34, (x, y) => pick(paper, 0.82 - Math.hypot((x - 82) / 90, (y - 92) / 40) * 0.55 + flick + TX.grain(x, y) * 0.5, x, y));
        for (let x = x0 + 4; x < x0 + w - 3; x += 4) rect(x, 71, 1, 34, wood[3]);
        for (const y of [75, 79, 91, 95, 99]) rect(x0 + 1, y, w - 4, 1, wood[3]);
        rect(x0 + 1, 85, w - 4, 2, wood[2]);
        oval(x0 + (x0 < 80 ? w - 5 : 2), 89, 1, 1, rgb("#ffe27a"));
      }
    }, wood[0]);
    still("pillar", () => {
      for (const x of [34, 61, 99, 126]) {
        rect(x - 3, 64, 7, 46, cyl(x - 3, x + 4, red, TX.woodV));
        rect(x - 4, 64, 9, 4, wood[4]); rect(x - 4, 106, 9, 4, wood[4]);
      }
    });
    still("deck", () => {
      rect(24, 108, 116, 6, cylH(106, 115, wood, TX.wood));
      rect(24, 114, 116, 7, grad(0, 114, 0, 121, wood, 0.35, 0.1, TX.wood));
      for (let x = 27; x < 140; x += 11) rect(x, 109, 1, 5, wood[1]);
      // 欄干
      for (const [a, b] of [[24, 62], [102, 140]]) {
        rect(a, 94, b - a, 4, cylH(94, 98, wood));
        for (let x = a; x <= b - 3; x += 7) rect(x, 97, 3, 11, cyl(x, x + 3, wood));
        rect(a, 102, b - a, 2, wood[3]);
      }
      rect(68, 122, 28, 4, cylH(122, 126, wood, TX.wood));
    });
    // 反り屋根
    still("roof", () => {
      const eave = [...bez([10, 46], [28, 68], [50, 66], [82, 66]), ...bez([82, 66], [114, 66], [136, 68], [154, 46])];
      poly([[46, 24], [118, 24], ...bez([118, 24], [124, 44], [136, 52], [154, 46], 12), ...eave.slice().reverse(), ...bez([10, 46], [28, 52], [40, 44], [46, 24], 12)],
        grad(40, 20, 120, 72, tile, 0.62, 0.3, TX.stone));
      for (let k = -8; k <= 8; k++) {
        const top = 82 + k * 4.4, bx = 82 + k * 8.1, by = 66 - Math.pow(Math.abs(k) / 9, 3) * 16;
        const p = bez([top, 27], [top + k * 0.6, 44], [bx - k * 1.2, 55], [bx, by - 1], 14);
        path(p, tile[1], 2);
        path(p.map(q => [q[0] - 2, q[1]]), tile[5]);
        oval(bx, by, 3, 3, ball(bx - 1, by - 1, 4, 4, tile));
        px(bx, by, tile[6]);
      }
      path(eave.map(q => [q[0], q[1] + 4]), wood[3], 3);
      for (let i = 3; i < eave.length - 3; i += 2) rect(eave[i][0], eave[i][1] + 6, 2, 3, rgb("#4aa078"));
      // 大棟
      const ridge = [...bez([40, 17], [52, 27], [66, 25], [82, 25]), ...bez([82, 25], [98, 25], [112, 27], [124, 17])];
      path(ridge, tile[1], 7);
      path(ridge.map(q => [q[0], q[1] - 2]), tile[5], 2);
      for (const s of [-1, 1]) {
        path(bez([82 + s * 36, 23], [82 + s * 40, 36], [82 + s * 54, 48], [82 + s * 70, 46]), tile[1], 5);
        path(bez([82 + s * 36, 22], [82 + s * 40, 35], [82 + s * 54, 46], [82 + s * 70, 44]), tile[5], 2);
        oval(82 + s * 42, 17, 4, 4, ball(82 + s * 41, 16, 5, 5, tile));
      }
    });
    // 軒の風鈴
    for (const s of [-1, 1]) {
      const x0 = 82 + s * 62, y0 = 56, a = sn(t, 2, s) * 0.3;
      const x = x0 + Math.sin(a) * 14, y = y0 + Math.cos(a) * 14;
      part(() => {
        line(x0, y0, x, y, rgb("#c8a44a"));
        const g = R("6a3a10 a86a18 dc9c28 ffd050 fff0a0");
        poly([[x - 3, y], [x + 3, y], [x + 6, y + 9], [x - 6, y + 9]], cyl(x - 6, x + 6, g));
        rect(x - 6, y + 9, 13, 2, g[1]);
        const fx = x + Math.sin(a * 2.2) * 5;
        line(x, y + 10, fx, y + 16, rgb("#c8a44a"));
        rect(fx - 2, y + 16, 5, 8, R("b02a2a")[0]); rect(fx - 1, y + 17, 1, 6, rgb("#f07060"));
      }, rgb("#321810"));
    }
    part(() => oval(22, 139, 7, 5, ball(22, 138, 8, 6, R("2a4a1c 44702a 68983a 94bc4c"), TX.velvet)), rgb("#182c10"));
    part(() => oval(143, 140, 9, 6, ball(143, 139, 10, 7, R("2a4a1c 44702a 68983a 94bc4c"), TX.velvet)), rgb("#182c10"));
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
return korean_hanok_pavilion_hi;
},
function(){
const clockmaker_pauldrons_hi = (() => {
  // 文字盤と振り子が刻まれた時計師肩鎧　12fps・48コマ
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
    const brass = R("3c1e0c 663612 94571a c07e22 e6aa34 fcd25a fff2aa");
    const bronze = R("21140f 3c2418 5a3822 7c5030 a06c40 c48e58");
    const face = R("a89678 ccbc98 e8dcb8 fff6dc");
    const ink = rgb("#2a1a10");
    const rivet = (x, y) => part(() => { oval(x, y, 2.5, 2.5, ball(x - 0.5, y - 0.5, 3.5, 3.5, brass)); }, bronze[0]);
    // 肩当ての襟ガード
    still("collar", () => {
      poly([[14, 58], [20, 24], [34, 34], [56, 42], [56, 74], [28, 82]], grad(14, 24, 56, 82, bronze, 0.95, 0.3, TX.brush));
      path([[19, 58], [23, 33], [34, 41], [50, 47]], brass[4], 2);
      path([[24, 62], [27, 44], [40, 50]], bronze[1]);
    });
    // 革ベルト
    still("strap", () => {
      for (const x of [46, 106]) {
        poly([[x, 98], [x + 14, 98], [x + 10, 140], [x - 4, 138]], grad(x, 98, x + 12, 140, R("2e140c 4a2414 6c381e 8e4e2a"), 0.9, 0.25, TX.weave));
        rect(x - 1, 120, 14, 9, brass[2]); rect(x + 2, 122, 8, 5, bronze[0]); rect(x + 5, 120, 2, 9, brass[5]);
      }
    });
    // 重ね板（下から順）
    const plate = (id, y, rx, ry, l) => still(id, () => {
      const top = bez([86 - rx, y], [86 - rx * 0.7, y - ry], [86 + rx * 0.7, y - ry], [86 + rx, y]);
      const bot = bez([86 + rx - 3, y + 17], [86 + rx * 0.6, y + 17 - ry * 0.7], [86 - rx * 0.6, y + 17 - ry * 0.7], [86 - rx + 3, y + 17]);
      poly(top.concat(bot), grad(86 - rx, y - ry, 86 + rx * 0.6, y + 16, brass, l, l - 0.6, TX.brush));
      path(top.map(q => [q[0], q[1] + 2]), brass[6]);
      path(bot.map(q => [q[0], q[1] - 2]), bronze[2], 3);
      path(bot.map(q => [q[0], q[1] - 5]), brass[5]);
      for (let i = 2; i < bot.length - 1; i += 4) { rect(bot[i][0] - 1, bot[i][1] - 3, 3, 3, brass[6]); px(bot[i][0] + 1, bot[i][1] - 1, bronze[1]); }
    });
    plate("p3", 100, 64, 22, 0.78);
    plate("p2", 82, 60, 30, 0.9);
    // 丸い主装甲
    still("dome", () => {
      const top = bez([32, 82], [28, 12], [140, 12], [140, 82]);
      poly(top.concat(bez([140, 82], [112, 68], [60, 68], [32, 82])), ball(84, 66, 62, 56, brass, TX.brush));
      path(bez([40, 74], [38, 22], [130, 22], [132, 74]), bronze[2], 2);
      path(bez([42, 74], [40, 25], [128, 25], [130, 74]), brass[6]);
      // 歯車の彫金
      for (const [x, y, r] of [[47, 62, 9], [124, 60, 10]]) {
        for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rect(x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 3, 3, bronze[2]); }
        ring(x, y, r - 1, r - 1, 2, bronze[2]); ring(x + 1, y + 1, r - 4, r - 4, 1, brass[6]);
        oval(x, y, 2, 2, bronze[1]);
        for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.4; line(x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), bronze[3]); }
      }
    });
    still("face", () => {
      oval(85, 49, 27, 27, grad(62, 26, 108, 72, brass, 0.99, 0.15));
      oval(85, 49, 23, 23, bronze[1]);
      oval(85, 49, 21, 21, ball(80, 44, 34, 34, face, TX.grain));
      ring(85, 49, 18, 18, 1, face[0]);
      const roman = i => {
        const a = i / 12 * TAU - Math.PI / 2, x = 85 + Math.cos(a) * 16, y = 49 + Math.sin(a) * 16;
        if (i % 3) { rect(x - 0.5, y - 0.5, 2, 2, ink); return; }
        if (i === 0) { rect(x - 3, y - 2, 1, 6, ink); rect(x - 1, y - 2, 1, 6, ink); rect(x + 1, y - 2, 1, 6, ink); }
        else if (i === 6) { line(x - 2, y - 3, x, y + 2, ink); line(x, y + 2, x + 2, y - 3, ink); rect(x + 4, y - 3, 1, 6, ink); }
        else if (i === 3) { for (const k of [-2, 0, 2]) rect(x + k, y - 3, 1, 6, ink); }
        else { line(x - 2, y - 3, x, y + 2, ink); line(x, y - 3, x - 2, y + 2, ink); rect(x + 2, y - 3, 1, 6, ink); }
      };
      for (let i = 0; i < 12; i++) roman(i);
    }, bronze[0]);
    // 針
    const m = t / 48 * TAU - Math.PI / 2, h = -2.6 + Math.floor(t / 12) * TAU / 48;
    line(85, 49, 85 + Math.cos(h) * 9, 49 + Math.sin(h) * 9, ink, 2);
    line(85, 49, 85 + Math.cos(m) * 14, 49 + Math.sin(m) * 14, rgb("#1c3a8a"), 2);
    oval(85, 49, 2, 2, brass[4]); px(84, 48, brass[6]);
    part(() => oval(85, 18, 5, 5, ball(83, 16, 7, 7, brass)), bronze[0]);
    for (const [x, y] of [[36, 77], [137, 77], [60, 30], [111, 30], [30, 98], [142, 98], [27, 115], [146, 115]]) rivet(x, y);
    // 振り子
    [[58, 0], [86, 1], [114, 2]].forEach(([x0, i]) => {
      const a = sn(t, 2, i * 0.9) * 0.34, L = i === 1 ? 34 : 25, y0 = i === 1 ? 105 : 108;
      const x = x0 + Math.sin(a) * L, y = y0 + Math.cos(a) * L;
      part(() => { line(x0, y0, x, y, brass[3], 3); line(x0, y0, x, y, brass[6]); }, bronze[0]);
      part(() => {
        const r = i === 1 ? 10 : 8;
        oval(x, y, r, r, ball(x, y, r + 1, r + 1, brass));
        ring(x, y, r - 3, r - 3, 1, brass[2]);
        oval(x - 2, y - 2, 1.5, 1.5, brass[6]);
      }, bronze[0]);
      rivet(x0, y0);
    });
    const g = frac(t / 48);
    if (g < 0.3) star(55 + g * 200, 30 + g * 20, 6 * Math.sin(g / 0.3 * Math.PI), brass[6], brass[2]);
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
return clockmaker_pauldrons_hi;
},
function(){
const staghorn_sumac_velvet_hi = (() => {
  // 深紅のビロード穂が燃えるように立つ枝　12fps・48コマ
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
    const red = R("2e040e 540a14 80101a ac1a1e d22e22 ee5030 ff8450 ffc080");
    const bark = R("2a1612 46261a 68402a 8c5c3a ae7c50");
    const leafR = R("4e1410 80241a b23c1c da5c1e f4882a ffb844 ffe070");
    const leafG = R("2a3a12 46581a 6a7a22 96982c c2b43a e8d458");
    const leaflet = (x, y, a, L, W, ramp) => {
      const c = Math.cos(a), s = Math.sin(a);
      const pt = (u, v) => [x + c * u * L - s * v * W, y + s * u * L + c * v * W];
      part(() => {
        const up = [pt(0, 0), pt(0.18, -0.8), pt(0.34, -0.72), pt(0.45, -1), pt(0.62, -0.62), pt(0.72, -0.68), pt(1, 0)];
        const dn = [pt(0.72, 0.68), pt(0.62, 0.62), pt(0.45, 1), pt(0.34, 0.72), pt(0.18, 0.8)];
        const lit = -s * 0 + 0.1 * Math.sign(c);
        poly(up.concat([pt(0, 0)]), grad(x, y, ...pt(1, 0), ramp, 0.55 - lit, 0.95 - lit, TX.grain));
        poly([pt(0, 0), pt(1, 0), ...dn], grad(x, y, ...pt(1, 0), ramp, 0.3, 0.68, TX.grain));
        line(x, y, ...pt(0.92, 0), ramp[5]);
        for (const k of [0.25, 0.48, 0.68]) { line(...pt(k, 0), ...pt(k + 0.14, -0.55), ramp[4]); line(...pt(k, 0), ...pt(k + 0.14, 0.55), ramp[1]); }
      }, ramp[0]);
    };
    const frond = (x0, y0, x1, y1, x2, y2, n, ramp, ph) => {
      const sw = sn(t, 1, ph) * 2.6;
      const p = bez([x0, y0], [x1, y1], [x1, y1], [x2 + sw, y2 + sn(t, 2, ph) * 1.2], 30);
      part(() => path(p, bark[3], 2), bark[0]);
      for (let i = 1; i <= n; i++) {
        const k = Math.round(i / (n + 1) * 30), q = p[k], r = p[k - 2];
        const a = Math.atan2(q[1] - r[1], q[0] - r[0]), L = 25 - Math.abs(i - n / 2) * 2.2;
        leaflet(q[0], q[1], a - 0.95, L, 6, ramp);
        leaflet(q[0], q[1], a + 0.95, L, 6, ramp);
      }
      const e = p[30], f = p[27];
      leaflet(e[0], e[1], Math.atan2(e[1] - f[1], e[0] - f[0]), 14, 5, ramp);
    };
    frond(80, 100, 60, 66, 38, 46, 3, leafR.slice(0, 6), 0);
    frond(86, 100, 106, 64, 128, 46, 3, leafR.slice(0, 6), 2);
    // 幹
    still("trunk", () => {
      limb(78, 147, 7.5, 83, 100, 5.5, bark, TX.velvet);
      limb(80, 128, 4, 66, 112, 2.5, bark, TX.velvet);
    });
    frond(80, 112, 54, 98, 33, 106, 3, leafR, 3.5);
    frond(84, 112, 112, 96, 130, 108, 3, leafR, 1.2);
    // 深紅の実穂
    const sway = sn(t, 1, 1) * 2;
    part(() => {
      const rows = 17;
      for (let j = 0; j < rows; j++) {
        const k = j / (rows - 1), y = 19 + k * 80;
        const half = 2 + Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.8) * 22;
        const off = sway * (1 - k);
        const n = Math.max(1, Math.round(half / 3.6));
        for (let i = 0; i < n; i++) {
          const u = n === 1 ? 0 : i / (n - 1) * 2 - 1;
          const x = 83 + off + u * (half - 3) + (hash(i, j) - 0.5) * 2.5 + (j & 1 ? 1.5 : -1.5);
          const yy = y + u * u * 4 + (hash(j, i) - 0.5) * 2;
          const glow = Math.sin(t / 48 * TAU * 2 - j * 0.45) > 0.8 ? 0.16 : 0;
          const l = 0.6 - u * 0.26 - k * 0.16 + glow;
          part(() => {
            oval(x, yy, 4, 4.5, (a, b) => pick(red, l - (a - x) * 0.05 - (b - yy) * 0.06 + TX.velvet(a, b), a, b));
            px(x - 1, yy - 3, red[6]); px(x - 3, yy - 1, red[5]); px(x + 1, yy - 2, red[7]);
          }, red[1]);
        }
      }
    }, red[0]);
    leaflet(80, 100, 2.5, 26, 7, leafG);
    leaflet(86, 100, 0.65, 26, 7, leafG);
    leaflet(82, 102, 1.85, 20, 6, leafG);
    for (let i = 0; i < 7; i++) {
      const k = frac(t / 48 + i * 0.143), x = 62 + hash(i, 5) * 42 + Math.sin(k * TAU + i) * 3, y = 76 - k * 62;
      if (k > 0.1 && k < 0.8) part(() => rect(x, y, 2, 2, k < 0.45 ? rgb("#ffd060") : rgb("#ff7a40")), rgb("#8a2010"));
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
return staghorn_sumac_velvet_hi;
},
function(){
const mon_origami_boat_kelpie_hi = (() => {
  // 折り紙の舟から顔を覗かせる水馬精　12fps・48コマ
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
    const skin = R("2a6a9c 3c92c0 5cb8dc 8cd8ec bef0f8 e8fdff");
    const mane = R("0e3c80 1660ac 2486d0 40b0ea 7cd8f8 ccf6ff");
    const paper = R("6e7098 9496b8 b8bad4 d8daea eef0f8 ffffff");
    const water = R("123a78 1c5ca8 2e84cc 4caee4 84d4f4 d0f4ff");
    const bob = Math.round(sn(t) * 4), Y = bob;
    // 波紋
    for (let i = 2; i >= 0; i--) {
      const k = frac(t / 48 * 2 + i / 3);
      part(() => ring(82, 138, 40 + k * 29, 7 + k * 8, k < 0.6 ? 3 : 2, water[k < 0.4 ? 4 : k < 0.7 ? 3 : 2]), water[0]);
    }
    part(() => oval(82, 138, 48, 9, grad(40, 130, 124, 148, water, 0.85, 0.25)), water[0]);
    // 後ろの帆
    part(() => {
      poly([[82, 34 + Y], [34, 108 + Y], [130, 108 + Y]], paper[1]);
      poly([[82, 34 + Y], [34, 108 + Y], [82, 108 + Y]], grad(34, 60, 82, 108, paper, 0.75, 0.45, TX.grain));
    }, rgb("#3c3e68"));
    // たてがみ（後ろ）
    const lock = (x0, y0, x1, y1, x2, y2, r, ph) => {
      const s = sn(t, 2, ph) * 2.5;
      const p = bez([x0, y0 + Y], [x1, y1 + Y], [x1, y1 + Y], [x2 + s, y2 + Y + s * 0.5], 14);
      part(() => { for (let i = 1; i < p.length; i++) limb(p[i - 1][0], p[i - 1][1], r * (1 - (i - 1) / 16), p[i][0], p[i][1], r * (1 - i / 16), mane); }, mane[0]);
      path(p.slice(1, 11).map(q => [q[0] - 1, q[1] - 2]), mane[5]);
    };
    lock(94, 42, 132, 40, 128, 76, 10, 0);
    lock(96, 58, 134, 66, 138, 96, 9, 1.4);
    lock(92, 72, 118, 90, 126, 110, 8, 2.8);
    // 首と前足
    part(() => {
      poly([[64, 66 + Y], [98, 60 + Y], [108, 108 + Y], [58, 108 + Y]], ball(78, 82 + Y, 34, 40, skin, TX.grain));
    }, mane[0]);
    // 耳
    for (const [x, y, x2, y2] of [[62, 36, 52, 14], [94, 34, 106, 14]]) {
      const tw = x > 80 && t > 30 && t < 40 ? 3 : 0;
      part(() => {
        poly([[x - 8, y + 6 + Y], [x2 + tw, y2 + Y], [x + 9, y + 2 + Y]], grad(x - 8, y2 + Y, x + 8, y + Y, skin, 0.95, 0.4));
        poly([[x - 3, y + 2 + Y], [x2 + tw + (x < 80 ? 3 : -3), y2 + 7 + Y], [x + 4, y + Y]], rgb("#ff9ec0"));
      }, mane[0]);
    }
    // 頭
    part(() => {
      oval(77, 52 + Y, 24, 22, ball(77, 50 + Y, 27, 26, skin, TX.grain));
      oval(68, 68 + Y, 19, 14, ball(68, 64 + Y, 21, 17, skin));
    }, mane[0]);
    // 顔
    const blink = t >= 20 && t < 24;
    for (const x of [64, 86]) {
      if (blink) path([[x - 4, 53 + Y], [x, 56 + Y], [x + 4, 53 + Y]], mane[0], 2);
      else {
        oval(x, 53 + Y, 4.5, 6, rgb("#0c1c48"));
        oval(x, 56 + Y, 3, 2.5, rgb("#2a7ae0"));
        rect(x - 3, 49 + Y, 3, 3, rgb("#ffffff")); px(x + 2, 56 + Y, rgb("#ffffff"));
      }
      for (let i = -3; i <= 3; i++) { px(x + i + (x < 75 ? -5 : 5), 63 + Y, rgb("#ff8cb4")); if (i & 1) px(x + i + (x < 75 ? -5 : 5), 65 + Y, rgb("#ff8cb4")); }
    }
    rect(60, 68 + Y, 3, 3, mane[1]); rect(73, 68 + Y, 3, 3, mane[1]);
    path([[63, 74 + Y], [66, 76 + Y], [68, 74 + Y], [70, 76 + Y], [73, 74 + Y]], mane[0]);
    // 前髪
    lock(86, 34, 70, 22, 56, 44, 8, 3.6);
    lock(84, 32, 100, 22, 104, 48, 7, 4.6);
    lock(82, 32, 76, 28, 74, 45, 5, 0.6);
    // 折り紙の舟（手前）
    part(() => {
      poly([[15, 98 + Y], [52, 100 + Y], [82, 108 + Y], [112, 100 + Y], [149, 98 + Y], [118, 136 + Y], [46, 136 + Y]], paper[2]);
      poly([[15, 98 + Y], [52, 100 + Y], [82, 108 + Y], [46, 136 + Y]], grad(20, 98, 70, 136, paper, 0.98, 0.62, TX.grain));
      poly([[82, 108 + Y], [112, 100 + Y], [149, 98 + Y], [118, 136 + Y]], grad(90, 98, 130, 136, paper, 0.7, 0.3, TX.grain));
      poly([[82, 108 + Y], [46, 136 + Y], [118, 136 + Y]], grad(70, 108, 96, 136, paper, 0.85, 0.45, TX.grain));
      path([[15, 98 + Y], [52, 100 + Y], [82, 108 + Y], [112, 100 + Y], [149, 98 + Y]], paper[5], 2);
      line(82, 109 + Y, 46, 135 + Y, paper[5]);
      line(82, 109 + Y, 118, 135 + Y, paper[1]);
      line(19, 101 + Y, 47, 133 + Y, paper[5]);
    }, rgb("#3c3e68"));
    // ひづめ
    for (const x of [56, 92]) part(() => {
      oval(x, 101 + Y, 8, 6, ball(x, 99 + Y, 9, 8, skin));
      rect(x - 1, 104 + Y, 2, 3, mane[1]);
    }, mane[0]);
    // 水しぶきと泡
    part(() => { for (let x = 38; x <= 126; x++) rect(x, 136 + Y + Math.round(sn(t, 3, x * 0.2) * 1.5), 1, 3, water[x % 9 < 5 ? 5 : 4]); }, water[1]);
    for (let i = 0; i < 6; i++) {
      const k = frac(t / 48 * 2 + i * 0.37), x = [22, 36, 140, 128, 30, 136][i] + Math.sin(k * TAU) * 2, y = 92 - k * 46 - (i % 3) * 8;
      const r = 1.5 + (i % 3);
      if (k < 0.85) part(() => { ring(x, y, r + 0.5, r + 0.5, 1, water[4]); px(x - 1, y - 1, water[5]); }, water[1]);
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
return mon_origami_boat_kelpie_hi;
},
function(){
const ceramic_egg_coddler_cup_hi = (() => {
  // 銀蓋が付いた英国式半熟卵の陶器カップ　12fps・48コマ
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
    const china = R("6a6688 9290b0 bcbad2 dcdcea f0f0f6 ffffff");
    const silver = R("2c3048 4a5068 6e768c 98a0b4 c2cad8 e6ecf4 ffffff");
    const gold = R("7a4a10 b47c1c e0ac30 ffd860 fff6b4");
    const pink = R("8a1c4c bc2e66 e45286 fc82a8 ffb8cc");
    const blue = R("26326e 3c54a8 5c80d8 8eaef4 c4d8ff");
    const leaf = R("24481e 3a6a28 589034 80b446 aed468");
    // 受け皿と胴体
    still("saucer", () => {
      oval(82, 140, 58, 13, grad(24, 128, 140, 152, china, 0.55, 0.15));
      oval(82, 137, 58, 12, grad(30, 124, 134, 150, china, 0.98, 0.45));
      ring(82, 137, 54, 10, 1, gold[2]);
      oval(82, 137, 32, 6, china[1]);
    }, rgb("#3a3458"));
    still("cup", () => {
      rect(64, 130, 36, 9, cyl(62, 102, china));
      const l = bez([42, 74], [40, 112], [52, 132], [66, 133]), r = bez([98, 133], [112, 132], [124, 112], [122, 74]);
      poly(l.concat(r), cyl(40, 124, china, TX.grain));
      rect(42, 74, 81, 4, cyl(42, 122, gold)); rect(54, 124, 57, 2, cyl(54, 110, gold));
      rect(64, 132, 36, 2, gold[2]);
      // 花模様
      const flower = (x, y, r, c) => {
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * TAU - 1.57, fx = x + Math.cos(a) * r * 0.66, fy = y + Math.sin(a) * r * 0.66;
          oval(fx, fy, r * 0.55, r * 0.55, ball(fx - 1, fy - 1, r * 0.75, r * 0.75, c));
        }
        oval(x, y, r * 0.34, r * 0.34, gold[3]); px(x - 1, y - 1, gold[4]);
      };
      const lf = (x, y, x2, y2) => {
        const mx = (x + x2) / 2, my = (y + y2) / 2, nx = (y2 - y) * 0.28, ny = (x - x2) * 0.28;
        poly([[x, y], [mx + nx, my + ny], [x2, y2], [mx - nx, my - ny]], grad(x, y, x2, y2, leaf, 0.4, 0.95));
        line(x, y, x2, y2, leaf[1]);
      };
      path(bez([48, 92], [62, 124], [100, 122], [118, 90]), leaf[1]);
      lf(70, 108, 52, 118); lf(92, 110, 112, 116); lf(68, 98, 58, 84); lf(96, 98, 108, 84); lf(82, 114, 82, 122);
      flower(80, 101, 13, pink); flower(56, 101, 8, blue); flower(108, 100, 8, blue);
      flower(65, 118, 5, pink); flower(100, 119, 5, pink);
      for (const [x, y] of [[50, 84], [116, 84], [90, 86], [74, 84]]) { oval(x, y, 2, 2, blue[2]); px(x, y, gold[3]); }
      line(47, 82, 48, 108, china[5], 2);
    }, rgb("#3a3458"));
    // 銀のねじ蓋
    const lid = sn(t) > 0.6 ? -1 : 0;
    still("thread", () => {
      rect(40, 66, 85, 9, cyl(40, 125, silver, TX.brush));
      for (const y of [68, 71]) { rect(40, y, 85, 1, silver[1]); rect(40, y + 1, 85, 1, silver[5]); }
      rect(36, 60, 93, 7, cyl(36, 129, silver));
      for (let x = 39; x < 128; x += 4) rect(x, 61, 1, 5, silver[1]);
    }, silver[0]);
    part(() => {
      const top = bez([40, 60 + lid], [46, 34 + lid], [118, 34 + lid], [124, 60 + lid]);
      poly(top, ball(80, 62 + lid, 50, 30, silver, TX.brush));
      path(bez([46, 56 + lid], [56, 44 + lid], [108, 44 + lid], [118, 56 + lid]), silver[1]);
      path(bez([46, 57 + lid], [56, 45 + lid], [108, 45 + lid], [118, 57 + lid]), silver[6]);
      oval(64, 49 + lid, 8, 3, silver[5]); oval(62, 48 + lid, 4, 1.5, silver[6]);
      rect(74, 34 + lid, 17, 8, cyl(74, 91, silver));
      rect(70, 40 + lid, 25, 4, cyl(70, 95, silver));
    }, silver[0]);
    part(() => {
      ring(82, 23 + lid, 13, 12, 5, ball(79, 20 + lid, 17, 16, silver));
      path(bez([73, 21 + lid], [74, 15 + lid], [80, 13 + lid], [85, 14 + lid], 8), silver[6]);
    }, silver[0]);
    const g = frac(t / 48 * 1);
    if (g < 0.35) star(52 + g * 40, 52, 6 * Math.sin(g / 0.35 * Math.PI), silver[6], silver[2]);
    // 湯気
    steam(34, 66, 56, t, 0.1, 4); steam(130, 68, 58, t, 0.55, 4);
    steam(24, 80, 56, t, 0.75, 3); steam(140, 82, 60, t, 0.3, 3);
    steam(52, 50, 36, t, 0.45, 3); steam(114, 50, 36, t, 0.9, 3);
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
return ceramic_egg_coddler_cup_hi;
},
function(){
const fx_alchemical_transmute_hi = (() => {
  // 金と紫の錬金泡が星へ変わる変成光　12fps・48コマ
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
    const vio = R("1c0838 36106a 561c9c 7c30c8 a654e8 cc88fa eac4ff ffffff");
    const gold = R("6a2c08 a85c0c e09418 ffc42c ffe468 fff8b8 ffffff");
    const pulse = sn(t, 2);
    // 渦の魔法陣
    part(() => {
      for (let y = 112; y <= 154; y++) for (let x = 14; x <= 150; x++) {
        const u = (x - 82) / 66, v = (y - 133) / 20, r = Math.hypot(u, v);
        if (r > 1) continue;
        const s = Math.sin(Math.atan2(v, u) * 3 + r * 10 - t / 48 * TAU * 3);
        let l = 0.78 - r * 0.55 + s * 0.22;
        if (r > 0.88) l = v > 0 ? 0.55 : 0.4;
        if (r < 0.18) l = 0.95;
        px(x, y, pick(vio, l, x, y, 0.6));
      }
      ring(82, 133, 60, 17, 1, vio[5]);
    }, vio[0]);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + t / 48 * TAU / 5;
      const x = 82 + Math.cos(a) * 54, y = 133 + Math.sin(a) * 14;
      rect(x - 1, y - 2, 2, 5, gold[4]); rect(x - 2, y, 5, 1, gold[3]);
    }
    // 立ちのぼる光の筋
    for (let i = 0; i < 3; i++) {
      part(() => {
        for (let y = 130; y > 56; y -= 2) {
          const k = (130 - y) / 74;
          const x = 82 + Math.sin(k * 7 - t / 48 * TAU * 2 + i * TAU / 3) * (24 * (1 - k) + 3);
          rect(x, y, k < 0.5 ? 3 : 2, 2, k < 0.5 ? vio[3 + (i & 1)] : gold[2 + (i & 1)]);
        }
      }, vio[1]);
    }
    // 弾む泡（紫→金へ変成）
    const bubble = (x, y, r, c, sq) => part(() => {
      const rx = r * (1 + sq), ry = r * (1 - sq);
      oval(x, y, rx, ry, (a, b) => {
        const u = (a - x) / (rx + 0.5), v = (b - y) / (ry + 0.5), q = u * u + v * v;
        let l = 0.28 + q * 0.34 - u * 0.2 - v * 0.26;
        if (q > 0.6 && u + v > 0.5) l += 0.24;
        return pick(c, l, a, b, 0.6);
      });
      oval(x - rx * 0.38, y - ry * 0.4, rx * 0.22, ry * 0.18, c[c.length - 1]);
      px(x + rx * 0.45, y + ry * 0.4, c[c.length - 2]);
    }, c[0]);
    for (let i = 0; i < 9; i++) {
      const k = frac(t / 48 + i / 9);
      const s = i % 2 ? 1 : -1;
      const x = 82 + s * Math.sin(k * Math.PI) * (20 + (i * 13) % 28) + Math.sin(k * TAU * 2 + i) * 3;
      const y = 122 - k * 67 - Math.abs(Math.sin(k * Math.PI * 3)) * 5;
      const r = (6 + (i * 5) % 7) * (0.55 + 0.45 * Math.sin(k * Math.PI * 0.85 + 0.2));
      bubble(x, y, r, k < 0.62 ? vio.slice(1) : gold, Math.cos(k * Math.PI * 6) * 0.08);
    }
    bubble(32, 118 + pulse * 3, 9, vio.slice(1), pulse * 0.08);
    bubble(133, 116 - pulse * 3, 8, vio.slice(1), -pulse * 0.08);
    // 頂点の四芒星
    const cx = 82, cy = 45, R0 = 26 + Math.round(pulse * 3);
    part(() => {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + t / 48 * TAU / 4;
        const r0 = R0 * 0.62, r1 = R0 * (i & 1 ? 1.0 : 0.85) + 4;
        line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, gold[3], 2);
      }
    }, gold[1]);
    part(() => {
      const p = [];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU - Math.PI / 2, r = i & 1 ? R0 * 0.3 : R0;
        p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(p, ball(cx - 4, cy - 4, R0, R0, gold));
      for (let i = 0; i < 8; i += 2) poly([[cx, cy], p[i], p[(i + 1) % 8]], gold[i === 0 || i === 6 ? 5 : 3]);
      oval(cx, cy, 6, 6, ball(cx, cy, 9, 9, gold.slice(3)));
      oval(cx - 1, cy - 1, 3, 3, gold[6]);
    }, gold[0]);
    // 散る星粒
    for (let i = 0; i < 9; i++) {
      const k = frac(t / 48 * 2 + i * 0.23), a = i * 2.4;
      const x = cx + Math.cos(a) * (24 + k * 34), y = cy + Math.sin(a) * (14 + k * 16) + k * k * 12;
      if (k < 0.8) star(x, y, 6 * Math.sin(k / 0.8 * Math.PI) + 1, gold[4], gold[1]);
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
return fx_alchemical_transmute_hi;
},
function(){
const hospital_oxygen_flowmeter_hi = (() => {
  // 銀球が浮く壁掛けの酸素流量計　12fps・48コマ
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
    const steel = R("343a54 525a74 767e96 9ca6ba c4ccda e6ecf4 ffffff");
    const brass = R("4a2a0a 7c4c12 b47e1e e2b030 ffd860 fff4ac");
    const green = R("0a3a24 115c36 1c8448 2eae5c 5cd47c a8f4b0");
    const glass = R("3a6a96 5c94bc 86bcda b4dcee dcf2fa ffffff");
    const lift = sn(t);
    still("plate", () => {
      poly([[34, 26], [40, 20], [118, 20], [124, 26], [124, 128], [118, 134], [40, 134], [34, 128]], grad(36, 20, 122, 136, steel, 0.95, 0.4, TX.brush));
      path([[38, 28], [42, 24], [116, 24], [120, 28]], steel[6]);
      path([[38, 126], [42, 130], [116, 130], [120, 126], [120, 30]], steel[1]);
      for (const [x, y] of [[43, 30], [115, 30], [43, 122], [115, 122]]) {
        oval(x, y, 4, 4, ball(x - 1, y - 1, 5, 5, steel)); line(x - 2, y + 2, x + 2, y - 2, steel[0]);
      }
    }, steel[0]);
    // 透明管
    still("tube", () => {
      rect(57, 32, 34, 92, cyl(57, 91, glass));
      rect(63, 36, 22, 84, grad(63, 36, 86, 120, glass, 0.72, 0.5));
      for (let i = 0; i <= 14; i++) {
        const y = 42 + i * 5.3;
        rect(64, y, i % 2 ? 5 : 9, 1, rgb("#1c3660"));
      }
      rect(81, 36, 3, 84, glass[4]); rect(84, 40, 1, 74, glass[5]); rect(60, 34, 2, 88, glass[5]);
    }, rgb("#1c2c50"));
    // 銀の球
    const by = Math.round(78 - lift * 26);
    part(() => {
      oval(74, by, 10, 10, ball(73, by - 1, 12, 12, steel));
      oval(70, by - 4, 3, 2.5, steel[6]);
      path(bez([68, by + 6], [72, by + 9], [78, by + 8], [81, by + 3], 8), steel[4]);
    }, rgb("#14203c"));
    for (let i = 0; i < 7; i++) {
      const k = frac(t / 48 * 2 + i * 0.31), x = 66 + hash(i, 3) * 15 + Math.sin(k * TAU * 2) * 1.5, y = 117 - k * (112 - by - 12);
      if (y > by + 11) { ring(x, y, 2, 2, 1, glass[5]); }
    }
    // 上下の真鍮金具
    still("caps", () => {
      for (const y of [28, 118]) {
        rect(53, y - 4, 42, 11, cyl(53, 95, brass, TX.brush));
        rect(51, y - 1, 46, 3, cyl(51, 97, brass));
      }
      rect(64, 11, 20, 14, cyl(64, 84, brass));
      for (let x = 67; x < 83; x += 4) rect(x, 13, 1, 10, brass[1]);
      rect(61, 9, 26, 4, cyl(61, 87, brass));
      rect(64, 126, 20, 10, cyl(64, 84, brass));
    }, brass[0]);
    // 目盛りの色札（文字なし）
    still("tag", () => {
      rect(99, 52, 16, 38, grad(99, 52, 115, 90, R("7a1420 b42430 e0484c f8827c"), 0.95, 0.35));
      rect(102, 56, 10, 30, rgb("#f4f0ea"));
      for (let y = 59; y < 84; y += 5) rect(104, y, 6, 2, rgb("#b42430"));
    }, rgb("#3a0a14"));
    // 出口ホース
    part(() => {
      const p = bez([96, 140], [122, 136], [134, 152], [144, 122], 26);
      path(p, green[3], 9);
      path(p.map(q => [q[0] - 1, q[1] - 2]), green[5], 2);
      for (let i = 2; i < p.length; i += 3) oval(p[i][0], p[i][1] + 2, 3, 2, green[1]);
      rect(139, 112, 11, 12, cyl(139, 150, brass));
    }, green[0]);
    // 緑の調整つまみ
    const rot = sn(t) * 0.35;
    part(() => {
      rect(40, 134, 58, 12, cyl(40, 98, brass));
      rect(68, 130, 12, 8, cyl(68, 80, steel));
    }, brass[0]);
    part(() => {
      oval(48, 140, 18, 14, ball(44, 135, 24, 19, green));
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU + rot;
        const x = 48 + Math.cos(a) * 15, y = 140 + Math.sin(a) * 11.5;
        oval(x, y, 3, 3, ball(x - 1, y - 1, 4, 4, green));
      }
      oval(48, 140, 9, 7, ball(46, 137, 12, 10, green));
      line(48, 140, 48 + Math.cos(rot * 2 - 1.9) * 8, 140 + Math.sin(rot * 2 - 1.9) * 6, green[5], 2);
    }, green[0]);
    const g = frac(t / 48);
    if (g < 0.3) star(88, 44 + g * 90, 5 * Math.sin(g / 0.3 * Math.PI), glass[5], glass[1]);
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
return hospital_oxygen_flowmeter_hi;
},
function(){
const web_font_ligature_blend_hi = (() => {
  // 二つの図形が滑らかに繋がる書体装飾UI　12fps・48コマ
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
    const blue = R("0c1c58 14338c 1e55c0 2e7ee4 54a8f8 98d2ff e4f6ff");
    const green = R("083428 0e5640 167c54 24a466 4ccc7c 92eca0 e0ffe0");
    const gold = R("6a3408 a86410 e09a1c ffc830 ffe870 fffbc8 ffffff");
    const ui = R("3a3e66 6a72a4 a8b0d8 e4e8fc ffffff");
    const pink = R("8a1c58 d0408c ff7cb8 ffc4e0");
    const near = sn(t) * 3;
    // 下の欧文基準線
    for (let x = 14; x <= 150; x += 6) { rect(x, 134, 3, 2, ui[1]); rect(x, 34, 3, 2, ui[1]); }
    const thick = (p, ramp, w) => {
      for (let i = 0; i < p.length; i++) oval(p[i][0], p[i][1], w, w, ramp[1]);
      for (let i = 0; i < p.length; i++) oval(p[i][0] - 1, p[i][1] - 1, w - 2, w - 2, ramp[2]);
      for (let i = 0; i < p.length; i++) oval(p[i][0] - 2, p[i][1] - 2, w - 4, w - 4, ramp[3]);
      for (let i = 0; i < p.length; i++) oval(p[i][0] - 3, p[i][1] - 3, w - 7, w - 7, ramp[4]);
      for (let i = 2; i < p.length - 2; i++) px(p[i][0] - 4, p[i][1] - 4, ramp[5]);
    };
    // 青い丸輪
    part(() => {
      const p = [];
      for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; p.push([46 + near + Math.cos(a) * 25, 90 + Math.sin(a) * 30]); }
      thick(p, blue, 11);
    }, blue[0]);
    // 緑の曲線
    part(() => {
      const x = -near;
      const p = bez([138 + x, 52], [122 + x, 30], [86 + x, 46], [100 + x, 74], 50).concat(bez([100 + x, 74], [112 + x, 96], [148 + x, 90], [138 + x, 118], 50), bez([138 + x, 118], [128 + x, 138], [104 + x, 132], [96 + x, 122], 40));
      thick(p, green, 10);
    }, green[0]);
    // 黄金のリボン橋
    const bridge = bez([60 + near, 66], [86, 52], [80, 118], [106 - near, 104], 60);
    part(() => {
      for (let i = 0; i < bridge.length; i++) {
        const k = i / (bridge.length - 1), w = 6 + Math.sin(k * Math.PI) * 4;
        const q = bridge[i];
        oval(q[0], q[1], w, w, gold[1]);
      }
      for (let i = 0; i < bridge.length; i++) {
        const k = i / (bridge.length - 1), w = 4 + Math.sin(k * Math.PI) * 4;
        const flow = Math.sin(k * 9 - t / 48 * TAU * 2);
        oval(bridge[i][0] - 1, bridge[i][1] - 1, w, w, gold[flow > 0.7 ? 4 : flow > -0.2 ? 3 : 2]);
      }
      const s = Math.floor(frac(t / 48 * 1) * 60);
      for (let i = Math.max(0, s - 5); i <= Math.min(60, s + 5); i++) oval(bridge[i][0] - 2, bridge[i][1] - 2, 3, 3, gold[5]);
      path(bridge.slice(4, 56).map(q => [q[0] - 3, q[1] - 3]), gold[5]);
    }, gold[0]);
    // ベジェの操作点
    const handle = (ax, ay, bx, by, c) => {
      line(ax, ay, bx, by, c);
      part(() => { rect(ax - 3, ay - 3, 7, 7, ui[3]); rect(ax - 1, ay - 1, 3, 3, c); }, ui[0]);
      part(() => oval(bx, by, 3.5, 3.5, ball(bx - 1, by - 1, 5, 5, pink)), pink[0]);
    };
    handle(60 + near, 66, 90, 30 + sn(t, 1, 1) * 4, pink[1]);
    handle(106 - near, 104, 74, 146 + sn(t, 1, 2) * 3, pink[1]);
    for (const [x, y] of [[21 + near, 90], [46 + near, 60], [46 + near, 120], [138 - near, 52], [96 - near, 122]])
      part(() => { rect(x - 2, y - 2, 5, 5, ui[4]); px(x, y, blue[3]); }, ui[0]);
    for (const [x, y, ph] of [[22, 40, 0], [144, 144, 0.5], [128, 20, 0.25], [28, 136, 0.75]]) {
      const k = frac(t / 48 + ph);
      if (k < 0.5) star(x, y, 7 * Math.sin(k * TAU), gold[4], gold[1]);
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
return web_font_ligature_blend_hi;
},
function(){
const animal_hummingbird_moth_hi = (() => {
  // 鳥のようにホバリングするオオスカシバ　12fps・48コマ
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
    const green = R("22340c 3c5612 5c7c18 82a422 aac834 d4e85c f4fca0");
    const cream = R("8a7248 b09864 d4bc84 eedcaa fbf2d0 ffffff");
    const brown = R("240e0a 441c12 6a2c18 904222 b4602c d88a42");
    const dark = R("140a14 2a1626 46283a 6a4050 946070");
    const glass = R("6ca0c4 9cc6e0 c4e2f2 e8f6fd ffffff");
    const hover = Math.round(sn(t, 2) * 4);
    const flap = [0, 0.55, 1, 0.55][t % 4];
    const Y = hover;
    const wing = (bx, by, ang, L, W, back) => {
      const c = Math.cos(ang), s = Math.sin(ang);
      const pt = (u, v) => [bx + c * u * L - s * v * W, by + s * u * L + c * v * W];
      const outline = bez(pt(0, 0), pt(0.3, -1.1), pt(0.95, -1), pt(1, -0.1), 16).concat(bez(pt(1, -0.1), pt(0.95, 0.85), pt(0.4, 0.8), pt(0, 0), 16));
      part(() => {
        poly(outline, (x, y) => {
          const d = Math.hypot(x - bx, y - by) / L;
          if (back && (x + y) & 1 && d > 0.3) return glass[1];
          return pick(glass, 0.3 + d * 0.55 + noise(x * 0.2, y * 0.2) * 0.2, x, y);
        });
        for (const v of [-0.55, -0.15, 0.22, 0.52]) path(bez(pt(0, 0), pt(0.3, v * 0.5), pt(0.6, v), pt(0.93, v * 0.8 - 0.05), 14), brown[2]);
        path(outline.slice(0, 17), brown[1], 2);
        path(outline.slice(16), brown[3]);
      }, brown[0]);
    };
    // 奥の羽
    wing(88, 68 + Y, -1.15 + flap * 0.75, 56, 17, true);
    wing(94, 76 + Y, -0.45 + flap * 0.65, 42, 12, true);
    // 尾の房
    part(() => {
      for (let i = 0; i < 9; i++) {
        const a = -0.1 + i * 0.15 + sn(t, 2, i) * 0.04;
        const x = 118, y = 107 + Y;
        limb(x, y, 5, x + Math.cos(a) * 28, y + Math.sin(a) * 24, 1.2, i % 2 ? brown : brown.slice(1), TX.fur);
      }
    }, brown[0]);
    // 腹
    part(() => {
      const x = 105, y = 98 + Y;
      for (let b = y - 27; b <= y + 27; b++) for (let a = x - 30; a <= x + 30; a++) {
        const u = ((a - x) * 0.83 + (b - y) * 0.56) / 27, v = (-(a - x) * 0.56 + (b - y) * 0.83) / 18;
        if (u * u + v * v > 1) continue;
        const z = Math.sqrt(1 - u * u - v * v);
        let l = 0.2 + Math.max(0, -0.2 * u - 0.6 * v + 0.6 * z) * 0.8 + TX.fur(a, b);
        const band = u > 0.12 && u < 0.45;
        const belly = v > 0.35 && !band;
        px(a, b, pick(band ? brown : belly ? cream : green, l + (belly ? 0.15 : 0), a, b));
      }
    }, green[0]);
    // 胸と頭
    part(() => {
      oval(80, 82 + Y, 22, 19, ball(76, 77 + Y, 26, 23, green, TX.fur));
      oval(76, 94 + Y, 15, 9, ball(74, 90 + Y, 18, 13, cream, TX.fur));
    }, green[0]);
    part(() => oval(58, 76 + Y, 17, 16, ball(54, 71 + Y, 21, 20, green, TX.fur)), green[0]);
    // 脚
    for (const [x, y, k] of [[68, 98, 0], [80, 101, 1], [92, 108, 2]]) {
      const d = sn(t, 2, k) * 2;
      part(() => { line(x, y + Y, x - 7, y + 11 + Y, dark[2], 2); line(x - 7, y + 11 + Y, x - 4 + d, y + 22 + Y, dark[3], 2); }, dark[0]);
    }
    // 目
    part(() => {
      oval(52, 76 + Y, 8, 9, ball(50, 73 + Y, 11, 12, dark));
      oval(49, 72 + Y, 2.5, 3, rgb("#ffffff")); px(55, 80 + Y, rgb("#c48ab0"));
    }, dark[0]);
    // 触角
    for (const [dx, dy] of [[0, 0], [15, -5]]) {
      const s = sn(t, 2, dx) * 2;
      const p = bez([56 + dx * 0.4, 62 + Y], [50 + dx, 40 + Y], [36 + dx, 28 + Y], [24 + dx + s, 30 + dy + Y], 24);
      part(() => { path(p, dark[2], 2); oval(p[24][0], p[24][1], 4, 3, ball(p[24][0] - 1, p[24][1] - 1, 5, 4, dark)); path(p.slice(14), dark[3], 3); }, dark[0]);
    }
    // 口吻
    const curl = sn(t) * 4;
    part(() => {
      path(bez([44, 84 + Y], [24, 92 + Y], [14, 108 + Y], [18 + curl * 0.4, 134 + Y], 30), brown[4], 2);
      path(bez([18 + curl * 0.4, 134 + Y], [20 + curl * 0.6, 144 + Y], [30 + curl, 143 + Y], [28 + curl, 136 + Y], 14), brown[4], 2);
    }, brown[0]);
    // 手前の羽
    wing(78, 72 + Y, -2.05 + flap * 0.95, 56, 18, false);
    // 羽ばたきの風
    for (let i = 0; i < 3; i++) {
      const k = frac(t / 12 + i / 3), x = 138 + k * 12, y = 46 + i * 14 + Y;
      rect(x, y, 8 - k * 5, 2, glass[0]);
      rect(24 - k * 12, 56 + i * 9 + Y, 7 - k * 4, 2, glass[0]);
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
return animal_hummingbird_moth_hi;
}
]);
