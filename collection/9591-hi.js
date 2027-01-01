window.pixelBatch("9591-hi",[
function(){
const daily_shopping_bag_hi = (() => {
  // エコ買い物袋　12fps・48コマ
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

  const MINT = ramp("0f4a48 1a6c62 2a9079 45b491 6ed2aa a4ebc6 d8fbe4");
  const BREAD = ramp("6a2e0e 9a4c14 c4711e e2982f f4bc4e ffdb80 fff0b4");
  const APPLE = ramp("4e0a1c 7c1024 ae1a2a d92c30 f4503e ff8660 ffc4a0");
  const LEAF = ramp("14401e 226028 368432 57a83c 86cc4e b9e872");
  const STEM = ramp("6e8a58 9cb874 c8dc9c e8f2c4 fbffe8 ffffff");
  function canvasCloth(base, seed) {
    return (x, y) => {
      const weave = ((x % 3 === 0) !== (y % 3 === 0)) ? -0.045 : 0.022;
      return tone(MINT, base(x, y) + weave + (noise(x * 0.11 + seed, y * 0.09) - 0.5) * 0.1, x, y);
    };
  }
  const interior = layer(() => {
    poly([[30, 78], [46, 66], [130, 68], [142, 74], [128, 80]], canvasCloth((x, y) => 0.14 + (y - 66) / 90, 2));
  });
  const backHandle = layer(() => {
    tube(bez([54, 72], [50, 28], [112, 30], [112, 72], 36), 3.6, 3.6, rod(MINT, -0.3));
  });
  const gusset = layer(() => {
    poly([[126, 78], [143, 72], [134, 140], [118, 147]], canvasCloth((x, y) => 0.3 - (x - 126) / 90 - (y - 72) / 420, 7));
    line(134, 80, 126, 140, rgb("#0f4a48"));
    line(136, 80, 128, 138, rgb("#6ed2aa"));
  });
  const front = layer(() => {
    poly([[28, 77], [129, 77], [122, 141], [117, 147], [40, 147], [35, 141]], canvasCloth((x, y) => {
      const u = (x - 78) / 52;
      return 0.68 - u * 0.16 - (y - 77) / 320 + Math.sin(u * 7 + (y - 77) / 40) * 0.07;
    }, 4));
  }, { bevel: 0.34 });
  const hem = layer(() => {
    rrect(27, 75, 104, 8, 2, canvasCloth((x, y) => 0.84 - (y - 75) / 18 - (x - 27) / 520, 1));
    for (let x = 30; x < 128; x += 5) line(x, 80, x + 2, 80, rgb("#e8fff0"));
    for (let x = 42; x < 116; x += 5) line(x, 141, x + 2, 141, rgb("#a4ebc6"));
  });
  const emblem = layer(() => {
    const top = bez([60, 126], [58, 102], [82, 94], [100, 98], 20);
    const bot = bez([100, 98], [98, 118], [82, 130], [60, 126], 20);
    poly(top.concat(bot), (x, y) => rgb((y - 112) - (60 - x * 0.7) > 0 ? "#d2f4e0" : "#ffffff"));
    path(bez([57, 130], [68, 118], [80, 112], [92, 104], 16), rgb("#2a9079"), 2);
    for (const [ax, ay] of [[70, 118], [78, 112]]) {
      line(ax, ay, ax - 2, ay - 8, rgb("#45b491"));
      line(ax, ay, ax + 10, ay, rgb("#45b491"));
    }
  }, { bevel: 0, line: rgb("#1a6c62") });
  const frontHandle = layer(() => {
    tube(bez([46, 87], [34, 44], [96, 36], [104, 87], 36), 3.8, 3.8, (x, y, t, u) =>
      tone(MINT, 0.34 + 0.6 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + ((x + y) % 4 === 0 ? -0.09 : 0), x, y));
  });
  const patches = layer(() => {
    for (const x of [46, 104]) {
      rrect(x - 5, 80, 11, 13, 2, canvasCloth(() => 0.6, 9));
      line(x - 3, 84, x + 3, 90, rgb("#d8fbe4"));
      line(x + 3, 84, x - 3, 90, rgb("#d8fbe4"));
    }
  });
  const bread = layer(() => {
    cap(62, 108, 33, 27, 14, 12, (x, y, s, u) => {
      const crust = (noise(x * 0.3, y * 0.3) - 0.5) * 0.14;
      return tone(BREAD, 0.16 + 0.7 * Math.max(0, Math.cos((u - 0.45) * 1.2)) + crust, x, y);
    });
    // クープ（切れ目）
    for (let k = 0; k < 4; k++) {
      const x = 36 + k * 6, y = 34 + k * 14;
      cap(x - 5, y - 1, x + 5, y + 6, 1.4, 3, (i, j, s, u) => tone(BREAD, u > 0.1 ? 0.98 : 0.8, i, j));
      line(x - 5, y - 4, x + 7, y + 4, rgb("#8a3f10"), 2);
    }
  });
  const onion = layer(() => {
    for (const [x0, y0, x1, y1] of [[96, 100, 124, 40], [106, 102, 138, 48]]) {
      cap(x0, y0, x1, y1, 6.4, 6, (x, y, s, u) => {
        const l = 0.2 + 0.76 * Math.max(0, Math.cos((u + 0.4) * 1.2));
        return tone(s < 0.62 + Math.sin(u * 4) * 0.05 ? STEM : LEAF, l, x, y);
      });
    }
    for (const [a, b, c, d, r] of [[123, 42, 121, 14, 4.2], [124, 42, 136, 16, 4.6], [137, 50, 147, 24, 4], [136, 50, 131, 28, 3.6]]) {
      cap(a, b, c, d, r, 1.2, rod(LEAF, -0.4));
      line(a, b - 3, (a + c) / 2, (b + d) / 2, rgb("#b9e872"));
    }
  });
  const apple = layer(() => {
    ell(77, 66, 14, 19, ball(APPLE, 74, 63, 24, 24));
    ell(89, 66, 14, 19, ball(APPLE, 83, 63, 24, 24));
    for (let i = 0; i < 40; i++) {
      const x = 68 + hash(i, 1) * 28, y = 54 + hash(1, i) * 24;
      px(x, y, rgb("#ffa878"));
    }
    ell(74, 56, 3.6, 4.5, rgb("#ffc4a0"));
    ell(73, 54, 1.6, 2, WHITE);
    ell(83, 49, 5, 2.2, rgb("#7c1024"));
    tube(bez([83, 50], [83, 44], [85, 41], [89, 39], 10), 1.8, 1.5, rod(BREAD));
    poly(bez([86, 43], [92, 32], [102, 34], [104, 37], 14).concat(bez([104, 37], [100, 45], [92, 47], [86, 43], 14)),
      (x, y) => tone(LEAF, y < 40 - (x - 95) * 0.1 ? 0.9 : 0.58, x, y));
    line(87, 43, 101, 37, rgb("#226028"));
  });

  function scene(f) {
    const a = f / 24 * TAU;
    const bag = Math.round(1 - Math.cos(a));
    const b1 = Math.round(2.6 * Math.sin(a - 0.9)), b2 = Math.round(2.6 * Math.sin(a - 2.4)), b3 = Math.round(2.6 * Math.sin(a - 1.7));
    stamp(interior, 0, bag); stamp(backHandle, 0, bag);
    stamp(onion, 0, b2 + 1);
    stamp(bread, 0, b1 + 1);
    stamp(apple, 0, b3 + 2);
    stamp(gusset, 0, bag); stamp(front, 0, bag); stamp(emblem, 0, bag); stamp(hem, 0, bag);
    shadow(frontHandle, 3, 4 + bag, 0.24);
    stamp(frontHandle, 0, bag); stamp(patches, 0, bag);
    sheen(apple, f * 6 - 10, 5, 0.5, 0, b3 + 2);
    twinkle(f, 5, 32, 56, 6);
    twinkle(f, 21, 96, 58, 5);
    twinkle(f, 34, 143, 24, 6, "#d8fbe4", "#2a9079");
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
return daily_shopping_bag_hi;
},
function(){
const daily_lunch_box_red_hi = (() => {
  // 赤いお弁当箱　12fps・48コマ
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

  const RED = ramp("4a0820 78102a a81c2e d42e34 f24e42 ff7e62 ffb89c ffe4d4");
  const CREAM = ramp("8a5e4e b48c70 d8b794 eed8b4 fbeed2 fffaea");
  const NAVY = ramp("121a40 1e2c62 2e438a 4660ae 6a88d0 a4c0f0");
  const GOLD = ramp("5e3a0c 94641a cc9a2c efc84c ffe98a fffbe0");
  function lacquer(x0, y0, w, h) {
    return (x, y) => {
      const u = (x - x0) / w, v = (y - y0) / h;
      let l = 0.68 - v * 0.3 - Math.pow(Math.abs(u - 0.42) * 1.6, 3) * 0.36;
      if (u > 0.1 && u < 0.18) l += 0.16;
      if (u > 0.93) l += 0.08;
      return tone(RED, l, x, y);
    };
  }
  const lower = layer(() => {
    rrect(28, 94, 108, 36, 13, lacquer(28, 94, 108, 36));
    line(36, 123, 128, 123, rgb("#efc84c"), 2);
  }, { bevel: 0.34 });
  const seam = layer(() => {
    rrect(31, 89, 102, 9, 3, (x, y) => tone(CREAM, 0.86 - (y - 89) / 18 - (x - 31) / 340, x, y));
  });
  const upper = layer(() => {
    rrect(28, 55, 108, 37, 12, lacquer(28, 55, 108, 37));
    line(34, 85, 130, 85, rgb("#efc84c"), 2);
  }, { bevel: 0.34 });
  const lid = layer(() => {
    poly([[41, 41], [123, 41], [130, 44], [136, 55], [133, 61], [31, 61], [28, 55], [34, 44]], (x, y) => tone(RED, 0.98 - (y - 41) / 90 - (x - 28) / 420, x, y));
    poly([[44, 45], [120, 45], [127, 55], [37, 55]], (x, y) => tone(RED, (y < 47 ? 0.56 : y > 53 ? 0.98 : 0.8) - (x - 37) / 520, x, y));
    line(48, 47, 74, 47, rgb("#ffe4d4"));
  });
  const lip = layer(() => {
    rrect(28, 57, 108, 10, 4, lacquer(28, 50, 108, 24));
    line(32, 58, 132, 58, rgb("#ffb89c"));
  }, { bevel: 0.3 });
  function sakura(cx, cy, r) {
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * TAU / 5;
      const x = cx + Math.cos(a) * r * 0.62, y = cy + Math.sin(a) * r * 0.62;
      ell(x, y, r * 0.48, r * 0.48, (i, j) => rgb((i - cx) + (j - cy) < -r * 0.3 ? "#ffffff" : "#ffe0e4"));
      px(cx + Math.cos(a) * r * 1.06, cy + Math.sin(a) * r * 1.06, rgb("#d42e34"));
    }
    ell(cx, cy, r * 0.28, r * 0.28, rgb("#efc84c"));
    px(cx - 1, cy - 1, rgb("#fffbe0"));
  }
  const flowers = layer(() => {
    sakura(52, 72, 10);
    sakura(68, 81, 5.5);
    sakura(58, 111, 5);
  }, { bevel: 0, line: rgb("#78102a") });
  const band = layer(() => {
    poly([[98, 40], [113, 40], [110, 48], [110, 130], [95, 130], [95, 48]], (x, y) => {
      const u = (x - 95) / 15;
      let l = 0.6 - Math.abs(u - 0.35) * 0.55 + (y < 56 ? 0.2 : 0) + (y > 88 && y < 95 ? -0.18 : 0);
      if (y % 3 === 0 && x % 2 === 0) l -= 0.1;
      return tone(NAVY, l, x, y);
    });
    for (let y = 58; y < 126; y += 5) { line(97, y, 97, y + 2, rgb("#a4c0f0")); line(107, y, 107, y + 2, rgb("#a4c0f0")); }
  }, { bevel: 0.2 });
  const clasp = layer(() => {
    ell(102.5, 93, 11, 10, ball(GOLD, 100, 90, 14, 13));
    ell(102.5, 93, 5.5, 4.5, ball(GOLD, 104, 95, 7, 6, -0.14));
    px(97, 89, WHITE); px(98, 88, WHITE); px(97, 90, WHITE);
  });
  const caseShadow = layer(() => {
    rrect(18, 132, 130, 17, 8, (x, y) => tone(CREAM, 0.86 - (y - 132) / 24 - (x - 18) / 480, x, y));
  });
  const caseDeco = layer(() => {
    rrect(24, 139, 118, 4, 1, lin(RED, 24, 0, 150, 0));
    rrect(108, 133, 7, 15, 2, lin(NAVY, 108, 0, 116, 0));
    for (const x of [32, 40]) { ell(x, 136, 1.8, 1.8, rgb("#f24e42")); px(x, 136, rgb("#ffe98a")); }
    line(122, 133, 122, 147, rgb("#b48c70"));
  }, { bevel: 0.1, line: rgb("#8a5e4e") });

  function scene(f) {
    const t = f % 24;
    const hop = t < 13 ? Math.round(Math.sin(t / 13 * Math.PI) * 7) : 0;
    const squash = t >= 13 && t < 16 ? 1 : 0;
    stamp(caseShadow); stamp(caseDeco);
    const dy = -hop;
    stamp(lower, 0, dy);
    stamp(seam, 0, dy + squash);
    stamp(upper, 0, dy + squash);
    stamp(lid, 0, dy + squash);
    stamp(lip, 0, dy + squash);
    stamp(flowers, 0, dy + squash);
    shadow(band, 3, dy + squash, 0.26);
    stamp(band, 0, dy + squash);
    stamp(clasp, 0, dy + squash);
    const pos = f * 6 - 14;
    sheen(lid, pos + 40, 9, 0.62, 0, dy + squash);
    sheen(upper, pos + 42, 8, 0.45, 0, dy + squash);
    sheen(lower, pos + 46, 8, 0.4, 0, dy);
    // 着地の小さな弾み線
    if (t >= 13 && t < 19) {
      const s = t - 13;
      for (const side of [-1, 1]) {
        put(() => {
          const x = 82 + side * (58 + s * 0.6);
          line(x, 121 - s, x + side * 5, 117 - s * 1.5, rgb("#ffd35c"), 2);
          line(x + side * 1, 127, x + side * 7, 127 - s * 0.5, rgb("#ffd35c"), 2);
        }, { bevel: 0, line: rgb("#b06c14") });
      }
    }
    twinkle(f, 2, 42, 47, 7);
    twinkle(f, 20, 126, 58, 6);
    twinkle(f, 33, 76, 28, 5);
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
return daily_lunch_box_red_hi;
},
function(){
const daily_thermos_flask_hi = (() => {
  // 銀の保温ポット　12fps・48コマ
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

  const METAL = ramp("252a44 434b6c 6b7696 96a3c0 c4cfe4 e8f0fb ffffff");
  const BLACK = ramp("12101c 201c2e 353148 524e6c 7c7a9c b4b4d0");
  const TEAL = ramp("0c4450 147078 1f9e9a 44c8b4 8aeace d6fff0");
  const TEA = ramp("3a5a0c 5c8414 86ac22 b4d03c e0ee78");
  // 円筒の金属反射（断面方向の明るさ）
  const stops = [[-1, 0.34], [-0.82, 0.8], [-0.55, 1], [-0.3, 0.72], [0.02, 0.56], [0.3, 0.24], [0.54, 0.38], [0.8, 0.76], [1, 0.4]];
  function reflect(u) {
    for (let i = 1; i < stops.length; i++) {
      if (u <= stops[i][0]) {
        const [a, p] = stops[i - 1], [b, q] = stops[i];
        return p + (q - p) * (u - a) / (b - a);
      }
    }
    return 0.4;
  }
  const metal = (x0, x1) => (x, y) => tone(METAL, reflect(clamp((x - x0) / (x1 - x0) * 2 - 1, -1, 1)) + (noise(x * 1.3, y * 0.05) - 0.5) * 0.07, x, y);
  const handle = layer(() => {
    tube(bez([112, 64], [156, 46], [160, 126], [112, 122], 44), 6.8, 6.8, rod(BLACK, -0.4));
    path(bez([119, 58], [145, 56], [150, 76], [148, 92], 24), rgb("#b4b4d0"), 2);
  });
  const spout = layer(() => {
    poly([[64, 54], [46, 39], [37, 33], [42, 30], [52, 32], [66, 40], [72, 46]], (x, y) => tone(METAL, 0.95 - (y - 30) / 30 + (x - 50) / 160, x, y));
    line(38, 33, 46, 39, rgb("#252a44"), 2);
    line(43, 31, 52, 33, WHITE);
  });
  const body = layer(() => {
    poly([[58, 62], [62, 56], [70, 52], [108, 52], [116, 56], [120, 62], [120, 138], [58, 138]], metal(58, 120));
    ell(89, 138, 31, 5, metal(58, 120));
  }, { bevel: 0.16 });
  const bands = layer(() => {
    for (const y of [64, 128]) {
      for (let x = 59; x <= 119; x++) {
        const u = (x - 89) / 30.5, s = Math.sqrt(Math.max(0, 1 - u * u)) * 3;
        px(x, y + s, tone(METAL, reflect(u) - 0.3, x, y));
        px(x, y + s + 1, tone(METAL, reflect(u) + 0.2, x, y));
      }
    }
  }, { bevel: 0, line: 0 });
  const foot = layer(() => {
    rrect(56, 136, 66, 11, 4, (x, y) => tone(BLACK, reflect((x - 89) / 33) * 0.8, x, y));
  });
  const shoulder = layer(() => {
    rrect(66, 44, 46, 11, 4, (x, y) => tone(BLACK, reflect((x - 89) / 23) * 0.82, x, y));
  });
  const lid = layer(() => {
    rrect(71, 31, 36, 14, 5, (x, y) => tone(BLACK, reflect((x - 89) / 18) * 0.74 + 0.05, x, y));
    ell(89, 32, 17.5, 4.5, (x, y) => tone(BLACK, 0.78 - (x - 72) / 70 - (y - 28) / 30, x, y));
    for (let x = 75; x < 104; x += 4) line(x, 38, x, 42, rgb("#12101c"));
  });
  const button = layer(() => {
    rrect(81, 21, 17, 11, 4, (x, y) => tone(BLACK, reflect((x - 89) / 9) * 0.9 + 0.12, x, y));
    ell(89, 22, 7.5, 2.8, rgb("#b4b4d0"));
    line(85, 21, 89, 21, WHITE);
  });
  const plate = layer(() => {
    rrect(78, 82, 22, 30, 9, (x, y) => tone(METAL, 0.9 - (x - 78) / 40 - (y - 82) / 80, x, y));
    poly(bez([81, 100], [80, 90], [90, 85], [97, 87], 14).concat(bez([97, 87], [97, 98], [89, 104], [81, 100], 14)),
      (x, y) => tone(TEAL, y - 95 > (90 - x) * 0.7 ? 0.45 : 0.72, x, y));
    path(bez([80, 106], [85, 97], [89, 94], [94, 90], 12), rgb("#0c4450"));
  });
  const saucer = layer(() => {
    ell(40, 141, 27, 6.5, (x, y) => tone(BLACK, 0.55 - (x - 40) / 90 - (y - 141) / 20, x, y));
    ell(40, 139, 19, 3.5, rgb("#201c2e"));
  });
  const cup = layer(() => {
    for (let y = 114; y <= 140; y++) {
      const k = (y - 114) / 26, w = 18 - k * k * 6;
      for (let x = Math.round(40 - w); x <= Math.round(40 + w); x++) {
        const u = (x - 40) / w;
        let l = 0.14 + 0.72 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (noise(x * 0.5, y * 0.5) - 0.5) * 0.14;
        if (y === 124 || y === 127) l += 0.3;
        px(x, y, tone(TEAL, l, x, y));
      }
    }
  });
  const rim = layer(() => {
    ell(40, 114, 18, 5.5, (x, y) => tone(TEAL, 0.95 - (x - 22) / 70, x, y));
    ell(40, 114.5, 15, 3.8, (x, y) => tone(TEA, 0.62 + (x - 40) / 40 - (y - 114) / 8, x, y));
  });

  function scene(f) {
    stamp(handle); stamp(spout); stamp(body); stamp(bands); stamp(foot); stamp(shoulder); stamp(lid);
    // 胴を横切る光の線
    const xs = 46 + (f / 48) * 92;
    const d = body.idx;
    for (let k = 0; k < d.length; k++) {
      const i = d[k], x = i % N, y = (i / N) | 0;
      const dist = x - xs - (y - 95) * 0.12;
      const c = screen[i];
      if ((c & 255) < 60) continue;
      if (Math.abs(dist) < 2.6) screen[i] = WHITE;
      else if (Math.abs(dist) < 5 || Math.abs(dist + 10) < 1.4) screen[i] = mix(c, WHITE, 0.55);
    }
    const press = f % 48 >= 20 && f % 48 < 27 ? 2 : 0;
    stamp(button, 0, press);
    stamp(plate);
    stamp(saucer); stamp(cup); stamp(rim);
    // 茶柱と水面の輝き
    put(() => {
      const bob = Math.round(Math.sin(f / 24 * TAU));
      line(43, 112 + bob, 45, 116 + bob, rgb("#e0ee78"));
      px(33 + (f % 24) / 4, 115, rgb("#f6ffc8"));
      px(34 + (f % 24) / 4, 115, rgb("#f6ffc8"));
    }, { bevel: 0, line: 0 });
    steam(f, 37, 107, 40, 2, 4.4, 5);
    steam(f, 37, 26, 16, 6, 3, 3);
    twinkle(f, 9, 69, 70, 8, "#dff2ff", "#4a6a98");
    twinkle(f, 24, 110, 34, 6, "#dff2ff", "#4a6a98");
    twinkle(f, 38, 144, 80, 6, "#dff2ff", "#4a6a98");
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
return daily_thermos_flask_hi;
},
function(){
const daily_cutting_board_hi = (() => {
  // 木のまな板と包丁　12fps・48コマ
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

  const WOOD = ramp("4a2416 6e3a1e 955628 ba7536 d99a4e edbc70 fbda98 fff0c4");
  const STEEL = ramp("39405e 5e6888 8c98b6 bcc7dc e2eaf6 ffffff");
  const GRIP = ramp("24100e 3e1c16 5c2c1e 7e422a a06040 c48860");
  const CARROT = ramp("7a2408 ac3c0a da5a10 f67c1c ff9e34 ffc05c ffdf9a");
  const HERB = ramp("14461c 24682a 3c8c34 66b446 9cd860 d0f48c");
  const grain = (base, seed) => (x, y) => {
    const v = y * 0.2 + noise(x * 0.028 + seed, y * 0.075) * 4.4 + Math.sin(x * 0.045) * 0.6;
    const g = frac(v);
    return tone(WOOD, base + (g < 0.12 ? -0.14 : g < 0.24 ? 0.07 : 0) + (noise(x * 0.14, y * 0.7) - 0.5) * 0.1 - (x - 82) / 700, x, y);
  };
  const slab = layer(() => {
    rrect(12, 52, 140, 94, 17, grain(0.3, 5));
  });
  const board = layer(() => {
    rrect(12, 44, 140, 90, 17, grain(0.7, 1));
  }, { bevel: 0.38 });
  const groove = layer(() => {
    for (let y = 50; y <= 127; y++) {
      for (let x = 18; x <= 130; x++) {
        const dx = Math.max(30 - x, 0, x - 118), dy = Math.max(62 - y, 0, y - 115);
        const d = Math.hypot(dx, dy);
        if (d > 10.4 && d <= 11.5) px(x, y, rgb("#955628"));
        else if (d > 11.5 && d <= 12.6) px(x, y, rgb("#fbda98"));
      }
    }
  }, { bevel: 0, line: 0 });
  const hole = layer(() => {
    rrect(137, 72, 9, 34, 4, (x, y) => rgb(y < 76 || x < 139 ? "#24100e" : "#4a2416"));
    line(147, 76, 147, 102, rgb("#fbda98"));
  }, { bevel: 0, line: rgb("#6e3a1e") });
  const blade = layer(() => {
    const outline = [[19, 76], [23, 67], [31, 60], [43, 55], [104, 52], [104, 78], [60, 80], [32, 79]];
    poly(outline, (x, y) => {
      const edge = y > 70 + (x < 34 ? 2 : 0);
      let l = edge ? 0.92 - (y - 70) / 40 : 0.6 - (y - 54) / 60;
      l += (noise(x * 0.06, y * 1.4) - 0.5) * 0.1;
      return tone(STEEL, l, x, y);
    });
    line(27, 69, 103, 68, rgb("#f6faff"));
    line(27, 70, 103, 69, rgb("#8c98b6"));
    line(33, 57, 103, 54, rgb("#ffffff"));
    for (let k = 0; k < 6; k++) {
      const x = 42 + k * 10;
      ell(x, 75, 3.4, 1.8, (i, j) => rgb(j < 75 ? "#8c98b6" : "#e2eaf6"));
    }
  }, { bevel: 0.3 });
  const bolster = layer(() => {
    rrect(102, 52, 9, 26, 3, lin(STEEL, 100, 50, 112, 80));
  });
  const grip = layer(() => {
    rrect(109, 53, 38, 18, 7, (x, y) => {
      const v = (y - 53) / 17;
      const g = frac(y * 0.45 + noise(x * 0.07, y * 0.2) * 3) < 0.18 ? -0.12 : 0;
      return tone(GRIP, 0.82 - Math.abs(v - 0.28) * 0.8 + g, x, y);
    });
    for (const x of [116, 128, 140]) {
      ell(x, 62, 3, 3, ball(ramp("7a5210 b48624 e8bc48 ffe48a fffbe0"), x - 1, 61, 4, 4));
    }
  });
  function slice(cx, cy, rx, ry, seed) {
    return layer(() => {
      ell(cx, cy + 4, rx, ry, (x, y) => tone(CARROT, 0.3 - (x - cx) / 60, x, y));
      for (let y = cy; y <= cy + 4; y++) for (let x = cx - rx; x <= cx + rx; x++) px(x, y, tone(CARROT, 0.34 - (x - cx) / 50, x, y));
      ell(cx, cy, rx, ry, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = Math.hypot(u, v), a = Math.atan2(v, u);
        let l = 0.66 - u * 0.1 - v * 0.14;
        if (d > 0.82) l -= 0.12;
        else if (d < 0.42) l += 0.2 + (frac(a * 3 / Math.PI + seed) < 0.3 ? -0.14 : 0);
        else if (d < 0.5) l -= 0.1;
        else l += (noise(a * 7 + seed, d * 3) - 0.5) * 0.22;
        return tone(CARROT, l, x, y);
      });
      line(cx - rx * 0.6, cy - ry * 0.45, cx - rx * 0.2, cy - ry * 0.65, rgb("#ffdf9a"));
    }, { bevel: 0.2 });
  }
  const slices = [slice(38, 96, 14, 9, 0.2), slice(60, 101, 14, 9, 1.4), slice(34, 113, 14, 9, 2.1), slice(56, 119, 14, 9, 3.3), slice(78, 112, 13, 8, 4.0)];
  const carrot = layer(() => {
    tube(bez([98, 101], [112, 100], [122, 110], [143, 121], 30), 13, 2.6, (x, y, t, u) => {
      const ridge = frac(t * 7 + Math.sin(u * 3) * 0.12) < 0.13 && u > -0.5 ? -0.2 : 0;
      return tone(CARROT, 0.16 + 0.72 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + ridge, x, y);
    });
    line(143, 121, 148, 125, rgb("#da5a10"));
  }, { bevel: 0.22 });
  const cut = layer(() => {
    ell(98, 101, 7.5, 12.5, (x, y) => {
      const d = Math.hypot((x - 98) / 7.5, (y - 101) / 12.5);
      return tone(CARROT, d < 0.45 ? 0.95 : d < 0.55 ? 0.6 : d > 0.84 ? 0.44 : 0.74, x, y);
    });
  });
  const herbs = layer(() => {
    for (const [x, y, r] of [[124, 93, 6], [133, 89, 5.5], [131, 98, 5], [140, 96, 4.5]]) {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 + x;
        ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.45, r * 0.45, r * 0.4, ball(HERB, x - 2, y - 2, r + 2, r + 2));
      }
      px(x - 2, y - 2, rgb("#d0f48c"));
    }
    line(128, 96, 119, 98, rgb("#3c8c34"), 2);
  }, { bevel: 0.15 });

  function scene(f) {
    stamp(slab); stamp(board); stamp(groove); stamp(hole);
    shadow(blade, 3, 5, 0.26); shadow(grip, 3, 5, 0.26);
    stamp(blade); stamp(bolster); stamp(grip);
    // 刃を走るきらめき
    sheen(blade, f * 5 - 14, 7, 0.95);
    const wob = f % 24 < 4 ? -1 : 0;
    slices.forEach((s, i) => {
      shadow(s, 2, 3, 0.22);
      stamp(s, 0, i === 4 ? wob : 0);
      sheen(s, f * 5 - 40 + i * 4, 4, 0.5, 0, i === 4 ? wob : 0);
    });
    shadow(carrot, 2, 4, 0.22);
    stamp(carrot); stamp(cut); stamp(herbs);
    sheen(carrot, f * 5 - 30, 5, 0.55);
    twinkle(f, 8, 44, 59, 9, "#dff2ff", "#4a5a88");
    twinkle(f, 17, 88, 67, 7, "#dff2ff", "#4a5a88");
    twinkle(f, 29, 56, 114, 5);
    twinkle(f, 38, 109, 96, 6);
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
return daily_cutting_board_hi;
},
function(){
const daily_frying_pan_egg_hi = (() => {
  // フライパンと目玉焼き　12fps・48コマ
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

  const IRON = ramp("15111f 221e30 332e45 4a4560 69647f 938fae c6c3da");
  const WOOD = ramp("341810 542818 763c22 9c562e c2783e e09e58");
  const WHITEEGG = ramp("b7a8b8 d6cad2 ece4e4 faf6ee ffffff");
  const CRISP = ramp("6e3008 9a4c0c c4701a e49a34 f6c264");
  const YOLK = ramp("a83c04 d4600a f28a10 ffae1c ffcc34 ffe468 fff6b0");
  const handle = layer(() => {
    cap(110, 82, 147, 49, 7.5, 7, rod(IRON, -0.4));
    cap(128, 66, 147, 49, 8.6, 8.4, (x, y, s, u) => tone(WOOD, 0.14 + 0.8 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (frac(s * 6 + u * 0.3) < 0.2 ? -0.14 : 0), x, y));
    ell(147, 49, 3.2, 3.2, rgb("#15111f"));
  });
  const bracket = layer(() => {
    cap(112, 80, 122, 71, 9, 8, rod(IRON, -0.35));
    for (const [x, y] of [[112, 82], [118, 76]]) { ell(x, y, 2.4, 2.4, ball(IRON, x - 1, y - 1, 3, 3, 0.2)); }
  });
  const wall = layer(() => {
    for (let k = 0; k <= 11; k++) ell(68, 100 + k, 56, 40, (x, y) => tone(IRON, 0.5 - Math.abs(x - 46) / 130 - k * 0.008 + (x > 116 ? 0.16 : 0), x, y));
  }, { bevel: 0.2 });
  const rim = layer(() => {
    ell(68, 99, 56, 40, (x, y) => tone(IRON, 0.86 - (x - 12 + (y - 59)) / 250, x, y));
  });
  const floor = layer(() => {
    ell(68, 100, 50, 34.5, (x, y) => {
      const u = (x - 68) / 50, v = (y - 100) / 34.5, d = u * u + v * v;
      let l = 0.24 + v * 0.12 + u * 0.08 + (noise(x * 0.5, y * 0.5) - 0.5) * 0.1;
      if (d > 0.82) l += (u + v < 0 ? -0.14 : 0.24);
      return tone(IRON, l, x, y);
    });
  }, { bevel: 0, line: rgb("#15111f") });
  const oil = layer(() => {
    path(bez([26, 100], [28, 82], [44, 72], [60, 70], 20), rgb("#938fae"), 2);
    path(bez([98, 122], [108, 116], [112, 108], [113, 102], 16), rgb("#69647f"), 2);
    ell(31, 110, 2, 1.5, rgb("#c6c3da"));
  }, { bevel: 0, line: 0 });
  // 不定形の白身
  function whiteEdge(a) {
    return 1 + Math.sin(a * 3 + 0.7) * 0.085 + Math.sin(a * 5 + 2.1) * 0.06 + Math.sin(a * 9) * 0.025;
  }
  const EX = 65, EY = 101;
  const white = layer(() => {
    for (let y = EY - 34; y <= EY + 34; y++) {
      for (let x = EX - 46; x <= EX + 46; x++) {
        const u = (x - EX) / 38, v = (y - EY) / 25, a = Math.atan2(v, u);
        const d = Math.hypot(u, v) / whiteEdge(a);
        if (d > 1) continue;
        const crisp = 0.9 - Math.max(0, v) * 0.03;
        if (d > crisp - noise(a * 5, 2) * 0.07) px(x, y, tone(CRISP, 0.62 - (u + v) * 0.24 + (noise(x * 0.55, y * 0.55) - 0.5) * 0.7, x, y));
        else {
          let l = 0.82 - (u + v) * 0.12 + (noise(x * 0.17, y * 0.17) - 0.5) * 0.3;
          if (d > crisp - 0.14) l += 0.14;
          px(x, y, tone(WHITEEGG, l, x, y));
        }
      }
    }
  }, { bevel: 0.2, line: rgb("#7a3a10") });
  const yolkShade = layer(() => {
    ell(73, 101, 19, 13.5, (x, y) => rgb("#d6cad2"));
  }, { bevel: 0, line: 0 });
  const yolk = layer(() => {
    ell(70, 95, 18.5, 14.5, ball(YOLK, 68, 93, 22, 18, 0.06));
    ell(62, 89, 5.5, 3.6, rgb("#fff6b0"));
    ell(61, 88, 2.8, 1.8, WHITE);
    ell(68, 86, 1.2, 1, WHITE);
  }, { bevel: 0.14, line: rgb("#a83c04") });
  const pepper = layer(() => {
    for (const [x, y] of [[42, 98], [50, 115], [86, 112], [95, 96], [55, 87], [78, 119], [92, 106], [37, 108], [82, 83]]) {
      px(x, y, rgb("#3a2a2a")); px(x + 1, y, rgb("#5a4a3a"));
    }
    for (const [x, y] of [[46, 92], [88, 118], [58, 120], [99, 101]]) { px(x, y, rgb("#3c8c34")); px(x, y - 1, rgb("#66b446")); px(x + 1, y - 1, rgb("#3c8c34")); }
  }, { bevel: 0, line: 0 });

  function scene(f) {
    stamp(handle); stamp(bracket); stamp(wall); stamp(rim); stamp(floor); stamp(oil);
    stamp(white);
    const jig = f % 24 < 12 ? (f % 6 < 3 ? 1 : 0) : 0;
    stamp(yolkShade); stamp(yolk, jig, 0); stamp(pepper);
    sheen(yolk, f * 5 - 2, 4, 0.5, jig, 0);
    // ふちで弾ける油の泡
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + 0.2, e = whiteEdge(a) * (i % 2 ? 0.99 : 0.86);
      const x = EX + Math.cos(a) * 38 * e, y = EY + Math.sin(a) * 25 * e;
      const t = (f + i * 5) % 16;
      if (t > 11) continue;
      if (t < 8) {
        const r = 1 + t * 0.28;
        put(() => { ell(x, y, r, r * 0.85, rgb(t < 4 ? "#ffe8a0" : "#fff6d8")); px(x - r * 0.3, y - r * 0.4, WHITE); }, { bevel: 0.2, line: rgb("#b0681a") });
      } else {
        const r = 3 + (t - 8) * 1.3;
        for (let q = 0; q < 5; q++) px(x + Math.cos(q * 1.26 + i) * r, y + Math.sin(q * 1.26 + i) * r * 0.8, rgb("#ffd35c"));
      }
    }
    // 跳ねる油
    [[28, 92, -1, 0], [108, 98, 1, 11], [50, 126, -1, 23], [90, 78, 1, 35], [100, 118, 1, 41]].forEach(([x0, y0, dir, off]) => {
      const t = ((f + off) % 24) / 24;
      if (t > 0.6) return;
      const x = x0 + dir * t * 14, y = y0 - Math.sin(t / 0.6 * Math.PI) * 14;
      put(() => { ell(x, y, 1.4, 1.4, rgb("#ffd35c")); px(x, y - 1, WHITE); }, { bevel: 0, line: rgb("#a86414") });
    });
    steam(f, 40, 70, 46, 1, 5, 6);
    steam(f, 70, 66, 50, 4, 5.4, 7);
    steam(f, 100, 72, 44, 2, 4.6, 6);
    twinkle(f, 12, 31, 84, 6, "#dff2ff", "#4a5a88");
    twinkle(f, 32, 107, 117, 5, "#dff2ff", "#4a5a88");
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
return daily_frying_pan_egg_hi;
},
function(){
const daily_kettle_whistle_hi = (() => {
  // 赤いホーローやかん　12fps・48コマ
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

  const RED = ramp("3c0618 66091f 981426 c82330 ea3e3a fc6c54 ffa488 ffdccc");
  const BLACK = ramp("100c18 1e1828 322a40 4c425c 746a88 b0a8c4");
  const WOOD = ramp("3a1a10 5e2c18 844222 ac602e d0843e ecac60");
  const CHROME = ramp("333850 565d7e 8b95b2 c2cce0 f4f8ff");
  const enamel = (cx, cy, rx, ry) => (x, y) => {
    const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    let l = 0.12 + 0.72 * Math.max(0, -0.46 * u - 0.54 * v + 0.7 * z);
    if (v > 0.45 && u > -0.5 && u * u + v * v > 0.72) l += 0.14;
    return tone(RED, l, x, y);
  };
  const spout = layer(() => {
    tube(bez([106, 112], [137, 108], [129, 82], [147, 70], 30), 12.5, 6.2, (x, y, t, u) =>
      tone(RED, 0.12 + 0.72 * Math.max(0, Math.cos((u + 0.4) * 1.2)), x, y));
  });
  const whistle = layer(() => {
    cap(144, 73, 150, 66, 7.4, 7.4, rod(CHROME, -0.42));
    ell(150, 66, 4.4, 4.4, ball(CHROME, 148, 64, 6, 6));
    ell(151, 65, 1.8, 1.8, rgb("#100c18"));
  });
  const handle = layer(() => {
    tube(bez([34, 90], [17, 14], [127, 14], [112, 86], 50), 5.2, 5.2, rod(BLACK, -0.42));
  });
  const wood = layer(() => {
    const p = bez([34, 90], [17, 14], [127, 14], [112, 86], 50).slice(16, 36);
    tube(p, 8, 8, (x, y, t, u) => tone(WOOD, 0.12 + 0.82 * Math.max(0, Math.cos((u + 0.42) * 1.2)) + (frac(t * 7 + u * 0.2) < 0.14 ? -0.2 : 0), x, y));
  });
  const bottom = layer(() => {
    ell(73, 140, 42, 6.5, (x, y) => tone(BLACK, 0.6 - (x - 34) / 140 - (y - 138) / 24, x, y));
  });
  const body = layer(() => {
    const f = enamel(73, 104, 57, 48);
    for (let y = 66; y <= 140; y++) {
      const v = (y - 107) / 41;
      const half = v < 0 ? 52 * Math.sqrt(Math.max(0, 1 - v * v)) : 52 - 10 * Math.pow(v / 0.82, 3);
      for (let x = Math.round(73 - half); x <= Math.round(73 + half); x++) px(x, y, f(x, y));
    }
  }, { bevel: 0.3 });
  const belt = layer(() => {
    for (let x = 28; x <= 118; x++) {
      const u = (x - 73) / 46, y = 128 + Math.sqrt(Math.max(0, 1 - u * u)) * 5;
      px(x, y, tone(RED, 0.86 - (x - 28) / 160, x, y));
      px(x, y + 1, rgb("#66091f"));
    }
  }, { bevel: 0, line: 0 });
  const flower = layer(() => {
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 - 0.3;
      ell(64 + Math.cos(a) * 9.5, 108 + Math.sin(a) * 9.5, 6.2, 6.2, (x, y) => rgb((x - 64) + (y - 108) > 6 ? "#f0dce8" : "#ffffff"));
    }
    ell(64, 108, 5.4, 5.4, ball(ramp("8a4a0c c4801c f0b434 ffdc6c fff4b8"), 62, 106, 7, 7));
    for (const [x, y] of [[82, 118], [46, 119], [80, 96]]) {
      ell(x, y, 3, 3, rgb("#ffffff")); px(x, y, rgb("#f0b434")); px(x - 1, y, rgb("#f0b434"));
    }
  }, { bevel: 0, line: rgb("#66091f") });
  const gloss = layer(() => {
    for (let a = 3.25; a < 4.5; a += 0.01) {
      const w = Math.sin((a - 3.25) / 1.25 * Math.PI) * 5;
      for (let k = 0; k < w; k++) px(73 + Math.cos(a) * (43 - k), 108 + Math.sin(a) * (34 - k), rgb("#ffdccc"));
    }
    ell(34, 115, 2.5, 4, rgb("#ffdccc"));
  }, { bevel: 0, line: 0 });
  const lidRim = layer(() => {
    ell(73, 72, 31, 9, (x, y) => tone(RED, 0.3 - (x - 73) / 140, x, y));
  });
  const lid = layer(() => {
    ell(73, 69, 27, 8.5, enamel(62, 62, 44, 20));
    line(56, 66, 68, 63, rgb("#ffdccc"), 2);
  });
  const knob = layer(() => {
    cap(73, 62, 73, 67, 5, 6.5, rod(BLACK, 0.4));
    ell(73, 58, 9.5, 7, ball(BLACK, 70, 55, 12, 10, 0.05));
    px(69, 55, WHITE); px(70, 54, WHITE); px(70, 55, WHITE);
  });

  function scene(f) {
    const rattle = f % 24 < 12 && f % 4 < 2 ? -2 : 0;
    stamp(bottom); stamp(spout); stamp(body); stamp(belt); stamp(gloss); stamp(flower);
    sheen(body, f * 5.5 - 8, 6, 0.42);
    stamp(lidRim); stamp(lid, 0, rattle); stamp(knob, 0, rattle);
    stamp(handle); stamp(wood); stamp(whistle);
    // 勢いよく立ちのぼる湯気
    steam(f, 143, 59, 44, 0, 7.4, 4);
    steam(f, 140, 57, 36, 5, 5, 6);
    // 笛の音を表す短い線
    if (f % 12 < 8) {
      const d = (f % 12) * 0.5;
      put(() => {
        line(125 - d, 58, 119 - d, 55, rgb("#ffd35c"), 2);
        line(128 - d, 48 - d * 0.6, 123 - d, 42 - d * 0.6, rgb("#ffd35c"), 2);
      }, { bevel: 0, line: rgb("#b06c14") });
    }
    twinkle(f, 6, 40, 89, 8);
    twinkle(f, 22, 106, 96, 6);
    twinkle(f, 36, 74, 32, 5);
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
return daily_kettle_whistle_hi;
},
function(){
const daily_soap_pump_white_hi = (() => {
  // 白い泡ソープ瓶　12fps・48コマ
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

  const WHT = ramp("565c84 828cb0 b0bcd8 d5dff0 ecf2fb ffffff");
  const FOAM = ramp("9aa0d0 bcc6ea dae4f8 f0f6ff ffffff");
  const TEAL = ramp("0e4a5e 176e82 2698a4 48c2c0 86e2d6 c8f8ee");
  const CHROME = ramp("3a3f5c 626b8e 98a4c2 ced8ea ffffff");
  const bottle = layer(() => {
    rrect(42, 80, 86, 68, 27, (x, y) => {
      const u = (x - 85) / 43, v = (y - 114) / 34;
      let l = 0.88 - u * 0.2 - v * 0.13 - Math.pow(Math.abs(u), 4) * 0.28 - (v > 0.72 ? (v - 0.72) : 0);
      if (u > 0.88) l += 0.14;
      return tone(WHT, l, x, y);
    });
  }, { bevel: 0.34 });
  const neck = layer(() => {
    rrect(70, 70, 30, 13, 3, rod(WHT));
    rrect(70, 70, 30, 13, 3, (x, y) => tone(WHT, 0.12 + 0.82 * Math.max(0, Math.cos(((x - 85) / 15 + 0.4) * 1.2)), x, y));
  });
  const collar = layer(() => {
    rrect(66, 62, 38, 11, 3, (x, y) => tone(CHROME, 0.12 + 0.86 * Math.max(0, Math.cos(((x - 85) / 19 + 0.4) * 1.2)) - (x % 4 === 0 && y > 64 && y < 71 ? 0.22 : 0), x, y));
  });
  const stem = layer(() => {
    rrect(79, 44, 13, 21, 2, (x, y) => tone(CHROME, 0.12 + 0.86 * Math.max(0, Math.cos(((x - 85) / 6.5 + 0.4) * 1.2)), x, y));
  });
  const head = layer(() => {
    cap(70, 45, 39, 49, 7, 5.2, rod(WHT, 0.4));
    cap(40, 49, 38, 56, 5.2, 4, rod(WHT, -0.4));
    rrect(66, 35, 37, 18, 8, (x, y) => tone(WHT, 0.96 - (y - 35) / 32 - (x - 66) / 150, x, y));
    ell(84, 37, 16, 4, (x, y) => tone(WHT, 1 - (x - 68) / 110, x, y));
    line(72, 49, 97, 49, rgb("#828cb0"));
  });
  const label = layer(() => {
    rrect(62, 95, 46, 41, 17, (x, y) => tone(TEAL, 0.86 - (y - 95) / 90 - (x - 62) / 180, x, y));
    ell(85, 118, 9, 9, ball(FOAM, 82, 115, 11, 11));
    poly([[77.5, 114], [85, 101], [92.5, 114]], ball(FOAM, 82, 112, 11, 16));
    ell(85, 118, 7.6, 7.6, ball(TEAL, 82, 114, 10, 12, 0.12));
    poly([[79, 114], [85, 104], [91, 114]], (x, y) => tone(TEAL, x < 85 ? 0.82 : 0.6, x, y));
    ell(81.5, 117, 2, 3, WHITE);
    for (const [x, y, r] of [[71, 126, 3], [100, 104, 2.4], [99, 127, 1.6]]) {
      ell(x, y, r, r, rgb("#c8f8ee")); px(x - 1, y - 1, WHITE);
    }
  });
  const gloss = layer(() => {
    for (let a = 3.2; a < 4.5; a += 0.01) {
      const w = Math.sin((a - 3.2) / 1.3 * Math.PI) * 3.4;
      for (let k = 0; k < w; k++) px(69 + Math.cos(a) * (22 - k), 107 + Math.sin(a) * (22 - k), WHITE);
    }
    line(48, 113, 48, 128, WHITE, 2);
  }, { bevel: 0, line: 0 });
  function foam(g, dy) {
    const blobs = [[-11, -4, 8.5], [11, -4, 8], [-5, -13, 10], [7, -12, 9], [0, -21, 8], [1, -5, 10.5], [-16, 1, 5], [16, 1, 4.5]];
    for (const [x, y, r] of blobs) {
      const cx = 39 + x * g, cy = 40 + dy + y * g, rr = r * g;
      put(() => {
        ell(cx, cy, rr, rr * 0.92, ball(FOAM, cx - rr * 0.1, cy - rr * 0.1, rr * 1.25, rr * 1.2, 0.2));
        ell(cx - rr * 0.35, cy - rr * 0.4, rr * 0.2, rr * 0.16, WHITE);
      }, { bevel: 0.12, line: rgb("#8b90c4") });
    }
    for (const [x, y] of [[-6, -6], [6, -17], [9, -3], [-10, -13], [1, -11]]) {
      put(() => { ell(39 + x * g, 40 + dy + y * g, 1.8, 1.8, rgb("#dae4f8")); px(38 + x * g, 39 + dy + y * g, WHITE); }, { bevel: 0, line: rgb("#bcc6ea") });
    }
  }
  function bubble(x, y, r) {
    put(() => {
      for (let a = 0; a < TAU; a += 0.06) {
        const c = Math.cos(a), s = Math.sin(a);
        px(x + c * r, y + s * r, rgb(a < 1.6 ? "#f4a8e0" : a < 3.2 ? "#8fb8ff" : a < 4.7 ? "#ffffff" : "#8ff0e0"));
        px(x + c * (r - 0.9), y + s * (r - 0.9), rgb(s + c > 0 ? "#bfe0ff" : "#f4fbff"));
      }
      px(x - r * 0.45, y - r * 0.3, WHITE); px(x - r * 0.3, y - r * 0.45, WHITE); px(x + r * 0.4, y + r * 0.35, WHITE);
    }, { bevel: 0, line: rgb("#5a78b8") });
  }

  function scene(f) {
    const press = f < 8 ? 0 : f < 18 ? (f - 8) / 10 : f < 24 ? 1 : f < 36 ? 1 - (f - 24) / 12 : 0;
    const grow = f < 10 ? 0 : f < 22 ? (f - 10) / 12 : f < 36 ? 1 : 1 - (f - 36) / 12;
    const dy = Math.round(press * 7);
    stamp(bottle); stamp(gloss); stamp(label);
    stamp(stem, 0, Math.min(dy, 7));
    stamp(neck); stamp(collar);
    shadow(head, 0, 3 + dy, 0.2);
    stamp(head, 0, dy);
    foam(0.82 + 0.24 * grow + (f >= 22 && f < 26 ? 0.04 : 0), dy);
    sheen(bottle, f * 5.5 - 6, 5, 0.6);
    [[126, 66, 7.5, 0], [141, 100, 5, 17], [24, 92, 6.5, 9], [32, 122, 4.5, 30], [113, 34, 4.5, 36], [138, 134, 3.6, 41]].forEach(([x0, y0, r, off]) => {
      const t = ((f + off) % 48) / 48;
      const x = x0 + Math.sin(t * TAU * 2 + off) * 3, y = y0 + 9 - t * 22;
      if (t < 0.86) bubble(x, y, r * Math.min(1, 0.35 + t * 2.2));
      else {
        const s = (t - 0.86) * 40;
        for (let q = 0; q < 6; q++) {
          const a = q * TAU / 6;
          put(() => line(x + Math.cos(a) * (r * 0.6 + s), y + Math.sin(a) * (r * 0.6 + s), x + Math.cos(a) * (r + s), y + Math.sin(a) * (r + s), rgb("#8fb8ff")), { bevel: 0, line: 0 });
        }
      }
    });
    twinkle(f, 20, 57, 19, 6, "#dff2ff", "#5a78b8");
    twinkle(f, 40, 119, 89, 6, "#dff2ff", "#5a78b8");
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
return daily_soap_pump_white_hi;
},
function(){
const daily_towel_folded_pink_hi = (() => {
  // ピンクのフェイスタオル　12fps・48コマ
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

  const PINK = ramp("7a2a5a a8447a d06896 ee8cb0 fcaac6 ffc8da ffe2ec fff4f8");
  const CREAM = ramp("b48aa0 d8b8c4 f4dee0 fff0ec ffffff");
  const LEAF = ramp("2c6a50 42906a 66b886 98daa8 cef4d0");
  // タオル地：細かいループの凹凸
  const terry = (r, base, seed) => (x, y) => {
    const h = hash(x + seed * 17, y);
    const loop = h > 0.8 ? 0.085 : h < 0.17 ? -0.085 : 0;
    const puff = (noise(x * 0.16 + seed, y * 0.16) - 0.5) * 0.13;
    return tone(r, base(x, y) + loop + puff + ((x + y * 2) % 5 === 0 ? -0.03 : 0), x, y);
  };
  function fold(y0, h, seed) {
    return layer(() => {
      rrect(20, y0, 126, h, Math.floor(h / 2) - 1, terry(PINK, (x, y) => {
        const v = (y - y0) / h;
        return 0.78 - Math.pow(Math.abs(v - 0.3) * 1.4, 2) * 0.55 - v * 0.12 - (x - 82) / 700;
      }, seed));
      // 折り目の内側
      cap(27, y0 + h * 0.62, 46, y0 + h * 0.62, 1, 1, rgb("#a8447a"));
      // 織り帯
      for (let y = y0; y < y0 + h; y++) {
        for (let x = 108; x <= 128; x++) {
          const v = (y - y0) / h;
          const dot = tg[y * N + x];
          if (!dot) continue;
          const stripe = x === 111 || x === 112 || x === 124 || x === 125;
          px(x, y, stripe ? tone(PINK, 0.34 - v * 0.14, x, y) : tone(CREAM, 0.82 - v * 0.6 + ((x + y) % 4 === 0 ? -0.1 : 0), x, y));
        }
      }
    }, { bevel: 0.24 });
  }
  const low = fold(119, 25, 3);
  const mid = fold(102, 24, 5);
  const top = layer(() => {
    const surface = [[36, 56], [42, 52], [126, 52], [134, 57], [146, 92], [143, 99], [23, 99], [20, 92]];
    poly(surface, terry(PINK, (x, y) => 0.86 - (y - 52) / 210 - (x - 40) / 520, 8));
    for (let y = 52; y <= 99; y++) {
      const lean = (y - 52) / 47;
      const x0 = Math.round(101 + lean * 7), x1 = Math.round(117 + lean * 11);
      for (let x = x0; x <= x1; x++) {
        const s = x - x0, w = x1 - x0;
        const stripe = s === 3 || s === 4 || s === w - 4 || s === w - 3;
        px(x, y, stripe ? tone(PINK, 0.46, x, y) : tone(CREAM, 0.9 - (y - 52) / 200 + ((x + y) % 4 === 0 ? -0.1 : 0), x, y));
      }
    }
  }, { bevel: 0.32 });
  const lipFold = layer(() => {
    rrect(20, 88, 127, 21, 9, terry(PINK, (x, y) => {
      const v = (y - 88) / 21;
      return 0.86 - Math.pow(Math.abs(v - 0.28) * 1.4, 2) * 0.55 - v * 0.16 - (x - 82) / 700;
    }, 2));
    for (let y = 88; y < 109; y++) {
      for (let x = 108; x <= 129; x++) {
        if (!tg[y * N + x]) continue;
        const v = (y - 88) / 21, stripe = x === 111 || x === 112 || x === 125 || x === 126;
        px(x, y, stripe ? tone(PINK, 0.36 - v * 0.1, x, y) : tone(CREAM, 0.86 - v * 0.55 + ((x + y) % 4 === 0 ? -0.1 : 0), x, y));
      }
    }
  }, { bevel: 0.24 });
  const stitch = layer(() => {
    for (let x = 36; x < 99; x += 6) line(x, 57, x + 2, 57, rgb("#fff4f8"));
    for (let x = 27; x < 104; x += 6) line(x, 92, x + 2, 92, rgb("#fff4f8"));
  }, { bevel: 0, line: 0 });
  function leaf(x, y, a, len) {
    const c = Math.cos(a), s = Math.sin(a) * 0.72;
    const tip = [x + c * len, y + s * len];
    poly([[x, y], [x + c * len * 0.5 - s * len * 0.34, y + s * len * 0.5 + c * len * 0.25], tip, [x + c * len * 0.5 + s * len * 0.34, y + s * len * 0.5 - c * len * 0.25]],
      (i, j) => tone(LEAF, (i + j) % 3 === 0 ? 0.82 : 0.62, i, j));
    line(x, y, tip[0], tip[1], rgb("#2c6a50"));
  }
  function blossom(cx, cy, r, turn) {
    for (let k = 0; k < 5; k++) {
      const a = turn + k * TAU / 5;
      const x = cx + Math.cos(a) * r * 0.66, y = cy + Math.sin(a) * r * 0.66 * 0.72;
      ell(x, y, r * 0.48, r * 0.38, (i, j) => rgb(hash(i, j) > 0.72 ? "#f4dee0" : (i - cx) + (j - cy) > r * 0.5 ? "#f4dee0" : "#ffffff"));
      line(cx + Math.cos(a) * r * 0.25, cy + Math.sin(a) * r * 0.18, x, y, rgb("#d8b8c4"));
    }
    ell(cx, cy, r * 0.28, r * 0.22, rgb("#ffd35c"));
    px(cx - 1, cy - 1, rgb("#fff6c8")); px(cx + 1, cy + 1, rgb("#c4801c"));
  }
  const flowers = layer(() => {
    leaf(57, 73, 2.7, 19); leaf(62, 76, 0.7, 17); leaf(78, 66, -0.4, 15);
    blossom(55, 70, 14, -1.6);
    blossom(77, 80, 9.5, -0.9);
    blossom(80, 63, 6.5, 0.2);
    for (const [x, y] of [[42, 84], [94, 70], [91, 86], [40, 64]]) { ell(x, y, 1.5, 1.2, rgb("#ffffff")); px(x, y, rgb("#ffd35c")); }
  }, { bevel: 0, line: rgb("#a8447a") });
  const tag = layer(() => {
    poly([[140, 112], [150, 116], [148, 127], [139, 123]], (x, y) => tone(CREAM, 0.9 - (y - 112) / 40, x, y));
    line(142, 117, 147, 119, rgb("#d06896"));
    line(142, 120, 146, 121, rgb("#d06896"));
  });

  function scene(f) {
    const p = 0.5 - 0.5 * Math.cos(f / 48 * TAU * 2);
    const q = 0.5 - 0.5 * Math.cos(f / 48 * TAU * 2 - 0.9);
    const up1 = -Math.round(q * 2), up2 = -Math.round(p * 4);
    stamp(low);
    stamp(tag);
    shadow(mid, 0, 3 + up1, 0.3);
    stamp(mid, 0, up1);
    shadow(lipFold, 0, 4 + up2, 0.3);
    stamp(top, 0, up2); stamp(stitch, 0, up2);
    stamp(lipFold, 0, up2);
    shadow(flowers, 2, 2 + up2, 0.14);
    stamp(flowers, 0, up2);
    sheen(top, f * 5 - 10, 9, 0.3, 0, up2);
    // ふわふわ舞う綿ぼこりの光
    for (let i = 0; i < 6; i++) {
      const t = frac(f / 48 + i / 6);
      const x = 24 + i * 23 + Math.sin(t * TAU + i) * 4, y = 50 - t * 22;
      star(x, y, 3.4 * Math.sin(t * Math.PI), "#ffc0da", "#c4588c");
    }
    twinkle(f, 5, 128, 44, 8, "#ffd6e6", "#c4588c");
    twinkle(f, 22, 25, 70, 6, "#ffd6e6", "#c4588c");
    twinkle(f, 36, 92, 40, 7, "#ffd6e6", "#c4588c");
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
return daily_towel_folded_pink_hi;
},
function(){
const daily_watering_can_green_hi = (() => {
  // 緑のじょうろ　12fps・48コマ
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

  const GREEN = ramp("0a2c20 125030 1b7438 2c9c42 4cc050 82da5c bcf088 e8ffc4");
  const BRASS = ramp("5a3410 8a5a18 bd8a2a e2b446 fbdc7a fff6c8");
  const DARK = ramp("08201c 0e3428 174c34 206640");
  const paint = (x0, x1, add = 0) => (x, y) => {
    const u = (x - x0) / (x1 - x0) * 2 - 1;
    let l = 0.12 + 0.68 * Math.max(0, Math.cos((u + 0.4) * 1.2)) + (u > 0.84 ? 0.18 : 0) + add;
    if (u > -0.66 && u < -0.52) l += 0.22;
    return tone(GREEN, l - (y - 100) / 420, x, y);
  };
  const backHandle = layer(() => {
    tube(bez([36, 84], [9, 78], [9, 134], [36, 130], 36), 6, 6, rod(GREEN, -0.35));
    path(bez([30, 80], [15, 80], [12, 98], [14, 108], 16), rgb("#bcf088"));
  });
  const topHandle = layer(() => {
    tube(bez([42, 74], [34, 18], [104, 18], [92, 74], 44), 6.4, 6.4, rod(GREEN, -0.42));
    path(bez([46, 56], [52, 32], [72, 30], [80, 34], 20), rgb("#e8ffc4"));
  });
  const spout = layer(() => {
    tube([[92, 128], [106, 112], [117, 90], [128, 68]], 10.5, 5.6, (x, y, t, u) =>
      tone(GREEN, 0.12 + 0.72 * Math.max(0, Math.cos((u + 0.42) * 1.2)), x, y));
  });
  const brace = layer(() => {
    cap(94, 86, 115, 89, 2.8, 2.8, rod(GREEN, -0.3));
  });
  const body = layer(() => {
    rrect(31, 74, 72, 66, 5, paint(31, 102));
    ell(66.5, 139, 36, 7, paint(31, 102, -0.06));
  }, { bevel: 0.26 });
  const hoops = layer(() => {
    for (const y of [85, 127]) {
      for (let x = 31; x <= 102; x++) {
        const u = (x - 66.5) / 36, s = Math.sqrt(Math.max(0, 1 - u * u)) * 6;
        px(x, y + s - 2, paint(31, 102, 0.18)(x, y));
        px(x, y + s - 1, paint(31, 102, 0.06)(x, y));
        px(x, y + s, paint(31, 102, -0.28)(x, y));
      }
    }
  }, { bevel: 0, line: 0 });
  const rim = layer(() => {
    ell(66.5, 74, 36.5, 10, (x, y) => tone(GREEN, 0.86 - (x - 30) / 150 - (y - 64) / 60, x, y));
    ell(66.5, 74.5, 30, 6.8, (x, y) => tone(DARK, 0.2 + (y - 68) / 16, x, y));
  });
  const emblem = layer(() => {
    ell(63, 108, 15, 15, (x, y) => rgb((x - 63) + (y - 108) > 8 ? "#d4ecd8" : "#f6fff4"));
    poly(bez([54, 116], [52, 101], [66, 98], [74, 99], 16).concat(bez([74, 99], [73, 113], [64, 118], [54, 116], 16)),
      (x, y) => tone(GREEN, y - 108 > (64 - x) * 0.75 ? 0.4 : 0.62, x, y));
    path(bez([52, 119], [58, 112], [64, 108], [71, 102], 12), rgb("#e8ffc4"));
  }, { bevel: 0.12, line: rgb("#125030") });
  const rose = layer(() => {
    cap(125, 72, 133, 58, 5.4, 13, rod(GREEN, -0.4));
  });
  const face = layer(() => {
    for (let y = 40; y <= 76; y++) {
      for (let x = 118; x <= 150; x++) {
        const a = (x - 135) * 0.5 - (y - 55) * 0.866, b = (x - 135) * 0.866 + (y - 55) * 0.5;
        const d = (a / 7) * (a / 7) + (b / 13.5) * (b / 13.5);
        if (d > 1) continue;
        px(x, y, tone(BRASS, d > 0.66 ? 0.9 - (y - 44) / 40 : 0.62 - (y - 44) / 60, x, y));
      }
    }
    for (let k = -2; k <= 2; k++) {
      px(135 + k * 2.4, 55 + k * 4.2, rgb("#5a3410")); px(136 + k * 2.4, 55 + k * 4.2, rgb("#5a3410"));
      if (Math.abs(k) < 2) { px(138 + k * 2.4, 53 + k * 4.2, rgb("#5a3410")); px(132 + k * 2.4, 57 + k * 4.2, rgb("#5a3410")); }
    }
  });

  function scene(f) {
    stamp(backHandle); stamp(topHandle); stamp(body); stamp(hoops); stamp(rim);
    stamp(spout); stamp(brace); stamp(emblem); stamp(rose); stamp(face);
    sheen(body, f * 5.5 - 6, 6, 0.42);
    sheen(topHandle, f * 5.5 - 6, 5, 0.6);
    // ハス口の水の筋
    for (let k = 0; k < 4; k++) {
      put(() => {
        const vx = 5 + k * 8, vy = -12 + k * 5;
        for (let t = 0; t <= 0.3; t += 0.012) {
          if (frac(t * 7 - f / 8 + k * 0.3) > 0.66) continue;
          px(139 + k * 0.6 + vx * t, 50 + k * 4.2 + vy * t + 75 * t * t, rgb(t < 0.12 ? "#e4faff" : "#74d3f4"));
        }
      }, { bevel: 0, line: rgb("#2b6f9e") });
    }
    // 降り注ぐしずく
    for (let lane = 0; lane < 4; lane++) {
      for (let n = 0; n < 3; n++) {
        const t = frac(f / 24 + n / 3 + lane * 0.21);
        const x = 140 + (1 + lane * 3.4) * Math.sqrt(t) - (3 - lane) * 2.5 * t;
        const y = 57 + lane * 4.5 - (3 + lane * 3) * t + (62 + lane * 5) * t * t + 14 * t;
        droplet(x, y, 1.1 + t * 1.1 + (n === 0 ? 0.4 : 0));
      }
    }
    // 地面ではねる水
    [[131, 143, 0], [146, 141, 8], [118, 148, 16]].forEach(([x, y, off]) => {
      const t = (f + off) % 24;
      if (t > 9) return;
      put(() => {
        for (const s of [-1, 1]) {
          px(x + s * (2 + t * 0.6), y - Math.sin(t / 9 * Math.PI) * 5, rgb("#74d3f4"));
          px(x + s * (1 + t * 0.6), y - Math.sin(t / 9 * Math.PI) * 5, rgb("#e4faff"));
        }
        if (t < 5) line(x - 2 - t, y + 2, x + 2 + t, y + 2, rgb("#74d3f4"));
      }, { bevel: 0, line: rgb("#2b6f9e") });
    });
    twinkle(f, 8, 40, 94, 7, "#e8ffc4", "#2c7a3c");
    twinkle(f, 24, 67, 29, 6, "#e8ffc4", "#2c7a3c");
    twinkle(f, 38, 128, 45, 5, "#fff0b0", "#8a5a18");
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
return daily_watering_can_green_hi;
},
function(){
const daily_calendar_desk_hi = (() => {
  // 卓上ミニカレンダー　12fps・48コマ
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

  const PAPER = ramp("8f8aa8 b8b4cc dad8e6 efeef4 fbfaf8 ffffff");
  const STAND = ramp("565c84 828cb0 b0bcd8 d5dff0 ecf2fb ffffff");
  const RED = ramp("7a0e22 b01a2a da2e34 f4504a ff8270 ffc0ac");
  const CHROME = ramp("333850 565d7e 8b95b2 c2cce0 f4f8ff");
  const WOOD = ramp("8a5a14 c4891c f0b434 ffd35c ffec9a");
  const back = layer(() => {
    poly([[132, 40], [152, 130], [152, 134], [137, 142]], (x, y) => tone(STAND, 0.3 - (x - 132) / 120 + (y - 40) / 600, x, y));
    line(136, 52, 148, 128, rgb("#d5dff0"));
  });
  const stand = layer(() => {
    poly([[30, 38], [132, 38], [139, 142], [18, 142]], (x, y) => tone(STAND, 0.66 - (x - 18) / 420 - (y - 38) / 520, x, y));
    rrect(17, 135, 123, 9, 3, (x, y) => tone(STAND, 0.82 - (y - 135) / 18 - (x - 17) / 400, x, y));
  });
  const stack = layer(() => {
    for (let k = 3; k >= 0; k--) {
      poly([[31, 43], [129, 43], [134 + k * 0.8, 131 + k], [25 - k * 0.8, 131 + k]], rgb(k % 2 ? "#b8b4cc" : "#efeef4"));
    }
  }, { bevel: 0 });
  const sheet = layer(() => {
    poly([[31, 42], [129, 42], [134, 130], [25, 130]], (x, y) => tone(PAPER, 0.98 - (x - 25) / 620 - (y > 122 ? (y - 122) / 40 : 0), x, y));
  }, { bevel: 0.14, line: rgb("#6a6488") });
  const header = layer(() => {
    poly([[31, 43], [129, 43], [130.5, 66], [29.5, 66]], (x, y) => tone(RED, 0.68 - (y - 43) / 70 - (x - 30) / 500, x, y));
    line(31, 66, 129, 66, rgb("#7a0e22"), 2);
    // 太陽と雲の飾り
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      line(52 + Math.cos(a) * 6.5, 55 + Math.sin(a) * 6.5, 52 + Math.cos(a) * 8.5, 55 + Math.sin(a) * 8.5, rgb("#ffd35c"));
    }
    ell(52, 55, 4.6, 4.6, ball(WOOD, 50, 53, 6, 6, 0.1));
    for (const [x, y, r] of [[94, 57, 4], [101, 54, 6], [108, 57, 4.5]]) ell(x, y, r, r, rgb("#fff4f0"));
    rrect(92, 57, 20, 5, 2, rgb("#fff4f0"));
    for (let x = 68; x <= 80; x += 6) ell(x, 55, 1.6, 1.6, rgb("#ffc0ac"));
  }, { bevel: 0.26 });
  function cell(col, row) {
    const y = 77 + row * 11.6, spread = (y - 42) / 88;
    const left = 31 - spread * 6, width = 98 + spread * 11;
    return [left + width * (col + 0.5) / 7, y];
  }
  const grid = layer(() => {
    for (let row = -1; row < 5; row++) {
      if (row >= 0) {
        const a = cell(0, row - 0.5), b = cell(6, row - 0.5);
        line(a[0] - 5, a[1], b[0] + 5, b[1], rgb("#dad8e6"));
      }
    }
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 7; col++) {
        const n = row * 7 + col;
        if (n < 2 || n > 32) continue;
        const [x, y] = cell(col, row);
        const holiday = col === 0 || n === 10 || n === 25;
        rrect(Math.round(x) - 3, Math.round(y) - 3, 7, 6, 2, rgb(holiday ? "#da2e34" : "#2f6ed0"));
        line(Math.round(x) - 1, Math.round(y) - 2, Math.round(x), Math.round(y) - 2, rgb(holiday ? "#ff8270" : "#7ab4ff"), 1);
      }
    }
  }, { bevel: 0, line: 0 });
  const coils = layer(() => {
    for (let k = 0; k < 8; k++) {
      const x = 39 + k * 11.6;
      ell(x + 1, 46, 2.6, 2.2, rgb("#3c0c1c"));
      for (let a = 2.5; a < 6.9; a += 0.04) {
        const cx = x + Math.cos(a) * 3.2, cy = 37 + Math.sin(a) * 10;
        const c = rgb(Math.cos(a) < -0.2 ? "#f4f8ff" : Math.sin(a) < -0.6 ? "#c2cce0" : "#8b95b2");
        px(cx, cy, c); px(cx + 1, cy, c);
      }
    }
  }, { bevel: 0, line: rgb("#333850") });
  const pencil = layer(() => {
    cap(44, 151, 110, 151, 4.6, 4.6, (x, y, s, u) => tone(WOOD, y < 149 ? 0.86 : y < 153 ? 0.62 : 0.32, x, y));
    poly([[110, 146], [123, 151], [110, 156]], (x, y) => rgb(x > 118 ? "#353148" : y < 151 ? "#f4d0a0" : "#d8a870"));
    rrect(36, 147, 7, 10, 2, lin(RED, 0, 144, 0, 160));
    rrect(42, 147, 5, 10, 0, lin(CHROME, 0, 145, 0, 159));
  });
  function mark(f) {
    const [x, y] = cell(3, 2);
    const beat = f % 24 < 12 ? 0.6 : 0;
    put(() => {
      for (let a = 0; a < TAU; a += 0.03) {
        const r = 6.4 + beat;
        const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r * 0.9;
        px(cx, cy, rgb("#ff9a1c"));
        px(cx + 1, cy, rgb("#ffb83c"));
      }
    }, { bevel: 0, line: 0 });
  }
  // めくれて裏へ回るページ
  function flip(f) {
    if (f < 8 || f > 33) return;
    const t = (f - 8) / 25, e = t * t * (3 - 2 * t);
    const theta = e * Math.PI * 0.99;
    const c = Math.cos(theta), s = Math.sin(theta);
    const yEnd = c >= 0 ? 44 + 86 * c : 44 + 30 * c;
    const bulge = s * 11;
    const shrink = c < -0.6 ? (-0.6 - c) * 60 : 0;
    const edge = [], edge2 = [];
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = 25 - bulge + shrink + u * (109 + bulge * 2 - shrink * 2);
      edge.push([x, yEnd + Math.sin(u * Math.PI) * s * 8 - u * s * 9]);
    }
    const pts = [[31, 43], [129, 43]].concat(edge.slice().reverse());
    if (c >= 0) {
      put(() => {
        poly(pts, (x, y) => tone(PAPER, 0.96 - s * 0.22 * (1 - (y - 43) / 90) - (x - 25) / 700, x, y));
        const h = (yEnd - 43) / 87;
        if (h > 0.3) {
          for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 7; col++) {
              const n = row * 7 + col;
              if (n < 4 || n > 33) continue;
              const [x, y] = cell(col, row);
              const yy = 43 + (y - 43) * h + Math.sin((col + 0.5) / 7 * Math.PI) * s * 6 - (col / 7) * s * 7;
              rrect(Math.round(x) - 2, Math.round(yy) - 2, 5, Math.max(2, Math.round(5 * h)), 1, rgb(col === 0 ? "#da2e34" : "#2f6ed0"));
            }
          }
          poly([[31, 43], [129, 43], [129.6, 43 + 23 * h], [30, 43 + 23 * h]], (x, y) => tone(RED, 0.64 - (x - 30) / 500, x, y));
        }
        line(edge[0][0], edge[0][1], edge[1][0], edge[1][1], WHITE, 2);
        path(edge, rgb("#ffffff"), 2);
      }, { bevel: 0.14, line: rgb("#6a6488") });
    } else {
      put(() => {
        poly(pts, (x, y) => tone(PAPER, 0.5 + (x - 25) / 500 - c * 0.14, x, y));
        path(edge, rgb("#dad8e6"), 2);
      }, { bevel: 0.14, line: rgb("#6a6488") });
    }
  }

  function scene(f) {
    stamp(back); stamp(stand); stamp(stack); stamp(sheet); stamp(header); stamp(grid);
    mark(f);
    shadow(pencil, 0, -3, 0.2);
    flip(f);
    stamp(coils);
    stamp(pencil);
    sheen(coils, f * 5 - 10, 6, 0.8);
    sheen(pencil, f * 5 - 60, 6, 0.55);
    twinkle(f, 37, 123, 50, 7);
    twinkle(f, 2, 41, 29, 6, "#dff2ff", "#4a5a88");
    twinkle(f, 22, 144, 112, 6, "#dff2ff", "#4a5a88");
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
return daily_calendar_desk_hi;
}
]);
