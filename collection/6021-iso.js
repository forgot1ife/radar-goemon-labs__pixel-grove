window.pixelBatch("6021-iso",[
function(){
const vintage_streetcar_cable_iso = (() => {
  // 坂道のケーブル路面電車　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","R":"#d93c3f","r":"#94202f","q":"#66121f","H":"#ff7a68","C":"#fff0c8","c":"#e2c690","e":"#b89c66","B":"#5f9fd8","b":"#35639a","D":"#413a55","E":"#2a2440","M":"#c5c9da","m":"#7d829c","Y":"#ffd24a","J":"#a86a38","j":"#6c3e1e","A":"#9a93a8","a":"#6e6880","k":"#4c4762"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  const S = 0.72, MX = 40, MY = 38;
  const TX = x => N / 2 + (x - MX) * S, TY = y => N / 2 + (y - MY) * S;
  function px(x, y, c) { put(TX(x), TY(y), c); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(Math.round((x - N / 2) / S + MX), Math.round((y - N / 2) / S + MY)) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const X = Math.round(TX(x)), Y = Math.round(TY(y)), W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, c);
  }
  function oval(cx, cy, rx, ry, c) { blob(TX(cx), TY(cy), rx * S, ry * S, c); }
  function blob(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function poly(p, c) {
    p = p.map(q => [TX(q[0]), TY(q[1])]);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = TX(x0); y0 = TY(y0); x1 = TX(x1); y1 = TY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else if (w === 2) { const X = Math.round(x), Y = Math.round(y); put(X, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }
      else blob(x, y, (w - 1) / 2 * S, (w - 1) / 2 * S, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  const OX = 40, OY = 49;
  // 2:1 の斜め投影。x は右手前、y は左手前、z は上
  function iso(x, y, z = 0) { return [OX + x - y, OY + (x + y) / 2 - z]; }
  function face(points, c) { poly(points.map(q => iso(q[0], q[1], q[2])), c); }
  function box(x, y, z, w, d, h, top, left, right) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }
  function ell(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]);
    }
    return p;
  }
  // 左手前を向く板。pts は面内の [横, 高さ]、depth は厚み
  function slab(pts, y, depth, front, side) {
    for (let k = depth; k > 0; k--) face(pts.map(q => [q[0], y - k, q[1]]), side);
    face(pts.map(q => [q[0], y, q[1]]), front);
  }
  // 板の表面の模様を面内の座標で塗る
  function onLeft(y, fn) {
    return (sx, sy) => {
      const u = sx - OX + y;
      return fn(u, OY + (u + y) / 2 - sy, sx, sy);
    };
  }
  // 円柱や円すい台。cx, cy は底面の中心（画面座標）、c は左・中・右の色
  function drum(cx, cy, r, h, c, top, r1 = r) {
    const side = x => {
      const u = (x - cx) / Math.max(r, r1);
      return u < -0.35 ? c[0] : u < 0.4 ? c[1] : c[2];
    };
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2]);
    }
    p.push([cx - r1, cy - h], [cx + r1, cy - h]);
    poly(p, side);
    if (top) oval(cx, cy - h, r1, r1 / 2, top);
  }

  const art = (t) => {
  const sl = y => -y * 0.16;
  const P = (x, y, z) => [x, y, z + sl(y)];
  const quad = (a, b, c, d, col) => face([a, b, c, d], col);
  const prism = (x0, x1, y0, y1, z0, z1, top, left, right) => {
    quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), left);
    quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), right);
    quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), top);
  };
  part(() => prism(-12, 12, -31, 31, -8, -4, C.A, C.a, C.k), C.K, 1);
  for (let i = 0; i < 8; i++) {
    const y = -30 + i * 8 + (t % 8);
    if (y < 29) prism(-10, 10, y, y + 3, -4, -3, C.J, C.j, C.j);
  }
  for (const x of [-6, 6]) path([iso(...P(x, -31, -2)), iso(...P(x, 31, -2))], C.M);
  for (const y of [-14, 14]) {
    const [wx, wy] = iso(...P(11, y, 3));
    part(() => oval(wx, wy, 4, 5, C.D), C.K, 1);
    for (let k = 0; k < 2; k++) {
      const a = t / 24 * Math.PI * 2 + k * Math.PI / 2;
      line(wx - Math.cos(a) * 2, wy - Math.sin(a) * 3, wx + Math.cos(a) * 2, wy + Math.sin(a) * 3, C.M);
    }
  }
  part(() => prism(-11, 11, -23, 23, 5, 9, C.J, C.J, C.j), C.K, 1);
  part(() => {
    prism(-11, 11, -22, 22, 9, 18, C.R, C.R, C.r);
    prism(-11, 11, -22, 22, 18, 30, C.C, C.C, C.c);
  }, C.K, 1);
  quad(P(11, -22, 17), P(11, 22, 17), P(11, 22, 18), P(11, -22, 18), C.Y);
  quad(P(-11, 22, 17), P(11, 22, 17), P(11, 22, 18), P(-11, 22, 18), C.Y);
  for (let i = 0; i < 4; i++) {
    const y = -20 + i * 11;
    part(() => quad(P(11, y, 20), P(11, y + 7, 20), P(11, y + 7, 28), P(11, y, 28), C.B), C.j, 1);
    path([iso(...P(11, y + 6, 22)), iso(...P(11, y + 2, 27))], C.W);
  }
  part(() => quad(P(-7, 22, 20), P(1, 22, 20), P(1, 22, 28), P(-7, 22, 28), C.b), C.j, 1);
  quad(P(4, 22, 10), P(9, 22, 10), P(9, 22, 27), P(4, 22, 27), C.q);
  part(() => prism(-13, 13, -24, 24, 30, 34, C.r, C.r, C.q), C.K, 1);
  path([iso(...P(13, -23, 34)), iso(...P(13, 23, 34))], C.H);
  part(() => prism(-6, 6, -16, 12, 34, 38, C.R, C.C, C.c), C.K, 1);
  const lamp = iso(...P(-3, 22, 13));
  part(() => oval(lamp[0], lamp[1], 2, 2, C.Y), C.K, 1);
  const sw = Math.round(2 * wave(t, 12));
  const [bx, by] = iso(...P(0, 17, 35));
  part(() => { line(bx, by - 8, bx, by, C.D); poly([[bx - 1, by - 8], [bx + 1, by - 8], [bx + 4 + sw, by - 3], [bx - 4 + sw, by - 3]], C.Y); }, C.K, 1);
  rect(bx + sw * 2 - 1, by - 2, 2, 2, C.K);
  if (Math.abs(sw) === 2) { const k = sw > 0 ? 1 : -1; line(bx + k * 8, by - 8, bx + k * 10, by - 9, C.Y, 2); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vintage_streetcar_cable_iso;
},
function(){
const compass_waypoint_bar_iso = (() => {
  // 方角の案内ピンバー　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","J":"#8a5630","j":"#5c3521","q":"#3a2014","H":"#bc8450","D":"#2c2036","d":"#43334e","Y":"#ffd43b","y":"#d38d1d","o":"#8a5a0c","L":"#fff3a6"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  const S = 0.807, MX = 40, MY = 43;
  const TX = x => N / 2 + (x - MX) * S, TY = y => N / 2 + (y - MY) * S;
  function px(x, y, c) { put(TX(x), TY(y), c); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(Math.round((x - N / 2) / S + MX), Math.round((y - N / 2) / S + MY)) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const X = Math.round(TX(x)), Y = Math.round(TY(y)), W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, c);
  }
  function oval(cx, cy, rx, ry, c) { blob(TX(cx), TY(cy), rx * S, ry * S, c); }
  function blob(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function poly(p, c) {
    p = p.map(q => [TX(q[0]), TY(q[1])]);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = TX(x0); y0 = TY(y0); x1 = TX(x1); y1 = TY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else if (w === 2) { const X = Math.round(x), Y = Math.round(y); put(X, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }
      else blob(x, y, (w - 1) / 2 * S, (w - 1) / 2 * S, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  const OX = 40, OY = 42;
  // 2:1 の斜め投影。x は右手前、y は左手前、z は上
  function iso(x, y, z = 0) { return [OX + x - y, OY + (x + y) / 2 - z]; }
  function face(points, c) { poly(points.map(q => iso(q[0], q[1], q[2])), c); }
  function box(x, y, z, w, d, h, top, left, right) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }
  function ell(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]);
    }
    return p;
  }
  // 左手前を向く板。pts は面内の [横, 高さ]、depth は厚み
  function slab(pts, y, depth, front, side) {
    for (let k = depth; k > 0; k--) face(pts.map(q => [q[0], y - k, q[1]]), side);
    face(pts.map(q => [q[0], y, q[1]]), front);
  }
  // 板の表面の模様を面内の座標で塗る
  function onLeft(y, fn) {
    return (sx, sy) => {
      const u = sx - OX + y;
      return fn(u, OY + (u + y) / 2 - sy, sx, sy);
    };
  }
  // 円柱や円すい台。cx, cy は底面の中心（画面座標）、c は左・中・右の色
  function drum(cx, cy, r, h, c, top, r1 = r) {
    const side = x => {
      const u = (x - cx) / Math.max(r, r1);
      return u < -0.35 ? c[0] : u < 0.4 ? c[1] : c[2];
    };
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2]);
    }
    p.push([cx - r1, cy - h], [cx + r1, cy - h]);
    poly(p, side);
    if (top) oval(cx, cy - h, r1, r1 / 2, top);
  }

  const art = (t) => {
  part(() => box(-30, -9, -10, 60, 18, 10, C.J, C.j, C.q), C.K, 1);
  path([iso(-30, 9, 0), iso(30, 9, 0), iso(30, -9, 0)], C.H);
  path([iso(-27, 9, -5), iso(-6, 9, -4), iso(10, 9, -6), iso(27, 9, -5)], C.J);
  face([[-26, -6, 0], [26, -6, 0], [26, 6, 0], [-26, 6, 0]], C.d);
  face([[-25, -4, 0], [26, -4, 0], [26, 6, 0], [-25, 6, 0]], C.D);
  for (let x = -22; x <= 22; x += 6) path([iso(x, 3, 0), iso(x, 5, 0)], C.d);
  for (const x of [-30, 27]) part(() => box(x, -10, -11, 3, 20, 12, C.Y, C.y, C.o), C.K, 1);
  const off = Math.round(11 * wave(t, 48));
  const [px0, py0] = iso(0, -12, 0);
  const arrow = (z, dir) => {
    const [cx, cy] = iso(0, 0, z);
    part(() => {
      poly([[cx - 6, cy - 4 * dir], [cx, cy - 1 * dir], [cx, cy + 6 * dir]], C.Y);
      poly([[cx, cy - 1 * dir], [cx + 6, cy - 4 * dir], [cx, cy + 6 * dir]], C.y);
      poly([[cx - 6, cy - 4 * dir], [cx, cy - 7 * dir], [cx + 6, cy - 4 * dir], [cx, cy - 1 * dir]], C.L);
    }, C.K, 1);
  };
  arrow(22, 1);
  const mark = (x, kind) => {
    if (x < -22 || x > 22) return;
    const hot = Math.abs(x) < 4;
    const r = (kind ? 3 : 5) + (hot ? 1 : 0);
    const [cx, cy] = iso(x, 0, 6);
    part(() => {
      if (kind) { line(cx - r, cy, cx + r, cy, C.Y); line(cx, cy - r, cx, cy + r, C.Y); rect(cx - 1, cy - 1, 3, 3, C.L); }
      else {
        poly([[cx, cy - r], [cx + r - 1, cy], [cx, cy + r], [cx - r + 1, cy]], hot ? C.L : C.Y);
        poly([[cx, cy - r], [cx + r - 1, cy], [cx + r + 1, cy - 2], [cx + 2, cy - r - 2]], C.o);
        poly([[cx, cy], [cx + r - 1, cy], [cx, cy + r]], C.y);
        poly([[cx, cy - r + 2], [cx, cy], [cx - r + 3, cy]], C.W);
      }
    }, hot ? C.y : C.K, 1);
    oval(cx, cy + 6, 2, 1, C.q);
  };
  for (let k = -3; k <= 3; k++) mark(k * 12 + off, Math.abs(k) % 2);
  arrow(-24, -1);
  if (Math.abs(off) < 5) { star(20, 22, 3, C.L); star(62, 60, 3, C.L); }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return compass_waypoint_bar_iso;
},
function(){
const clockwork_observatory_iso = (() => {
  // 歯車ドームの時計天文台　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","S":"#ead9b8","s":"#bda586","q":"#8c7458","P":"#d9783e","p":"#a14a2c","n":"#6c241a","H":"#ffab66","G":"#f7c844","g":"#b07d20","o":"#6c480c","B":"#53c0ea","D":"#3c3254","T":"#5fae94","t":"#3a7a66"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  const S = 0.705, MX = 40, MY = 47;
  const TX = x => N / 2 + (x - MX) * S, TY = y => N / 2 + (y - MY) * S;
  function px(x, y, c) { put(TX(x), TY(y), c); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(Math.round((x - N / 2) / S + MX), Math.round((y - N / 2) / S + MY)) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const X = Math.round(TX(x)), Y = Math.round(TY(y)), W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, c);
  }
  function oval(cx, cy, rx, ry, c) { blob(TX(cx), TY(cy), rx * S, ry * S, c); }
  function blob(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function poly(p, c) {
    p = p.map(q => [TX(q[0]), TY(q[1])]);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = TX(x0); y0 = TY(y0); x1 = TX(x1); y1 = TY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else if (w === 2) { const X = Math.round(x), Y = Math.round(y); put(X, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }
      else blob(x, y, (w - 1) / 2 * S, (w - 1) / 2 * S, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  const OX = 40, OY = 58;
  // 2:1 の斜め投影。x は右手前、y は左手前、z は上
  function iso(x, y, z = 0) { return [OX + x - y, OY + (x + y) / 2 - z]; }
  function face(points, c) { poly(points.map(q => iso(q[0], q[1], q[2])), c); }
  function box(x, y, z, w, d, h, top, left, right) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }
  function ell(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]);
    }
    return p;
  }
  // 左手前を向く板。pts は面内の [横, 高さ]、depth は厚み
  function slab(pts, y, depth, front, side) {
    for (let k = depth; k > 0; k--) face(pts.map(q => [q[0], y - k, q[1]]), side);
    face(pts.map(q => [q[0], y, q[1]]), front);
  }
  // 板の表面の模様を面内の座標で塗る
  function onLeft(y, fn) {
    return (sx, sy) => {
      const u = sx - OX + y;
      return fn(u, OY + (u + y) / 2 - sy, sx, sy);
    };
  }
  // 円柱や円すい台。cx, cy は底面の中心（画面座標）、c は左・中・右の色
  function drum(cx, cy, r, h, c, top, r1 = r) {
    const side = x => {
      const u = (x - cx) / Math.max(r, r1);
      return u < -0.35 ? c[0] : u < 0.4 ? c[1] : c[2];
    };
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2]);
    }
    p.push([cx - r1, cy - h], [cx + r1, cy - h]);
    poly(p, side);
    if (top) oval(cx, cy - h, r1, r1 / 2, top);
  }

  const art = (t) => {
  part(() => box(-23, -23, -7, 46, 46, 7, C.S, C.s, C.q), C.K, 1);
  part(() => drum(40, 58, 17, 24, [C.S, C.s, C.q], 0), C.K, 1);
  for (let j = 0; j < 4; j++) {
    arc(40, 53 - j * 6, 17, 8.5, 0.05, Math.PI - 0.05, C.s);
    for (let i = 0; i < 4; i++) { const a = (i + (j % 2) / 2 + 0.3) * Math.PI / 4; const x = 40 + Math.cos(a) * 17, y = 53 - j * 6 + Math.sin(a) * 8.5; line(x, y, x, y + 5, C.q); }
  }
  part(() => drum(40, 35, 19, 4, [C.T, C.T, C.t], 0), C.K, 1);
  part(() => {
    poly([[21, 31], [59, 31], [40, 41]], C.p);
    oval(40, 31, 19, 19, (x, y) => y > 31 + 9.5 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 19) ** 2)) ? 0 : ball(40, 28, 23, 23, [C.n, C.p, C.P, C.P, C.H])(x, y));
  }, C.K, 1);
  arc(40, 31, 8, 19, Math.PI, Math.PI * 2, C.p); arc(40, 31, 15, 19, Math.PI, Math.PI * 2, C.p);
  part(() => poly([[39, 13], [46, 16], [46, 31], [39, 28]], C.D), C.p, 1);
  part(() => line(42, 26, 57, 14, C.G, 6), C.K, 1);
  line(42, 24, 55, 13, C.W);
  part(() => line(56, 15, 61, 11, C.g, 8), C.K, 1);
  oval(62, 10, 2, 2, C.B);
  const gear = (x, y, z, r, n, a) => {
    const teeth = [];
    for (let i = 0; i < n * 4; i++) {
      const q = a + i * Math.PI * 2 / (n * 4);
      const rr = i % 4 < 2 ? r + 2 : r - 0.5;
      teeth.push([x + Math.cos(q) * rr, z + Math.sin(q) * rr]);
    }
    part(() => slab(teeth, y, 4, C.G, C.o), C.K, 1);
    face(ell(x, z, r - 3, r - 3, 20).map(q => [q[0], y, q[1]]), C.g);
    for (let i = 0; i < 4; i++) {
      const q = a + i * Math.PI / 2;
      path([iso(x, y, z), iso(x + Math.cos(q) * (r - 2), y, z + Math.sin(q) * (r - 2))], C.G, 2);
    }
    const c = iso(x, y, z); oval(c[0], c[1], 1, 1, C.D);
  };
  gear(-7, 18, 9, 9, 8, t / 48 * Math.PI / 2);
  gear(10, 18, 1, 6, 6, -t / 48 * Math.PI * 4 / 3 + 0.3);
  star(14, 18, 4 * pulse(t, 6, 11, 13, 19), C.G);
  star(26, 9, 3 * pulse(t, 24, 29, 31, 37), C.W);
  star(66, 30, 3 * pulse(t, 34, 39, 41, 47), C.G);
  star(62, 10, 4 * pulse(t, 14, 18, 20, 26), C.W, 0);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return clockwork_observatory_iso;
},
function(){
const crystal_halberd_iso = (() => {
  // 蒼水晶の長柄斧槍　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","M":"#dfe3f2","m":"#9aa0bc","D":"#565a7a","E":"#383c5c","B":"#46b4f0","b":"#2168c4","L":"#bdeeff","d":"#163f8a","J":"#6c3f7a","j":"#4a2858","Y":"#f2c14e","y":"#a9742a","S":"#9c96aa","s":"#767088","k":"#54506a"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  const S = 0.827, MX = 31, MY = 42.5;
  const TX = x => N / 2 + (x - MX) * S, TY = y => N / 2 + (y - MY) * S;
  function px(x, y, c) { put(TX(x), TY(y), c); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(Math.round((x - N / 2) / S + MX), Math.round((y - N / 2) / S + MY)) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const X = Math.round(TX(x)), Y = Math.round(TY(y)), W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, c);
  }
  function oval(cx, cy, rx, ry, c) { blob(TX(cx), TY(cy), rx * S, ry * S, c); }
  function blob(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function poly(p, c) {
    p = p.map(q => [TX(q[0]), TY(q[1])]);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = TX(x0); y0 = TY(y0); x1 = TX(x1); y1 = TY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else if (w === 2) { const X = Math.round(x), Y = Math.round(y); put(X, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }
      else blob(x, y, (w - 1) / 2 * S, (w - 1) / 2 * S, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  const OX = 40, OY = 40;
  // 2:1 の斜め投影。x は右手前、y は左手前、z は上
  function iso(x, y, z = 0) { return [OX + x - y, OY + (x + y) / 2 - z]; }
  function face(points, c) { poly(points.map(q => iso(q[0], q[1], q[2])), c); }
  function box(x, y, z, w, d, h, top, left, right) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }
  function ell(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]);
    }
    return p;
  }
  // 左手前を向く板。pts は面内の [横, 高さ]、depth は厚み
  function slab(pts, y, depth, front, side) {
    for (let k = depth; k > 0; k--) face(pts.map(q => [q[0], y - k, q[1]]), side);
    face(pts.map(q => [q[0], y, q[1]]), front);
  }
  // 板の表面の模様を面内の座標で塗る
  function onLeft(y, fn) {
    return (sx, sy) => {
      const u = sx - OX + y;
      return fn(u, OY + (u + y) / 2 - sy, sx, sy);
    };
  }
  // 円柱や円すい台。cx, cy は底面の中心（画面座標）、c は左・中・右の色
  function drum(cx, cy, r, h, c, top, r1 = r) {
    const side = x => {
      const u = (x - cx) / Math.max(r, r1);
      return u < -0.35 ? c[0] : u < 0.4 ? c[1] : c[2];
    };
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2]);
    }
    p.push([cx - r1, cy - h], [cx + r1, cy - h]);
    poly(p, side);
    if (top) oval(cx, cy - h, r1, r1 / 2, top);
  }

  const art = (t) => {
  part(() => box(-27, 5, -30, 16, 16, 6, C.S, C.s, C.k), C.K, 1);
  const O = [46, 28];
  const P = (a, s) => [O[0] + 0.68 * a - 0.73 * s, O[1] - 0.73 * a - 0.68 * s];
  part(() => { line(19, 65, 48, 28, C.m, 5); line(18, 63, 46, 27, C.M, 2); }, C.K, 1);
  line(21, 66, 49, 31, C.D, 2);
  part(() => line(22, 61, 30, 51, C.J, 6), C.K, 1);
  for (let i = 0; i < 4; i++) line(20 + i * 2.6, 58 - i * 3.2, 25 + i * 2.6, 62 - i * 3.2, C.Y);
  part(() => { oval(18, 66, 4, 3, C.y); oval(17, 65, 3, 2, C.Y); }, C.K, 1);
  const flow = -18 + (t % 24) * 2;
  const glass = base => (x, y) => {
    const a = (x - O[0]) * 0.68 - (y - O[1]) * 0.73;
    return Math.abs(a - flow) < 2.2 ? C.W : Math.abs(a - flow) < 4.5 ? C.L : base;
  };
  const shift = (p, k) => p.map(q => [q[0] + k, q[1] - k / 2]);
  const blade = [P(-11, 2), P(-18, 14), P(-9, 20), P(2, 19), P(9, 11), P(2, 7), P(2, 2)];
  part(() => {
    for (let k = 4; k > 0; k--) poly(shift(blade, k), C.d);
    poly(blade, glass(C.B));
    poly([P(-11, 3), P(-16, 13), P(-7, 10)], glass(C.b));
    poly([P(-9, 20), P(2, 19), P(9, 11), P(3, 13)], glass(C.L));
  }, C.K, 1);
  path([P(-9, 4), P(-7, 10), P(-9, 19)], C.d); line(...P(-7, 10), ...P(6, 11), C.b);
  part(() => poly([P(-7, -2), P(-4, -11), P(-1, -6), P(3, -2)], glass(C.b)), C.K, 1);
  const tip = [P(0, 4), P(9, 5), P(23, 0), P(9, -5), P(0, -4)];
  part(() => {
    for (let k = 3; k > 0; k--) poly(shift(tip, k), C.d);
    poly([tip[0], tip[1], tip[2], P(0, 0)], glass(C.B));
    poly([P(0, 0), tip[2], tip[3], tip[4]], glass(C.b));
  }, C.K, 1);
  line(...P(2, 1), ...P(20, 0), C.L);
  part(() => line(...P(-12, 0), ...P(1, 0), C.D, 5), C.K, 1);
  line(...P(-11, 1), ...P(0, 1), C.m);
  part(() => oval(...P(-2, 0), 3, 3, C.Y), C.K, 1);
  px(...P(-2, 0), C.W);
  star(66, 40, 4 * pulse(t, 10, 15, 17, 23), C.L, C.d);
  star(14, 17, 5 * pulse(t, 28, 33, 35, 42), C.L, C.d);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return crystal_halberd_iso;
},
function(){
const glowing_firefly_bush_iso = (() => {
  // 蛍が宿る夜の茂み　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","A":"#1d6660","B":"#144a50","C":"#2c857a","D":"#0e3340","H":"#4aa88a","J":"#6a4330","j":"#4a2c20","G0":"#3f7a40","G1":"#2c5a34","g0":"#8a5a3a","g1":"#66402a","g2":"#4a2c1c","Y":"#f4ff8a","G":"#b4e24a","g":"#6f9c38"};
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

  const S = 0.736, MX = 40, MY = 47.5;
  const TX = x => N / 2 + (x - MX) * S, TY = y => N / 2 + (y - MY) * S;
  function px(x, y, c) { put(TX(x), TY(y), c); }
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(Math.round((x - N / 2) / S + MX), Math.round((y - N / 2) / S + MY)) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const X = Math.round(TX(x)), Y = Math.round(TY(y)), W = Math.max(1, Math.round(w * S)), H = Math.max(1, Math.round(h * S));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(X + i, Y + j, c);
  }
  function oval(cx, cy, rx, ry, c) { blob(TX(cx), TY(cy), rx * S, ry * S, c); }
  function blob(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) put(x, y, c);
    }
  }
  function poly(p, c) {
    p = p.map(q => [TX(q[0]), TY(q[1])]);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = TX(x0); y0 = TY(y0); x1 = TX(x1); y1 = TY(y1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else if (w === 2) { const X = Math.round(x), Y = Math.round(y); put(X, Y, c); put(X + 1, Y, c); put(X, Y + 1, c); put(X + 1, Y + 1, c); }
      else blob(x, y, (w - 1) / 2 * S, (w - 1) / 2 * S, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { main[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = C.W, edge = C.K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  const OX = 40, OY = 58;
  // 2:1 の斜め投影。x は右手前、y は左手前、z は上
  function iso(x, y, z = 0) { return [OX + x - y, OY + (x + y) / 2 - z]; }
  function face(points, c) { poly(points.map(q => iso(q[0], q[1], q[2])), c); }
  function box(x, y, z, w, d, h, top, left, right) {
    face([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left);
    face([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right);
    face([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }
  function ell(cu, cv, ru, rv, n = 24) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      p.push([cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]);
    }
    return p;
  }
  // 左手前を向く板。pts は面内の [横, 高さ]、depth は厚み
  function slab(pts, y, depth, front, side) {
    for (let k = depth; k > 0; k--) face(pts.map(q => [q[0], y - k, q[1]]), side);
    face(pts.map(q => [q[0], y, q[1]]), front);
  }
  // 板の表面の模様を面内の座標で塗る
  function onLeft(y, fn) {
    return (sx, sy) => {
      const u = sx - OX + y;
      return fn(u, OY + (u + y) / 2 - sy, sx, sy);
    };
  }
  // 円柱や円すい台。cx, cy は底面の中心（画面座標）、c は左・中・右の色
  function drum(cx, cy, r, h, c, top, r1 = r) {
    const side = x => {
      const u = (x - cx) / Math.max(r, r1);
      return u < -0.35 ? c[0] : u < 0.4 ? c[1] : c[2];
    };
    const p = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * i / 14;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r / 2]);
    }
    p.push([cx - r1, cy - h], [cx + r1, cy - h]);
    poly(p, side);
    if (top) oval(cx, cy - h, r1, r1 / 2, top);
  }

  const art = (t) => {
  part(() => box(-22, -22, -8, 44, 44, 8, C.G0, C.g0, C.g1), C.K, 1);
  face([[-22, 22, -2], [22, 22, -2], [22, 22, 0], [-22, 22, 0]], C.G1);
  face([[22, -22, -2], [22, 22, -2], [22, 22, 0], [22, -22, 0]], C.g2);
  for (const [x, y] of [[-16, 14], [12, 16], [17, -6], [-6, 18], [18, 8]]) { const p = iso(x, y, 0); line(p[0], p[1], p[0] + 1, p[1] - 2, C.H); }
  const sh = iso(2, 2, 0);
  oval(sh[0], sh[1], 20, 10, C.G1);
  part(() => { line(39, 50, 34, 60, C.J, 3); line(42, 50, 48, 61, C.j, 3); line(40, 48, 40, 61, C.J, 4); }, C.K, 1);
  const clumps = [[40, 28, 15, 13], [26, 37, 13, 12], [54, 38, 13, 12], [33, 45, 14, 10], [48, 46, 14, 10], [40, 39, 16, 13]];
  part(() => { for (const [x, y, rx, ry] of clumps) oval(x, y, rx, ry, C.A); }, C.K, 1);
  for (const [x, y, rx, ry] of clumps) oval(x, y, rx - 1, ry - 1, ball(x, y, rx + 1, ry + 1, [C.D, C.B, C.A, C.A, C.C]));
  const leaves = [[34, 20], [43, 23], [26, 31], [37, 31], [50, 30], [58, 37], [20, 39], [31, 42], [45, 40], [54, 45], [37, 49], [26, 47], [49, 52], [43, 34]];
  leaves.forEach(([x, y], i) => {
    const s = Math.round(0.7 * wave(t, 24, i)), dir = i % 2 ? 2 : -2;
    line(x + s, y, x + dir + s, y - 2, i % 3 ? C.H : C.C, 2);
    px(x - dir, y + 2, C.D);
  });
  const flies = [[20, 37, 0], [31, 30, 19], [47, 25, 34], [59, 35, 9], [39, 48, 27], [55, 51, 42], [25, 52, 13]];
  for (const [x0, y0, ph] of flies) {
    const q = ((t + ph) % 48) / 48, lit = Math.sin(q * Math.PI);
    const x = Math.round(x0 + 3 * Math.sin(q * Math.PI * 3)), y = Math.round(y0 - 20 * q);
    if (lit > 0.75) { rect(x - 2, y, 6, 2, C.g); rect(x, y - 2, 2, 6, C.g); rect(x - 1, y - 1, 4, 4, C.G); rect(x, y, 2, 2, C.Y); }
    else if (lit > 0.4) { rect(x - 1, y, 4, 2, C.G); rect(x, y - 1, 2, 4, C.G); rect(x, y, 2, 2, C.Y); }
    else if (lit > 0.15) rect(x, y, 2, 2, C.G);
  }
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return glowing_firefly_bush_iso;
},
function(){
const clockmaker_loupe_iso = (() => {
  // 時計職人の片目ルーペ　12fps・48コマ
  const S = 80;
  const K = "#291b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }
  function tube(axis, a0, a1, u, z, r, ramp) {
    const at3 = (a, q) => axis === "x" ? [a, u + Math.cos(q) * r, z + Math.sin(q) * r] : [u + Math.cos(q) * r, a, z + Math.sin(q) * r];
    const disc = (a, c) => { const v = []; for (let i = 0; i < 24; i++) v.push(...at3(a, i * Math.PI / 12)); IQ(v, c); };
    for (let i = 0; i < 24; i++) {
      const p = i * Math.PI / 12, q = p + Math.PI / 12, m = p + Math.PI / 24;
      if (Math.cos(m) + Math.sin(m) < -0.3) continue;
      const l = Math.sin(m) * 0.95 - Math.cos(m) * (axis === "x" ? 0.1 : 0.35);
      const k = Math.max(0, Math.min(ramp.length - 1, Math.round((l + 0.55) / 1.55 * (ramp.length - 1))));
      IQ([...at3(a0, p), ...at3(a1, p), ...at3(a1, q), ...at3(a0, q)], ramp[k]);
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 47;
    const black = ["#100c18", "#1c1628", "#2c2440", "#443a5c", "#6c6088"];
    const brass = ["#6a3c12", "#96601c", "#c88c2a", "#ecbc48", "#fff0a4"];
    P(K, () => {
      tube("x", -17, 6, 0, 14, 14, black);
      tube("x", -17, -13, 0, 14, 15, brass);
      tube("x", -6, -4, 0, 14, 14.6, brass);
      tube("x", 6, 12, 0, 14, 16.5, brass);
    });
    const disc = (x, r, c, dy = 0, dz = 0) => {
      const v = [];
      for (let i = 0; i < 24; i++) v.push(x, dy + Math.cos(i * Math.PI / 12) * r, 14 + dz + Math.sin(i * Math.PI / 12) * r);
      IQ(v, c);
    };
    disc(12.2, 16.5, brass[3]); disc(12.3, 14, brass[1]);
    const sw = 38 + t * 2.4;
    disc(12.4, 12.4, (x, y) => {
      const d = x + y - sw;
      if (d >= 0 && d < 4) return "#e8fcff";
      if (d >= 6 && d < 8) return "#8cd4e4";
      return x + y < 92 ? "#3c88a8" : x + y < 104 ? "#22607e" : "#123a54";
    });
    const a0 = t * Math.PI / 24;
    for (let i = 0; i < 8; i++) { const a = a0 + i * Math.PI / 4; disc(12.5, 1.3, "#d8a23c", Math.cos(a) * 6 - 1, Math.sin(a) * 6 - 2); }
    disc(12.6, 5, "#e8b84c", -1, -2); disc(12.7, 1.6, "#123a54", -1, -2);
    L3(12.8, 8, 19, 12.8, 3, 24, 1, "#ffffff"); L3(12.8, 9, 17, 12.8, 9, 16, 1, "#ffffff");
    if (t >= 16 && t < 30) {
      const s = [1, 2, 3, 4, 3, 2, 1][(t - 16) >> 1];
      const [x, y] = I(13, -6, 16);
      L(x - s, y, x + s, y, 1, "#ffffff"); L(x, y - s, x, y + s, 1, "#ffffff");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_iso;
},
function(){
const clockwork_beetle_iso = (() => {
  // ぜんまい仕掛けの金兜虫　12fps・48コマ
  const S = 84;
  const K = "#291b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function L3(x0, y0, z0, x1, y1, z1, w, c) { L(...I(x0, y0, z0), ...I(x1, y1, z1), w, c); }
  function orb(cx, cy, cz, a, b, c, ramp, keep) {
    const [mx, my] = I(cx, cy, cz), R = Math.max(a, b, c) * 1.6;
    for (let py = Math.floor(my - R); py <= my + R; py++) {
      for (let px = Math.floor(mx - R); px <= mx + R; px++) {
        const sx = px - S / 2, sy = py - IY;
        const X = sx / 2 - cx, Y = -sx / 2 - cy, Z = -sy - cz;
        const A = 0.25 * (1 / (a * a) + 1 / (b * b) + 1 / (c * c));
        const B = X / (a * a) + Y / (b * b) + Z / (c * c);
        const C = X * X / (a * a) + Y * Y / (b * b) + Z * Z / (c * c) - 1;
        const q = B * B - 4 * A * C;
        if (q < 0) continue;
        const d = (-B + Math.sqrt(q)) / (2 * A);
        if (keep && !keep(X + d / 2 + cx, Y + d / 2 + cy, Z + d / 2 + cz)) continue;
        const u = (X + d / 2) / (a * a), v = (Y + d / 2) / (b * b), w = (Z + d / 2) / (c * c);
        const l = (0.1 * u + 0.4 * v + 0.9 * w) / (Math.sqrt(u * u + v * v + w * w) || 1);
        D(px, py, pick(ramp, Math.max(0, Math.min(1, 0.22 + 0.78 * l)), px, py, 0.45));
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 60;
    const brass = ["#5e340e", "#8c5a18", "#be8424", "#e4ae38", "#fbd864", "#fff6b4"];
    const lift = t >= 22 && t < 46 ? Math.min(1, (t - 22) / 5, (46 - t) / 5) : 0;
    const jit = lift > 0.6 ? (t % 2) * 2 : 0;
    const w = t < 22 ? 0.2 + 0.8 * Math.abs(Math.cos(t * Math.PI / 8)) : 1;
    const leg = (x, side, c) => P(K, () => {
      L3(x, side * 9, 9, x + (x > 0 ? 3 : -2), side * 16, 9, 2.4, c);
      L3(x + (x > 0 ? 3 : -2), side * 16, 9, x + (x > 0 ? 5 : -3), side * 17, 0, 2, c);
      L3(x + (x > 0 ? 5 : -3), side * 17, 0, x + (x > 0 ? 8 : 0), side * 17, 0, 2, c);
    });
    for (const x of [-13, -1, 9]) leg(x, -1, brass[1]);
    if (lift > 0) P(K, () => IQ([-4, -8, 20, -22, -14, 27 + lift * 7 - jit, -30, -6, 22 + lift * 7 - jit, -14, -2, 18], "#cce8ff"));
    P(K, () => orb(-5, 0, 13, 17, 13, 11, brass));
    let prev = null;
    for (let x = -20; x <= 8; x += 4) {
      const z = 13 + 11 * Math.sqrt(Math.max(0, 1 - ((x + 5) / 17) ** 2));
      if (prev) L3(prev[0], 0, prev[1], x, 0, z, 1, brass[1]);
      prev = [x, z];
    }
    for (const [x, y, z] of [[-14, 8, 18], [-5, 10, 19], [4, 9, 17], [-13, -5, 22], [1, -6, 22]]) { const p = I(x, y, z); E(p[0], p[1], 1.2, 1.2, brass[0]); D(p[0] - 1, p[1] - 1, brass[5]); }
    P(K, () => orb(9, 0, 13, 6, 11, 9, brass));
    P(K, () => orb(16, 0, 11, 7, 8, 7, brass));
    for (const y of [6, -6]) P(K, () => orb(20, y, 13, 3, 3, 3, ["#0e2a68", "#1c58b0", "#3c94e8", "#a8e0ff"]));
    { const p = I(21, 7, 15); D(p[0], p[1], "#ffffff"); }
    const up = lift * 6;
    P(K, () => {
      L3(20, 0, 17, 26, 0, 25 + up, 4, brass[3]);
      L3(26, 0, 25 + up, 21, 0, 33 + up, 3, brass[4]);
      L3(21, 0, 33 + up, 18, 3, 37 + up, 2, brass[4]);
      L3(21, 0, 33 + up, 19, -4, 37 + up, 2, brass[2]);
    });
    for (const x of [-13, -1, 9]) leg(x, 1, brass[2]);
    P(K, () => L3(-9, 0, 23, -9, 0, 31, 2.4, brass[2]));
    const [kx, ky] = I(-9, 0, 34);
    P(K, () => {
      E(kx - 6 * w, ky, Math.max(1, 5.5 * w), 3.6, brass[4]);
      E(kx + 6 * w, ky, Math.max(1, 5.5 * w), 3.6, brass[3]);
      R(kx - 1, ky - 2, 3, 5, brass[4]);
    });
    if (w > 0.6) { E(kx - 6 * w, ky, 1.6, 1.2, brass[0]); E(kx + 6 * w, ky, 1.6, 1.2, brass[0]); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockwork_beetle_iso;
},
function(){
const stargazer_owl_keeper_iso = (() => {
  // 星読みの天文学者　12fps・48コマ
  const S = 84;
  const K = "#291b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }
  function cyl(cx, rx, r, k) {
    return (x, y) => pick(r, Math.max(0, 1 - Math.abs((x - cx) / rx + 0.36) * 0.76), x, y, k);
  }
  function grad(x0, y0, x1, y1, r, k) {
    const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy;
    return (x, y) => pick(r, Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / l)), x, y, k);
  }
  function cone(x, y, h, r0, r1, ramp) {
    for (let i = 0; i <= h; i++) {
      const r = r0 + (r1 - r0) * i / h;
      E(x, y - i, r, r / 2, cyl(x, r + 0.5, ramp, 0.35));
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    at(2, 2, () => {
    const bob = t % 24 < 12 ? 0 : 1;
    const robe = ["#1a1c48", "#282c68", "#3a4090", "#525cb4", "#7480d4"];
    const hat = ["#14205c", "#20348c", "#3050b4", "#4a74d4", "#789cf0"];
    const brass = ["#704414", "#a87020", "#dca434", "#fcd868", "#fff6bc"];
    const skin = ["#b47258", "#dc9c78", "#f4bc96", "#ffd8b8"];
    P(K, () => { E(36, 68, 23, 11, "#586080"); R(13, 64, 47, 5, "#586080"); E(36, 64, 23, 11, "#8c94b4"); });
    arc(36, 64, 19, 9, 0, Math.PI * 2, 1, "#a8b0cc");
    P(K, () => cone(34, 62, 22, 15, 8, robe));
    L(36, 42, 39, 68, 2, brass[2]);
    for (const [x, y] of [[26, 58], [44, 56], [30, 50], [48, 64], [23, 64]]) { D(x, y, "#ffe468"); D(x - 1, y, "#c8a838"); D(x + 1, y, "#c8a838"); D(x, y - 1, "#c8a838"); D(x, y + 1, "#c8a838"); }
    at(0, bob, () => {
      P(K, () => E(30, 36, 9, 10, "#6c3c20"));
      P(K, () => E(35, 35, 10, 9.5, ball(35, 35, 10, 10, skin, 0.3)));
      E(29, 36, 2.6, 3.4, skin[2]); D(29, 36, skin[0]);
      arc(36, 34, 3.6, 3.6, 0, Math.PI * 2, 1, brass[1]); arc(44, 34, 3, 3.4, 0, Math.PI * 2, 1, brass[1]);
      L(39, 33, 41, 33, 1, brass[1]); R(36, 33, 2, 2, K); D(35, 32, "#ffffff");
      L(40, 40, 43, 40, 1, "#a84c44"); E(34, 39, 2, 1.2, "#f4948a");
      P(K, () => {
        E(34, 27, 17, 7, hat[1]);
        E(34, 26, 17, 7, hat[2]);
        cone(33, 25, 8, 10, 6, hat);
        Q([27, 19, 39, 19, 30, 7, 19, 6, 24, 10], grad(24, 18, 38, 10, [hat[4], hat[3], hat[2], hat[1]], 0.4));
      });
      arc(33, 23, 10, 5, 0.1, Math.PI - 0.1, 2, brass[2]);
      for (const [x, y] of [[30, 14], [35, 19], [24, 8]]) { L(x - 1, y, x + 1, y, 1, "#ffe468"); L(x, y - 1, x, y + 1, 1, "#ffe468"); }
    });
    P(K, () => L(40, 55, 51, 41, 6, robe[2]));
    P(K, () => {
      L(44, 36, 52, 31, 3, brass[1]);
      L(52, 31, 60, 25, 5, brass[2]);
      L(60, 25, 67, 19, 8, brass[2]);
    });
    L(52, 29, 60, 23, 1, brass[4]); L(59, 22, 65, 17, 1, brass[4]); L(54, 34, 62, 28, 1, brass[0]);
    P(K, () => E(68, 18, 3.4, 4.4, brass[3]));
    E(68, 18, 2, 3, "#8cdcf8"); D(67, 16, "#ffffff");
    P(K, () => E(51, 40, 3.6, 3.2, skin[2]));
    const star = (x, y, ph, max) => {
      const s = Math.min(max, [0, 1, 2, 3, 3, 2, 1, 0][((t + ph) % 24) / 3 | 0]);
      L(x - s, y, x + s, y, 1, "#ffc830"); L(x, y - s, x, y + s, 1, "#ffc830"); D(x, y, "#fffbe0");
    };
    star(56, 10, 0, 3); star(72, 34, 9, 3); star(47, 12, 15, 2); star(66, 50, 4, 2);
    });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stargazer_owl_keeper_iso;
},
function(){
const toggle_dark_light_iso = (() => {
  // 昼夜切替スイッチ　12fps・48コマ
  const S = 80;
  const K = "#291b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function IQ(v, c) {
    const f = [];
    for (let i = 0; i < v.length; i += 3) f.push(...I(v[i], v[i + 1], v[i + 2]));
    Q(f, c);
  }
  function prism(p, z, h, top, left, right) {
    const n = p.length / 2, faces = [], v = [];
    let area = 0;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; }
    const sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, ax = p[i * 2], ay = p[i * 2 + 1], bx = p[j * 2], by = p[j * 2 + 1];
      const nx = (by - ay) * sg, ny = (ax - bx) * sg;
      if (nx + ny > 0) faces.push([ax + ay + bx + by, ax, ay, bx, by, nx > ny]);
      v.push(ax, ay, z + h);
    }
    faces.sort((a, b) => a[0] - b[0]);
    for (const [, ax, ay, bx, by, r] of faces) IQ([ax, ay, z + h, bx, by, z + h, bx, by, z, ax, ay, z], r ? right : left);
    IQ(v, top);
  }
  function orb(cx, cy, cz, a, b, c, ramp, keep) {
    const [mx, my] = I(cx, cy, cz), R = Math.max(a, b, c) * 1.6;
    for (let py = Math.floor(my - R); py <= my + R; py++) {
      for (let px = Math.floor(mx - R); px <= mx + R; px++) {
        const sx = px - S / 2, sy = py - IY;
        const X = sx / 2 - cx, Y = -sx / 2 - cy, Z = -sy - cz;
        const A = 0.25 * (1 / (a * a) + 1 / (b * b) + 1 / (c * c));
        const B = X / (a * a) + Y / (b * b) + Z / (c * c);
        const C = X * X / (a * a) + Y * Y / (b * b) + Z * Z / (c * c) - 1;
        const q = B * B - 4 * A * C;
        if (q < 0) continue;
        const d = (-B + Math.sqrt(q)) / (2 * A);
        if (keep && !keep(X + d / 2 + cx, Y + d / 2 + cy, Z + d / 2 + cz)) continue;
        const u = (X + d / 2) / (a * a), v = (Y + d / 2) / (b * b), w = (Z + d / 2) / (c * c);
        const l = (0.1 * u + 0.4 * v + 0.9 * w) / (Math.sqrt(u * u + v * v + w * w) || 1);
        D(px, py, pick(ramp, Math.max(0, Math.min(1, 0.22 + 0.78 * l)), px, py, 0.45));
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    IY = 40;
    const ease = u => u * u * (3 - 2 * u);
    const p = t < 10 ? 0 : t < 22 ? ease((t - 10) / 12) : t < 34 ? 1 : t < 46 ? 1 - ease((t - 34) / 12) : 0;
    const pill = (len, r) => {
      const v = [];
      for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 8; v.push(len + Math.cos(a) * r, Math.sin(a) * r); }
      for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 + i * Math.PI / 8; v.push(-len + Math.cos(a) * r, Math.sin(a) * r); }
      return v;
    };
    P(K, () => prism(pill(11.5, 13), -3, 11, "#e8ecf8", "#a8b0cc", "#747c9c"));
    prism(pill(11.5, 10.6), 8, 0, "#686c90", "#686c90", "#686c90");
    prism(pill(11.5, 9.4), 7, 0, (x, y) => bay(x, y) < p ? (x + y < 76 ? "#1c2458" : "#10163c") : (x + y < 76 ? "#7cc4f4" : "#4c9ce0"), "#000000", "#000000");
    if (p < 0.5) {
      for (const [x, y, r] of [[6, 1, 3], [10, -1, 4], [13, 2, 2.6]]) { const q = I(x + p * 14, y, 8); E(q[0], q[1], r + 1, r * 0.7, "#ffffff"); }
    } else {
      [[-15, 2], [-8, -4], [-2, 4], [-11, 5], [2, -3], [-18, -2]].forEach(([x, y], i) => {
        const q = I(x, y, 8);
        D(q[0], q[1], "#ffffff");
        if ((t + i * 5) % 16 < 8) { D(q[0] - 1, q[1], "#94a8f4"); D(q[0] + 1, q[1], "#94a8f4"); D(q[0], q[1] - 1, "#94a8f4"); D(q[0], q[1] + 1, "#94a8f4"); }
      });
    }
    const kx = -12 + 24 * p;
    const sh = I(kx + 2, -1, 7);
    E(sh[0], sh[1], 12, 6, "#202444");
    if (p < 0.3) for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + (t % 12) * Math.PI / 48, q = I(kx + Math.cos(a) * 11.5, Math.sin(a) * 11.5, 9);
      R(q[0] - 1, q[1] - 1, 2, 2, "#ffd840");
    }
    P(K, () => orb(kx, 0, 11, 9, 9, 8, p < 0.5 ? ["#c86c0c", "#e89414", "#fcbc24", "#ffdc4c", "#fff49c"] : ["#28489c", "#3c6cc8", "#5c94e8", "#94c4fc", "#dcf0ff"]));
    if (p >= 0.5) {
      const q = I(kx, 0, 18);
      E(q[0] + 2, q[1] - 1, 5 * Math.min(1, (p - 0.4) * 2), 3.6 * Math.min(1, (p - 0.4) * 2), "#1c2458");
      const c = I(kx - 3, 5, 15); E(c[0], c[1], 1.6, 1.2, "#3c6cc8");
    } else {
      const q = I(kx - 2, 2, 18); E(q[0], q[1], 2.6, 1.4, "#fffbe0");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_dark_light_iso;
},
function(){
const red_panda_bamboo_iso = (() => {
  // 笹をかじるレッサーパンダ　12fps・32コマ
  const S = 80;
  const K = "#291b26";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  const tmp = new Uint32Array(S * S);
  function P(ink, fn, w = 1) {
    const prev = tgt;
    tgt = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    tgt = prev;
    const o = ink ? col(ink) : 0;
    if (o) {
      const near = w > 1 ? [-1, 1, -S, S, -2, 2, -2 * S, 2 * S, -S - 1, -S + 1, S - 1, S + 1] : [-1, 1, -S, S];
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const i = y * S + x;
          if (!tmp[i] || (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S])) continue;
          for (let k = 0; k < near.length; k++) {
            const j = i + near[k];
            if (!tmp[j]) prev[j] = o;
          }
        }
      }
      for (let k = 0; k < S; k++) prev[k] = prev[S * S - S + k] = prev[k * S] = prev[k * S + S - 1] = 0;
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * S + x;
        if (tmp[i]) { prev[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bay(x, y) { return BY[((y & 3) << 2) | (x & 3)] / 16; }
  function pick(r, t, x, y, k = 0.7) {
    const i = Math.floor(t * (r.length - 1) + 0.5 + (bay(x, y) - 0.47) * k);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, r, k) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, Math.max(0, Math.min(1, 0.16 - 0.4 * u - 0.46 * v + 0.64 * z)), x, y, k);
    };
  }
  let IY = S / 2;
  function I(x, y, z) { return [S / 2 + (x - y), IY + (x + y) / 2 - z]; }
  function orb(cx, cy, cz, a, b, c, ramp, keep) {
    const [mx, my] = I(cx, cy, cz), R = Math.max(a, b, c) * 1.6;
    for (let py = Math.floor(my - R); py <= my + R; py++) {
      for (let px = Math.floor(mx - R); px <= mx + R; px++) {
        const sx = px - S / 2, sy = py - IY;
        const X = sx / 2 - cx, Y = -sx / 2 - cy, Z = -sy - cz;
        const A = 0.25 * (1 / (a * a) + 1 / (b * b) + 1 / (c * c));
        const B = X / (a * a) + Y / (b * b) + Z / (c * c);
        const C = X * X / (a * a) + Y * Y / (b * b) + Z * Z / (c * c) - 1;
        const q = B * B - 4 * A * C;
        if (q < 0) continue;
        const d = (-B + Math.sqrt(q)) / (2 * A);
        if (keep && !keep(X + d / 2 + cx, Y + d / 2 + cy, Z + d / 2 + cz)) continue;
        const u = (X + d / 2) / (a * a), v = (Y + d / 2) / (b * b), w = (Z + d / 2) / (c * c);
        const l = (0.1 * u + 0.4 * v + 0.9 * w) / (Math.sqrt(u * u + v * v + w * w) || 1);
        D(px, py, pick(ramp, Math.max(0, Math.min(1, 0.22 + 0.78 * l)), px, py, 0.45));
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    IY = 56;
    const red = ["#6c1e0c", "#943012", "#bc461a", "#dc6424", "#f48a3c", "#ffb068"];
    const dark = ["#1c0c10", "#301820", "#48262a", "#68403c"];
    const munch = t % 8 < 4 ? 0 : 1;
    const ear = t >= 20 && t < 24 ? 2 : 0;
    const sway = Math.sin(t * Math.PI / 16) * 2;
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, bow = Math.sin(u * Math.PI * 0.72);
      P(i === 0 ? K : null, () => orb(-6 + 4 * bow, -15 - 10 * bow - sway * u, 3 + 14 * u, 6.5 - u, 6.5 - u, 6.5 - u, i % 2 ? ["#4c1408", "#6c200c", "#8c2c10", "#a83c14"] : ["#c45418", "#dc6c24", "#f49040", "#ffbc70"]));
    }
    P(K, () => orb(-8, 10, 4, 6, 6, 5, dark));
    P(K, () => orb(0, 0, 13, 13, 13, 13, red));
    P(K, () => orb(5, 5, 11, 9, 9, 9, dark));
    P(K, () => orb(12, 0, 3, 7, 5, 4, dark));
    P(K, () => orb(0, 12, 3, 5, 7, 4, dark));
    const [hx, hy] = I(4, 4, 31);
    P(K, () => Q([hx - 15, hy - 3, hx - 15, hy - 17 + ear, hx - 4, hy - 10], red[2]));
    Q([hx - 13, hy - 6, hx - 13, hy - 13 + ear, hx - 7, hy - 9], "#fff0dc");
    P(K, () => Q([hx + 5, hy - 11, hx + 17, hy - 16, hx + 15, hy - 2], red[2]));
    Q([hx + 8, hy - 10, hx + 14, hy - 13, hx + 13, hy - 5], "#fff0dc");
    P(K, () => E(hx, hy, 17, 13, ball(hx, hy, 18, 14, red, 0.4)));
    const cream = "#fff2e0";
    E(hx - 12, hy + 5, 5, 4.6, cream); E(hx + 12, hy + 5, 5, 4.6, cream);
    E(hx - 1, hy + 6, 8, 5.6, cream);
    E(hx - 8, hy - 6, 3, 2, cream); E(hx + 6, hy - 6, 3, 2, cream);
    L(hx - 9, hy + 1, hx - 12, hy + 8, 2, red[1]); L(hx + 7, hy + 1, hx + 10, hy + 8, 2, red[1]);
    for (const d of [-8, 6]) { E(hx + d, hy, 2.6, 3, "#241018"); D(hx + d - 1, hy - 1, "#ffffff"); }
    E(hx - 1, hy + 4, 3, 2, "#241018"); D(hx - 2, hy + 3, "#a8848c");
    if (munch) { E(hx - 1, hy + 9, 2.4, 1.8, "#80202c"); D(hx - 1, hy + 10, "#ff948c"); }
    else { L(hx - 1, hy + 6, hx - 1, hy + 8, 1, "#48201c"); L(hx - 4, hy + 9, hx - 1, hy + 8, 1, "#48201c"); L(hx - 1, hy + 8, hx + 2, hy + 9, 1, "#48201c"); }
    at(0, munch, () => {
      P(K, () => {
        L(14, 66, 58, 44, 5, "#4ca43c");
        Q([57, 45, 70, 41, 62, 51], "#68c448"); Q([54, 46, 58, 34, 62, 43], "#8ce060"); Q([19, 62, 7, 55, 11, 65], "#68c448");
      });
      L(15, 64, 57, 43, 1, "#b0f078");
      for (const u of [0.2, 0.46, 0.74]) { const x = 14 + 44 * u, y = 66 - 22 * u; L(x - 1, y - 3, x + 2, y + 2, 1, "#24641c"); }
      L(58, 45, 66, 42, 1, "#2c7424");
    });
    P(K, () => { L(24, 50, 29, 57, 6, dark[1]); E(29, 58, 4.4, 4, dark[1]); });
    P(K, () => { L(52, 52, 47, 49, 6, dark[1]); E(46, 49, 4.4, 4, dark[2]); });
    D(27, 56, dark[3]); D(30, 56, dark[3]); D(45, 47, dark[3]); D(48, 47, dark[3]);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_bamboo_iso;
}
]);
