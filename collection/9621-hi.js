window.pixelBatch("9621-hi",[
function(){
const dev_usb_cable_hi = (() => {
  // USB充電ケーブル　12fps・48コマ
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

  const jacket = R("6c668a 928fad b6b6cc d3d6e4 e8ebf3 f8faff ffffff");
  const metal = R("3a3852 5c5e78 868a9e adb3c2 d3d9e2 f4f9ff");
  const strap = R("202a48 2e3f6e 41599a 5c7cc0 85a4e2");
  const edge = rgb("#35274a");
  const weave = (x, y) => ((x * 2 + y) % 7 === 0 ? -0.06 : 0);

  // 端子。原点から ang の向きへ、樹脂の握りと金属の差し込み口
  function plug(ox, oy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const map = (x, y) => [(x - ox) * ca + (y - oy) * sa, (y - oy) * ca - (x - ox) * sa];
    const zone = (u0, u1, h, r, fn) => {
      for (let y = Math.floor(oy - 48); y <= oy + 48; y++) {
        for (let x = Math.floor(ox - 48); x <= ox + 48; x++) {
          const [u, v] = map(x, y);
          const du = Math.max(u0 + r - u, u - (u1 - r), 0), dv = Math.max(Math.abs(v) - (h - r), 0);
          if (u >= u0 && u <= u1 && du * du + dv * dv <= r * r) put(x, y, fn(u, v / h, x, y));
        }
      }
    };
    const side = -ca >= 0 ? 1 : -1;
    part(() => zone(23, 39, 6.5, 5, (u, v, x, y) => {
      const s = v * side;
      if (u > 35 && Math.abs(v) < 0.34) return rgb("#2a2840");
      return tone(metal, 0.7 - s * 0.42 + (s > -0.6 && s < -0.25 ? 0.3 : 0) - (u < 26 ? 0.25 : 0), x, y);
    }), edge);
    part(() => zone(5, 26, 9.5, 4, (u, v, x, y) => {
      const s = v * side;
      let t = 0.68 - s * 0.38 + (s > -0.66 && s < -0.36 ? 0.22 : 0);
      if (u > 23.5) t -= 0.2;
      if (u > 12 && u < 19 && Math.abs(v) < 0.2) t -= 0.22;
      return tone(jacket, t, x, y);
    }), edge);
    part(() => zone(-3, 6, 6, 2, (u, v, x, y) => tone(jacket, 0.62 - v * side * 0.32 - (((u + 12) % 3) < 1 ? 0.24 : 0), x, y)), edge);
  }

  const loops = [[82, 102, 50, 30], [80, 93, 49, 30], [83, 84, 47, 28]];
  const back = bake(() => {
    for (const [cx, cy, rx, ry] of loops) part(() => tube(arcPts(cx, cy, rx, ry, 0, TAU, 80), 4.4, jacket, 4.4, weave), edge);
    part(() => tube(bez([36, 85], [20, 62], [20, 36], [50, 33]), 4.4, jacket, 4.4, weave), edge);
    part(() => tube(bez([131, 105], [148, 126], [134, 146], [106, 141]), 4.4, jacket, 4.4, weave), edge);
    plug(50, 33, -0.1);
    plug(106, 141, Math.PI + 0.08);
    part(() => tube([[37, 96], [46, 127]], 6.5, strap, 6.5, (x, y) => ((x + y) % 3 === 0 ? -0.1 : 0.02)));
    path([[35, 99], [43, 125]], rgb("#a9c2f4"), 1);
    for (let k = 0; k < 4; k++) put(41 + k * 2.2, 100 + k * 7.4, rgb("#e6f0ff"));
  });

  const blueInk = rgb("#1d4f9e");
  function spark(x, y, r) {
    part(() => {
      ell(x, y, r, r, rgb("#4cc4ff"));
      if (r > 1) ell(x - 0.4, y - 0.4, r - 1.3, r - 1.3, rgb("#e6fbff"));
    }, blueInk);
  }
  function scene(f) {
    stamp(back);
    // 輪を走る通電の光
    const a = f / 48 * TAU;
    const [cx, cy, rx, ry] = loops[2];
    path(arcPts(cx, cy - 1, rx, ry, a - 0.55, a, 14), rgb("#5cc8ff"), 3);
    path(arcPts(cx, cy - 1, rx, ry, a - 0.3, a - 0.04, 8), rgb("#e2f8ff"), 1);
  }
  function fx(f) {
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 8) % 24) / 24;
      const r = 3.4 * (1 - p) + 0.6;
      spark(93 + p * 34, 29 - p * 4 + Math.sin(p * TAU) * 3, r);
      spark(62 - p * 34, 144 + Math.sin(p * TAU + 2) * 3, r);
    }
    twinkle(f, 6, 138, 52, 5, rgb("#bfeaff"), blueInk);
    twinkle(f, 28, 27, 126, 6, rgb("#bfeaff"), blueInk);
    twinkle(f, 40, 108, 46, 4, rgb("#bfeaff"), blueInk);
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
return dev_usb_cable_hi;
},
function(){
const dev_micro_sd_card_hi = (() => {
  // microSDカード　12fps・48コマ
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

  const black = R("0e0a18 171228 221c38 2f284a 3f3760 57507e 7b74a4");
  const red = R("5c0a20 8c1028 bd182c e42c32 ff5040 ff8a6a");
  const gold = R("5a3408 8a580e bd8418 e8b42a ffd850 ffef94 fffcd8");
  const silver = R("6c6a88 9896b0 c4c4d6 eeeef8");
  const shape = [[-37, -61], [-32, -65], [22, -65], [38, -49], [38, 58], [33, 63], [-33, 63], [-38, 58], [-38, 6], [-31, -1], [-31, -15], [-37, -20]];
  const ca = Math.cos(-0.11), sa = Math.sin(-0.11);

  function face(u, v, x, y) {
    const grain = (noise(u * 0.9, v * 0.9) - 0.5) * 0.12 + (hash(x, y) > 0.95 ? 0.1 : 0);
    let t = 0.46 - (u + v * 0.8) / 260 + grain;
    if (!inPoly(shape, u - 1.6, v - 1.6)) t += 0.42;
    else if (!inPoly(shape, u - 3.4, v - 3.4)) t += 0.14;
    else if (!inPoly(shape, u + 2, v + 2)) t -= 0.22;
    // 金色の端子
    if (v > -59 && v < -29 && u > -31 && u < 30) {
      const k = Math.floor((u + 31) / 7.6), m = (u + 31) - k * 7.6;
      if (k < 8 && m > 1.4 && m < 6.8) {
        let g = 0.72 - (v + 59) / 100;
        if (m < 2.8) g += 0.24;
        else if (m > 5.6) g -= 0.22;
        if (v < -55) g += 0.14;
        if (v > -40 && v < -38) g -= 0.34;
        return tone(gold, g, x, y, 0.35);
      }
      return tone(black, m < 1.2 ? 0.55 : 0.12, x, y);
    }
    const d = v + u * 0.34;
    if (d > -13 && d < 15) {
      let g = 0.68 - (u + 38) / 170 - (d + 13) / 90 + grain * 0.6;
      if (d < -10.5) g = 0.95;
      if (d > 12.5) g = 0.12;
      return tone(red, g, x, y);
    }
    if (d > 18 && d < 20.4) return tone(silver, 0.85 - (u + 38) / 130, x, y);
    // 文字を使わない記号（速度の目盛り・矢印・チップ）
    for (let k = 0; k < 4; k++)
      if (u > -27 + k * 7 && u < -22.5 + k * 7 && v < 52 && v > 46 - k * 4) return tone(silver, 0.9 - k * 0.04 - (v - 30) / 60, x, y);
    if (v > 34 && v < 47 && Math.abs(u - 20) < (v - 34) * 0.62) return tone(silver, 0.8 - (u - 14) / 30, x, y);
    if (v > 50 && v < 53 && u > 12 && u < 29) return tone(silver, 0.45, x, y);
    return tone(black, t, x, y);
  }

  const card = bake(() => part(() => {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const dx = x - 80, dy = y - 80;
        const u = dx * ca + dy * sa, v = dy * ca - dx * sa;
        if (inPoly(shape, u, v)) { put(x, y, face(u, v, x, y)); continue; }
        for (let k = 1; k <= 6; k++) {
          if (inPoly(shape, u - k, v - k * 0.7)) { put(x, y, tone(black, k < 2 ? 0.72 : k < 4 ? 0.42 : 0.18, x, y)); break; }
        }
      }
    }
  }));

  function scene(f) {
    const bob = Math.round(Math.sin(f / 48 * TAU) * 2.4);
    stamp(card, 0, bob);
    sheen(card, -24 + (f % 48) * 6.4, 22, 0.55, 0, bob, 0.55);
  }
  function fx(f) {
    const bob = Math.round(Math.sin(f / 48 * TAU) * 2.4);
    twinkle(f, 2, 135, 34, 8);
    twinkle(f, 18, 27, 108, 7);
    twinkle(f, 34, 134, 128, 6, rgb("#ffd0c8"), rgb("#a82038"));
    twinkle(f, 25, 67, 36 + bob, 6);
    twinkle(f, 42, 28, 38, 5, rgb("#cfd8ff"), rgb("#5048a0"));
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
return dev_micro_sd_card_hi;
},
function(){
const dev_wireless_keyboard_hi = (() => {
  // 白い薄型キーボード　12fps・48コマ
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

  const shell = R("8a8aaa a6a8c2 c0c3d8 d6dae8 e8ebf4 f6f8fd ffffff");
  const well = R("6e6e90 7e7f9f 9092b0 a4a6c0");
  const cap = R("b4b6ce cdd0e0 e2e5f0 f0f2f9 fbfcff ffffff");
  const glow = R("2a6cc8 3f9cf0 6cc8ff a8e6ff e6faff");
  const edge = rgb("#3a3052");
  const ca = Math.cos(-0.15), sa = Math.sin(-0.15);
  // u:左右 0..1、v:奥から手前 0..1
  function K(u, v, lift = 0) {
    const l = 21 - 6 * v, r = 143 + 6 * v;
    const x = l + (r - l) * u - 82, y = 54 + 56 * v - 82 + lift;
    return [82 + x * ca - y * sa, 84 + x * sa + y * ca];
  }
  const quad = (u0, v0, u1, v1, lift) => {
    const cu = 0.006, cv = 0.02;
    return [K(u0 + cu, v0, lift), K(u1 - cu, v0, lift), K(u1, v0 + cv, lift), K(u1, v1 - cv, lift),
      K(u1 - cu, v1, lift), K(u0 + cu, v1, lift), K(u0, v1 - cv, lift), K(u0, v0 + cv, lift)];
  };
  const rows = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 5.75, 1.5, 1, 1, 1]
  ];
  const keys = [];
  rows.forEach((row, j) => {
    let at = 0;
    for (const w of row) {
      const u0 = 0.035 + at / 14 * 0.93, u1 = 0.035 + (at + w) / 14 * 0.93;
      keys.push([u0 + 0.004, 0.085 + j * 0.172 + 0.012, u1 - 0.006, 0.085 + j * 0.172 + 0.16]);
      at += w;
    }
  });

  function key(k, dy, ramp) {
    const [u0, v0, u1, v1] = keys[k];
    poly(quad(u0, v0, u1, v1, 2.4), rgb("#55557a"));
    const a = K(u0, v0, dy), b = K(u1, v1, dy);
    poly(quad(u0, v0, u1, v1, dy), grad(a[0], a[1] - 2, a[0] + 3, b[1] + 2, ramp.slice().reverse(), 0.5));
    const p = K(u0 + 0.01, v0 + 0.028, dy), q = K(u1 - 0.012, v0 + 0.028, dy);
    line(p[0], p[1], q[0], q[1], ramp[ramp.length - 1], 1);
  }

  const body = bake(() => {
    part(() => {
      const o = [[0.015, 0], [0.985, 0], [1, 0.05], [1, 0.95], [0.985, 1], [0.015, 1], [0, 0.95], [0, 0.05]];
      for (let d = 9; d > 0; d--)
        poly(o.map(p => K(p[0], p[1], d)), d > 7 ? shell[0] : d > 3 ? (x, y) => tone(shell, 0.34 - (x - 20) / 700, x, y) : shell[2]);
      poly(o.map(p => K(p[0], p[1])), (x, y) => tone(shell, 0.9 - (x - 20) / 420 - (y - 40) / 500 + (noise(x * 0.9, y * 0.9) - 0.5) * 0.08, x, y));
    }, edge);
    path([K(0.02, 0.012), K(0.98, 0.012)], WHITE, 1);
    path([K(0.006, 0.99, 1), K(0.994, 0.99, 1)], WHITE, 1);
    poly(quad(0.028, 0.072, 0.972, 0.956), (x, y) => tone(well, 0.3 + (y - 50) / 140, x, y));
    for (let k = 0; k < keys.length; k++) key(k, 0, cap);
    const port = K(0.5, 1, 6);
    rr(port[0] - 7, port[1] - 2, 14, 3, 1.5, rgb("#4a4868"));
  });

  const taps = [15, 29, 41, 8, 49, 22];
  function scene(f) {
    stamp(body);
    const n = Math.floor(f / 8), t = f % 8, k = taps[n];
    if (t < 6) {
      const [u0, v0, u1, v1] = keys[k];
      poly(quad(u0, v0, u1, v1, 0), well[0]);
      poly(quad(u0, v0, u1, v1, 2.4), rgb("#2b4f8c"));
      key(k, [1, 2, 2, 2, 1, 0][t], t < 4 ? glow.slice(1) : cap.slice(0, 3).concat(glow.slice(3)));
    }
    const led = K(0.955, 0.04);
    const on = (f % 24) < 14;
    ell(led[0], led[1], 2, 1.4, rgb(on ? "#35e07a" : "#2c8a58"));
    if (on) put(led[0] - 1, led[1] - 1, rgb("#d8ffe6"));
  }
  function fx(f) {
    const n = Math.floor(f / 8), t = f % 8, k = taps[n];
    if (t < 4) {
      const [u0, v0, u1] = keys[k];
      const c = K((u0 + u1) / 2, v0);
      const r = 5 + t * 2;
      for (const a of [-2.3, -1.57, -0.84])
        part(() => line(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r - 1, c[0] + Math.cos(a) * (r + 4), c[1] + Math.sin(a) * (r + 4) - 1, rgb("#8adcff"), 2), rgb("#1e56a8"));
    }
    // 無線の電波
    const p = Math.floor((f % 24) / 6);
    for (let i = 0; i < 3; i++)
      part(() => path(arcPts(126, 45, 6 + i * 6, 6 + i * 6, -2.25, -0.9, 14), rgb(i <= p ? "#6cc8ff" : "#aab0cc"), 2), rgb("#31407a"));
    twinkle(f, 5, 20, 58, 6, rgb("#e6f4ff"), rgb("#4a68b0"));
    twinkle(f, 29, 147, 120, 5, rgb("#e6f4ff"), rgb("#4a68b0"));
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
return dev_wireless_keyboard_hi;
},
function(){
const dev_drawing_tablet_hi = (() => {
  // ペンタブレット板　12fps・48コマ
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

  const slab = R("100f1c 191829 232239 2f2e4a 3f3e60 57567e 7c7ca6");
  const pad = R("141320 1b1a2c 222138 2b2a44 363552");
  const pen = R("0b0a14 171628 262542 3c3b60 605f8c 989ac4 dcdff6");
  const steel = R("4a4862 76768e a4a8ba d2d6e2 f6f9ff");
  const blue = R("1a3c96 2668d8 3a9cff 7cccff dcf4ff");
  const C = [[17, 58], [120, 40], [150, 116], [44, 139]];
  function Q(u, v, lift = 0) {
    const ax = C[0][0] + (C[1][0] - C[0][0]) * u, ay = C[0][1] + (C[1][1] - C[0][1]) * u;
    const bx = C[3][0] + (C[2][0] - C[3][0]) * u, by = C[3][1] + (C[2][1] - C[3][1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v + lift];
  }
  const box = (u0, v0, u1, v1, d, cu = 0.02, cv = 0.03) =>
    [[u0 + cu, v0], [u1 - cu, v0], [u1, v0 + cv], [u1, v1 - cv], [u1 - cu, v1], [u0 + cu, v1], [u0, v1 - cv], [u0, v0 + cv]].map(p => Q(p[0], p[1], d));
  const loop = (a, b, c) => path([Q(a[0], a[1]), Q(b[0], b[1]), Q(c[0], c[1])], rgb("#8a8ab4"), 2);

  const body = bake(() => {
    part(() => {
      for (let d = 8; d > 0; d--) poly(box(0, 0, 1, 1, d), d > 6 ? slab[0] : d > 2 ? slab[2] : slab[4]);
      poly(box(0, 0, 1, 1, 0), (x, y) => tone(slab, 0.56 - (x - 20) / 520 - (y - 40) / 420 + (noise(x * 0.8, y * 0.8) - 0.5) * 0.12, x, y));
    });
    path([Q(0.02, 0.012), Q(0.98, 0.012)], slab[6], 1);
    path([Q(0.006, 0.03), Q(0.006, 0.96)], slab[5], 1);
    part(() => poly(box(0.19, 0.08, 0.95, 0.91, 0, 0.008, 0.012), (x, y) => {
      const sheenBand = Math.abs((x * 0.8 + y) - 150) < 16 ? 0.18 : Math.abs((x * 0.8 + y) - 180) < 5 ? 0.14 : 0;
      return tone(pad, 0.3 + sheenBand + (noise(x * 1.4, y * 1.4) - 0.5) * 0.14, x, y);
    }), rgb("#0a0912"));
    for (let i = 1; i < 10; i++)
      for (let j = 1; j < 7; j++) {
        const p = Q(0.19 + i * 0.076, 0.08 + j * 0.119);
        put(p[0], p[1], rgb("#4a4970"));
      }
    loop([0.215, 0.17], [0.215, 0.11], [0.26, 0.11]);
    loop([0.88, 0.11], [0.925, 0.11], [0.925, 0.17]);
    loop([0.925, 0.82], [0.925, 0.88], [0.88, 0.88]);
    loop([0.26, 0.88], [0.215, 0.88], [0.215, 0.82]);
    for (let k = 0; k < 4; k++) {
      const p = Q(0.095, 0.17 + k * 0.16);
      part(() => ell(p[0], p[1], 5, 4.2, ball(p[0], p[1], 5.6, 4.8, slab.slice(1), 0.25)), rgb("#0a0912"));
      put(p[0], p[1], rgb("#a8a8d0"));
    }
  });

  const tipAt = f => [79 + 17 * Math.sin(f / 48 * TAU), 96 + 8 * Math.sin(f / 48 * TAU * 2) - 3 * Math.cos(f / 48 * TAU)];
  function scene(f) {
    stamp(body);
    // 青い線がペン先を追いかける
    for (let k = 18; k > 0; k--) {
      const a = tipAt(f - k), b = tipAt(f - k + 1);
      line(a[0], a[1] + 2, b[0], b[1] + 2, blue[k > 12 ? 0 : k > 6 ? 1 : 2], k > 8 ? 1 : 2);
    }
    const led = Q(0.095, 0.86);
    const level = 0.5 + 0.5 * Math.sin(f / 24 * TAU);
    if (level > 0.55) ell(led[0], led[1], 5.4, 4.2, rgb("#24406e"));
    ell(led[0], led[1], 2.8, 2.2, blue[level > 0.66 ? 3 : level > 0.33 ? 2 : 1]);
    put(led[0] - 1, led[1] - 1, level > 0.33 ? blue[4] : blue[3]);

    const [tx, ty] = tipAt(f);
    const tilt = -0.86 + 0.045 * Math.sin(f / 48 * TAU + 1);
    const dx = Math.cos(tilt), dy = Math.sin(tilt);
    const P = d => [tx + dx * d, ty + dy * d];
    part(() => tube([P(0), P(5)], 0.6, steel, 1.8));
    part(() => tube([P(5), P(16)], 2.4, pen, 5.4));
    part(() => {
      tube([P(16), P(44)], 6.3, pen, 6.6, (x, y) => ((x + y * 2) % 4 === 0 ? -0.1 : 0.02));
      tube([P(48), P(88)], 6.2, pen, 5.2);
    });
    part(() => tube([P(44), P(48)], 6.8, steel));
    part(() => tube([P(86), P(91)], 5.4, steel, 3.6));
    const s = d => [P(d)[0] + dy * 3.4, P(d)[1] - dx * 3.4];
    part(() => tube([s(23), s(30)], 2, steel), rgb("#0b0a14"));
    part(() => tube([s(33), s(38)], 2, steel), rgb("#0b0a14"));
    path([[P(52)[0] + dy * 2.6, P(52)[1] - dx * 2.6], [P(82)[0] + dy * 2.2, P(82)[1] - dx * 2.2]], pen[5], 1);
  }
  function fx(f) {
    const [tx, ty] = tipAt(f);
    if (f % 6 < 3) {
      put(tx - 4, ty + 1, blue[3]); put(tx + 4, ty + 3, blue[3]); put(tx, ty + 5, blue[3]);
    }
    twinkle(f, 8, 143, 36, 6, rgb("#cfe8ff"), rgb("#3a58a8"));
    twinkle(f, 32, 22, 45, 7, rgb("#cfe8ff"), rgb("#3a58a8"));
    twinkle(f, 20, 145, 142, 4, rgb("#cfe8ff"), rgb("#3a58a8"));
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
return dev_drawing_tablet_hi;
},
function(){
const dev_smart_ring_hi = (() => {
  // スマートリング　12fps・48コマ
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

  const titan = R("0c0a14 15131f 201e2e 2e2c40 403e56 595772 7b7a98 a8a9c6 dcdff2");
  const inner = R("14121c 1f1d2b 2b2939 3a3849 4c4a5e 66647a 86849a");
  const green = R("0c4a34 128a50 22c466 5cf08c c4ffd6");
  const RAD = 58, AX = 8, AY = 20;
  const zbuf = new Float32Array(N), cbuf = new Uint32Array(N), gbuf = new Uint8Array(N);
  const poses = new Map();
  const US = 480;
  // 断面（角丸の板）を長さがそろうように刻む
  const prof = [];
  let lx = 1e9, ly = 1e9;
  for (let j = 0; j <= 4000; j++) {
    const v = j / 4000 * TAU, c = Math.cos(v), s = Math.sin(v);
    const da = AX * Math.sign(c) * Math.pow(Math.abs(c), 0.6), db = AY * Math.sign(s) * Math.pow(Math.abs(s), 0.42);
    if (Math.hypot(da - lx, db - ly) < 0.78) continue;
    lx = da; ly = db;
    const nr = Math.sign(c) * Math.pow(Math.abs(c), 1.4) / AX, ny = Math.sign(s) * Math.pow(Math.abs(s), 1.58) / AY;
    const L = Math.hypot(nr, ny) || 1;
    prof.push([da, db, nr / L, ny / L]);
  }

  // 傾き k の姿勢を一度だけ立体計算して覚える
  function pose(k) {
    let p = poses.get(k);
    if (p) return p;
    const th = 0.57 + k * 0.017, ph = -0.2 + k * 0.014;
    const ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph);
    zbuf.fill(-1e9); cbuf.fill(0); gbuf.fill(0);
    for (let i = 0; i < US; i++) {
      const u = i / US * TAU, cu = Math.cos(u), su = Math.sin(u);
      let back = u - Math.PI * 1.5;
      if (back > Math.PI) back -= TAU;
      if (back < -Math.PI) back += TAU;
      for (let j = 0; j < prof.length; j++) {
        const [da, db, nr, ny] = prof[j];
        const r = RAD + da, x = r * cu, z = r * su;
        const y1 = db * ct + z * st, z1 = -db * st + z * ct;
        const X = Math.round(82 + x * cp - y1 * sp), Y = Math.round(84 + x * sp + y1 * cp);
        const q = Y * S + X;
        if (z1 <= zbuf[q]) continue;
        zbuf[q] = z1;
        const nx0 = nr * cu, nz0 = nr * su;
        const ny1 = ny * ct + nz0 * st, nz = -ny * st + nz0 * ct;
        const nx = nx0 * cp - ny1 * sp, nyy = nx0 * sp + ny1 * cp;
        let t = 0.1 + 0.5 * lam(nx, nyy, nz);
        if (nx > -0.8 && nx < -0.56) t += 0.34;
        if (nx > 0.42 && nx < 0.54) t += 0.16;
        if (nx > 0.92) t += 0.24;
        if (-0.28 * nx - 0.36 * nyy + 0.89 * nz > 0.965) t += 0.42;
        let level = 0;
        if (nr < -0.4) {
          t += 0.06;
          let near = 1e9;
          for (const o of [-0.44, 0, 0.44]) near = Math.min(near, Math.hypot((back - o) * (RAD - AX), db * 1.05));
          if (near < 5) level = 255;
          else if (near < 7.6) level = 254;
          else level = Math.round(200 * Math.max(0, 1 - Math.hypot(back * 36, db * 1.7) / 40));
          cbuf[q] = level === 254 ? titan[1] : tone(inner, t, X, Y);
        } else {
          if (nr > 0.8 && (Math.abs(db + 12) < 0.9 || Math.abs(db - 12) < 0.9)) t -= 0.2;
          if (nr > 0.8 && Math.abs(db + 10.4) < 0.7) t += 0.14;
          cbuf[q] = tone(titan, t + (noise(u * 40, db * 0.2) - 0.5) * 0.08, X, Y);
        }
        gbuf[q] = level;
      }
    }
    const idx = [], col = [], lv = [];
    for (let q = 0; q < N; q++) if (cbuf[q]) { idx.push(q); col.push(cbuf[q]); lv.push(gbuf[q]); }
    p = { idx, col, lv, th, ph };
    poses.set(k, p);
    return p;
  }

  const beat = f => {
    const t = f % 24;
    return t < 3 ? t / 3 : t < 7 ? 1 - (t - 3) / 8 : t < 10 ? 0.5 + (t - 7) / 6 : Math.max(0, 1 - (t - 10) / 12);
  };
  const poseAt = f => pose(Math.round(Math.sin(f / 48 * TAU) * 7));
  function scene(f) {
    const p = poseAt(f), b = beat(f);
    part(() => {
      for (let i = 0; i < p.idx.length; i++) {
        const q = p.idx[i], x = q % S, y = (q / S) | 0, lv = p.lv[i];
        let c = p.col[i];
        if (lv === 255) c = tone(green, 0.4 + 0.6 * b, x, y);
        else if (lv === 254) c = tone(green, 0.05 + 0.24 * b, x, y);
        else if (lv) {
          const g = Math.floor(lv / 200 * (0.35 + 0.65 * b) * 6 + BAYER[(y & 3) * 4 + (x & 3)] / 16) / 6;
          if (g > 0) c = mix(c, green[2], Math.min(1, g) * 0.62);
        }
        put(x, y, c);
      }
    });
  }
  function fx(f) {
    const p = poseAt(f), b = beat(f);
    for (const o of [-0.44, 0, 0.44]) {
      // 各レンズの艶と脈のひかり
      const x = Math.sin(o) * (RAD - AX), zz = -Math.cos(o) * (RAD - AX), yy = zz * Math.sin(p.th);
      const sx = 82 + x * Math.cos(p.ph) - yy * Math.sin(p.ph), sy = 84 + x * Math.sin(p.ph) + yy * Math.cos(p.ph);
      put(sx - 2, sy - 2, WHITE); put(sx - 1, sy - 2, green[4]); put(sx - 2, sy - 1, green[4]);
    }
    // 脈の波形
    const t = f % 48;
    const wave = x => {
      const m = ((x % 48) + 48) % 48;
      return m < 18 ? 0 : m < 21 ? -(m - 18) * 3 : m < 25 ? -9 + (m - 21) * 4 : m < 28 ? 7 - (m - 25) * 2.3 : 0;
    };
    const pts = [];
    for (let x = 58; x <= 106; x++) pts.push([x, 141 + wave(x + t * 2)]);
    part(() => path(pts, (x) => green[x > 96 || x < 68 ? 1 : 3], 2), rgb("#06301f"));
    twinkle(f, 4, 32, 68, 8, rgb("#e8ecff"), rgb("#4a48a0"));
    twinkle(f, 22, 137, 91, 6, rgb("#e8ecff"), rgb("#4a48a0"));
    twinkle(f, 36, 120, 38, 5, rgb("#c4ffd6"), rgb("#128a50"));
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
return dev_smart_ring_hi;
},
function(){
const dev_car_camera_hi = (() => {
  // 車載カメラ　12fps・48コマ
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

  const shell = R("0c0b12 16141f 23212f 322f41 444156 5d5a73 807d99 aeacc6");
  const rim = R("2c2a3c 4a4860 6e6c88 9a9ab4 c8cade eef0fa");
  const glass = R("04040c 0a0c22 121a40 1c2a68 2c449a 4a70d0 8cb8ff");
  const red = R("3a0814 6a0c1c a0101e d8181c ff3a2c ff7a60 ffd0c0");
  const rough = (x, y) => (noise(x * 1.1, y * 1.1) - 0.5) * 0.12;

  const body = bake(() => {
    // 吸盤と首
    part(() => {
      ell(77, 21, 29, 9, grad(52, 12, 100, 32, shell.slice().reverse(), 0.6));
      ell(77, 18, 24, 6, ball(77, 19, 30, 9, shell.slice(2), 0.2));
    });
    path(arcPts(77, 21, 26, 7, 0.2, 2.9), shell[5], 1);
    part(() => tube([[77, 24], [80, 47]], 6, shell.slice(1)));
    part(() => ell(78, 36, 9, 8, ball(78, 36, 10, 9, rim, 0.3)));
    part(() => rr(66, 44, 30, 9, 3, grad(66, 44, 70, 53, shell.slice(1, 7).reverse(), 0.6)));
    // 本体：上面・側面・正面
    part(() => poly([[24, 55], [40, 43], [143, 43], [127, 55]], (x, y) => tone(shell, 0.72 - (x - 30) / 420 + rough(x, y), x, y)));
    part(() => poly([[126, 56], [143, 44], [143, 122], [126, 138]], (x, y) => tone(shell, 0.26 - (y - 44) / 700 + rough(x, y), x, y)));
    for (let k = 0; k < 6; k++) line(130, 66 + k * 7, 139, 59 + k * 7, shell[0], 2);
    rr(132, 108, 5, 13, 1, shell[0]);
    part(() => rr(20, 52, 108, 87, 11, (x, y) => tone(shell, 0.52 - (x - 20) / 480 - (y - 52) / 320 + rough(x, y), x, y)));
    path([[31, 54], [117, 54]], shell[7], 1);
    path([[22, 63], [22, 127]], shell[6], 1);
    path([[31, 136], [117, 136]], shell[1], 2);
    part(() => rr(48, 39, 17, 7, 3, grad(48, 39, 50, 46, rim.slice().reverse(), 0.4)));
    part(() => rr(104, 40, 13, 6, 3, grad(104, 40, 106, 46, red.slice(2, 5).reverse(), 0.4)));
    // 左側の表示まわり
    part(() => rr(27, 60, 24, 15, 4, shell[0]), shell[6]);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 6; i++) {
        put(29 + i * 4, 108 + j * 4, shell[0]);
        put(30 + i * 4, 109 + j * 4, shell[6]);
      }
    part(() => ell(34, 90, 4, 4, ball(34, 90, 4.6, 4.6, rim, 0.3)));
    // レンズ
    part(() => ell(87, 96, 36, 36, ball(87, 96, 39, 39, shell.slice(1), 0.15)));
    for (let k = 0; k < 40; k++) {
      const a = k / 40 * TAU;
      line(87 + Math.cos(a) * 31, 96 + Math.sin(a) * 31, 87 + Math.cos(a) * 34.4, 96 + Math.sin(a) * 34.4, shell[k % 2 ? 0 : 5]);
    }
    part(() => ell(87, 96, 29, 29, (x, y) => {
      const a = Math.atan2(y - 96, x - 87);
      return tone(rim, 0.5 + 0.42 * Math.cos(a + 2.2) + 0.14 * Math.cos(2 * a - 0.6), x, y);
    }));
    part(() => ell(87, 96, 25, 25, (x, y) => tone(shell, 0.14 + ((x - 87) + (y - 96)) / 160, x, y)));
    path(arcPts(87, 96, 22, 22, 0, TAU, 80), shell[5], 1);
    part(() => ell(87, 96, 19, 19, (x, y) => {
      const d = Math.hypot(x - 87, y - 96) / 19;
      const low = Math.max(0, 1 - Math.hypot(x - 93, y - 104) / 13);
      return tone(glass, 0.12 + 0.22 * d + low * 0.55, x, y);
    }), shell[0]);
    ell(87, 96, 9, 9, glass[0]);
    path(arcPts(87, 96, 10, 10, 0, TAU, 44), rgb("#38246c"), 1);
    ell(87, 96, 4.5, 4.5, rgb("#140c34"));
    for (const [x, y] of [[26, 57], [122, 57], [26, 133], [122, 133]]) { ell(x, y, 2, 2, rim[2]); put(x, y, shell[0]); }
  });

  function scene(f) {
    stamp(body);
    const t = f % 24;
    const level = t < 2 ? 1 : t < 11 ? 2 : t < 13 ? 1 : 0;
    if (level === 2) {
      for (let r = 9; r > 7; r--) ell(39, 67.5, r + 2, r - 2, rgb(r > 8 ? "#4a1224" : "#7a1426"));
    }
    ell(39, 67.5, 4.4, 4.4, red[[1, 3, 4][level]]);
    ell(38.4, 67, 2.4, 2.4, red[[2, 4, 5][level]]);
    put(37, 66, level ? red[6] : red[4]);
    // レンズの映り込みがゆっくり回る
    const a = -2.35 + 0.5 * Math.sin(f / 48 * TAU);
    path(arcPts(87, 96, 15, 15, a - 0.5, a + 0.5, 20), rgb("#a8d0ff"), 2);
    path(arcPts(87, 96, 15, 15, a - 0.2, a + 0.2, 8), WHITE, 2);
    ell(87 + Math.cos(a) * 9, 96 + Math.sin(a) * 9, 2.2, 2.2, rgb("#d8ecff"));
    path(arcPts(87, 96, 13, 13, a + 2.6, a + 3.5, 16), rgb("#9a5cd8"), 2);
  }
  function fx(f) {
    twinkle(f, 10, 98, 84, 8, rgb("#cfe4ff"), rgb("#2c449a"));
    twinkle(f, 30, 16, 50, 6, rgb("#ffb8a8"), rgb("#a0101e"));
    twinkle(f, 40, 150, 37, 5, rgb("#ffe6a0"), rgb("#a86a18"));
    twinkle(f, 22, 145, 138, 5, rgb("#cfe4ff"), rgb("#2c449a"));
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
return dev_car_camera_hi;
},
function(){
const dev_vr_headset_white_hi = (() => {
  // 白いVRゴーグル　12fps・48コマ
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

  const white = R("67648a 8786a8 a9aac6 c8cbdd e0e3ef f1f3fb ffffff");
  const fabric = R("4c4a68 6a6888 8a89a8 a9a9c4 c6c7da");
  const visor = R("05050e 0b0d1e 131832 1e2448 2e3864 46548a");
  const foam = R("14121e 1f1c2c 2c293c 3c394f 514e66");
  const blue = R("162a70 1e4cb4 2a7cf0 4cb4ff a0e4ff f0fcff");

  // |u|^p + |v|^p <= 1 の丸い箱
  function blob(cx, cy, rx, ry, p, fn) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const q = Math.pow(Math.abs(u), p) + Math.pow(Math.abs(v), p);
        if (q <= 1) put(x, y, fn(u, v, q, x, y));
      }
  }
  const knit = (x, y) => ((x + y) % 4 === 0 ? -0.09 : (x - y) % 4 === 0 ? 0.05 : 0);
  const domed = (ramp, base, gain) => (u, v, q, x, y) => {
    const nx = Math.sign(u) * Math.pow(Math.abs(u), 2.2), ny = Math.sign(v) * Math.pow(Math.abs(v), 2.2);
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx + ny * ny)));
    let t = base + gain * lam(nx, ny, nz);
    if (v > 0.6 && u > 0.1) t += 0.07;
    return tone(ramp, t, x, y);
  };

  const set = bake(() => {
    part(() => tube(bez([27, 88], [22, 14], [142, 14], [137, 88], 48), 7.5, fabric, 7.5, knit));
    path(bez([31, 74], [34, 24], [130, 24], [133, 74], 40), fabric[1], 1);
    part(() => tube([[81, 26], [82, 62]], 6.5, fabric.slice(1), 6.5, knit));
    part(() => rr(66, 25, 32, 13, 6, grad(66, 25, 72, 38, white.slice().reverse(), 0.6)));
    rr(74, 30, 16, 3, 1.5, fabric[1]);
    part(() => blob(82, 112, 54, 30, 3, domed(foam, 0.05, 0.72)));
    part(() => blob(82, 97, 63, 39, 3.2, domed(white, 0.14, 0.86)), rgb("#3a3256"));
    path(bez([28, 80], [36, 60], [70, 59], [112, 61], 30), WHITE, 2);
    // 正面の黒いバイザー
    part(() => blob(82, 97, 52, 27, 3.4, (u, v, q, x, y) => {
      let t = 0.24 - v * 0.18 - u * 0.08;
      const d = x * 0.75 + y;
      if (d > 133 && d < 146) t += 0.3;
      if (d > 150 && d < 154) t += 0.24;
      if (q > 0.78) t += v < 0 ? 0.24 : -0.12;
      return tone(visor, t, x, y);
    }), rgb("#221a3a"));
    path([[47, 80], [60, 75], [80, 74]], rgb("#8c9ad0"), 2);
    // 鼻の切れ込み
    part(() => poly([[72, 138], [77, 128], [87, 128], [92, 138]], foam[0]), 0);
    for (const [x, y] of [[33, 71], [131, 71], [34, 123], [130, 123]]) {
      part(() => ell(x, y, 4, 4, visor[1]), white[1]);
      put(x - 1, y - 1, visor[5]);
    }
    for (const x of [20, 144]) {
      part(() => ell(x, 93, 9, 13, ball(x, 93, 10, 14, fabric, 0.2)));
      part(() => ell(x, 93, 5, 7, ball(x, 93, 6, 8, white, 0.3)));
      put(x - 1, 91, fabric[0]);
    }
  });

  const bobAt = f => Math.round(Math.sin(f / 48 * TAU) * 2.4);
  const lineY = x => 100 + Math.round(Math.pow((x - 82) / 44, 2) * -4);
  function scene(f) {
    const bob = bobAt(f);
    stamp(set, 0, bob);
    const head = 82 + 39 * Math.sin(f / 48 * TAU);
    for (let x = 40; x <= 124; x++) {
      const y = lineY(x) + bob, d = Math.abs(x - head);
      const lv = d < 3 ? 5 : d < 8 ? 4 : d < 14 ? 3 : d < 22 ? 2 : 1;
      put(x, y, blue[lv]); put(x, y + 1, blue[Math.max(0, lv - 1)]);
      if (lv >= 3) put(x, y - 1, blue[lv - 1]);
      if (lv >= 4) { put(x, y + 2, blue[2]); put(x, y - 2, blue[1]); }
      if (lv === 5) { put(x, y + 3, blue[1]); put(x, y - 3, blue[0]); }
    }
  }
  function fx(f) {
    const bob = bobAt(f);
    const led = (f % 24) < 16 ? blue[4] : blue[1];
    put(82, 66 + bob, led); put(83, 66 + bob, led); put(84, 66 + bob, led);
    twinkle(f, 6, 22, 40, 7, rgb("#d8f0ff"), rgb("#2a62c0"));
    twinkle(f, 26, 141, 36, 6, rgb("#d8f0ff"), rgb("#2a62c0"));
    twinkle(f, 38, 148, 132, 5, rgb("#d8f0ff"), rgb("#2a62c0"));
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
return dev_vr_headset_white_hi;
},
function(){
const dev_cord_reel_hi = (() => {
  // 黄色い延長コード巻　12fps・48コマ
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

  const yellow = R("6a3a06 965a08 c08008 e4a40c fcc614 ffe03c fff29a fffbd8");
  const cord = R("08070e 13111c 201e2c 312e40 46425a 66627e");
  const frame = R("121120 222033 36344c 4e4c68 6c6a88 9694b0");
  const face = R("8886a4 aaaac2 caccdc e4e6f0 f8f9ff");
  const CX = 79, CY = 82;

  const stand = bake(() => {
    part(() => tube(bez([50, 40], [52, 4], [112, 4], [112, 38], 36), 4.6, frame));
    part(() => tube([[60, 17], [100, 15]], 6, cord.slice(1), 6, (x) => (x % 5 === 0 ? -0.18 : 0)));
    part(() => tube([[CX - 4, CY + 6], [34, 143]], 5, frame));
    part(() => tube([[CX + 10, CY + 6], [122, 143]], 5, frame));
    part(() => tube([[22, 144], [136, 144]], 5.5, frame));
    for (const x of [22, 136]) part(() => ell(x, 145, 7, 7, ball(x, 145, 8, 8, cord.slice(1), 0.3)));
    // 床のプラグ
    part(() => tube(bez([118, 116], [150, 118], [152, 134], [142, 138], 26), 3.2, cord.slice(1)));
    part(() => rr(127, 130, 18, 15, 5, ball(134, 134, 14, 12, cord.slice(1), 0.3)));
    part(() => rr(143, 132, 5, 3, 1, face[2]));
    part(() => rr(143, 139, 5, 3, 1, face[2]));
  });

  const reel = bake(() => {
    part(() => ell(CX + 12, CY - 3, 55, 55, ball(CX + 12, CY - 3, 62, 62, yellow.slice(0, 6), 0.1)));
    part(() => ell(CX + 6, CY - 1, 50, 50, (x, y) => {
      const d = Math.hypot(x - CX - 6, y - CY + 1);
      return tone(cord, 0.34 + 0.4 * Math.sin(d * 1.5) - (x - CX) / 300 - (y - CY) / 260, x, y);
    }));
    part(() => ell(CX, CY, 54, 54, (x, y) => {
      const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy);
      let a = Math.atan2(dy, dx) - 0.35;
      a = ((a % (TAU / 5)) + TAU / 5) % (TAU / 5);
      // 抜き窓の奥は巻いたコード
      if (d > 30.5 && d < 45 && a > 0.24 && a < 1.02) {
        const depth = d < 33 || a < 0.33;
        return tone(cord, depth ? 0.02 : 0.36 + 0.4 * Math.sin(d * 1.5) - dy / 200, x, y);
      }
      let t = 0.62 - (dx * 0.5 + dy * 0.7) / 170 + (noise(x * 0.7, y * 0.7) - 0.5) * 0.07;
      if (d > 48) t = 0.62 - (dx * 0.6 + dy * 0.8) / d * 0.34;
      else if (d > 45.6) t = 0.46 + (dx * 0.6 + dy * 0.8) / d * 0.3;
      else if (d > 30.5 && d < 45 && a >= 1.02 && a < 1.08) t += 0.22;
      return tone(yellow, t, x, y);
    }));
    path(arcPts(CX, CY, 51, 51, 3.4, 4.9), yellow[7], 2);
    for (let k = 0; k < 5; k++) {
      const a = 0.35 + 0.12 + k * TAU / 5;
      const x = CX + Math.cos(a) * 41, y = CY + Math.sin(a) * 41;
      ell(x, y, 1.8, 1.8, yellow[1]); put(x - 1, y - 1, yellow[7]);
    }
    part(() => ell(CX, CY, 29, 29, ball(CX, CY, 46, 46, face, 0.1)));
    path(arcPts(CX, CY, 26, 26, 0, TAU, 80), face[1], 1);
    for (const [ox, oy] of [[-12, -7], [12, -7], [0, 13]]) {
      const x = CX + ox, y = CY + oy;
      part(() => ell(x, y, 9.6, 9.6, grad(x - 7, y - 7, x + 7, y + 7, face.slice(0, 5), 0.6)), face[0]);
      ell(x, y, 7.4, 7.4, face[4]);
      rr(x - 4, y - 4, 2, 6, 0, cord[1]);
      rr(x + 3, y - 3, 2, 5, 0, cord[1]);
      ell(x, y + 4.4, 1.6, 1.6, cord[2]);
    }
    part(() => ell(CX - 30, CY + 29, 6, 6, ball(CX - 30, CY + 29, 7, 7, cord.slice(1), 0.4)));
  });

  const angAt = f => Math.sin(f / 48 * TAU) * 0.075;
  function scene(f) {
    stamp(stand);
    const a = angAt(f);
    swing(reel, CX, CY, a);
    part(() => ell(CX, CY - 1, 4.6, 4.6, ball(CX, CY - 1, 5.4, 5.4, frame, 0.3)));
    // 通電ランプ
    const x = CX - Math.sin(a) * -21, y = CY - Math.cos(a) * 21;
    const on = 0.5 + 0.5 * Math.cos(f / 24 * TAU);
    if (on > 0.6) ell(x, y, 5.6, 4.6, rgb("#ffd0a0"));
    ell(x, y, 3.4, 2.8, rgb(on > 0.6 ? "#ff5a24" : on > 0.25 ? "#d83818" : "#902810"));
    put(x - 1, y - 1, rgb(on > 0.25 ? "#ffe8c0" : "#e06030"));
  }
  function fx(f) {
    twinkle(f, 6, 30, 45, 7);
    twinkle(f, 22, 134, 36, 6);
    twinkle(f, 38, 147, 119, 5);
    if (f % 16 < 8) {
      const k = f % 16 < 4 ? 0 : 1;
      part(() => path([[13 + k, 100], [18, 104], [12, 108], [18 - k, 113]], rgb("#ffe45c"), 2), rgb("#a86010"));
    }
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
return dev_cord_reel_hi;
},
function(){
const street_telephone_pole_hi = (() => {
  // 電柱と電線　12fps・48コマ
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

  const conc = R("47434f 625f6c 817e89 9f9da5 bab9be d2d1d3 e8e7e6");
  const steel = R("26263a 3e4056 5a5e76 7e8298 a8acc0 d4d8e6");
  const porc = R("8a8cac b4b8d0 dce0ee f6f8ff ffffff");
  const tar = R("0e0e18 1a1b28 292b3c 3c3f54 565a72 7a7e96");
  const feather = R("2c1410 4e2818 74401f 9c5c2a c4833c e2ab62");
  const belly = R("9a8270 c4ac94 e6d4ba fdf3de");
  const stripeY = R("8a5a08 c48c0c f0bc14 ffdc34 fff08a");

  function insulator(x, y) {
    part(() => tube([[x, y + 1], [x, y + 8]], 2, steel));
    for (const [dy, w] of [[1, 5.6], [-4, 4.8], [-8.6, 3.6]])
      part(() => ell(x, y + dy, w, 3, ball(x, y + dy, w + 1.2, 4, porc, 0.3)), rgb("#3a3858"));
  }

  const pole = bake(() => {
    part(() => tube([[80, 28], [96, 45]], 2.2, steel));
    part(() => {
      for (let y = 15; y <= 148; y++) {
        const half = 6.5 + (y - 15) / 133 * 3.6;
        for (let x = Math.round(80 - half); x <= Math.round(80 + half); x++) {
          const u = (x - 80) / (half + 0.5);
          let t = 0.12 + 0.84 * lam(u, -0.1, Math.sqrt(1 - u * u));
          t += (noise(x * 0.9, y * 0.45) - 0.5) * 0.2 + (hash(x, y) > 0.94 ? -0.14 : 0);
          const seam = (y + u * u * 3) % 31;
          if (seam < 1.3) t -= 0.24; else if (seam < 2.6) t += 0.14;
          put(x, y, tone(conc, t, x, y));
        }
      }
      ell(80, 15, 6.5, 2.6, conc[5]);
    });
    for (let k = 0; k < 5; k++) {
      const y = 66 + k * 11, s = k % 2 ? 1 : -1, x = 80 + s * (7.6 + k * 0.4);
      part(() => tube([[x, y], [x + s * 6, y - 1]], 1.6, steel));
    }
    // 根元の黄黒の巻き板
    part(() => {
      for (let y = 112; y <= 141; y++) {
        const half = 11.6;
        for (let x = 68; x <= 92; x++) {
          const u = (x - 80) / (half + 0.6);
          if (Math.abs(u) > 1) continue;
          const yy = y + u * u * 3;
          const band = (((yy - Math.asin(u) * 9) % 14) + 14) % 14 < 7;
          const t = 0.2 + 0.78 * lam(u, -0.1, Math.sqrt(1 - u * u));
          put(x, y + Math.round(2 - u * u * 2), band ? tone(stripeY, t, x, y) : tone(tar, t * 0.7, x, y));
        }
      }
    });
    part(() => rr(66, 146, 28, 7, 2, grad(66, 146, 70, 153, conc.slice(1).reverse(), 0.6)));
    // 腕金
    for (const [x0, x1, y] of [[30, 132, 31], [40, 124, 49]]) {
      part(() => rr(x0, y, x1 - x0, 6, 1, grad(0, y, 0, y + 6, steel.slice(1).reverse(), 0.5)));
      for (let x = x0 + 4; x < x1; x += 14) put(x, y + 3, steel[0]);
      part(() => ell(80, y + 3, 3, 3, ball(80, y + 3, 4, 4, steel, 0.3)));
    }
    // 変圧器と受け台
    part(() => rr(84, 99, 38, 5, 1, grad(0, 99, 0, 104, steel.slice(1, 5).reverse(), 0.4)));
    part(() => tube([[88, 112], [116, 103]], 2, steel));
    part(() => {
      for (let y = 64; y <= 99; y++)
        for (let x = 91; x <= 119; x++) {
          const u = (x - 105) / 14.8;
          let t = 0.1 + 0.8 * lam(u, -0.1, Math.sqrt(Math.max(0, 1 - u * u)));
          if ((x - 91) % 5 === 0) t -= 0.2; else if ((x - 91) % 5 === 1) t += 0.14;
          put(x, y + Math.round((1 - u * u) * 2 - 1), tone(tar, t + 0.08, x, y));
        }
    });
    part(() => ell(105, 63, 14.6, 4, ball(105, 62, 18, 7, tar.slice(1), 0.3)));
    for (const y of [72, 91]) path(arcPts(105, y - 3, 14, 5, 0.1, 3.04), tar[5], 1);
    rr(99, 78, 12, 7, 1, porc[2]); rr(101, 80, 8, 1, 0, steel[2]); rr(101, 82, 6, 1, 0, steel[2]);
    for (const x of [97, 113]) {
      part(() => tube([[x, 61], [x, 55]], 2.6, porc, 1.8), rgb("#3a3858"));
      path(bez([x, 54], [x + 4, 46], [x + 10, 42], [x === 97 ? 112 : 126, 38], 16), tar[1], 1);
    }
    for (const x of [36, 60, 101, 126]) insulator(x, 25);
    for (const x of [46, 117]) insulator(x, 44);
  });

  function wires(f) {
    const s = Math.sin(f / 24 * TAU);
    const spans = [
      [[14, 28], [24, 23], [36, 17]], [[36, 17], [48, 22 + s], [60, 17]], [[60, 17], [80, 23 + s], [101, 17]],
      [[101, 17], [113, 22 + s], [126, 17]], [[126, 17], [138, 24], [150, 29]],
      [[14, 48], [28, 46 + s], [46, 36]], [[46, 36], [80, 54 + s * 1.4], [117, 36]], [[117, 36], [134, 48 + s], [150, 50]]
    ];
    for (const [a, m, b] of spans) {
      const c = [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2];
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24, q = 1 - t;
        pts.push([q * q * a[0] + 2 * q * t * c[0] + t * t * b[0], q * q * a[1] + 2 * q * t * c[1] + t * t * b[1]]);
      }
      path(pts, rgb("#1c1a2c"), 1);
      path(pts.map(p => [p[0], p[1] - 1]), rgb("#6a6c88"), 1);
    }
  }

  function bird(x, y, dir, flick, blink) {
    part(() => poly([[x - dir * 6, y - 9], [x - dir * 18, y - 8 - flick], [x - dir * 17, y - 3 - flick], [x - dir * 5, y - 4]], grad(x, y - 10, x, y - 2, feather.slice(0, 4).reverse(), 0.5)), rgb("#22100c"));
    part(() => ell(x, y - 8, 9.5, 7.4, (px, py) => {
      const v = (py - (y - 8)) / 7.4, u = (px - x) / 9.5;
      if (v > 0.05 - u * dir * 0.3) return tone(belly, 0.85 - v * 0.6 - u * 0.2, px, py);
      return tone(feather, 0.6 - u * 0.25 - v * 0.3, px, py);
    }), rgb("#22100c"));
    part(() => ell(x - dir * 2, y - 9, 6, 3.6, grad(x - 6, y - 13, x + 4, y - 5, feather.slice(1).reverse(), 0.5), dir * 0.35), rgb("#3a1c10"));
    line(x - dir * 6, y - 9, x + dir * 1, y - 8, feather[5]);
    const hx = x + dir * 6, hy = y - 17;
    part(() => ell(hx, hy, 6.4, 6, (px, py) => {
      if (py > hy + 1 && (px - hx) * dir > -2) return tone(belly, 0.8, px, py);
      return tone(feather, 0.66 - (px - hx) / 24 - (py - hy) / 14, px, py);
    }), rgb("#22100c"));
    part(() => poly([[hx + dir * 5, hy - 2], [hx + dir * 11, hy + 1], [hx + dir * 5, hy + 3]], rgb("#f0a020")), rgb("#5a2c08"));
    if (blink) line(hx + dir * 1, hy - 1, hx + dir * 3, hy - 1, rgb("#1a0c10"));
    else { rr(hx + (dir > 0 ? 1 : -3), hy - 2, 3, 3, 0, rgb("#140a12")); put(hx + dir * 2, hy - 2, WHITE); }
    line(x - 2, y - 1, x - 2, y + 2, rgb("#c87820")); line(x + 3, y - 1, x + 3, y + 2, rgb("#c87820"));
  }

  function scene(f) {
    wires(f);
    stamp(pole);
    const s = Math.sin(f / 24 * TAU);
    const hop = f >= 8 && f < 16 ? Math.round(Math.sin((f - 8) / 8 * Math.PI) * 4) : 0;
    bird(33, Math.round(46 + s * 0.6) - hop, f >= 26 && f < 40 ? -1 : 1, hop ? 3 : (f % 12 < 2 ? 2 : 0), f === 20 || f === 21);
    bird(133, Math.round(47 - (f >= 30 && f < 36 ? 2 : 0)), -1, f % 16 < 2 ? 2 : 0, f === 4 || f === 5);
  }
  function fx(f) {
    twinkle(f, 3, 61, 17, 6);
    twinkle(f, 19, 126, 17, 6);
    twinkle(f, 33, 47, 33, 6);
    twinkle(f, 40, 101, 70, 5, rgb("#e8f4ff"), rgb("#44608c"));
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
return street_telephone_pole_hi;
},
function(){
const street_rail_crossing_hi = (() => {
  // 踏切の警報機　12fps・48コマ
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

  const yellow = R("7a4c06 a87208 d89c0c fcc416 ffe038 fff190");
  const black = R("0b0a12 16141f 24222f 353244 4a465c 68647c");
  const steel = R("303048 4a4c66 6c708a 9296ae bec2d4 e8ebf6");
  const conc = R("58546a 77738a 9894a8 b8b6c6 d6d5e0");
  const red = R("2e0610 540a18 860e1c c41418 ff2a1c ff6a44 ffb490 fff0d8");

  // 傾いた黄黒の板。中心から角度 a、長さ len、太さ w
  function striped(cx, cy, a, len, w, period) {
    const ca = Math.cos(a), sa = Math.sin(a), hl = len / 2, hw = w / 2;
    const R2 = hl + hw;
    for (let y = Math.floor(cy - R2); y <= cy + R2; y++)
      for (let x = Math.floor(cx - R2); x <= cx + R2; x++) {
        const u = (x - cx) * ca + (y - cy) * sa, v = (y - cy) * ca - (x - cx) * sa;
        if (Math.abs(u) > hl || Math.abs(v) > hw) continue;
        const t = 0.66 - v / hw * 0.3 + (v < -hw + 1.6 ? 0.22 : 0) + (noise(x * 0.8, y * 0.8) - 0.5) * 0.1;
        const band = ((((u + hl + v * 0.7) % period) + period) % period) < period / 2;
        put(x, y, band ? tone(yellow, t, x, y) : tone(black, t - 0.18, x, y));
      }
  }

  const post = bake(() => {
    part(() => tube([[60, 20], [60, 143]], 5.4, steel, 5.8));
    for (let y = 108; y < 140; y += 10) {
      part(() => rr(54, y, 13, 5, 1, grad(54, 0, 67, 0, yellow.slice().reverse(), 0.5)));
    }
    part(() => ell(60, 14, 5, 5, ball(60, 14, 6, 6, steel, 0.4)));
    part(() => poly([[38, 140], [82, 140], [88, 151], [32, 151]], grad(36, 140, 56, 154, conc.slice().reverse(), 0.6)));
    path([[39, 141], [81, 141]], conc[4], 1);
    for (let i = 0; i < 60; i++) put(36 + hash(i, 8) * 48, 143 + hash(8, i) * 7, conc[i % 3]);
    // 交差した警標
    for (const a of [0.56, -0.56]) part(() => striped(60, 36, a, 74, 11, 17));
    part(() => ell(60, 36, 4, 4, ball(60, 36, 5, 5, steel, 0.4)));
    put(59, 35, WHITE);
    // 灯器の横棒
    part(() => rr(34, 68, 54, 7, 2, grad(0, 68, 0, 75, black.slice().reverse(), 0.4)));
    for (const x of [36, 84]) part(() => ell(x, 71, 17, 17, ball(x, 71, 24, 24, black, 0.2)));
    // 矢印の表示箱
    part(() => rr(43, 90, 36, 15, 3, grad(43, 90, 50, 106, black.slice(0, 5).reverse(), 0.5)));
    path([[45, 91], [76, 91]], black[5], 1);
  });

  const motor = bake(() => {
    // 重り
    part(() => tube([[30, 119], [56, 119]], 4, steel));
    part(() => rr(14, 110, 19, 20, 4, ball(20, 115, 22, 22, black.slice(1), 0.2)));
    rr(17, 113, 2, 13, 1, black[5]);
    part(() => rr(45, 107, 31, 27, 5, (x, y) => tone(steel, 0.8 - (x - 45) / 70 - (y - 107) / 60 + (noise(x, y) - 0.5) * 0.1, x, y)));
    path([[49, 109], [71, 109]], steel[5], 1);
    part(() => ell(66, 119, 8.5, 8.5, ball(66, 119, 9.5, 9.5, black.slice(1), 0.4)));
    part(() => ell(66, 119, 3.4, 3.4, ball(66, 119, 4, 4, steel, 0.3)));
    for (const [x, y] of [[49, 130], [72, 130], [49, 111]]) { put(x, y, steel[0]); put(x - 1, y - 1, steel[5]); }
  });

  function lamp(x, level) {
    part(() => ell(x, 71, 11.6, 11.6, (px, py) => {
      const u = (px - x) / 12, v = (py - 71) / 12, d = Math.hypot(u, v);
      let t = [0.16, 0.36, 0.56][level] + (level * 0.2 + 0.1) * (1 - d) - (u + v) * 0.1;
      if (level === 2 && d < 0.42) t += 0.2;
      if ((px + py) % 4 === 0 && (px - py) % 4 === 0) t += 0.1;
      return tone(red, t, px, py);
    }), black[0]);
    path(arcPts(x, 71, 8, 8, 3.5, 4.5, 10), level ? red[6] : red[4], 2);
    put(x - 3, 66, level === 2 ? WHITE : red[5]);
    // ひさし
    part(() => poly([[x - 14, 66], [x - 9, 57.5], [x, 55], [x + 9, 57.5], [x + 14, 66], [x + 9, 62], [x, 60], [x - 9, 62]], grad(x - 8, 55, x + 8, 66, black.slice(1).reverse(), 0.5)));
    path([[x - 8, 57], [x, 56], [x + 6, 57]], black[5], 1);
  }

  const levelAt = f => {
    const t = f % 12;
    const a = t === 0 ? 1 : t < 6 ? 2 : t === 6 ? 1 : 0;
    const b = t === 6 ? 1 : t > 6 ? 2 : t === 0 ? 1 : 0;
    return [a, b];
  };
  function scene(f) {
    stamp(post);
    const [a, b] = levelAt(f);
    lamp(36, a);
    lamp(84, b);
    // 矢印が順に灯る
    for (const [x, d, on] of [[52, -1, a === 2], [70, 1, b === 2]]) {
      const c = rgb(on ? "#ffd21c" : "#6a5418");
      poly([[x + d * 6, 97.5], [x, 93], [x, 102]], c);
      rr(d > 0 ? x - 5 : x, 96, 6, 3, 0, c);
      if (on) put(x + d * 2, 96, rgb("#fff6b0"));
    }
    stamp(motor);
    // 遮断棒
    const bounce = -0.035 + 0.028 * Math.sin(f / 24 * TAU);
    const len = 77, cx = 68 + Math.cos(bounce) * len / 2, cy = 119 + Math.sin(bounce) * len / 2;
    part(() => striped(cx, cy, bounce, len, 10, 18));
    for (const d of [33, 57]) {
      const x = 68 + Math.cos(bounce) * d, y = 119 + Math.sin(bounce) * d;
      const sway = Math.round(Math.sin(f / 24 * TAU + d));
      line(x, y + 5, x + sway, y + 10, steel[1], 2);
      part(() => rr(x - 4 + sway, y + 10, 9, 8, 2, grad(x - 4, y + 10, x + 5, y + 18, red.slice(2, 7).reverse(), 0.5)));
      put(x - 2 + sway, y + 12, WHITE);
    }
    part(() => ell(68 + Math.cos(bounce) * len, 119 + Math.sin(bounce) * len, 3, 5, red[4]));
  }
  function fx(f) {
    const [a, b] = levelAt(f);
    for (const [x, lv, s] of [[36, a, -1], [84, b, 1]]) {
      if (lv < 2) continue;
      const k = (f % 6) > 2 ? 2 : 0;
      for (const ang of [-0.55, 0, 0.55]) {
        const c = Math.cos(ang) * s, d = Math.sin(ang);
        part(() => line(x + c * (19 + k), 71 + d * (19 + k), x + c * (25 + k), 71 + d * (25 + k), rgb("#ff5a30"), 2), rgb("#7a0c18"));
      }
    }
    // 鐘の音
    const p = f % 12;
    const r = 9 + Math.floor(p / 3) * 2;
    for (const [a0, a1] of [[-0.5, 0.35], [2.8, 3.65]])
      part(() => path(arcPts(60, 14, r, r, a0, a1, 10), rgb("#ffd840"), 2), rgb("#8a5208"));
    twinkle(f, 14, 95, 22, 6);
    twinkle(f, 38, 24, 40, 6);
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
return street_rail_crossing_hi;
}
]);
