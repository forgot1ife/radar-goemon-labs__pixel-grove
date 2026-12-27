window.pixelBatch("6001-iso",[
function(){
const dimpled_smile_iso = (() => {
  // えくぼの笑顔　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","S":"#ffd2bc","s":"#f0a08e","q":"#d67a72","H":"#ffe6d8","P":"#ff8fa8","M":"#8c2448","T":"#ff6f8b","D":"#b84a5e","Y":"#ffe45c"};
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  const OX = 42, OY = 38;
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
  const s = pulse(t, 4, 14, 32, 44), lift = Math.round(3 * s), Y = 6;
  const head = ell(0, 0, 25, 22, 32);
  part(() => slab(head, Y, 9, C.S, (x, y) => x + y < 66 ? C.H : x > 54 ? C.q : C.s), C.K, 1);
  path(head.concat([head[0]]).map(q => iso(q[0], Y, q[1])), C.s, 1);
  const on = (u, v) => iso(u, Y, v);
  for (const cu of [-16, 16]) face(ell(cu, lift + 1, 5, 4, 14).map(q => [q[0], Y, q[1]]), C.P);
  path([on(0, 12), on(-3, 6), on(0, 4), on(3, 6)], C.q, 2);
  const top = [], bot = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 6 - 1, k = 1 - u * u;
    top.push(on(u * 15, lift - 1 - k * 3));
    bot.push(on(u * 15, lift - 1 - k * (13 + 2 * s)));
  }
  part(() => {
    poly(top.concat(bot.slice().reverse()), C.M);
    const mid = top.slice(2, 11);
    poly(mid.concat(mid.slice().reverse().map(q => [q[0], q[1] + 3])), C.W);
    const [tx, ty] = on(0, lift - 11 - s);
    oval(tx, ty, 5, 2, C.T);
  }, C.K, 1);
  const d = 3 + 2 * s;
  for (const k of [-1, 1]) {
    path([on(k * (17 + d * 0.4), lift + 2), on(k * (18 + d * 0.7), lift - 2), on(k * (16 + d * 0.4), lift - 3 - d * 0.6)], C.D, 2);
  }
  star(62, 14, 4 * pulse(t, 12, 17, 22, 30), C.Y);
  star(14, 14, 4 * pulse(t, 22, 27, 31, 40), C.Y);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dimpled_smile_iso;
},
function(){
const dialysis_catheter_bag_iso = (() => {
  // 腹膜透析パック　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","G":"#e6f3fb","g":"#b9d4e8","e":"#86a8c4","B":"#8fd0f2","b":"#5aa9d9","L":"#d4f3ff","N":"#c7cbd9","n":"#8d92a8","U":"#3f7fd0","u":"#265794"};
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  const OX = 36, OY = 40;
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
  const lv = t < 40 ? t / 40 : 1 - (t - 40) / 8;
  const Y = 4, cv = 13;
  const [cx, cy] = iso(-2, Y, cv);
  part(() => slab([[-6, cv + 15], [2, cv + 15], [1, cv + 21], [-5, cv + 21]], Y, 4, C.g, C.e), C.K, 1);
  face(ell(-2, cv + 18, 2, 1, 8).map(q => [q[0], Y, q[1]]), C.n);
  part(() => slab(ell(-2, cv, 17, 17, 28), Y, 7, C.G, (x, y) => x + y < cx + cy - 8 ? C.G : x > cx + 6 ? C.e : C.g), C.K, 1);
  const top = cv + 7 - 11 * lv;
  face(ell(-2, cv, 14, 14, 28).map(q => [q[0], Y, q[1]]), onLeft(Y, (u, v, x, y) => {
    const s = top + Math.sin(u / 3 + t * Math.PI / 8);
    if (v > s) return 0;
    return v > s - 1.4 ? C.L : u - v > -6 ? C.b : C.B;
  }));
  path([iso(-13, Y, cv + 2), iso(-10, Y, cv + 9), iso(-4, Y, cv + 12)], C.W, 2);
  for (let v = cv - 6; v <= cv + 8; v += 4) path([iso(8, Y, v), iso(11, Y, v)], C.n);
  part(() => drum(cx, cy + 22, 4, 5, [C.G, C.N, C.n], C.g), C.K, 1);
  part(() => path([[cx, cy + 36], [cx, cy + 38], [cx + 14, cy + 38], [cx + 22, cy + 30], [cx + 24, cy + 18]], C.g, 2), C.K, 1);
  part(() => drum(cx, cy + 34, 6, 9, [C.G, C.g, C.e], C.G), C.K, 1);
  drum(cx, cy + 34, 5, 3, [C.B, C.b, C.U], C.L);
  const f = t % 16;
  if (f < 10) rect(cx - 1, cy + 26 + Math.min(5, Math.floor(f * f / 16)), 2, 3, C.U);
  else oval(cx, cy + 31, 2 + (f - 10) / 3, 1, C.W);
  part(() => box(12, -14, -6, 8, 6, 6, C.B, C.U, C.u), C.K, 1);
  part(() => drum(cx + 24, cy + 16, 3, 9, [C.G, C.N, C.n], C.n), C.K, 1);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dialysis_catheter_bag_iso;
},
function(){
const electric_skillet_pan_iso = (() => {
  // ふた付き電気グリル鍋　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","R":"#e5403c","r":"#a91f2f","q":"#6e1424","H":"#ff8a70","G":"#dff2f6","g":"#a7cfdc","D":"#453c55","E":"#2a2438","M":"#b9bdd0","T":"#fff1cf","V":"#63b84c","v":"#3c7e30","O":"#ff9a32","N":"#8a5134"};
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

  const S = 0.827, MX = 40, MY = 43.5;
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
  const OX = 40, OY = 46;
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
  part(() => { drum(22, 63, 3, 4, [C.D, C.D, C.E], 0); drum(58, 63, 3, 4, [C.D, C.D, C.E], 0); drum(40, 70, 3, 4, [C.D, C.D, C.E], 0); }, C.K, 1);
  part(() => { box(-30, 2, 6, 8, 7, 4, C.M, C.D, C.E); box(2, -30, 6, 7, 8, 4, C.M, C.D, C.E); }, C.K, 1);
  part(() => drum(40, 57, 24, 15, [C.R, C.r, C.q], C.M, 27), C.K, 1);
  arc(40, 55, 25, 12, 1.0, 2.6, C.H, 1);
  oval(40, 42, 24, 12, C.E);
  oval(40, 43, 21, 10, C.D);
  const bob = i => Math.round(1.5 * wave(t, 12, i * 1.7));
  part(() => { oval(29, 41 + bob(0), 6, 4, C.V); oval(33, 38 + bob(0), 4, 3, C.V); }, C.v, 1);
  part(() => box(-8, -12, 9 - bob(1), 8, 8, 6, C.W, C.T, C.M), C.K, 1);
  part(() => oval(52, 42 + bob(2), 6, 3, C.O), C.N, 1);
  part(() => { rect(39, 44 + bob(3), 3, 4, C.T); oval(40, 44 + bob(3), 6, 3, C.N); }, C.K, 1);
  for (let i = 0; i < 3; i++) {
    const h = (t + i * 8) % 24, x = 27 + i * 12, y = 37 - h * 0.6;
    path([[x, y], [x + 2, y - 2], [x, y - 4]], h < 18 ? C.W : C.g, 2);
  }
  arc(40, 42, 25, 22, Math.PI, Math.PI * 2, C.g, 1);
  arc(40, 42, 25, 12, 0, Math.PI, C.W, 1);
  arc(40, 42, 22, 19, 3.45, 4.3, C.W, 2);
  arc(40, 42, 22, 19, 5.5, 6.0, C.G, 1);
  part(() => drum(40, 21, 5, 4, [C.D, C.D, C.E], C.M), C.K, 1);
  part(() => slab(ell(-4, -10, 6, 5, 14), 18, 2, C.M, C.D), C.K, 1);
  path([iso(-4, 18, -10), iso(-4, 18, -6)], C.E, 2);
  const [lx, ly] = iso(9, 18, -12);
  oval(lx, ly, 1, 1, t % 12 < 8 ? C.O : C.E);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_skillet_pan_iso;
},
function(){
const hopscotch_stone_iso = (() => {
  // 石けりの平たい石　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","A":"#8d8aa2","a":"#66637c","q":"#4c4a62","C":"#f4f6ff","S":"#d9dbe4","s":"#9ea1b4","d":"#767a90","H":"#ffffff","U":"#e4c9a0","Y":"#ffe45c"};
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

  const S = 0.848, MX = 40, MY = 39;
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
  const OX = 40, OY = 46;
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
  const h = t % 24, u = h / 24;
  part(() => box(-25, -13, -6, 50, 26, 6, C.A, C.a, C.q), C.K, 1);
  for (const [x, y] of [[-18, -7], [6, 8], [15, -9], [-8, 6], [20, 3]]) { const p = iso(x, y, 0); rect(p[0], p[1], 2, 1, C.a); }
  const sq = x0 => path([iso(x0, -10, 0), iso(x0 + 21, -10, 0), iso(x0 + 21, 10, 0), iso(x0, 10, 0), iso(x0, -10, 0)], C.C);
  sq(-22); sq(1);
  const x = t < 24 ? -12 + 24 * u : 12 - 24 * u;
  const z = 4 * u * (1 - u) * 28;
  const [gx, gy] = iso(x, 0, 0);
  oval(gx, gy, 9 - 4 * Math.sin(Math.PI * u), 4 - 2 * Math.sin(Math.PI * u), C.q);
  const squash = h < 3 ? 1 : 0;
  const by = gy - z - 1;
  part(() => {
    drum(gx, by, 9 + squash, 5 - squash, [C.S, C.s, C.d], 0);
    oval(gx, by - 5 + squash, 9 + squash, 5, ball(gx, by - 5, 12, 8, [C.s, C.S, C.S, C.H]));
  }, C.K, 1);
  px(gx + 3, by - 5, C.s); line(gx - 3, by - 4, gx + 1, by - 3, C.s);
  if (h < 9) {
    for (const k of [-1, 1]) {
      const [dx, dy] = [gx + k * (13 + h * 0.6), gy - 1 - h * 0.7];
      const r = 3.2 - h / 4;
      part(() => oval(dx, dy, r, r * 0.8, C.U), C.K, 1);
      rect(dx + k * 3, dy - 5, 2, 2, C.C);
    }
  }
  if (h > 2 && h < 12) {
    const k = t < 24 ? -1 : 1;
    line(gx + k * 12, by - 4, gx + k * 17, by - 2, C.W, 2);
  }
  star(t < 24 ? 61 : 19, 22, 4 * pulse(h, 8, 11, 13, 18), C.Y);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hopscotch_stone_iso;
},
function(){
const fountain_pen_cleaner_iso = (() => {
  // 万年筆の洗浄スポイト　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","B":"#3d8ee8","b":"#2457b0","q":"#173a80","H":"#93cbff","G":"#e8f6ff","g":"#a9cbe0","N":"#3c3660","n":"#6a63a0","E":"#221e40","M":"#d8dbe8","m":"#8b90a8","Y":"#f2c14e","y":"#b87f2b","L":"#ffe8a0","I":"#8fdcff","i":"#4fb0ea"};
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

  const S = 0.893, MX = 40, MY = 40;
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
  const s = pulse(t, 2, 8, 12, 20);
  const w = 8 + 3 * pulse(t, 8, 14, 18, 24);
  part(() => oval(65, 66, w, w / 2, C.I), C.i, 1);
  arc(65, 66, w - 3, w / 2 - 1.5, 0, Math.PI, C.W);
  const rx = 13 - s, ry = 12 - 2.5 * s;
  part(() => oval(17, 21, rx, ry, ball(17, 21, rx + 1, ry + 1, [C.q, C.b, C.B, C.B, C.H])), C.K, 1);
  oval(13, 16, 2, 1, C.W);
  part(() => line(26, 27, 36, 32, C.G, 7), C.K, 1);
  line(27, 29, 35, 33, t > 3 && t < 18 ? C.I : C.g, 2);
  line(27, 25, 35, 29, C.W);
  part(() => line(38, 33, 50, 39, C.N, 10), C.K, 1);
  line(37, 30, 50, 36, C.n, 2); line(37, 37, 48, 43, C.E, 3);
  part(() => line(35, 36, 39, 28, C.M, 3), C.K, 1);
  line(36, 36, 37, 33, C.m);
  part(() => { poly([[50, 34], [56, 37], [67, 52], [55, 43]], C.Y); poly([[55, 43], [67, 52], [50, 44], [48, 42]], C.y); }, C.K, 1);
  line(53, 37, 63, 48, C.L); line(55, 42, 65, 50, C.K); rect(55, 41, 2, 2, C.K);
  if (s > 0.3) part(() => path([[68, 53], [69, 55 + s], [69, 58]], C.I, 2), C.i, 1);
  if (t >= 7 && t < 22) {
    const y = 55 + ((t - 7) % 7);
    part(() => drum(65, y + 2, 1, 2, [C.I, C.I, C.i], C.W), C.i, 1);
  }
  star(70, 40, 4 * pulse(t, 13, 17, 19, 23), C.W);
  star(12, 46, 3 * pulse(t, 2, 6, 8, 12), C.I);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fountain_pen_cleaner_iso;
},
function(){
const folding_screen_wood_iso = (() => {
  // 格子の木製パーティション　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","B":"#a9672f","b":"#7c441f","q":"#56290f","H":"#d69852","h":"#eeb870","L":"#fff5cc","l":"#ffd97e","m":"#eeb35a","G":"#f2c14e"};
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  const OX = 43, OY = 57;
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
  const a = wave(t, 48), D = Math.round(16 + 3 * a), H = 40, Y = 9;
  const glow = (u, z) => {
    const g = Math.sin((u + z * 0.6) / 4 - t * Math.PI / 12);
    return g > 0.4 ? C.L : g > -0.4 ? C.l : C.m;
  };
  const panelL = (x0, y0, len) => {
    part(() => {
      box(x0, y0 - 3, 2, len, 3, H, C.h, C.B, C.b);
      face([[x0 + 2, y0, 6], [x0 + len - 2, y0, 6], [x0 + len - 2, y0, H - 2], [x0 + 2, y0, H - 2]], onLeft(y0, (u, z) => {
        const i = Math.floor(u - x0 - 2), j = Math.floor(z - 6);
        return i % 4 === 0 || j % 6 === 0 ? C.B : glow(u, z);
      }));
    }, C.K, 1);
    part(() => { box(x0, y0 - 3, -1, 2, 3, 3, C.B, C.b, C.q); box(x0 + len - 2, y0 - 3, -1, 2, 3, 3, C.B, C.b, C.q); }, C.K, 1);
  };
  panelL(-4, Y - D, 18);
  part(() => {
    box(-7, Y - D, 2, 3, D, H, C.h, C.b, C.b);
    face([[-4, Y - D + 2, 6], [-4, Y - 2, 6], [-4, Y - 2, H - 2], [-4, Y - D + 2, H - 2]], (sx, sy) => {
      const y = OX - 4 - sx, z = OY + (-4 + y) / 2 - sy;
      const i = Math.floor(y - (Y - D + 2)), j = Math.floor(z - 6);
      return i % 4 === 0 || j % 6 === 0 ? C.q : glow(y, z) === C.L ? C.l : C.m;
    });
  }, C.K, 1);
  panelL(-24, Y, 20);
  for (const [x, y] of [[-4, Y], [-4, Y - D]]) {
    for (const z of [10, 32]) { const p = iso(x, y, z); part(() => rect(p[0] - 1, p[1] - 2, 2, 5, C.G), C.K, 1); }
  }
  star(61, 12, 3 * pulse(t, 8, 14, 18, 26), C.L);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_screen_wood_iso;
},
function(){
const spectrometer_flame_iso = (() => {
  // 炎光光度計の実験　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","M":"#c9cddc","m":"#8489a3","D":"#4d4a66","E":"#2c2a44","B":"#4f8dff","b":"#2b52c9","L":"#bfe4ff","G":"#46d46a","g":"#1f9a52","l":"#d3ffc9","P":"#e04aa8","p":"#9a2384","q":"#ffc4ee","R":"#ff4d55","O":"#ff9a32","Y":"#ffe14d","T":"#dff3fb","t":"#a3cfe2","s":"#6ea4c8","J":"#a96b3a"};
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

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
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
  const OX = 40, OY = 46;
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
  const k = Math.floor(t / 12);
  const col = [[C.b, C.B, C.L], [C.g, C.G, C.l], [C.b, C.B, C.L], [C.p, C.P, C.q]][k];
  const f = [0, 2, 1, 3][t % 4], sway = Math.round(wave(t, 12));
  part(() => path([[27, 63], [34, 69], [42, 71], [50, 68]], C.J, 2), C.K, 1);
  part(() => drum(22, 61, 12, 4, [C.M, C.m, C.D], C.M), C.K, 1);
  oval(22, 56, 7, 3, C.m);
  part(() => drum(22, 56, 4, 18, [C.M, C.m, C.D], C.E), C.K, 1);
  part(() => drum(22, 52, 6, 5, [C.M, C.m, C.D], C.m), C.K, 1);
  oval(20, 50, 1, 1, C.E);
  part(() => poly([[19, 38], [15, 30], [17, 21], [22 + sway, 8 + f], [26, 17], [29, 23], [30, 30], [26, 38]], col[1]), col[0], 2);
  poly([[20, 38], [18, 32], [22 + sway, 21 + f], [27, 32], [25, 38]], col[2]);
  oval(22, 38, 4, 2, col[2]);
  part(() => { path([[42, 20], [27, 28]], C.M, 1); arc(23, 29, 3, 2, 0, 6.3, C.M, 1); }, C.K, 1);
  part(() => line(41, 20, 48, 17, C.D, 4), C.K, 1);
  for (let i = 0; i < 4; i++) {
    const q = ((t % 8) / 8 + i) / 4;
    rect(Math.round(31 + q * 14), Math.round(33 + q * 9), 2, 2, col[1]);
  }
  const rain = [C.R, C.O, C.Y, C.G, C.B];
  for (let i = 0; i < 5; i++) {
    const on = (t + 24 - i * 2) % 12 < 3;
    part(() => poly([[55, 49 + i], [61 + i * 2 + 2, 66 - i * 4], [63 + i * 2 + 2, 68 - i * 4], [55, 51 + i]], rain[i]), on ? C.W : C.K, 1);
  }
  const front = [[39, 55], [47, 40], [53, 59]];
  const back = front.map(q => [q[0] + 8, q[1] - 6]);
  part(() => {
    poly([front[1], back[1], back[2], front[2]], C.t);
    poly([front[0], front[1], back[1], back[0]], C.W);
    poly(front, C.T);
  }, C.K, 1);
  path([front[0], front[1], front[2], front[0]], C.s); line(front[1][0], front[1][1], back[1][0], back[1][1], C.s);
  line(46, 45, 42, 53, C.W, 2);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return spectrometer_flame_iso;
},
function(){
const label_printer_roll_iso = (() => {
  // ロール感熱ラベル機　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","B":"#eef0f7","b":"#c3c8da","d":"#9298b0","q":"#6c7290","D":"#4a4664","G":"#52d86a","g":"#2b8a4a","O":"#ff9a52","P":"#ffffff","p":"#d4d8ea","T":"#78c8d8","t":"#4a94a8"};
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

  const S = 0.827, MX = 39, MY = 30;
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
  const OX = 40, OY = 46;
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
  part(() => box(-20, -14, -2, 40, 30, 3, C.d, C.q, C.D), C.K, 1);
  part(() => box(-22, -16, 1, 44, 34, 18, C.B, C.b, C.d), C.K, 1);
  path([iso(-22, 18, 19), iso(22, 18, 19), iso(22, -16, 19)], C.P);
  face([[-15, -5, 19], [15, -5, 19], [15, 3, 19], [-15, 3, 19]], C.D);
  part(() => {
    face([[-11, -1, 19], [11, -1, 19], [11, -1, 44], [6, -1, 47], [-11, -1, 46]], onLeft(-1, (u, z) => {
      const ph = (Math.floor(z - 19) - t + 48) % 12;
      const i = Math.floor(u + 8);
      if (ph >= 4 && ph <= 9 && [0, 2, 3, 6, 8, 10, 11, 14, 16].includes(i)) return C.K;
      if (ph === 1 && i % 3 === 0 && u > -10 && u < 9) return C.d;
      return u > 7 ? C.p : C.P;
    }));
  }, C.K, 1);
  path([iso(-13, 3, 19), iso(13, 3, 19)], C.K);
  face([[-17, 18, 5], [3, 18, 5], [3, 18, 15], [-17, 18, 15]], C.t);
  face([[-16, 18, 6], [2, 18, 6], [2, 18, 14], [-16, 18, 14]], C.T);
  path([iso(-14, 18, 12), iso(-8, 18, 12)], C.W);
  for (let i = 0; i < 4; i++) face([[-13 + i * 4, 18, 7], [-11 + i * 4, 18, 7], [-11 + i * 4, 18, 9], [-13 + i * 4, 18, 9]], (t >> 2) % 4 === i ? C.W : C.g);
  part(() => slab(ell(13, 11, 2.6, 2.6, 10), 18, 1, t % 12 < 6 ? C.G : C.g, C.q), C.K, 1);
  part(() => { const [x, y] = iso(14, 11, 19); oval(x, y, 4, 2, C.O); }, C.K, 1);
  for (let i = 0; i < 4; i++) path([iso(22, -10 + i * 5, 6), iso(22, -10 + i * 5, 13)], C.q);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return label_printer_roll_iso;
},
function(){
const bike_repair_stand_iso = (() => {
  // 街角の自転車空気入れ柱　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","B":"#2f7fe0","b":"#1d4f9e","q":"#123466","H":"#86c2ff","M":"#d2d6e4","m":"#8a90a8","d":"#5c617c","D":"#3b3752","E":"#201e34","R":"#f0474e","Y":"#ffd24a"};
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

  const S = 0.827, MX = 37, MY = 41;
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
  const press = pulse(t, 2, 10, 13, 22), push = Math.round(7 * press);
  part(() => box(-22, -14, -5, 40, 30, 5, C.M, C.m, C.d), C.K, 1);
  for (const [x, y] of [[-18, -10], [14, -10], [-18, 12], [14, 12]]) { const p = iso(x, y, 0); rect(p[0], p[1], 2, 1, C.D); }
  const [px0, py0] = iso(-8, -2, 0);
  part(() => drum(px0, py0, 5, 6, [C.M, C.m, C.d], C.M), C.K, 1);
  part(() => drum(px0, py0 - 5, 4, 34, [C.H, C.B, C.b], C.M), C.K, 1);
  part(() => drum(px0, py0 - 24, 5, 3, [C.M, C.m, C.d], C.M), C.K, 1);
  part(() => slab(ell(-7, 41, 9, 9, 24), 2, 4, C.M, C.d), C.K, 1);
  face(ell(-7, 41, 7, 7, 24).map(q => [q[0], 2, q[1]]), C.W);
  const na = Math.PI * (1.15 - 1.0 * press) - 0.1 * wave(t, 6) * press;
  path([iso(-7, 2, 41), iso(-7 + Math.cos(na) * 5, 2, 41 + Math.sin(na) * 5)], C.R);
  path([iso(-7 + 4, 2, 41 + 4), iso(-7 + 5, 2, 41 + 3)], C.R, 2);
  const c = iso(-7, 2, 41); rect(c[0] - 1, c[1] - 1, 2, 2, C.K);
  const [qx, qy] = iso(8, 2, 0);
  part(() => rect(qx - 1, qy - 34 + push, 3, 16 - push, C.M), C.K, 1);
  part(() => box(3, 0, 34 - push, 14, 4, 3, C.d, C.D, C.E), C.K, 1);
  part(() => drum(qx, qy, 4, 20, [C.M, C.m, C.d], C.M), C.K, 1);
  part(() => { drum(qx, qy - 16, 5, 3, [C.H, C.B, C.b], C.H); box(3, -1, 0, 11, 7, 3, C.B, C.b, C.q); }, C.K, 1);
  part(() => path([[qx + 4, qy - 3], [qx + 12, qy - 1], [qx + 15, qy - 10], [qx + 12, qy - 18], [qx + 9 + press, qy - 22], [qx + 12, qy - 28]], C.D, 2), C.W, 1);
  part(() => rect(qx + 10, qy - 33, 5, 5, C.Y), C.K, 1);
  for (let i = 0; i <= 7; i++) {
    const q = i / 7, sw = wave(t, 24) * q * 1.5;
    part(() => rect(Math.round(px0 - 3 - 11 * q + sw), Math.round(py0 - 23 + 10 * q), 2, 2, C.M), C.K, 1);
  }
  const sw = Math.round(1.5 * wave(t, 24));
  const wx = px0 - 16 + sw, wy = py0 - 10;
  part(() => { line(wx, wy, wx - 2, wy + 9, C.M, 3); oval(wx - 3, wy + 11, 3, 3, C.M); }, C.K, 1);
  rect(wx - 4, wy + 12, 2, 3, C.D);
  part(() => line(wx + 4, wy + 1, wx + 5, wy + 11, C.R, 3), C.K, 1);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bike_repair_stand_iso;
},
function(){
const tea_plantation_mist_iso = (() => {
  // 朝霧の段々茶畑　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","N":"#8ad454","G":"#58b84a","g":"#2f8a3c","q":"#1d5c30","F":"#8fbf8a","f":"#6ea37c","J":"#a4724c","j":"#7a4e32","d":"#56341f","s":"#d9b47c","M":"#f8fbff","m":"#cfe2ea","R":"#ff5f72","r":"#ffa07a","Y":"#fff0a8"};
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

  const S = 0.563, MX = 40, MY = 31;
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
  const OX = 40, OY = 41;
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
  part(() => box(-29, -29, -13, 58, 58, 13, C.s, C.J, C.j), C.K, 1);
  face([[-29, 29, -13], [29, 29, -13], [29, 29, -9], [-29, 29, -9]], C.j);
  face([[29, -29, -13], [29, 29, -13], [29, 29, -9], [29, -29, -9]], C.d);
  face([[-29, 29, -3], [29, 29, -3], [29, 29, 0], [-29, 29, 0]], C.g);
  face([[29, -29, -3], [29, 29, -3], [29, 29, 0], [29, -29, 0]], C.q);
  part(() => { box(-29, -29, 0, 58, 16, 13, C.F, C.f, C.g); box(-29, -29, 13, 30, 10, 7, C.F, C.f, C.g); }, C.q, 1);
  for (let x = -24; x < 28; x += 8) path([iso(x, -29, 13), iso(x, -13, 13), iso(x, -13, 0)], C.g);
  for (let row = 0; row < 5; row++) {
    const y = -12 + row * 8.5;
    part(() => {
      for (let x = -27; x <= 25; x += 4) {
        const [bx, by] = iso(x, y + 2, 2 + (row === 0 ? 2 : 0));
        oval(bx, by - 1, 4, 3, ball(bx, by - 1, 5, 4, [C.q, C.g, C.G, C.N]));
      }
    }, C.q, 1);
  }
  const [sx, sy] = iso(-24, -24, 30);
  part(() => oval(sx, sy, 8, 8, ball(sx, sy, 9, 9, [C.R, C.R, C.r, C.r, C.Y])), C.r, 1);
  for (const [y, z, dir, ph] of [[-9, 11, 1, 0], [18, 10, -1, 24]]) {
    const off = ((dir * t + ph + 96) % 48) / 48 * Math.PI * 2;
    for (let i = 0; i < 2; i++) {
      const x = -12 + i * 25 + 8 * Math.sin(off + i * 2.1);
      const len = 14 + 3 * Math.cos(off + i);
      const [mx, my] = iso(x, y, z);
      oval(mx, my, len, 3, (a, b) => (a + b) % 2 ? C.M : 0);
      part(() => { line(mx - len * 0.7, my, mx + len * 0.7, my, C.M, 3); line(mx - len * 0.2, my - 2, mx + len * 0.5, my - 2, C.M, 2); }, C.m, 1);
    }
  }
  const by = Math.round(wave(t, 48));
  path([[18, 14 + by], [20, 12 + by], [22, 14 + by], [24, 12 + by], [26, 14 + by]], C.K);
  star(65, 20, 2 * pulse(t, 20, 26, 30, 38), C.Y, 0);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return tea_plantation_mist_iso;
}
]);
