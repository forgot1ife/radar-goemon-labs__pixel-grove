window.pixelBatch("9581-hi",[
function(){
const furn_stool_step_hi = (() => {
  // 木製踏み台　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WOOD = ramp("3a1a14 5c2c1a 7f401f a35a29 c27934 db994a edb968 fad792 ffefbe");
  // 斜投影：x=左右, y=高さ, z=奥行き
  const P = (x, y, z) => [18 + x + z * 0.5, 144 - y - z * 0.42];
  const face = pts => pts.map(p => P(p[0], p[1], p[2]));
  function wood(base, ax, ay, seed) {
    return (x, y) => {
      const u = x * ax + y * ay, v = y * ax - x * ay;
      const g = frac(v * 0.17 + noise(u * 0.045 + seed, v * 0.09) * 2.6 + seed * 0.37);
      const knot = noise(u * 0.09 + seed * 3, v * 0.16) > 0.8 ? -0.09 : 0;
      return tone(WOOD, base + (g < 0.13 ? -0.15 : g < 0.26 ? 0.075 : 0) + knot + (noise(u * 0.3, v * 1.1) - 0.5) * 0.11, x, y);
    };
  }
  const PROFILE = [[0, 0], [0, 36], [34, 36], [34, 68], [74, 68], [74, 0], [61, 0], [57, 12], [49, 19], [29, 19], [20, 12], [15, 0]];
  function peg(x, y) {
    ell(x, y, 2.6, 2.2, rgb("#4a2214"));
    ell(x, y - 0.3, 1.6, 1.3, rgb("#d9a05a"));
    px(x - 1, y - 1, rgb("#ffe6ae"));
  }

  // 左の側板（内側の面）と後ろの貫
  const innerSide = layer(() => {
    poly(face(PROFILE.map(p => [15, p[1], p[0]])), wood(0.2, 0.05, 1, 2));
  });
  const backRail = layer(() => {
    poly(face([[14, 8, 64], [82, 8, 64], [82, 20, 64], [14, 20, 64]]), wood(0.18, 1, 0, 9));
  });
  // 上段を支える蹴込み板（手掛け穴つき）
  const riser = layer(() => {
    poly(face([[14, 38, 40], [82, 38, 40], [82, 68, 40], [14, 68, 40]]), wood(0.36, 1, 0, 4));
    const a = P(34, 54, 40);
    rrect(a[0], a[1] - 4, 30, 9, 4, rgb("#3a1a14"));
    line(a[0] + 4, a[1] + 5, a[0] + 26, a[1] + 5, rgb("#e6ae60"));
  });
  const frontRail = layer(() => {
    poly(face([[14, 15, 9], [82, 15, 9], [82, 29, 9], [14, 29, 9]]), wood(0.42, 1, 0, 6));
    const a = P(24, 22, 9), b = P(72, 22, 9);
    peg(a[0], a[1]); peg(b[0], b[1]);
  });
  // 右の側板（外側の面）
  const rightSide = layer(() => {
    poly(face(PROFILE.map(p => [90, p[1], p[0]])), wood(0.3, 0.02, 1, 7));
    const arch = [[15, 0], [20, 12], [29, 19], [49, 19], [57, 12], [61, 0]].map(p => P(90, p[1], p[0]));
    path(arch.map(p => [p[0], p[1] - 1]), rgb("#dc9e52"), 2);
    path(arch.map(p => [p[0], p[1] - 3]), rgb("#5c2c1a"));
    for (const [z, y] of [[8, 25], [27, 25], [44, 57], [64, 57], [68, 25]]) {
      const q = P(90, y, z);
      peg(q[0], q[1]);
    }
  });
  const legs = layer(() => {
    for (const x of [6, 80]) {
      poly(face([[x, 0, 0], [x + 10, 0, 0], [x + 10, 30, 0], [x, 30, 0]]), wood(x < 40 ? 0.62 : 0.54, 0.04, 1, x));
      const q = P(x + 5, 3, 0);
      line(q[0] - 4, q[1], q[0] + 4, q[1], rgb("#5c2c1a"), 2);
    }
  });
  const upperLegs = layer(() => {
    for (const x of [6, 80]) poly(face([[x, 36, 35], [x + 10, 36, 35], [x + 10, 68, 35], [x, 68, 35]]), wood(x < 40 ? 0.58 : 0.5, 0.04, 1, x + 3));
  });

  function tread(y0, z0, z1, seed) {
    const front = layer(() => {
      poly(face([[0, y0 - 8, z0], [96, y0 - 8, z0], [96, y0, z0], [0, y0, z0]]), wood(0.56, 1, 0, seed + 1));
      const a = P(0, y0 - 1, z0), b = P(96, y0 - 1, z0);
      line(a[0] + 1, a[1], b[0] - 1, b[1], rgb("#ffe3a4"));
    });
    const end = layer(() => {
      const q = face([[96, y0 - 8, z0], [96, y0, z0], [96, y0, z1], [96, y0 - 8, z1]]);
      const c = P(96, y0 - 10, (z0 + z1) / 2);
      poly(q, (x, y) => {
        const d = Math.hypot((x - c[0]) * 1.1, (y - c[1]) * 1.5) + noise(x * 0.2, y * 0.2) * 2;
        return tone(WOOD, frac(d / 4.4) < 0.34 ? 0.2 : 0.36, x, y);
      });
    });
    const top = layer(() => {
      poly(face([[0, y0, z0], [96, y0, z0], [96, y0, z1], [0, y0, z1]]), wood(0.74, 1, 0, seed));
      // 板の継ぎ目と滑り止め溝
      const m = (z0 + z1) / 2;
      const a = P(1, y0, m), b = P(95, y0, m);
      line(a[0], a[1], b[0], b[1], rgb("#8a4722"));
      line(a[0] + 1, a[1] + 1, b[0] - 1, b[1] + 1, rgb("#ffe0a0"));
      for (const x of [9, 87]) {
        for (const z of [z0 + 8, z1 - 8]) { const q = P(x, y0, z); peg(q[0], q[1]); }
      }
      const c = P(30, y0, z0 + 8), d = P(66, y0, z0 + 8);
      for (let x = c[0]; x < d[0]; x += 4) line(x, c[1], x + 2, c[1], rgb("#a35a29"));
    });
    return { front, end, top };
  }
  const low = tread(36, -3, 34, 11);
  const high = tread(74, 31, 74, 17);

  function scene(f) {
    stamp(innerSide);
    stamp(backRail);
    stamp(riser);
    stamp(upperLegs);
    stamp(frontRail);
    stamp(rightSide);
    shadow(low.front, 0, 6);
    stamp(legs);
    const sweep = f * 7 - 20;
    stamp(low.end); stamp(low.front); stamp(low.top);
    sheen(low.top, sweep + 70, 9, 0.6);
    sheen(low.front, sweep + 73, 7, 0.35);
    stamp(high.end);
    shadow(high.front, 0, 4);
    stamp(high.front); stamp(high.top);
    sheen(high.top, sweep + 46, 9, 0.6);
    sheen(high.front, sweep + 50, 7, 0.35);
    twinkle(f, 9, 66, 49, 7);
    twinkle(f, 20, 134, 46, 5);
    twinkle(f, 30, 38, 103, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_stool_step_hi;
},
function(){
const furn_bedside_lamp_hi = (() => {
  // 丸いナイトライト　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const MOON = ramp("8e5a5e b47a6c d29a74 e8ba83 f7d699 ffeab8 fff6d8 ffffff");
  const WOOD = ramp("33180f 542817 76391d 9b5127 bd6f33 d99147 eeb366 ffd793");
  const CX = 82, CY = 67, R = 50;
  const craters = [[102, 52, 11], [64, 85, 9.5], [98, 90, 7], [57, 50, 6.5], [83, 35, 5], [115, 74, 4.2], [78, 66, 3.4], [44, 72, 3.6], [88, 104, 4]];
  // 月面ガラス球の明るさを先に計算しておく
  const gi = [], gv = [], rim = [];
  for (let y = CY - R; y <= CY + R; y++) {
    for (let x = CX - R; x <= CX + R; x++) {
      const u = (x - CX) / R, v = (y - CY) / R, d = u * u + v * v;
      if (d > 1.006) continue;
      const z = Math.sqrt(Math.max(0, 1 - d));
      let l = 0.34 + 0.36 * z + 0.26 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      l += (noise(x * 0.075, y * 0.075) - 0.5) * 0.17 + (noise(x * 0.21 + 9, y * 0.21) - 0.5) * 0.08;
      for (const [a, b, r] of craters) {
        const q = Math.hypot(x - a, y - b) / r;
        if (q < 1.25) {
          const side = ((x - a) + (y - b)) / r;
          if (q < 1) l += -0.1 * (1 - q * q * q) + (q > 0.62 && side > 0.35 ? 0.09 : 0) - (q > 0.6 && side < -0.45 ? 0.07 : 0);
          else l += side < -0.3 ? 0.06 : side > 0.5 ? -0.04 : 0;
        }
      }
      if (v > 0.66) l += (v - 0.66) * 0.55 * (1 - Math.abs(u));
      gi.push(y * N + x); gv.push(l);
    }
  }
  const inGlobe = new Uint8Array(N * N);
  for (const i of gi) inGlobe[i] = 1;
  for (let i = N; i < N * N - N; i++) {
    if (!inGlobe[i] && (inGlobe[i - 1] || inGlobe[i + 1] || inGlobe[i - N] || inGlobe[i + N])) rim.push(i);
  }

  // ろくろ挽きの木の台座
  const widths = [[108, 33], [114, 36], [119, 29], [123, 27], [129, 35], [135, 41], [142, 43]];
  function halfW(y) {
    for (let i = 1; i < widths.length; i++) {
      if (y <= widths[i][0]) {
        const [a, p] = widths[i - 1], [b, q] = widths[i];
        const t = (y - a) / (b - a);
        return p + (q - p) * t * t * (3 - 2 * t);
      }
    }
    return 43;
  }
  function turned(x, y) {
    const w = halfW(y), u = (x - CX) / w;
    const grain = frac((y + noise(x * 0.06, y * 0.2) * 5) / 4.3) < 0.2 ? -0.1 : 0;
    let l = 0.12 + 0.72 * Math.max(0, Math.cos((u + 0.4) * 1.25)) + (u > 0.84 ? 0.14 : 0) + grain + (noise(x * 0.5, y * 0.18) - 0.5) * 0.08;
    if (y === 121 || y === 122 || y === 133) l -= 0.26;
    if (y === 123 || y === 134) l += 0.18;
    return tone(WOOD, l, x, y);
  }
  const foot = layer(() => {
    ell(CX, 142, 43, 8, (x, y) => tone(WOOD, 0.34 - (x - CX) / 140, x, y));
  });
  const stem = layer(() => {
    for (let y = 111; y <= 142; y++) {
      const w = Math.round(halfW(y));
      for (let x = CX - w; x <= CX + w; x++) px(x, y, turned(x, y));
    }
  });
  const cord = layer(() => {
    tube(bez([112, 140], [134, 156], [140, 136], [152, 140]), 2.2, 2, rod(ramp("241a2e 41334e 6a587a a392ae")));
    rrect(149, 137, 5, 7, 2, rgb("#6a587a"));
  });
  const knob = layer(() => {
    ell(CX, 128, 6.5, 6, ball(ramp("5e3410 8f5a18 c48a2a e9bb4a ffe489 fffbe0"), CX - 1, 127, 7, 7));
    line(CX - 2, 128, CX + 2, 126, rgb("#7a4a12"), 2);
  });
  const collarBack = layer(() => {
    ell(CX, 111, 37, 9, (x, y) => tone(WOOD, 0.6 - (x - CX) / 110, x, y));
    ell(CX, 110, 30, 6, rgb("#54281a"));
  });
  const gloss = layer(() => {
    for (let a = 3.35; a < 4.45; a += 0.015) {
      const w = Math.sin((a - 3.35) / 1.1 * Math.PI) * 3.6;
      for (let k = 0; k < w; k++) px(CX + Math.cos(a) * (41 - k), CY + Math.sin(a) * (41 - k), WHITE);
    }
    ell(46, 77, 2, 3, WHITE);
  }, { bevel: 0, line: 0 });

  function scene(f) {
    const pulse = 0.5 - 0.5 * Math.cos(f / 48 * TAU * 2);
    stamp(cord);
    stamp(foot); stamp(stem); stamp(knob);
    stamp(collarBack);
    // 光の筋（球の上半分を囲む）
    const ray = rgb("#ffd978");
    [180, 212, 244, 270, 296, 328, 360].forEach((deg, i) => {
      const a = deg * Math.PI / 180, p = 0.5 - 0.5 * Math.cos(f / 48 * TAU * 2 - (i % 2) * 1.2);
      const r0 = 55 + p * 2, len = 1 + p * 4;
      put(() => {
        line(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0, CX + Math.cos(a) * (r0 + len), CY + Math.sin(a) * (r0 + len), ray, 2);
      }, { bevel: 0, line: rgb("#d0892f") });
    });
    const add = -0.17 + pulse * 0.23;
    const edge = mix(rgb("#6e3a38"), rgb("#a9673c"), pulse);
    for (let k = 0; k < rim.length; k++) screen[rim[k]] = edge;
    for (let k = 0; k < gi.length; k++) {
      const i = gi[k];
      screen[i] = tone(MOON, gv[k] + add, i % N, (i / N) | 0);
    }
    stamp(gloss);
    // 台座の受け皿の手前側と、木に映る灯り
    put(() => {
      for (let x = CX - 36; x <= CX + 36; x++) {
        const u = (x - CX) / 36, s = Math.sqrt(Math.max(0, 1 - u * u));
        for (let y = Math.round(111 + s * 2); y <= Math.round(112 + s * 9); y++) {
          const top = y < 112 + s * 5;
          px(x, y, top ? mix(tone(WOOD, 0.86 - Math.abs(u) * 0.3, x, y), rgb("#fff1c4"), pulse * 0.65 * (1 - u * u))
            : tone(WOOD, 0.55 - u * 0.3, x, y));
        }
      }
    });
    for (let k = 0; k < 4; k++) {
      const t = frac(f / 48 + k * 0.25), side = k % 2 ? 1 : -1;
      const x = CX + side * (50 + (k > 1 ? 10 : 4)) + Math.sin(t * TAU + k) * 3;
      star(x, 108 - t * 40, 3.4 * Math.sin(t * Math.PI), "#ffe9a0", "#c58a34");
    }
    twinkle(f, 14, 112, 34, 7);
    twinkle(f, 36, 49, 38, 5);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_bedside_lamp_hi;
},
function(){
const app_dishwasher_mini_hi = (() => {
  // 卓上食洗機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const BODY = ramp("525a7a 7b87a8 a9b7d2 ced9ea e9f1f9 ffffff");
  const CHROME = ramp("333a56 596484 8a97b5 c3cfe2 f4f9ff");
  const SEA = ramp("0c1730 122442 1b3660 274d7c 376a99");
  const DARK = ramp("161a2c 252c44 39435f 56637f 7d8ba6");
  const feet = layer(() => {
    for (const x of [24, 102]) rrect(x, 138, 16, 9, 3, lin(DARK, 0, 137, 0, 148));
    rrect(132, 128, 11, 10, 3, rgb("#252c44"));
  });
  const shell = layer(() => {
    poly([[122, 40], [146, 26], [146, 126], [122, 142]], (x, y) => tone(BODY, 0.46 - (x - 122) / 90 - (y - 40) / 420, x, y));
    for (let k = 0; k < 6; k++) line(128, 92 + k * 6, 140, 85 + k * 6, rgb("#525a7a"), 2);
    for (let k = 0; k < 6; k++) line(128, 94 + k * 6, 140, 87 + k * 6, rgb("#d5dfee"));
  });
  const top = layer(() => {
    poly([[18, 42], [42, 26], [146, 26], [123, 42]], (x, y) => tone(BODY, 0.98 - (y - 26) / 70 - x / 900, x, y));
    ell(112, 32, 13, 4, (x, y) => tone(CHROME, 0.75 - (y - 32) / 9 - (x - 112) / 60, x, y));
    ell(112, 31, 7, 2, rgb("#8fc4e8"));
    px(108, 30, WHITE); px(109, 30, WHITE);
    line(36, 30, 94, 30, rgb("#ffffff"));
  });
  const front = layer(() => {
    rrect(16, 40, 109, 103, 9, (x, y) => {
      const u = (x - 16) / 108, v = (y - 40) / 102;
      return tone(BODY, 0.94 - u * u * 0.34 - v * 0.2 - (u > 0.94 ? 0.2 : 0) - (v > 0.93 ? 0.18 : 0), x, y);
    });
    line(19, 116, 121, 116, rgb("#8a97b5"));
    line(19, 117, 121, 117, rgb("#ffffff"));
  });
  const handle = layer(() => {
    for (const x of [40, 96]) rrect(x, 45, 6, 8, 2, rgb("#596484"));
    cap(34, 49, 107, 49, 3.8, 3.8, (x, y) => tone(CHROME, 0.95 - (y - 45) / 9, x, y));
  });
  const gx = 27, gy = 58, gw = 87, gh = 54;
  const bezel = layer(() => {
    rrect(gx - 3, gy - 3, gw + 6, gh + 6, 10, (x, y) => tone(CHROME, 0.82 - (x - gx + y - gy) / 190, x, y));
  });
  const chamber = layer(() => {
    rrect(gx, gy, gw, gh, 8, (x, y) => tone(SEA, 0.2 + (y - gy) / 100 + (Math.abs(x - 70) < 20 ? 0.12 : 0), x, y));
  }, { bevel: 0, line: rgb("#1a2038") });
  const plates = layer(() => {
    for (const cx of [48, 70, 92]) {
      ell(cx, 83, 10.5, 17, (x, y) => tone(BODY, 0.98 - (x - cx + 10) / 42 - (y - 66) / 130, x, y));
      for (let a = 0; a < TAU; a += 0.03) px(cx + Math.cos(a) * 8.2, 83 + Math.sin(a) * 14, rgb(Math.cos(a + 0.9) > 0 ? "#3f8fd0" : "#8fd0f4"));
      ell(cx + 1, 83, 4.5, 9, (x, y) => tone(BODY, 0.55 + (x - cx) / 18 + (y - 83) / 60, x, y));
    }
  });
  const rack = layer(() => {
    line(33, 97, 108, 97, rgb("#c3cfe2"), 2);
    for (const x of [37, 59, 81, 103]) line(x, 88, x, 97, rgb("#8a97b5"), 2);
    line(34, 97, 34, 104, rgb("#8a97b5")); line(107, 97, 107, 104, rgb("#8a97b5"));
  }, { bevel: 0 });
  const panel = layer(() => {
    rrect(24, 122, 94, 14, 5, (x, y) => tone(DARK, 0.5 - (y - 122) / 34, x, y));
  });
  const buttons = layer(() => {
    for (const x of [62, 75, 88]) rrect(x, 125, 9, 8, 3, lin(CHROME, 0, 124, 0, 136));
    ell(107, 129, 6, 6, ball(CHROME, 106, 128, 7, 7));
    line(107, 129, 110, 125, rgb("#333a56"), 2);
  });
  const glare = layer(() => {
    for (let y = gy + 4; y < gy + 34; y++) {
      const x = gx + 36 - (y - gy);
      if (x > gx + 3) { px(x, y, rgb("#d6f0ff")); px(x + 1, y, rgb("#a9d8f6")); }
      if (x + 8 > gx + 3) px(x + 8, y, rgb("#a9d8f6"));
    }
    line(gx + 8, gy + 3, gx + 30, gy + 3, rgb("#e8f7ff"));
  }, { bevel: 0, line: 0 });
  const inside = (x, y) => x > gx + 1 && x < gx + gw - 2 && y > gy + 1 && y < gy + gh - 2;
  function wet(x, y, c) { if (inside(x, y)) px(x, y, c); }

  function scene(f) {
    stamp(feet); stamp(shell); stamp(top); stamp(front); stamp(handle);
    stamp(bezel); stamp(chamber); stamp(plates); stamp(rack);
    // 回転する噴射アーム
    const a = f / 24 * TAU, ex = Math.cos(a) * 33, ey = Math.sin(a) * 2.5;
    cap(70 - ex, 105 - ey, 70 + ex, 105 + ey, 2.6, 2.6, (x, y) => rgb(y < 105 ? "#8fe0ff" : "#2f82b8"));
    ell(70, 105, 5, 3.5, rgb("#c8f2ff"));
    const water = rgb("#8fe4ff"), pale = rgb("#e4faff"), deep = rgb("#48aee0");
    for (let j = 0; j < 8; j++) {
      const sx = 70 + ex * (j / 3.5 - 1), dir = Math.sin(j * 2.3 + 1);
      for (let k = 0; k < 14; k++) {
        const t = frac(f / 12 + j * 0.37 + k / 14);
        const x = sx + dir * t * 11, y = 103 - 46 * t + 26 * t * t;
        const c = k % 3 === 0 ? pale : k % 3 === 1 ? water : deep;
        wet(x, y, c); wet(x + 1, y, c); if (t < 0.75) { wet(x, y + 1, c); wet(x + 1, y + 1, water); }
        if (k === 0) { wet(x - 1, y, water); wet(x, y - 1, WHITE); }
      }
    }
    // 皿に当たって弾ける泡
    const spots = [[44, 70], [66, 78], [96, 69], [55, 90], [84, 86], [100, 93], [38, 86], [78, 66]];
    spots.forEach(([x, y], i) => {
      const t = (f + i * 5) % 16;
      if (t > 10) return;
      const r = 1 + t * 0.34;
      if (t < 7) {
        for (let q = 0; q < TAU; q += 0.25) wet(x + Math.cos(q) * r, y + Math.sin(q) * r, pale);
        wet(x - 1, y - 1, WHITE);
      } else {
        for (let q = 0; q < 6; q++) wet(x + Math.cos(q * 1.05) * (r + 2), y + Math.sin(q * 1.05) * (r + 2), water);
      }
    });
    for (let i = 0; i < 26; i++) {
      const x = gx + 4 + hash(i, 5) * (gw - 8) + Math.sin(f / 48 * TAU * 2 + i) * 2;
      const y = gy + gh - 4 - frac(f / 48 + hash(i, 9)) * (gh - 6) * 0.3;
      wet(x, y, i % 3 ? pale : WHITE);
      if (i % 4 === 0) wet(x + 1, y, water);
    }
    stamp(glare);
    stamp(panel); stamp(buttons);
    const on = f % 24 < 14;
    put(() => { ell(36, 129, 3, 3, rgb(on ? "#7ff6ff" : "#2c8ea4")); px(35, 128, WHITE); }, { bevel: 0 });
    put(() => { ell(48, 129, 3, 3, rgb(f % 16 < 8 ? "#8ff0a6" : "#2f8a58")); px(47, 128, WHITE); }, { bevel: 0 });
    twinkle(f, 4, 30, 46, 6, "#aee8ff", "#3a7fb0");
    twinkle(f, 28, 134, 52, 5, "#aee8ff", "#3a7fb0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_dishwasher_mini_hi;
},
function(){
const app_electric_griddle_hi = (() => {
  // たこ焼きホットプレート　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const RED = ramp("4a0b22 75122a a31d30 cc2e38 e94a46 f8735e ffab8c ffdccb");
  const IRON = ramp("16121f 232031 34304a 4b4766 6b6788");
  const CHROME = ramp("363c58 626d8c 98a5c0 cfd9ea ffffff");
  const BATTER = ramp("6a2a10 98430f c5661a e58a2a f5ae45 ffd06c ffe9a8");
  const SAUCE = ramp("26090c 42130f 621f13 87341a ab5228 d98a52");
  const rows = [
    { y: 66, r: 10.5, xs: [52, 72, 92, 112] },
    { y: 80, r: 12, xs: [46, 70, 94, 118] },
    { y: 96, r: 13.5, xs: [40, 68, 96, 124] }
  ];
  const feet = layer(() => {
    for (const x of [24, 122]) rrect(x, 134, 18, 11, 4, lin(IRON, 0, 134, 0, 146));
  });
  const grips = layer(() => {
    for (const x of [9, 141]) {
      rrect(x, 100, 14, 18, 6, (i, j) => tone(IRON, 0.85 - (j - 100) / 24, i, j));
      line(x + 3, 104, x + 10, 104, rgb("#a9a5c8"));
    }
  });
  const rimTop = layer(() => {
    poly([[30, 52], [134, 52], [151, 110], [13, 110]], (x, y) => tone(RED, 0.82 - (y - 52) / 150 - (x - 82) / 330, x, y));
  });
  const iron = layer(() => {
    poly([[36, 57], [128, 57], [142, 105], [22, 105]], (x, y) => tone(IRON, 0.2 + (y - 57) / 130 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.16, x, y));
    line(37, 58, 127, 58, rgb("#16121f"), 2);
    line(24, 104, 140, 104, rgb("#8985a8"));
    for (const [x, y] of [[36, 64], [129, 64], [27, 99], [138, 99]]) { ell(x, y, 2.4, 2, rgb("#6b6788")); px(x - 1, y - 1, rgb("#d8d6ee")); }
  }, { bevel: 0.18 });
  const front = layer(() => {
    rrect(14, 108, 137, 29, 11, (x, y) => {
      const v = (y - 108) / 28, u = (x - 82) / 68;
      let l = 0.62 - v * 0.34 - u * u * 0.2 - u * 0.08;
      if (y > 109 && y < 114) l += 0.2;
      return tone(RED, l, x, y);
    });
    line(24, 115, 62, 115, rgb("#ffdccb"), 2);
    line(68, 115, 74, 115, rgb("#ffdccb"), 2);
  });
  const belt = layer(() => {
    rrect(15, 129, 135, 4, 1, (x, y) => tone(CHROME, 0.9 - (y - 129) / 5 - Math.abs(x - 60) / 240, x, y));
  });
  const controls = layer(() => {
    rrect(56, 117, 52, 11, 5, (x, y) => tone(RED, 0.12 + (y - 117) / 40, x, y));
    ell(96, 122, 8.5, 8, ball(CHROME, 94, 120, 10, 10));
    ell(96, 122, 4, 4, ball(CHROME, 96, 122, 5, 5, -0.1));
    line(96, 122, 99, 117, rgb("#c5303a"), 2);
    for (let k = 0; k < 4; k++) line(64 + k * 6, 124, 64 + k * 6, 126 - k, rgb("#ffb58f"), 2);
  });
  const holes = layer(() => {
    for (const row of rows) for (const x of row.xs) {
      ell(x, row.y + row.r * 0.32, row.r + 1.6, row.r * 0.78, (i, j) => tone(IRON, 0.02 + Math.max(0, j - row.y - row.r * 0.6) / 14, i, j));
      for (let a = 0.25; a < 2.9; a += 0.03) px(x + Math.cos(a) * (row.r + 1.6), row.y + row.r * 0.32 + Math.sin(a) * row.r * 0.78, rgb("#8985a8"));
    }
  }, { bevel: 0, line: 0 });
  function takoyaki(cx, cy, r, seed) {
    const ry = r * 0.88;
    ell(cx, cy, r, ry, (x, y) => {
      const u = (x - cx) / r, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lam = Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z);
      const sauceEdge = 0.06 + Math.sin(u * 6 + seed) * 0.15 + Math.sin(u * 13 + seed * 2) * 0.07;
      if (v < sauceEdge) return tone(SAUCE, 0.12 + 0.62 * lam + (v > sauceEdge - 0.14 ? 0.14 : 0), x, y);
      let l = 0.22 + 0.7 * lam + (noise(x * 0.42 + seed, y * 0.42) - 0.5) * 0.42;
      if (v > 0.66) l -= 0.14;
      return tone(BATTER, l, x, y);
    });
    // マヨネーズの波線
    const wave = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14 * 1.5 - 0.75;
      wave.push([cx + u * r, cy - ry * 0.34 + (i % 4 < 2 ? -1 : 1) * r * 0.17 + u * u * r * 0.3]);
    }
    path(wave.map(p => [p[0], p[1] + 1]), rgb("#d9ad6e"));
    path(wave, rgb("#fff4d0"), r > 11 ? 2 : 1);
    for (let i = 0; i < 9; i++) {
      const x = cx + (hash(i, seed) - 0.5) * r * 1.3, y = cy - ry * 0.45 + (hash(seed, i) - 0.5) * ry * 0.8;
      px(x, y, rgb(i % 3 ? "#56b84a" : "#9be060"));
      if (i % 2) px(x + 1, y, rgb("#2f7d38"));
    }
    ell(cx - r * 0.42, cy - ry * 0.58, r * 0.16, r * 0.11, rgb("#ffd9b0"));
    px(cx - r * 0.45, cy - ry * 0.6, WHITE);
  }
  const balls = rows.map((row, k) => layer(() => {
    row.xs.forEach((x, i) => takoyaki(x, row.y - row.r * 0.22, row.r, k * 7 + i * 3 + 1));
  }, { bevel: 0.14 }));
  const pick = layer(() => {
    line(72, 86, 87, 60, rgb("#e9c489"), 3);
    line(73, 87, 88, 61, rgb("#a9743f"));
    ell(87, 59, 2.5, 2.5, rgb("#ffe4b0"));
  });
  function flake(x, y, f, phase) {
    const s = Math.sin(f / 12 * TAU + phase);
    put(() => {
      poly([[x - 4, y], [x - 1 + s, y - 4 - s], [x + 3, y - 2], [x + 4 - s, y - 5 + s], [x + 3, y + 1], [x - 1, y + 2]], (i, j) => rgb(j < y - 1 ? "#ffd2a6" : "#e2986a"));
      line(x - 2, y, x + 2, y - 2, rgb("#b96a48"));
    }, { bevel: 0, line: rgb("#8a4430") });
  }

  function scene(f) {
    stamp(feet); stamp(grips); stamp(rimTop); stamp(iron); stamp(holes);
    for (let k = 0; k < 3; k++) {
      stamp(balls[k]);
      sheen(balls[k], f * 5 - 10 + k * 9, 6, 0.42);
    }
    stamp(pick);
    flake(68, 85, f, 0);
    flake(121, 84, f, 2);
    flake(48, 72, f, 4);
    // 油のはじける粒
    [[26, 99], [55, 101], [83, 104], [111, 101], [138, 97], [34, 80], [131, 79]].forEach(([x, y], i) => {
      const t = (f + i * 7) % 16;
      if (t < 6) {
        px(x, y - Math.sin(t / 6 * Math.PI) * 5, rgb("#ffe08a"));
        px(x + 1, y - Math.sin(t / 6 * Math.PI) * 5, rgb("#e8942f"));
      }
    });
    stamp(front); stamp(belt); stamp(controls);
    const lit = f % 24 < 16;
    put(() => {
      ell(40, 122, 5, 5, rgb(lit ? "#ffb52e" : "#a8541c"));
      ell(39, 121, 2, 2, rgb(lit ? "#fff2b0" : "#d98a3a"));
    }, { bevel: 0, line: rgb("#4a0b22") });
    steam(f, 46, 50, 34, 1, 3.6, 5);
    steam(f, 82, 46, 36, 3, 4, 6);
    steam(f, 118, 50, 34, 5, 3.6, 5);
    twinkle(f, 6, 33, 87, 6);
    twinkle(f, 22, 110, 68, 5);
    twinkle(f, 38, 91, 87, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_electric_griddle_hi;
},
function(){
const app_hand_blender_hi = (() => {
  // ハンドブレンダー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WHT = ramp("555e80 838fb0 b2c0da d8e3f1 f1f6fc ffffff");
  const STEEL = ramp("202842 3b4767 62728f 94a7c0 c8d8e8 f4faff");
  const TEAL = ramp("0e4a5a 17727d 29a3a2 55cfc2 a5f1df");
  const SOUP = ramp("8a3a14 b8601c dd8a26 f4ae38 ffd062 ffeaa4");
  const GRIP = ramp("333a54 4e5a78 6f7f9e 99a9c4 c6d4e6");
  const cord = layer(() => {
    tube(bez([136, 22], [156, 8], [153, 56], [141, 74]), 2.6, 2.6, rod(GRIP, -0.3));
    tube(bez([141, 74], [126, 94], [153, 96], [148, 116]), 2.6, 2.6, rod(GRIP, 0.3));
    cap(148, 116, 147, 126, 3.8, 3.8, rod(GRIP));
    line(145, 128, 145, 132, rgb("#c8d8e8"), 2); line(149, 128, 149, 132, rgb("#c8d8e8"), 2);
  }, { bevel: 0.15 });
  const boot = layer(() => {
    cap(132, 29, 139, 20, 9, 5, rod(GRIP));
  });
  const shaft = layer(() => {
    cap(64, 109, 100, 69, 6.2, 7.2, (x, y, s, u) => {
      const v = u + 0.05 * Math.sin(s * 9);
      return tone(STEEL, v < -0.72 ? 0.55 : v < -0.3 ? 1 : v < 0.02 ? 0.72 : v < 0.34 ? 0.36 : v < 0.68 ? 0.58 : 0.82, x, y);
    });
  });
  const handle = layer(() => {
    cap(108, 61, 129, 34, 13.5, 15.5, rod(WHT, -0.38));
  });
  const collar = layer(() => {
    cap(98, 72, 107, 62, 11.5, 12.2, rod(STEEL, -0.45));
    line(94, 62, 110, 76, rgb("#3b4767"));
    line(98, 58, 114, 72, rgb("#3b4767"));
    line(97, 59, 113, 73, rgb("#ffffff"));
  });
  const trim = layer(() => {
    cap(119, 55, 138, 31, 3, 3.4, rod(GRIP, 0.1));
    for (let k = 0; k < 5; k++) {
      const x = 121 + k * 4, y = 52 - k * 5;
      line(x - 1, y - 2, x + 2, y + 1, rgb("#333a54"));
    }
  }, { bevel: 0.2 });
  const buttons = layer(() => {
    cap(113, 49, 118, 43, 4.6, 4.6, rod(TEAL, -0.4));
    ell(125, 34, 4, 4.4, ball(TEAL, 124, 33, 5, 5));
    px(112, 47, WHITE); px(113, 46, WHITE); px(123, 32, WHITE);
  });
  const gloss = layer(() => {
    cap(101, 58, 122, 31, 1.6, 2.2, WHITE);
  }, { bevel: 0, line: 0 });
  const bellBack = layer(() => {
    ell(54, 126, 22.5, 11, rgb("#1c2238"));
  });
  const bell = layer(() => {
    cap(70, 104, 55, 120, 8, 21.5, (x, y, s, u) => {
      const v = u + 0.06 * Math.sin(s * 7);
      return tone(STEEL, v < -0.8 ? 0.5 : v < -0.42 ? 0.98 : v < -0.14 ? 0.78 : v < 0.2 ? 0.52 : v < 0.55 ? 0.28 : v < 0.8 ? 0.5 : 0.76, x, y);
    });
  });
  const rimRing = [];
  for (let a = 0; a < TAU; a += 0.012) rimRing.push([55 + Math.cos(a) * 21 - Math.sin(a) * 2, 126 + Math.sin(a) * 9.5 + Math.cos(a) * 3.5]);

  function scene(f) {
    const buzz = f % 4 === 1 ? 1 : f % 4 === 3 ? -1 : 0;
    const swirl = f / 24 * TAU;
    // スープの渦
    put(() => {
      ell(58, 136, 47, 13, (x, y) => {
        const u = (x - 58) / 47, v = (y - 136) / 13, d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u);
        const arm = frac(a / TAU * 3 + d * 1.7 - f / 24);
        let l = 0.5 - v * 0.14 + (arm < 0.24 ? 0.28 : arm < 0.34 ? 0.12 : 0) - (d > 0.86 ? 0.2 : 0);
        l += (noise(x * 0.2, y * 0.3) - 0.5) * 0.12;
        return tone(SOUP, l, x, y);
      });
    }, { bevel: 0.35 });
    stamp(cord);
    stamp(boot, buzz, 0); stamp(shaft, buzz, 0); stamp(handle, buzz, 0); stamp(trim, buzz, 0);
    stamp(gloss, buzz, 0);
    stamp(collar, buzz, 0); stamp(buttons, buzz, 0);
    stamp(bellBack, buzz, 0); stamp(bell, buzz, 0);
    sheen(bell, 176 + 40 * Math.sin(f / 48 * TAU * 2), 4, 0.55, buzz, 0);
    // ガードの開口部と回転する銀刃
    put(() => {
      ell(55 + buzz, 126, 19.5, 8.5, (x, y) => tone(STEEL, 0.02 + Math.max(0, (y - 122) / 50), x, y));
      for (let k = 0; k < 4; k++) {
        const a = swirl * 1 + k * TAU / 4;
        const tx = 55 + buzz + Math.cos(a) * 17, ty = 127 + Math.sin(a) * 6.5;
        const mx = 55 + buzz + Math.cos(a + 0.55) * 9.5, my = 127 + Math.sin(a + 0.55) * 4;
        poly([[55 + buzz, 125], [tx, ty], [mx, my], [55 + buzz, 129]], (x, y) => tone(STEEL, Math.sin(a) < 0 ? 0.7 : 0.92 - (x - 55) / 120, x, y));
        line(55 + buzz, 125, tx, ty, WHITE);
      }
      ell(55 + buzz, 126, 4, 2.8, ball(STEEL, 54 + buzz, 125, 5, 4));
    }, { bevel: 0, line: rgb("#202842") });
    put(() => {
      for (const [x, y] of rimRing) {
        const c = rgb(x < 46 ? "#f4faff" : x < 66 ? "#c8d8e8" : "#94a7c0");
        px(x + buzz, y, c); px(x + buzz, y + 1, c);
        if (y > 127) px(x + buzz, y + 2, rgb("#62728f"));
      }
    }, { bevel: 0, line: rgb("#202842") });
    // はじける泡
    const drops = [[25, 132, -1, 0], [101, 130, 1, 6], [33, 122, -1, 14], [90, 119, 1, 20], [29, 140, -1, 27], [104, 141, 1, 33], [42, 112, -1, 39], [86, 138, 1, 10]];
    drops.forEach(([x0, y0, dir, off], i) => {
      const t = ((f + off) % 24) / 24;
      const x = x0 + dir * t * 7, y = y0 - Math.sin(t * Math.PI) * 13;
      if (t < 0.72) {
        const r = 1.6 + (i % 3) * 0.9 + t * 1.3;
        put(() => { ell(x, y, r, r, ball(SOUP, x - 1, y - 1, r + 1, r + 1, 0.28)); px(x - r * 0.4, y - r * 0.4, WHITE); }, { bevel: 0, line: rgb("#8a3a14") });
      } else {
        const r = 4 + (t - 0.72) * 14;
        for (let q = 0; q < 6; q++) px(x + Math.cos(q * 1.047) * r, y + Math.sin(q * 1.047) * r, rgb("#e08f26"));
      }
    });
    if (f % 12 < 8) {
      for (let k = 0; k < 2; k++) {
        const r = 29 + k * 4 + (f % 12) * 0.5;
        put(() => {
          for (let a = 2.85; a < 3.55; a += 0.03) px(55 + Math.cos(a) * r, 119 + Math.sin(a) * r * 0.8, rgb("#e4f2ff"));
        }, { bevel: 0, line: rgb("#6f8fb0") });
      }
    }
    twinkle(f, 5, 47, 106, 6, "#dff2ff", "#4a78a0");
    twinkle(f, 27, 93, 80, 5, "#dff2ff", "#4a78a0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_hand_blender_hi;
},
function(){
const app_desk_heater_hi = (() => {
  // 小型足元ヒーター　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WHT = ramp("555a7e 828cb0 b0bbd8 d6dfef eef3fb ffffff");
  const WARM = ramp("561009 92210a cc4a0c f2741a ff9e2c ffc84a ffeb8c fffbe0");
  const CHROME = ramp("3a3f5c 626b8e 98a4c2 ced8ea ffffff");
  const plinth = layer(() => {
    for (const x of [34, 98]) rrect(x, 138, 16, 9, 3, lin(CHROME, 0, 130, 0, 150));
    rrect(28, 126, 90, 16, 8, (x, y) => tone(CHROME, 0.66 - (y - 126) / 40 - (x - 70) / 260, x, y));
    line(34, 129, 100, 129, rgb("#ffffff"));
  });
  const side = layer(() => {
    rrect(20, 31, 48, 103, 22, (x, y) => tone(WHT, 0.34 + (x - 20) / 180 - (y - 31) / 500 + (x < 25 ? 0.12 : 0), x, y));
    for (let k = 0; k < 8; k++) {
      cap(26, 66 + k * 7, 35, 68 + k * 7, 1.6, 1.6, rgb("#555a7e"));
      line(26, 69 + k * 7, 35, 71 + k * 7, rgb("#c2cde4"));
    }
  });
  const body = layer(() => {
    rrect(38, 26, 80, 108, 27, (x, y) => {
      const u = (x - 78) / 40, v = (y - 80) / 54;
      let l = 0.86 - u * 0.17 - v * 0.14 - Math.pow(Math.abs(u), 5) * 0.3 - (v > 0.84 ? (v - 0.84) * 1.6 : 0);
      return tone(WHT, l, x, y);
    });
  }, { bevel: 0.36 });
  const gloss = layer(() => {
    for (let a = 3.2; a < 4.5; a += 0.01) {
      const w = Math.sin((a - 3.2) / 1.3 * Math.PI) * 3;
      for (let k = 0; k < w; k++) px(64 + Math.cos(a) * (21 - k), 52 + Math.sin(a) * (21 - k), WHITE);
    }
    line(43, 57, 43, 96, WHITE, 2);
  }, { bevel: 0, line: 0 });
  const bezel = layer(() => {
    rrect(50, 46, 58, 68, 16, (x, y) => tone(CHROME, 0.96 - (x - 50 + y - 46) / 140, x, y));
  });
  const cavity = layer(() => {
    rrect(55, 51, 48, 58, 11, rgb("#561009"));
  }, { bevel: 0, line: rgb("#3a3f5c") });
  const knob = layer(() => {
    rrect(62, 19, 34, 10, 5, (x, y) => tone(CHROME, 0.9 - (y - 19) / 14 - (x - 62) / 90, x, y));
    for (let x = 66; x < 94; x += 4) line(x, 23, x, 27, rgb("#626b8e"));
    ell(79, 19, 13, 3.5, (x, y) => tone(CHROME, 0.92 - (y - 19) / 10, x, y));
    line(79, 18, 86, 19, rgb("#f2741a"), 2);
  });
  const foot = layer(() => {
    ell(64, 123, 5.5, 5, ball(CHROME, 62, 121, 7, 7));
    rrect(76, 120, 22, 7, 3, rgb("#3a3f5c"));
  });

  function scene(f) {
    const pulse = 0.5 - 0.5 * Math.cos(f / 24 * TAU);
    stamp(plinth); stamp(side); stamp(knob); stamp(body); stamp(gloss);
    stamp(bezel); stamp(cavity);
    // 赤熱する発熱体と横ルーバー
    put(() => {
      rrect(56, 52, 46, 56, 10, (x, y) => {
        const u = (x - 79) / 24, v = (y - 80) / 30;
        let l = 0.86 - (u * u + v * v) * 0.52 + pulse * 0.12;
        const coil = Math.abs(frac((x - 56) / 9.2) - 0.5);
        if (coil < 0.17) l += 0.22;
        l += (noise(x * 0.2, y * 0.2 - f / 4) - 0.5) * 0.14;
        return tone(WARM, l, x, y);
      });
    }, { bevel: 0, line: 0 });
    put(() => {
      for (let y = 57; y < 106; y += 8) {
        cap(57, y, 101, y, 1.5, 1.5, (x, j) => rgb(j < y ? "#ffffff" : j === y ? "#ced8ea" : "#828cb0"));
      }
      line(79, 53, 79, 106, rgb("#ced8ea"), 2);
    }, { bevel: 0, line: rgb("#92210a") });
    stamp(foot);
    put(() => {
      const c = rgb(f % 24 < 16 ? "#ffb52e" : "#b85a14");
      rrect(79, 122, 6, 3, 1, c);
      rrect(89, 122, 6, 3, 1, rgb("#8ff0a6"));
    }, { bevel: 0, line: 0 });
    // 前へ流れる暖気の波
    [[56, 0, 17], [74, 16, 0], [92, 32, 9], [108, 8, 22]].forEach(([y0, off, start], i) => {
      for (let n = 0; n < 2; n++) {
        const t = frac((f + off + n * 24) / 48);
        const head = 116 + t * 36, size = Math.sin(t * Math.PI);
        if (size < 0.18) continue;
        put(() => {
          const len = 8 + size * 14;
          for (let k = 0; k <= len; k++) {
            const x = head - k;
            if (x < 113) break;
            const y = y0 + (i - 1.5) * t * 7 + Math.sin(x * 0.27 - f / 48 * TAU * 4 + i) * (2 + t * 3);
            const r = 0.5 + size * 2.2 * (1 - k / (len + 2));
            ell(x, y, r, r, tone(WARM, 0.88 - k / len * 0.42, x | 0, y | 0));
          }
        }, { bevel: 0.2, line: rgb("#b33a0d") });
      }
    });
    for (let k = 0; k < 7; k++) {
      const t = frac(f / 48 * 2 + hash(k, 3));
      const x = 116 + t * 33, y = 48 + hash(k, 8) * 72 - t * 10;
      px(x, y, rgb("#ff9e2c")); px(x + 1, y, rgb("#ffc84a")); px(x, y - 1, rgb("#ffeb8c")); px(x - 1, y, rgb("#cc4a0c"));
    }
    twinkle(f, 12, 46, 41, 7, "#cfe4ff", "#6a78a8");
    twinkle(f, 34, 104, 34, 5, "#cfe4ff", "#6a78a8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_desk_heater_hi;
},
function(){
const app_electric_fan_stand_hi = (() => {
  // リビング扇風機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WHT = ramp("545c80 8490b2 b6c2dc dae3f2 f1f6fd ffffff");
  const BLUE = ramp("0f2a66 1a4a9c 246fc8 3f98e6 74c2fa b4e4ff e8f8ff");
  const DISC = ramp("647aa8 7e96c0 9cb4d6 bccfe8 dae7f6");
  const CX = 70, CY = 56, R = 45;
  const base = layer(() => {
    ell(72, 143, 40, 9, (x, y) => tone(WHT, 0.42 - (x - 72) / 150, x, y));
    ell(72, 138, 40, 9, (x, y) => tone(WHT, 0.9 - (x - 72) / 120 - (y - 138) / 40, x, y));
    ell(72, 136, 16, 4, (x, y) => tone(WHT, 0.62 + (y - 136) / 14, x, y));
  });
  const pole = layer(() => {
    cap(72, 99, 72, 136, 5.6, 6.4, rod(WHT, 0.42));
    cap(72, 114, 72, 119, 7.6, 7.6, rod(WHT, 0.42));
    line(66, 121, 78, 121, rgb("#8490b2"));
  });
  const buttons = layer(() => {
    const colors = ["#8ff0a6", "#8fd8ff", "#ffc870", "#ff8f8f"];
    colors.forEach((c, i) => {
      const x = 49 + i * 14;
      ell(x, 142 + (i === 0 || i === 3 ? -1 : 1), 4.6, 2.6, rgb(c));
      px(x - 2, 141 + (i === 0 || i === 3 ? -1 : 1), WHITE);
    });
  });
  const motor = layer(() => {
    ell(101, 56, 21, 25, ball(WHT, 96, 50, 26, 30));
    for (let k = -2; k <= 2; k++) line(113, 56 + k * 6, 119, 56 + k * 6, rgb("#545c80"), 2);
    cap(82, 78, 74, 100, 9, 7, rod(WHT, 0.4));
    ell(74, 100, 5, 5, ball(WHT, 72, 98, 6, 6, -0.1));
  });
  const disc = layer(() => {
    ell(CX, CY, R, R, (x, y) => tone(DISC, 0.3 + (x - CX + y - CY) / 160 + Math.hypot(x - CX, y - CY) / 110, x, y));
  }, { bevel: 0, line: 0 });
  // 金網（中心から放射する細い線と同心円）
  const wires = layer(() => {
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU;
      line(CX + Math.cos(a) * 12, CY + Math.sin(a) * 12, CX + Math.cos(a + 0.12) * R, CY + Math.sin(a + 0.12) * R,
        rgb(Math.cos(a + 0.8) < 0.2 ? "#f4f9ff" : "#c4d2ea"));
    }
    for (let a = 0; a < TAU; a += 0.008) px(CX + Math.cos(a) * 41, CY + Math.sin(a) * 41, rgb(Math.cos(a - 3.9) > 0 ? "#ffffff" : "#c4d2ea"));
  }, { bevel: 0, line: 0 });
  const ring = layer(() => {
    for (let y = CY - R - 5; y <= CY + R + 5; y++) {
      for (let x = CX - R - 5; x <= CX + R + 5; x++) {
        const d = Math.hypot(x - CX, y - CY);
        if (d < R - 1 || d > R + 4.3) continue;
        const a = Math.atan2(y - CY, x - CX);
        const lit = 0.55 + 0.45 * Math.cos(a + 2.25) * (d > R + 1.6 ? 1 : -0.8);
        px(x, y, tone(WHT, 0.2 + lit * 0.8, x, y));
      }
    }
  }, { bevel: 0.1 });
  const hub = layer(() => {
    ell(CX, CY, 12.5, 12.5, ball(WHT, CX - 2, CY - 2, 15, 15));
    ell(CX, CY, 6.5, 6.5, ball(BLUE, CX - 1, CY - 1, 8, 8));
    px(CX - 3, CY - 3, WHITE); px(CX - 2, CY - 3, WHITE); px(CX - 3, CY - 2, WHITE);
  });
  const pts = [];
  for (let y = CY - 40; y <= CY + 40; y++) {
    for (let x = CX - 40; x <= CX + 40; x++) {
      const r = Math.hypot(x - CX, y - CY);
      if (r >= 8 && r <= 39) pts.push([x, y, r, Math.atan2(y - CY, x - CX)]);
    }
  }

  function scene(f) {
    const rot = f * TAU / 30;
    stamp(motor); stamp(base); stamp(pole); stamp(buttons);
    stamp(disc);
    // 5枚羽根
    put(() => {
      for (const [x, y, r, a] of pts) {
        const k = (r - 8) / 31;
        const sector = frac((a - rot - k * 0.75) / (TAU / 5));
        const width = 0.34 + Math.sin(Math.min(1, k * 1.08) * Math.PI * 0.86) * 0.44;
        const edge = k > 0.82 ? (k - 0.82) * 1.7 : 0;
        if (sector < edge || sector > width - edge) continue;
        const s = sector / width;
        let l = 0.76 - s * 0.55 + (s < 0.13 ? 0.22 : 0) - (s > 0.87 ? 0.12 : 0) + k * 0.08 - (x - CX + y - CY) / 260;
        px(x, y, tone(BLUE, l, x, y));
      }
    }, { bevel: 0.15 });
    // 回転の残像
    put(() => {
      for (let i = 0; i < 3; i++) {
        for (let t = 0; t < 0.7; t += 0.02) {
          const a = rot * 1 + i * TAU / 3 + t, r = 32 + i * 2;
          px(CX + Math.cos(a) * r, CY + Math.sin(a) * r, rgb(t > 0.45 ? "#ffffff" : "#c8ecff"));
        }
      }
    }, { bevel: 0, line: 0 });
    stamp(wires); stamp(ring); stamp(hub);
    // 涼しい風の筋
    [[24, 0], [45, 17], [66, 31], [88, 9]].forEach(([y0, off], i) => {
      const t = frac((f + off) / 24);
      const size = Math.sin(t * Math.PI);
      if (size < 0.2) return;
      const head = 126 + t * 27, len = 6 + size * 18;
      put(() => {
        for (let k = 0; k <= len; k++) {
          const x = head - k;
          if (x < 122 && i > 0 && i < 3) continue;
          if (x < 116) continue;
          const y = y0 + Math.sin(x * 0.22 - f / 24 * TAU + i * 2) * 3;
          const c = rgb(k < len * 0.3 ? "#ffffff" : k < len * 0.65 ? "#bfeaff" : "#7cc8f6");
          px(x, y, c);
          if (k < len * 0.75) px(x, y + 1, c);
        }
      }, { bevel: 0, line: rgb("#3a86c0") });
    });
    put(() => { ell(72, 127, 2.2, 2.2, rgb(f % 24 < 16 ? "#6ef7b0" : "#2f9a6a")); }, { bevel: 0 });
    twinkle(f, 7, 36, 22, 7, "#cfeaff", "#3f7ab8");
    twinkle(f, 30, 104, 44, 5, "#cfeaff", "#3f7ab8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_electric_fan_stand_hi;
},
function(){
const app_futon_dryer_hi = (() => {
  // 白い布団乾燥機　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WHT = ramp("545b80 828cb0 b3bfda d9e2f1 eff4fc ffffff");
  const HOSE = ramp("4c5276 767ea2 a4aecb ccd5e8 eef2fb ffffff");
  const WARM = ramp("b33a0d e0600f ff8c1a ffb43a ffdc74 fff6c8");
  const CHROME = ramp("333850 565d7e 8b95b2 c2cce0 f4f8ff");
  const feet = layer(() => {
    for (const x of [24, 74]) rrect(x, 140, 15, 8, 3, lin(CHROME, 0, 134, 0, 150));
  });
  const body = layer(() => {
    rrect(16, 86, 82, 56, 20, (x, y) => {
      const u = (x - 57) / 41, v = (y - 114) / 28;
      return tone(WHT, 0.88 - u * 0.18 - v * 0.24 - Math.pow(Math.abs(u), 6) * 0.22, x, y);
    });
  }, { bevel: 0.36 });
  const deck = layer(() => {
    ell(57, 89, 32, 8, (x, y) => tone(WHT, 1 - (y - 81) / 22 - (x - 57) / 190, x, y));
    ell(56, 88, 17, 5.5, (x, y) => tone(CHROME, 0.66 - (x - 56) / 60, x, y));
    ell(56, 87, 12.5, 3.5, rgb("#333850"));
  });
  const face = layer(() => {
    line(17, 130, 96, 130, rgb("#828cb0"));
    line(18, 131, 95, 131, rgb("#ffffff"));
    for (let k = 0; k < 5; k++) {
      cap(64, 103 + k * 5.5, 87, 103 + k * 5.5, 1.5, 1.5, rgb("#545b80"));
      line(64, 105 + k * 5.5, 87, 105 + k * 5.5, rgb("#ffffff"));
    }
    rrect(22, 135, 68, 3, 1, lin(WARM, 22, 0, 90, 0));
  }, { bevel: 0, line: 0 });
  const dial = layer(() => {
    ell(37, 112, 13, 13, ball(CHROME, 34, 109, 16, 16, 0.1));
    ell(37, 112, 8.5, 8.5, ball(ramp("7a2608 b8480c ec7a18 ffa832 ffd066 fff0b8"), 35, 110, 11, 11));
    line(37, 112, 42, 107, WHITE, 2);
    for (let k = 0; k < 7; k++) {
      const a = 2.6 + k * 0.7;
      px(37 + Math.cos(a) * 16, 112 + Math.sin(a) * 16, rgb("#545b80"));
    }
  });
  // 蛇腹ホース
  const route = bez([56, 87], [34, 2], [116, -2], [127, 56], 64);
  const hose = layer(() => {
    tube(route, 12, 11, (x, y, t, u) => {
      const rib = frac(t * 19);
      let l = 0.12 + 0.78 * Math.max(0, Math.cos((u + (t > 0.66 ? -0.4 : 0.42)) * 1.2));
      l += rib < 0.16 ? -0.32 : rib < 0.34 ? 0.16 : rib > 0.84 ? -0.1 : 0;
      return tone(HOSE, l, x, y);
    });
  }, { bevel: 0.2 });
  const nozzle = layer(() => {
    poly([[117, 49], [138, 47], [152, 76], [105, 80]], (x, y) => {
      const u = (x - 128) / (10 + (y - 47) * 0.45);
      return tone(WHT, 0.14 + 0.82 * Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y);
    });
    rrect(116, 45, 24, 7, 3, lin(CHROME, 115, 0, 145, 0));
  });
  const mouth = layer(() => {
    poly([[105, 78], [152, 74], [151, 84], [108, 88]], (x, y) => tone(CHROME, 0.74 - (x - 105) / 100 - (y - 74) / 50, x, y));
    for (let k = 0; k < 8; k++) line(111 + k * 5, 83 - k * 0.4, 112 + k * 5, 86 - k * 0.4, rgb("#333850"), 2);
  });

  function scene(f) {
    stamp(feet); stamp(body); stamp(face); stamp(deck);
    stamp(hose); stamp(nozzle); stamp(mouth);
    // ホースを通る温風の明滅
    sheen(hose, f * 4.2 - 2, 5, 0.6);
    stamp(dial);
    put(() => {
      ell(76, 94, 2.6, 2.2, rgb(f % 24 < 15 ? "#ff9e2c" : "#a8541c"));
      ell(85, 95, 2.6, 2.2, rgb("#8ff0a6"));
      px(75, 93, WHITE);
    }, { bevel: 0 });
    // 吹き出し口から下りる温かな風
    [[112, 0, -0.16], [123, 9, -0.03], [134, 4, 0.06], [145, 13, 0.1]].forEach(([x0, off, lean], i) => {
      for (let n = 0; n < 2; n++) {
        const t = frac((f + off + n * 24) / 48);
        const head = 96 + t * 49, size = Math.sin(Math.min(1, t * 1.1) * Math.PI);
        if (size < 0.2) continue;
        put(() => {
          const len = 7 + size * 14;
          for (let k = 0; k <= len; k++) {
            const y = head - k;
            if (y < 90) break;
            const x = x0 + (y - 90) * lean + Math.sin(y * 0.26 - f / 48 * TAU * 4 + i * 1.7) * (1.6 + (y - 90) / 22);
            const r = 0.4 + size * 2 * (1 - k / (len + 3));
            ell(x, y, r, r, tone(WARM, 0.92 - k / len * 0.5, x | 0, y | 0));
          }
        }, { bevel: 0, line: rgb("#c2470e") });
      }
    });
    twinkle(f, 3, 27, 94, 6, "#cfe4ff", "#6a78a8");
    twinkle(f, 19, 66, 27, 7, "#cfe4ff", "#6a78a8");
    twinkle(f, 34, 144, 56, 5, "#ffe9a0", "#c2470e");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_futon_dryer_hi;
},
function(){
const app_mini_radio_clock_hi = (() => {
  // 卓上時計ラジオ　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const CREAM = ramp("5e3428 8c5a40 b9845a dbad76 efcf97 fbe6bb fff5da");
  const WOOD = ramp("3a1c14 5c2e1c 824628 a86336 c98448 e3a864 f6cd8c");
  const BRASS = ramp("5a3410 8a5a18 bd8a2a e2b446 fbdc7a fff6c8");
  const CHROME = ramp("333850 565d7e 8b95b2 c2cce0 f4f8ff");
  const LCD = ramp("0a1c46 10306c 17499c 2169c8 3b92ea 76c2ff c4ecff");
  const aerial = layer(() => {
    cap(118, 52, 147, 17, 2.4, 1.6, rod(CHROME, 0.3));
    ell(148, 16, 5, 5, ball(ramp("5a0e14 9a1c22 d83a30 ff6a4a ffb08a"), 146, 14, 6, 6));
    px(146, 14, WHITE);
    ell(118, 53, 4.5, 3.5, ball(CHROME, 117, 52, 6, 5));
  });
  const feet = layer(() => {
    for (const x of [22, 108]) rrect(x, 137, 18, 10, 3, lin(WOOD, 0, 134, 0, 148));
    rrect(136, 131, 10, 10, 3, rgb("#5c2e1c"));
  });
  const side = layer(() => {
    poly([[126, 62], [148, 49], [148, 125], [142, 133], [126, 141]], (x, y) => tone(CREAM, 0.34 - (x - 126) / 110 - (y - 62) / 500, x, y));
    for (let k = 0; k < 4; k++) line(134 + k * 3.4, 80 - k * 2, 134 + k * 3.4, 108 - k * 2, rgb("#8c5a40"), 2);
  });
  const top = layer(() => {
    poly([[18, 62], [38, 48], [148, 48], [128, 62]], (x, y) => tone(CREAM, 0.95 - (y - 48) / 52 - x / 1100, x, y));
    for (let k = 0; k < 4; k++) {
      const x = 46 + k * 13;
      poly([[x, 56], [x + 4, 52], [x + 13, 52], [x + 9, 56]], rgb("#e2b446"));
      line(x, 57, x + 8, 57, rgb("#8a5a18"), 2);
      line(x + 4, 52, x + 12, 52, rgb("#fff6c8"));
    }
  });
  const front = layer(() => {
    rrect(14, 58, 116, 84, 13, (x, y) => {
      const u = (x - 72) / 58, v = (y - 100) / 42;
      const g = frac((y + noise(x * 0.05, y * 0.11) * 6) / 6) < 0.14 ? -0.035 : 0;
      return tone(CREAM, 0.76 - u * 0.13 - v * 0.15 - Math.pow(Math.abs(u), 8) * 0.2 + g, x, y);
    });
  }, { bevel: 0.36 });
  const trim = layer(() => {
    rrect(17, 130, 110, 4, 1, lin(WOOD, 17, 0, 127, 0));
    line(24, 63, 116, 63, rgb("#fff5da"), 2);
  }, { bevel: 0, line: 0 });
  const speaker = layer(() => {
    for (let y = 61; y <= 130; y++) {
      for (let x = 14; x <= 82; x++) {
        const d = Math.hypot(x - 48, y - 96);
        if (d > 31) continue;
        if (d > 26.5) px(x, y, tone(WOOD, 0.55 + (-(x - 48) - (y - 96)) / 80 * (d > 29 ? 1 : -0.7), x, y));
        else {
          const hole = ((x % 4) - 1.5) * ((x % 4) - 1.5) + (((y + ((x >> 2) & 1) * 2) % 4) - 1.5) ** 2 < 2;
          let l = 0.56 - (x - 48 + y - 96) / 150 - (d > 23 ? 0.14 : 0);
          px(x, y, tone(WOOD, hole ? l - 0.34 : l + 0.08, x, y));
        }
      }
    }
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + 0.4;
      ell(48 + Math.cos(a) * 29, 96 + Math.sin(a) * 29, 1.5, 1.5, rgb("#fbdc7a"));
    }
  });
  const screenFrame = layer(() => {
    rrect(85, 68, 41, 32, 6, (x, y) => tone(CHROME, 0.95 - (x - 85 + y - 68) / 90, x, y));
  });
  const lcd = layer(() => {
    rrect(89, 72, 33, 24, 3, (x, y) => tone(LCD, 0.3 - (y - 72) / 110 + (y % 3 === 0 ? -0.08 : 0), x, y));
  }, { bevel: 0, line: rgb("#0a1c46") });
  const knobs = layer(() => {
    for (const [x, y, r] of [[93, 118, 10], [117, 116, 8]]) {
      ell(x, y + 2, r + 1, r, rgb("#5c2e1c"));
      ell(x, y, r, r, ball(BRASS, x - 2, y - 2, r + 3, r + 3));
      ell(x, y, r * 0.55, r * 0.55, ball(WOOD, x - 1, y - 1, r, r, 0.05));
      for (let a = 0; a < TAU; a += TAU / 16) px(x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), rgb("#8a5a18"));
    }
  });
  function orb(f, off, x0, sway, color, edge) {
    const t = frac((f + off) / 48);
    const x = x0 + Math.sin(t * TAU + off) * sway, y = 58 - t * 40, r = 4.8 * Math.sin(t * Math.PI);
    if (r < 1) return;
    put(() => {
      ell(x, y, r, r, rgb(color));
      if (r > 2.5) ell(x - r * 0.3, y - r * 0.3, r * 0.32, r * 0.32, WHITE);
    }, { bevel: 0.2, line: rgb(edge) });
  }

  function scene(f) {
    stamp(aerial); stamp(feet); stamp(side); stamp(top); stamp(front); stamp(trim);
    stamp(speaker); stamp(screenFrame); stamp(lcd);
    // 脈打つスピーカー中央
    const beat = f % 12 < 3 ? 1.4 : f % 12 < 6 ? 0.6 : 0;
    put(() => {
      ell(48, 96, 12 + beat, 12 + beat, ball(ramp("241018 3f2028 61343c 8a5458 b98480 e8bcb0"), 45, 93, 15, 15));
      ell(48, 96, 5 + beat * 0.5, 5 + beat * 0.5, ball(CHROME, 46, 94, 7, 7, -0.12));
    }, { bevel: 0.25 });
    // 音量バー（青い表示窓）
    for (let k = 0; k < 6; k++) {
      const h = 3 + Math.round((0.5 + 0.5 * Math.sin(f / 48 * TAU * (2 + k % 3) + k * 1.9)) * 13);
      for (let j = 0; j < h; j += 3) {
        const c = rgb(j > 10 ? "#e8fbff" : j > 5 ? "#8fd8ff" : "#48a8f4");
        for (let x = 92 + k * 5; x < 96 + k * 5; x++) { px(x, 93 - j, c); px(x, 92 - j, c); }
      }
    }
    for (let x = 91; x < 121; x += 2) px(x, 75 + Math.round(Math.sin(x * 0.4 + f / 24 * TAU)), rgb("#76c2ff"));
    line(91, 94, 108, 72 + 5, rgb("#3b92ea"), 0);
    stamp(knobs);
    const tune = Math.sin(f / 48 * TAU) * 0.9;
    put(() => {
      line(93, 118, 93 + Math.sin(tune) * 9, 118 - Math.cos(tune) * 9, rgb("#fff6c8"), 2);
      line(117, 116, 117 + Math.sin(-tune + 0.8) * 7, 116 - Math.cos(-tune + 0.8) * 7, rgb("#fff6c8"), 2);
    }, { bevel: 0, line: rgb("#3a1c14") });
    put(() => { ell(104, 108, 2.2, 2.2, rgb(f % 16 < 10 ? "#8ff0ff" : "#2a86a8")); }, { bevel: 0 });
    orb(f, 0, 30, 8, "#7fd4ff", "#2668a8");
    orb(f, 16, 54, 7, "#ffd35c", "#b06c14");
    orb(f, 32, 76, 8, "#ff9ab4", "#b03a68");
    orb(f, 24, 24, 5, "#a8f0a0", "#2f7a48");
    twinkle(f, 10, 119, 75, 4, "#c4ecff", "#2169c8");
    twinkle(f, 33, 25, 68, 6);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_mini_radio_clock_hi;
},
function(){
const app_water_flosser_hi = (() => {
  // 卓上ジェットウォッシャー　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const scratch = new Uint32Array(N * N);
  let tg = screen, bx0 = 0, by0 = 0, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >>> 16)) >>> 0;
  }
  function mix(a, b, t) {
    const r = (a & 255) + ((b & 255) - (a & 255)) * t;
    const g = ((a >>> 8) & 255) + (((b >>> 8) & 255) - ((a >>> 8) & 255)) * t;
    const u = ((a >>> 16) & 255) + (((b >>> 16) & 255) - ((a >>> 16) & 255)) * t;
    return (0xff000000 | (u << 16) | (g << 8) | r) >>> 0;
  }
  const WHITE = rgb("#ffffff"), LIT = rgb("#fff4de"), DEEP = rgb("#1d0b2b");
  function ramp(list) {
    const src = list.split(" ").map(h => rgb("#" + h));
    const out = [];
    for (let i = 0; i < src.length - 1; i++) for (let k = 0; k < 3; k++) out.push(mix(src[i], src[i + 1], k / 3));
    out.push(src[src.length - 1]);
    return out;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(r, l, x, y) {
    const i = Math.round(l * (r.length - 1) + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.9);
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
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    tg[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function col(c, x, y, a, b) { return typeof c === "function" ? c(x, y, a, b) : c; }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, col(c, x, y));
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
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, col(c, x, y));
      }
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        const dx = Math.max(x + r - i, 0, i - (x + w - 1 - r)), dy = Math.max(y + r - j, 0, j - (y + h - 1 - r));
        if (dx * dx + dy * dy <= (r + 0.35) * (r + 0.35)) px(i, j, col(c, i, j));
      }
    }
  }
  // 太さが変化する丸棒。塗り関数には (x, y, 長さ方向0..1, 断面方向-1..1) を渡す
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
        let s = ((x - x0) * dx + (y - y0) * dy) / L;
        s = s < 0 ? 0 : s > 1 ? 1 : s;
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > (w + 0.3) * (w + 0.3)) continue;
        px(x, y, col(c, x, y, s, ((ey * dx - ex * dy) / len) / (w || 1)));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) px(x - h + a, y - h + b, col(c, x - h + a, y - h + b));
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n = 24) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = 1 - t;
      out.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  function tube(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n,
        typeof c === "function" ? (x, y, s, u) => c(x, y, (i + s) / n, u) : c);
    }
  }
  // 陰影の塗り関数（左上が光源）
  function ball(r, cx, cy, rx, ry, add = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return tone(r, 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.56 * v + 0.69 * z) + add, x, y);
    };
  }
  function cyl(r, x0, x1, add = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return tone(r, 0.1 + 0.82 * Math.max(0, Math.cos((u + 0.38) * 1.25)) + (u > 0.82 ? 0.14 : 0) + add, x, y);
    };
  }
  function lin(r, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    return (x, y) => tone(r, 1 - ((x - ax) * dx + (y - ay) * dy) / L, x, y);
  }
  // 丸棒の陰影。k は断面方向のどこを一番明るくするか
  function rod(r, k = -0.42) {
    return (x, y, s, u) => tone(r, 0.1 + 0.86 * Math.max(0, Math.cos(((typeof u === "number" ? u : s) - k) * 1.2)), x, y);
  }
  // 部品を一度だけ描き、面取りの光と色付き輪郭を付けて保持する
  function layer(draw, o = {}) {
    const prev = tg, s0 = bx0, s1 = by0, s2 = bx1, s3 = by1;
    tg = scratch; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    const x0 = Math.max(0, bx0 - 1), y0 = Math.max(0, by0 - 1), x1 = Math.min(N - 1, bx1 + 1), y1 = Math.min(N - 1, by1 + 1);
    const idx = [], out = [];
    const bv = o.bevel === undefined ? 0.3 : o.bevel;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, c = scratch[i];
        if (c) {
          let v = c;
          if (bv) {
            if (!scratch[i - N] || !scratch[i - 1]) v = mix(c, LIT, bv);
            else if (!scratch[i + N] || !scratch[i + 1]) v = mix(c, DEEP, bv);
            else if (!scratch[i - N * 2] || !scratch[i - 2]) v = mix(c, LIT, bv * 0.45);
            else if (!scratch[i + N * 2] || !scratch[i + 2]) v = mix(c, DEEP, bv * 0.5);
          }
          idx.push(i); out.push(v);
        } else if (o.line !== 0) {
          const n = scratch[i - N] || scratch[i - 1] || scratch[i + 1] || scratch[i + N];
          if (n) { idx.push(i); out.push(o.line || mix(n, DEEP, scratch[i - N] ? 0.86 : 0.74)); }
        }
      }
    }
    for (let y = y0; y <= y1; y++) scratch.fill(0, y * N + x0, y * N + x1 + 1);
    tg = prev; bx0 = s0; by0 = s1; bx1 = s2; by1 = s3;
    return { idx: Int32Array.from(idx), col: Uint32Array.from(out) };
  }
  function stamp(L, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx, c = L.col;
    for (let i = 0; i < idx.length; i++) tg[idx[i] + d] = c[i];
  }
  function put(draw, o) { stamp(layer(draw, o)); }
  // 下の部品に落ちる影
  function shadow(L, dx, dy, k = 0.3) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) { const j = idx[i] + d; if (tg[j]) tg[j] = mix(tg[j], DEEP, k); }
  }
  // 斜めに走る光の帯
  function sheen(L, pos, w = 7, k = 0.55, dx = 0, dy = 0) {
    const d = dy * N + dx, idx = L.idx;
    for (let i = 0; i < idx.length; i++) {
      const j = idx[i] + d, t = Math.abs((j % N) + ((j / N) | 0) * 0.55 - pos);
      if (t >= w) continue;
      const c = tg[j];
      if ((c & 255) + ((c >>> 8) & 255) + ((c >>> 16) & 255) > 150) tg[j] = mix(c, LIT, t < w * 0.45 ? k : k * 0.45);
    }
  }
  function star(x, y, r, c = "#ffe27a", edge = "#b8741f") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    const a = rgb(c);
    put(() => {
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) < r * 0.5 ? WHITE : a;
        px(x + k, y, v); px(x, y + k, v);
      }
      const q = Math.floor(r / 3);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) px(x + i, y + j, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  function twinkle(f, at, x, y, r = 6, c, edge) {
    const t = (f - at + 48) % 48;
    if (t < 10) star(x, y, r * Math.sin((t + 0.5) / 10 * Math.PI), c, edge);
  }
  // 立ち上る湯気（48コマで一巡）
  function steam(f, x, y, h, seed, size = 4.2, sway = 5) {
    put(() => {
      for (let p = 0; p < 3; p++) {
        const t = (((f + seed * 7 + p * 16) % 48) + 48) % 48 / 48;
        for (let k = 0; k < 13; k++) {
          const q = t - k * 0.028;
          if (q < 0) continue;
          const cx = x + Math.sin(q * 7.5 + seed) * sway * (0.35 + q), cy = y - q * h;
          const r = size * 0.82 * Math.sin(Math.min(1, q * 1.08 + 0.06) * Math.PI) * (1 - k * 0.055);
          if (r > 0.6) ell(cx, cy, r, r * 0.85, (i, j) => (i - cx) + (j - cy) < -r * 0.3 ? WHITE : (i - cx) + (j - cy) > r * 0.55 ? rgb("#cfd2ee") : rgb("#eef0fc"));
        }
      }
    }, { bevel: 0, line: rgb("#9a8fb8") });
  }
  function droplet(x, y, r, main = "#74d3f4", edge = "#2b6f9e") {
    put(() => {
      ell(x, y, r, r, rgb(main));
      if (r >= 2) { poly([[x - r * 0.75, y - r * 0.5], [x, y - r * 2], [x + r * 0.75, y - r * 0.5]], rgb(main)); px(x - r * 0.4, y - r * 0.4, WHITE); px(x - r * 0.4, y - r * 0.4 + 1, WHITE); }
      else px(x, y - 1, WHITE);
    }, { bevel: 0, line: rgb(edge) });
  }
  const TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function frac(v) { return v - Math.floor(v); }

  const WHT = ramp("545b80 828cb0 b3bfda d9e2f1 eff4fc ffffff");
  const AQUA = ramp("0e4a86 176cb4 2491d6 40b4ec 74d4f8 b8effd eefdff");
  const GLASS = ramp("7d99bc 9cb8d6 bcd6ea daedf8 f4fcff");
  const CHROME = ramp("333850 565d7e 8b95b2 c2cce0 f4f8ff");
  const base = layer(() => {
    rrect(20, 122, 114, 24, 10, (x, y) => tone(WHT, 0.82 - (y - 122) / 58 - (x - 70) / 380, x, y));
    line(24, 139, 129, 139, rgb("#828cb0"));
    line(25, 140, 128, 140, rgb("#ffffff"));
  }, { bevel: 0.36 });
  const deck = layer(() => {
    ell(77, 122, 57, 8, (x, y) => tone(WHT, 0.98 - (y - 114) / 30 - (x - 77) / 420, x, y));
  });
  const collar = layer(() => {
    rrect(28, 110, 58, 12, 4, (x, y) => tone(CHROME, 0.92 - (x - 28) / 80 - (y - 110) / 40, x, y));
  });
  const tankGlass = layer(() => {
    rrect(30, 40, 54, 72, 8, (x, y) => {
      const u = (x - 30) / 53;
      return tone(GLASS, u < 0.12 ? 0.9 : u > 0.86 ? 0.28 : u > 0.72 ? 0.5 : 0.76, x, y);
    });
  });
  const lid = layer(() => {
    rrect(27, 30, 60, 14, 5, (x, y) => tone(WHT, 0.96 - (x - 27) / 130 - (y - 30) / 40, x, y));
    ell(57, 29, 23, 4.5, (x, y) => tone(WHT, 1 - (x - 40) / 110, x, y));
    ell(57, 26, 8, 3, ball(CHROME, 55, 25, 10, 5));
    line(30, 40, 83, 40, rgb("#828cb0"));
  });
  const holder = layer(() => {
    rrect(96, 108, 28, 16, 6, (x, y) => tone(CHROME, 0.84 - (x - 96) / 42 - (y - 108) / 50, x, y));
    ell(110, 108, 14, 4.5, rgb("#333850"));
  });
  const hose = layer(() => {
    tube(bez([103, 101], [82, 98], [86, 134], [66, 132], 40), 3, 3, (x, y, t, u) =>
      tone(CHROME, 0.3 + 0.55 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (frac(t * 16) < 0.3 ? -0.2 : 0.08), x, y));
  });
  const wand = layer(() => {
    cap(110, 111, 116, 66, 8.5, 10, rod(WHT, 0.4));
    ell(116, 65, 9.5, 4.5, ball(CHROME, 113, 63, 12, 7));
  });
  const grip = layer(() => {
    cap(112, 96, 115, 73, 4.6, 5.2, rod(ramp("12507a 1c72a4 2e98c8 58bfe4 a4e4f6"), 0.4));
    ell(114, 80, 2.6, 3.2, ball(WHT, 113, 79, 3, 4));
    for (let k = 0; k < 3; k++) line(108 + k * 0.2, 98 - k * 4, 116 + k * 0.2, 99 - k * 4, rgb("#12507a"));
  });
  const tip = layer(() => {
    tube(bez([116, 62], [117, 46], [119, 42], [129, 36], 20), 3.4, 2.2, rod(CHROME, 0.3));
    cap(115, 63, 116, 56, 5, 4, rod(ramp("12507a 1c72a4 2e98c8 58bfe4 a4e4f6"), 0.4));
  });
  const controls = layer(() => {
    ell(40, 133, 8, 7, ball(CHROME, 38, 131, 10, 9));
    line(40, 133, 43, 129, rgb("#2491d6"), 2);
    for (const x of [54, 65]) ell(x, 133, 4, 3.5, ball(WHT, x - 1, 132, 5, 5, -0.1));
    rrect(92, 130, 30, 6, 3, rgb("#333850"));
  });
  const shine = layer(() => {
    line(36, 48, 36, 100, WHITE, 3);
    line(42, 48, 42, 64, WHITE);
    line(78, 52, 78, 102, rgb("#d8f4ff"), 2);
    for (let k = 0; k < 5; k++) line(70, 56 + k * 10, 74, 56 + k * 10, rgb("#3a6a9a"));
  }, { bevel: 0, line: 0 });

  function scene(f) {
    const wave = f / 24 * TAU;
    stamp(deck); stamp(base); stamp(collar); stamp(tankGlass);
    // ゆれる水面と泡
    const surface = x => 58 + Math.sin(x * 0.19 + wave) * 2 + Math.sin(x * 0.09 - wave) * 1.2;
    put(() => {
      for (let x = 33; x <= 80; x++) {
        const top = Math.round(surface(x));
        for (let y = top; y <= 108; y++) {
          const u = (x - 33) / 47;
          let l = 0.68 - (y - top) / 120 - Math.abs(u - 0.3) * 0.34 + (y - top < 3 ? 0.28 : 0);
          l += noise(x * 0.12 + Math.sin(wave) * 0.8, y * 0.14) * 0.14 - 0.07;
          px(x, y, tone(AQUA, l, x, y));
        }
      }
      for (let i = 0; i < 11; i++) {
        const t = frac(f / 48 * (i % 2 + 1) + hash(i, 4));
        const x = 40 + hash(i, 7) * 34 + Math.sin(t * TAU * 2 + i) * 1.6, y = 106 - t * 44, r = 0.8 + (i % 3) * 0.8;
        if (y > surface(x) + 3) {
          ell(x, y, r, r, rgb("#b8effd"));
          px(x - r * 0.4, y - r * 0.4, WHITE);
        }
      }
    }, { bevel: 0.15, line: rgb("#176cb4") });
    stamp(shine); stamp(lid);
    stamp(controls); stamp(holder); stamp(hose); stamp(wand); stamp(grip); stamp(tip);
    // まっすぐな水流
    put(() => {
      for (let k = 0; k <= 26; k++) {
        const x = 131 + k * 0.82, y = 34.6 - k * 0.55;
        const band = frac((k - f * 2) / 8);
        const c = rgb(band < 0.3 ? "#ffffff" : band < 0.62 ? "#a4e8fc" : "#48c0f0");
        px(x, y, c); px(x, y + 1, c);
        if (k > 3 && band > 0.45) px(x + 1, y + 1, rgb("#48c0f0"));
      }
    }, { bevel: 0, line: rgb("#1c6ea8") });
    // 先端で散るしずく
    for (let i = 0; i < 6; i++) {
      const t = frac(f / 16 + i / 6);
      const a = -1.35 + hash(i, 2) * 2.3;
      const x = 149 + Math.cos(a) * t * 8, y = 22 + Math.sin(a) * t * 11 + t * t * 15;
      droplet(Math.min(154, x), y, 2.8 - t * 1.5, "#8adcfa", "#1c6ea8");
    }
    for (let i = 0; i < 3; i++) {
      const t = frac(f / 24 + i / 3);
      droplet(146 - i * 8 + t * 2, 36 + t * t * 42 + i * 6, 2.4 - t, "#8adcfa", "#1c6ea8");
    }
    put(() => {
      const n = 1 + Math.floor((f % 24) / 8);
      for (let k = 0; k < 3; k++) ell(98 + k * 8, 133, 1.8, 1.8, rgb(k < n ? "#8ff0ff" : "#4a6a8a"));
    }, { bevel: 0, line: 0 });
    twinkle(f, 6, 49, 49, 6, "#cfeaff", "#2e78b0");
    twinkle(f, 27, 147, 17, 6, "#cfeaff", "#1c6ea8");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    screen.fill(0);
    tg = screen;
    scene(f);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_water_flosser_hi;
}
]);
