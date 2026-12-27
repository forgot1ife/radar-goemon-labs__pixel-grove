window.pixelBatch("6011-iso",[
function(){
const magnetic_rail_floor_iso = (() => {
  // 磁石で吸着する鉄床　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","M":"#b9bfd2","m":"#8188a3","d":"#5c6280","D":"#3e4260","H":"#e8ecf8","R":"#ea4450","r":"#a51f3c","B":"#3f82ee","b":"#22499f","C":"#7fe8ff","c":"#35a9e6","k":"#1c6cb8","Y":"#ffe45c"};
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

  const S = 0.77, MX = 40, MY = 47;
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
  part(() => box(-27, -15, -14, 54, 30, 14, C.M, C.m, C.d), C.K, 1);
  face([[-27, 15, -14], [27, 15, -14], [27, 15, -11], [-27, 15, -11]], C.D);
  face([[27, -15, -14], [27, 15, -14], [27, 15, -11], [27, -15, -11]], C.D);
  path([iso(-27, 15, 0), iso(27, 15, 0), iso(27, -15, 0)], C.H);
  part(() => box(-22, -9, 0, 19, 18, 2, C.R, C.r, C.r), C.K, 1);
  part(() => box(3, -9, 0, 19, 18, 2, C.B, C.b, C.b), C.K, 1);
  path([iso(-19, -6, 2), iso(-8, -6, 2)], C.H); path([iso(6, -6, 2), iso(17, -6, 2)], C.H);
  face([[-22, 15, -9], [-4, 15, -9], [-4, 15, -4], [-22, 15, -4]], C.R);
  face([[4, 15, -9], [22, 15, -9], [22, 15, -4], [4, 15, -4]], C.B);
  for (const x of [-25, 0, 24]) { const p = iso(x, 15, -5); rect(p[0], p[1], 2, 2, C.H); }
  for (const y of [-11, 0, 10]) { const p = iso(27, y, -5); rect(p[0], p[1], 2, 2, C.M); }
  for (let i = 0; i < 2; i++) {
    const q = ((t + i * 12) % 24) / 24, big = Math.sin(q * Math.PI);
    const x = -19 + q * 38;
    part(() => {
      const p = [];
      for (let j = 0; j <= 16; j++) {
        const a = Math.PI * j / 16;
        p.push(iso(x, Math.cos(a) * (8 + 3 * big), 2 + Math.sin(a) * (7 + 11 * big)));
      }
      path(p, C.C, 2);
    }, C.k, 1);
  }
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (1 - (i + (t % 8) / 8) / 11);
    const [x, y] = iso(Math.cos(a) * 24, 0, 2 + Math.sin(a) * 27);
    rect(x, y, 2, 2, i % 2 ? C.C : C.c);
  }
  star(12, 24, 4 * pulse(t % 24, 2, 5, 7, 12), C.Y);
  star(67, 25, 4 * pulse(t % 24, 12, 15, 17, 22), C.Y);
  star(52, 16, 3 * pulse(t, 30, 33, 35, 40), C.W);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return magnetic_rail_floor_iso;
},
function(){
const quilted_vest_iso = (() => {
  // 中綿のキルティングベスト　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","G":"#2f7a56","g":"#1d5542","H":"#4f9c6c","d":"#153f36","q":"#0c2a26","Y":"#f2c14e","y":"#a9742a","J":"#fff2b0"};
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

  const S = 0.882, MX = 42, MY = 43.5;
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
  const OX = 42, OY = 42;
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
  const sw = Math.round(2 * wave(t, 48)), Y = 4;
  const shape = [[-14, 26], [-7, 27], [0, 10], [7, 27], [14, 26], [17, 23], [15, 9], [22, 2], [21 + sw, -24], [11 + sw, -27], [sw / 2, -24], [-11 + sw, -27], [-21 + sw, -24], [-22, 2], [-15, 9], [-17, 23]];
  part(() => slab(shape, Y, 8, onLeft(Y, (u, v) => {
    const a = Math.floor(u + v + 200) % 9, b = Math.floor(u - v + 200) % 9;
    if (a === 0 || b === 0) return C.g;
    if (a === 1) return C.H;
    return u < -12 ? C.H : u > 13 ? C.g : C.G;
  }), (x, y) => x > 46 ? C.q : C.d), C.K, 1);
  const on = q => iso(q[0], Y, q[1]);
  path(shape.concat([shape[0]]).map(on), C.d);
  part(() => { poly([[-12, 25], [-7, 26], [-1, 11], [-7, 12]].map(on), C.d); poly([[7, 26], [12, 25], [7, 12], [1, 11]].map(on), C.d); }, C.K, 1);
  path([[-19 + sw, -20], [-10 + sw, -23], [-1 + sw / 2, -20]].map(on), C.d, 2);
  path([[2 + sw / 2, -20], [11 + sw, -23], [19 + sw, -20]].map(on), C.d, 2);
  path([[0, 10], [sw / 2, -23]].map(on), C.d, 3);
  path([[-17, -10], [-8, -13]].map(on), C.d, 2); path([[17, -10], [8, -13]].map(on), C.d, 2);
  for (let i = 0; i < 4; i++) {
    const [x, y] = on([sw * i / 8, 7 - i * 8]);
    part(() => oval(x, y, 2, 2, C.Y), C.K, 1);
    px(x + 1, y + 1, C.y); px(x - 1, y - 1, C.J);
  }
  const k = Math.floor(t / 12);
  const [gx, gy] = on([1, 8 - k * 8]);
  star(gx + 1, gy - 1, 5 * pulse(t % 12, 0, 4, 5, 10), C.J);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return quilted_vest_iso;
},
function(){
const matcha_tonic_iso = (() => {
  // 抹茶トニックの二層杯　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","G":"#e9f8ff","g":"#b4d8ea","e":"#7fb0c8","A":"#c4f0ea","a":"#8fd4d8","q":"#62b4bc","M":"#6dbb3c","m":"#458a2c","n":"#2f6a1e","L":"#a9dc5c","S":"#ff6b6b","s":"#c23a54","c":"#c8a070","J":"#e0c090","Y":"#ffe45c"};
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

  const S = 0.882, MX = 44.5, MY = 42.5;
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
  part(() => drum(40, 68, 21, 3, [C.J, C.c, C.c], C.J), C.K, 1);
  part(() => line(48, 8, 42, 30, C.S, 3), C.K, 1);
  const edge = x => 35 + Math.round(1.5 * Math.sin(x / 4 + t * Math.PI / 12));
  const liquid = (x, y) => {
    const u = (x - 40) / 18, b = edge(x) + Math.round((1 - u * u) * 3);
    if (y < 16) return u < -0.5 ? C.G : C.g;
    if (y < b - 3) return u < -0.4 ? C.L : u < 0.5 ? C.M : C.m;
    if (y < b) return u < 0.5 ? C.m : C.n;
    if (y < b + 3) return (x + y) % 2 ? C.L : C.A;
    return u < -0.4 ? C.A : u < 0.5 ? C.a : C.q;
  };
  part(() => {
    const p = [];
    for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; p.push([40 + Math.cos(a) * 15, 60 + Math.sin(a) * 7.5]); }
    p.push([22, 15], [58, 15]);
    poly(p, liquid);
    oval(40, 15, 18, 9, C.g);
  }, C.K, 1);
  oval(40, 17, 16, 7.5, C.m);
  oval(39, 18, 13, 6, C.M);
  part(() => box(-23, -17, 3, 7, 7, 5, C.W, C.G, C.g), C.e, 1);
  part(() => box(-18, -25, 3, 6, 6, 5, C.W, C.G, C.g), C.e, 1);
  const bx = [31, 46, 36, 49, 29, 42];
  for (let i = 0; i < 6; i++) {
    const y = 61 - (t + i * 4) % 24;
    if (y > edge(bx[i]) + 6) part(() => rect(bx[i], Math.round(y), 2, 2, C.W), C.q, 1);
  }
  line(25, 20, 28, 57, C.W, 2); line(55, 22, 53, 52, C.g);
  arc(40, 60, 13, 6, 0.3, 2.8, C.g);
  arc(40, 15, 18, 9, 0, 6.3, C.G, 1);
  arc(40, 15, 18, 9, 0.4, 2.4, C.W, 1);
  part(() => line(48, 8, 45, 19, C.S, 3), C.K, 1);
  line(47, 10, 49, 11, C.W, 2);
  star(66, 28, 4 * pulse(t, 4, 9, 11, 16), C.Y);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return matcha_tonic_iso;
},
function(){
const wooden_marionette_bird_iso = (() => {
  // 糸操りの木彫り鳥　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","J":"#b87a40","j":"#7d4a26","q":"#56301a","t":"#d69a58","B":"#3f8fe0","b":"#2459a8","n":"#163a74","H":"#8cc8ff","T":"#f6dfae","U":"#d6ae72","O":"#ff9a32","o":"#c4641a","S":"#9a94ac"};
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

  const S = 0.817, MX = 39.5, MY = 30.5;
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
  const tilt = Math.round(3 * wave(t, 24)), f = wave(t, 12), b = Math.round(1.5 * wave(t, 24, 1.2));
  const hx = Math.round(1.4 * wave(t, 24, 2.4));
  part(() => poly([[37, 42 + b], [44, 30 + b - 8 * f], [56, 28 + b - 9 * f], [48, 44 + b]], C.b), C.K, 1);
  part(() => { poly([[26, 41 + b], [12, 39 + b], [10, 43 + b], [24, 48 + b]], C.b); poly([[24, 46 + b], [10, 45 + b], [13, 50 + b], [27, 50 + b]], C.n); }, C.K, 1);
  part(() => oval(36, 47 + b, 13, 11, ball(36, 45 + b, 15, 13, [C.n, C.b, C.B, C.B, C.H])), C.K, 1);
  oval(40, 51 + b, 7, 5, ball(39, 49 + b, 9, 7, [C.U, C.T, C.T]));
  part(() => oval(48 + hx, 36 + b, 9, 9, ball(48 + hx, 36 + b, 10, 10, [C.n, C.b, C.B, C.B, C.H])), C.K, 1);
  part(() => { poly([[53 + hx, 36 + b], [64 + hx, 43 + b + hx], [54 + hx, 40 + b]], C.O); poly([[54 + hx, 40 + b], [64 + hx, 43 + b + hx], [53 + hx, 43 + b]], C.o); }, C.K, 1);
  rect(51 + hx, 33 + b, 3, 4, C.K); px(51 + hx, 33 + b, C.W);
  oval(48 + hx, 41 + b, 2, 1, C.O);
  part(() => poly([[36, 43 + b], [28, 39 + b - 9 * f], [13, 34 + b - 11 * f], [21, 46 + b - 5 * f], [37, 51 + b]], C.H), C.K, 1);
  path([[34, 47 + b], [25, 43 + b - 6 * f], [17, 37 + b - 9 * f]], C.B, 2);
  const dx = Math.round(f);
  for (const [lx, ly] of [[31, 57], [42, 60]]) {
    part(() => { line(lx, ly + b, lx + dx, ly + 6 + b, C.O, 2); poly([[lx + dx, ly + 6 + b], [lx + dx + 6, ly + 9 + b], [lx + dx, ly + 8 + b]], C.O); }, C.K, 1);
  }
  const strings = [[iso(-25, 0, 29 - tilt), [14, 34 + b - 11 * f]], [iso(25, 0, 29 + tilt), [55, 29 + b - 9 * f]], [iso(0, -14, 29), [49 + hx, 28 + b]], [iso(0, 14, 29), [28, 40 + b]]];
  for (const [a, c] of strings) { line(a[0], a[1], c[0], c[1], C.S); oval(c[0], c[1], 1, 1, C.j); }
  part(() => box(-3, -16, 28, 5, 32, 4, C.J, C.j, C.q), C.K, 1);
  part(() => {
    face([[-27, 3, 28 - tilt], [27, 3, 28 + tilt], [27, 3, 32 + tilt], [-27, 3, 32 - tilt]], C.j);
    face([[27, -2, 28 + tilt], [27, 3, 28 + tilt], [27, 3, 32 + tilt], [27, -2, 32 + tilt]], C.q);
    face([[-27, -2, 32 - tilt], [27, -2, 32 + tilt], [27, 3, 32 + tilt], [-27, 3, 32 - tilt]], C.J);
  }, C.K, 1);
  path([iso(-25, 3, 32 - tilt), iso(25, 3, 32 + tilt)], C.t);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_marionette_bird_iso;
},
function(){
const archery_compound_bow_iso = (() => {
  // 洋弓アーチェリーの的射ち　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","R":"#4a4560","r":"#78718f","q":"#2c2840","M":"#d6d9e8","m":"#8b90a8","S":"#f4f4ff","J":"#c98b4a","j":"#8a5628","E":"#e84a55","e":"#94202e","B":"#3f82ee","Y":"#ffd83d","O":"#ff9a32","G":"#6fbc4c","g":"#3f8a34","d":"#7a4e32","D":"#56341f"};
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

  const S = 0.736, MX = 39, MY = 39;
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
  const d = t < 20 ? Math.min(1, t / 14) : 0;
  part(() => box(-13, -30, -13, 24, 62, 4, C.G, C.d, C.D), C.K, 1);
  path([iso(-13, 32, -9), iso(11, 32, -9), iso(11, -30, -9)], C.g);
  const Y = -24;
  part(() => { path([iso(-8, Y - 2, 14), iso(-12, Y - 2, -9)], C.J, 2); path([iso(8, Y - 2, 14), iso(12, Y - 2, -9)], C.j, 2); }, C.K, 1);
  part(() => slab(ell(0, 17, 14, 16, 28), Y, 5, onLeft(Y, (u, v) => {
    const q = Math.hypot(u / 14, (v - 17) / 16);
    return q > 0.82 ? C.S : q > 0.64 ? C.R : q > 0.45 ? C.B : q > 0.24 ? C.E : C.Y;
  }), (x, y) => y < 26 ? C.M : C.m), C.K, 1);
  const A = (y, z) => iso(0, y, z);
  const bend = 2 * d;
  const nock = 22 + 9 * d;
  part(() => path([A(21 + bend, 34), A(16, 28), A(15, 19), A(19, 15), A(19, 9), A(15, 5), A(16, -3), A(21 + bend, -8)], C.r, 3), C.K, 1);
  path([A(20 + bend, 33), A(16, 28), A(15, 20)], C.M);
  part(() => path([A(19, 16), A(19, 8)], C.R, 4), C.K, 1);
  path([A(22 + bend, 35), A(nock, 12), A(22 + bend, -9)], C.q);
  for (const z of [35, -9]) {
    const [x, y] = A(21 + bend, z);
    const a = d * 2.4 + (t > 20 && t < 26 ? wave(t, 4) : 0);
    part(() => oval(x, y, 3, 3, C.M), C.K, 1);
    line(x, y, x + Math.cos(a) * 3, y + Math.sin(a) * 3, C.K);
    px(x, y, C.E);
  }
  let tail = null;
  if (t < 20) tail = nock;
  else if (t < 24) tail = 22 - (t - 20) * 7.5;
  else if (t < 40) tail = -8;
  else if (t >= 42) tail = 22;
  if (tail !== null) {
    const wob = t >= 24 && t < 32 ? 2 * wave(t, 4) * (32 - t) / 8 : 0;
    const tip = t >= 24 && t < 40 ? Y : tail - 20;
    part(() => path([A(tail, 12 + wob), A(tip, 12)], C.J, 2), C.K, 1);
    part(() => { poly([A(tail + 2, 12 + wob), A(tail + 3, 17 + wob), A(tail - 3, 16 + wob), A(tail - 6, 12 + wob)], C.E); poly([A(tail + 2, 11 + wob), A(tail + 3, 7 + wob), A(tail - 3, 8 + wob), A(tail - 6, 11 + wob)], C.e); }, C.K, 1);
    if (t < 24 || t >= 42) { const [x, y] = A(tip, 12); part(() => poly([[x, y - 3], [x + 4, y - 2], [x + 1, y + 2]], C.M), C.K, 1); }
  }
  if (t >= 21 && t < 25) { path([A(20, 19), A(10, 19)], C.S); path([A(20, 5), A(10, 5)], C.S); }
  const [hx, hy] = iso(0, Y, 17);
  star(hx + 9, hy - 11, 4 * pulse(t, 23, 26, 28, 34), C.Y);
  star(hx - 11, hy - 8, 4 * pulse(t, 25, 28, 30, 36), C.W);
  star(hx + 10, hy + 9, 3 * pulse(t, 27, 30, 32, 38), C.O);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return archery_compound_bow_iso;
},
function(){
const stained_glass_sun_iso = (() => {
  // 太陽のステンドグラス飾り　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","Y":"#ffd93b","y":"#fff29a","O":"#ff8f2a","o":"#ffb847","R":"#e85a24","G":"#d99a2b","g":"#8f5d1c","q":"#633c0c","H":"#ffe58a"};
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
  const OX = 43, OY = 40;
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
  const tau = Math.PI * 2, beam = t / 48 * tau, Y = 4;
  const near = a => Math.abs(((a - beam) % tau + tau * 1.5) % tau - Math.PI);
  const reach = a => {
    const seg = a / tau * 12, f = seg - Math.floor(seg);
    return 18 + 9 * (1 - Math.abs(f - 0.5) * 2);
  };
  const shape = [];
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * tau, r = reach(a);
    shape.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const ring = iso(0, Y - 3, 30);
  part(() => arc(ring[0], ring[1], 3, 3, 0, tau, C.G, 2), C.K, 1);
  part(() => slab(shape, Y, 6, onLeft(Y, (u, v) => {
    const r = Math.hypot(u, v), a = (Math.atan2(v, u) + tau) % tau;
    const seg = a / tau * 12, f = seg - Math.floor(seg);
    const lit = near(a - Math.PI) < 0.6;
    if (r > 14) {
      if (r > reach(a) - 2 || r < 16 || f < 0.1) return C.G;
      const odd = Math.floor(seg) % 2;
      return lit ? (odd ? C.o : C.y) : (odd ? C.R : C.O);
    }
    if (r > 12) return C.G;
    const s6 = a / tau * 6 + r / 14, k = s6 - Math.floor(s6);
    if (r < 5.5 && r > 4) return C.G;
    if (r <= 4) return lit || r < 2 ? C.y : C.o;
    if (k < 0.12) return C.G;
    return lit ? C.y : Math.floor(s6) % 2 ? C.o : C.Y;
  }), (x, y) => y < 34 ? C.G : x > 46 ? C.q : C.g), C.K, 1);
  path([iso(-9, Y, 6), iso(-6, Y, 9), iso(-1, Y, 11)], C.H);
  const g = iso(Math.cos(beam) * 19, Y, Math.sin(beam) * 19);
  star(g[0], g[1], 4, C.W, C.g);
  star(12, 16, 4 * pulse(t, 6, 12, 14, 20), C.y);
  star(66, 62, 4 * pulse(t, 28, 34, 36, 42), C.y);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stained_glass_sun_iso;
},
function(){
const kalimba_thumb_piano_iso = (() => {
  // 椰子殻の丸カリンバ　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","J":"#b9743a","j":"#7a4222","d":"#4a2618","q":"#2c140c","H":"#dc9d58","h":"#f4c583","M":"#d8dcea","m":"#8d93ad","n":"#5c617c","L":"#fff0b0","Y":"#ffd24a"};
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
  const OX = 40, OY = 36;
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
  part(() => {
    oval(40, 48, 30, 18, (x, y) => x < 28 ? C.J : x < 50 ? C.j : C.d);
    for (let x = 10; x <= 70; x++) line(x, 40, x, 40 + 8 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 30) ** 2)), x < 28 ? C.J : x < 50 ? C.j : C.d);
  }, C.K, 1);
  arc(40, 50, 27, 13, 0.5, 2.2, C.H);
  part(() => oval(40, 40, 30, 17, C.j), C.K, 1);
  oval(40, 40, 27, 15, ball(40, 40, 36, 24, [C.J, C.J, C.H, C.H, C.h]));
  arc(40, 40, 21, 11, 0.4, 2.4, C.J); arc(40, 40, 15, 7, 0.5, 2.6, C.J);
  const hole = iso(8, 15, 4);
  part(() => oval(hole[0], hole[1], 6, 3, C.q), C.j, 1);
  part(() => box(-17, -11, 3, 34, 3, 3, C.M, C.m, C.n), C.K, 1);
  const order = [4, 3, 5, 2, 6, 1, 7, 4];
  const on = order[Math.floor(t / 6)], age = t % 6;
  const len = [13, 16, 19, 22, 25, 22, 19, 16, 13];
  let tip = [40, 40];
  for (let i = 0; i < 9; i++) {
    const x = -16 + i * 4;
    let end = -12 + len[i], z = 6;
    if (i === on) { end += age < 2 ? 2 : age < 4 ? -1 : 0; z = age < 2 ? 5 : age < 4 ? 8 : 6; tip = iso(x + 1, end, z); }
    const hot = i === on && age < 4;
    part(() => box(x, -13, z - 1, 2, end + 13, 2, hot ? C.L : C.M, C.m, C.n), C.K, 1);
  }
  part(() => box(-17, -4, 6, 34, 3, 2, C.M, C.m, C.n), C.K, 1);
  const r = 3 + age * 1.8;
  arc(tip[0], tip[1], r, r / 2, 0, 6.3, age < 3 ? C.L : C.Y, age < 3 ? 2 : 1);
  if (age < 4) star(tip[0], tip[1] - 3, 3 - age / 2, C.W);
  star(66, 18, 4 * pulse(t, 2, 6, 8, 14), C.Y);
  star(14, 62, 4 * pulse(t, 26, 30, 32, 38), C.Y);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kalimba_thumb_piano_iso;
},
function(){
const raw_amethyst_cluster_iso = (() => {
  // 紫水晶の群晶原石　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","A":"#c69aff","B":"#9a5ce0","C":"#6c34b4","D":"#46207c","H":"#ecdcff","R":"#a8949e","r":"#7d6a7c","q":"#54445a","s":"#c8b8bc"};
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

  const S = 0.918, MX = 40.5, MY = 43;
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
  const top = [[-31, 40 + 12], [-18, 44], [2, 42], [18, 45], [30, 54], [20, 66], [-2, 72], [-22, 66]].map(q => [q[0] + 40, q[1]]);
  part(() => {
    poly([top[0], top[7], [top[7][0], top[7][1] + 7], [top[0][0] + 2, top[0][1] + 7]], C.r);
    poly([top[7], top[6], [top[6][0], top[6][1] + 6], [top[7][0], top[7][1] + 7]], C.r);
    poly([top[6], top[5], [top[5][0], top[5][1] + 7], [top[6][0], top[6][1] + 6]], C.q);
    poly([top[5], top[4], [top[4][0] - 1, top[4][1] + 7], [top[5][0], top[5][1] + 7]], C.q);
    poly(top, C.R);
  }, C.K, 1);
  path([[14, 54], [24, 52], [30, 56]], C.s); path([[52, 62], [60, 56], [66, 56]], C.s); path([[30, 66], [40, 63]], C.r);
  const gem = (bx, by, dx, len, w) => {
    const tipx = bx + dx, tipy = by - len;
    const k = (len - w) / len;
    const sx = bx + dx * k, sy = by - len * k;
    part(() => {
      poly([[bx - w, by - 2], [sx - w, sy - 1], [sx - w * 0.2, sy + 3], [bx - w * 0.2, by + 2]], C.B);
      poly([[bx - w * 0.2, by + 2], [sx - w * 0.2, sy + 3], [sx + w, sy - 1], [bx + w, by - 2]], C.C);
      poly([[sx - w, sy - 1], [tipx, tipy], [sx - w * 0.2, sy + 3]], C.A);
      poly([[sx - w * 0.2, sy + 3], [tipx, tipy], [sx + w, sy - 1]], C.B);
      poly([[sx - w, sy - 1], [tipx, tipy], [sx + w, sy - 1], [sx + w * 0.2, sy - 4]], C.D);
      poly([[sx - w, sy - 1], [tipx, tipy], [sx + w * 0.2, sy - 4]], C.A);
    }, C.K, 1);
    line(bx - w * 0.2, by + 1, sx - w * 0.2, sy + 3, C.A);
    line(bx - w + 2, by - 4, sx - w + 2, sy + 2, C.H);
  };
  gem(27, 55, -13, 22, 4);
  gem(55, 55, 13, 23, 4);
  gem(33, 53, -7, 34, 5);
  gem(49, 54, 8, 31, 5);
  gem(41, 56, 1, 45, 6);
  gem(20, 60, -10, 11, 3);
  gem(61, 59, 10, 12, 3);
  gem(34, 64, -4, 14, 4);
  gem(50, 65, 6, 11, 3);
  const spots = [[41, 14], [18, 37], [56, 27], [27, 22], [66, 35], [33, 52]];
  const k = Math.floor(t / 8);
  star(spots[k][0], spots[k][1], 6 * pulse(t % 8, 0, 3, 4, 8), C.W, C.D);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return raw_amethyst_cluster_iso;
},
function(){
const wooden_butter_dish_iso = (() => {
  // 木ぶたバターケース　12fps・48コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","C":"#f7f7ff","c":"#cfd4e8","d":"#9aa0bc","J":"#bb7a3e","j":"#8a4f27","q":"#5e3216","H":"#e0a562","h":"#f6c988","Y":"#ffd64a","y":"#eaa928","o":"#c08818","L":"#fff0a0"};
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

  const S = 0.827, MX = 40, MY = 40.5;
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
  const lift = Math.round(11 * pulse(t, 4, 16, 30, 44));
  part(() => box(-24, -15, -5, 48, 30, 5, C.C, C.c, C.d), C.K, 1);
  face([[-21, -12, 0], [21, -12, 0], [21, 12, 0], [-21, 12, 0]], C.c);
  face([[-19, -10, 0], [21, -10, 0], [21, 12, 0], [-19, 12, 0]], C.C);
  path([iso(-24, 15, 0), iso(24, 15, 0), iso(24, -15, 0)], C.W);
  part(() => box(-15, -7, 0, 30, 15, 11, C.L, C.Y, C.y), C.o, 1);
  path([iso(-10, 0, 11), iso(-4, -2, 11), iso(4, 1, 11), iso(10, -1, 11)], C.Y);
  part(() => box(-19, -11, 2 + lift, 38, 23, 14, C.h, C.J, C.j), C.K, 1);
  face([[-19, 12, 2 + lift], [19, 12, 2 + lift], [19, 12, 5 + lift], [-19, 12, 5 + lift]], C.j);
  face([[19, -11, 2 + lift], [19, 12, 2 + lift], [19, 12, 5 + lift], [19, -11, 5 + lift]], C.q);
  path([iso(-19, 12, 16 + lift), iso(19, 12, 16 + lift), iso(19, -11, 16 + lift)], C.H);
  path([iso(-16, 12, 11 + lift), iso(-6, 12, 12 + lift), iso(3, 12, 10 + lift), iso(16, 12, 11 + lift)], C.j);
  path([iso(-14, -6, 16 + lift), iso(0, -5, 16 + lift), iso(14, -7, 16 + lift)], C.H);
  path([iso(-12, 5, 16 + lift), iso(2, 6, 16 + lift), iso(15, 4, 16 + lift)], C.H);
  part(() => box(-5, -3, 16 + lift, 10, 6, 4, C.h, C.H, C.J), C.K, 1);
  if (lift > 6) { const p = iso(-4, 8, 5); star(p[0], p[1], 5 * pulse(t, 17, 22, 25, 30), C.W, C.y); }
  star(67, 17, 4 * pulse(t, 24, 29, 31, 38), C.L);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wooden_butter_dish_iso;
},
function(){
const prism_beam_split_iso = (() => {
  // 七色に分かれるプリズム光　12fps・24コマ
  const N = 80;
  const PAL = {"K":"#251728","W":"#fffefd","R":"#ff4a55","O":"#ff9530","Y":"#ffe13b","G":"#4ed35f","B":"#38b8f5","I":"#4a62e8","V":"#a550e0","A":"#3c3858","a":"#2a2742","q":"#1c1a30","T":"#dff6ff","t":"#a5d6ee","s":"#6ea4c8","P":"#ffe9f4"};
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

  const S = 0.705, MX = 40, MY = 46;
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
  part(() => box(-27, -19, -8, 54, 38, 6, C.A, C.a, C.q), C.K, 1);
  const rain = [C.R, C.O, C.Y, C.G, C.B, C.I, C.V];
  for (let i = 0; i < 7; i++) {
    const y0 = -5 + i * 1.4, y1 = -18 + i * 5.1;
    face([[0, y0, -2], [27, y1, -2], [27, y1 + 5.1, -2], [0, y0 + 1.6, -2]], (sx, sy) => {
      const u = sx - OX, v = (sy - OY - 2) * 2;
      return (Math.floor((u + v) / 2 + i * 3 - t + 96)) % 12 < 2 ? C.W : rain[i];
    });
  }
  part(() => path([iso(-27, 2, -1), iso(-15, 1, -1)], C.W, 3), C.s, 1);
  for (let i = 0; i < 3; i++) {
    const q = ((t + i * 8) % 24) / 24;
    const p = iso(-27 + q * 12, 2 - q, -1);
    rect(p[0], p[1] - 1, 3, 2, C.t);
  }
  const Y0 = -9, Y1 = 8;
  const L = [-20, -2], R = [0, -2], T = [-10, 22];
  const tri = y => [[L[0], y, L[1]], [R[0], y, R[1]], [T[0], y, T[1]]];
  part(() => {
    face([[R[0], Y0, R[1]], [R[0], Y1, R[1]], [T[0], Y1, T[1]], [T[0], Y0, T[1]]], C.t);
    face(tri(Y1), C.T);
  }, C.K, 1);
  path([iso(T[0], Y1, T[1]), iso(-10, Y1, 6), iso(L[0], Y1, L[1])], C.s);
  path([iso(-10, Y1, 6), iso(R[0], Y1, R[1])], C.s);
  face([[-10, Y1, 6], [R[0], Y1, R[1]], [T[0], Y1, T[1]]], C.t);
  path([iso(-16, Y1, 3), iso(-11, Y1, 17)], C.W, 2);
  path([iso(T[0], Y1, T[1]), iso(T[0], Y0, T[1])], C.W);
  path([iso(-16, Y1, 6), iso(-3, Y1, 7)], C.W, 2);
  path([iso(-15, Y1, 4), iso(-3, Y1, 5)], C.P);
  const hit = iso(-1, Y1, 4);
  star(hit[0], hit[1], 3 + 3 * pulse(t % 12, 0, 4, 6, 12), C.W, C.s);
  star(15, 19, 4 * pulse(t, 4, 8, 10, 15), C.Y);
  star(65, 26, 4 * pulse(t, 14, 18, 20, 24), C.P);
};

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return prism_beam_split_iso;
}
]);
