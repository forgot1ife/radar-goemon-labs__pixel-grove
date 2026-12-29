window.pixelBatch("7991-iso",[
function(){
const wind_sculpted_sastrugi_iso = (() => {
  const N = 80, S = 0.633, OX = 40, OY = 37;
  function scene() {
  const snow = ramp("#7c9ad0", "#a4c2e8", "#e4f1fd", "#ffffff");
  const ice = ramp("#3a5c9c", "#5884c0", "#8cb6e0", "#c4e4f8");
  const H = 26, N2 = 44;
  const height = (x, y) => {
    const bend = x + 5.5 * Math.sin(y * 0.11 + 0.6);
    const k = ((bend / 17 + 0.15) % 1 + 1) % 1;
    const ridge = k < 0.76 ? Math.pow(k / 0.76, 1.7) : Math.pow((1 - k) / 0.24, 0.8);
    return ridge * (8.5 + 2.5 * Math.sin(y * 0.16 - x * 0.05));
  };
  return {
    still() {
      const at = (i, j) => {
        const x = -H + i / N2 * 2 * H, y = -H + j / N2 * 2 * H;
        return [x, y, height(x, y)];
      };
      const surface = (u, v, lv, x, y, z) => {
        const slope = (height(x + 1.2, y) - height(x - 1.2, y)) / 2.4;
        if (z > 7.2 && slope > -0.2) return snow[3];
        if (slope < -0.9) return snow[0];
        if (slope < -0.2) return snow[1];
        return z < 1.8 ? snow[1] : snow[2];
      };
      for (let i = 0; i < N2; i++) for (let j = 0; j < N2; j++) {
        const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
        tri(vt(a, 0, 0), vt(b, 0, 0), vt(c, 0, 0), surface);
        tri(vt(a, 0, 0), vt(c, 0, 0), vt(d, 0, 0), surface);
      }
      // 雪と青氷の断面
      const side = dark => (u, v, lv, x, y, z) => {
        const layer = z + Math.sin((x + y) * 0.22) * 1.5;
        if (layer > -2) return snow[dark ? 0 : 2];
        if (layer > -4) return snow[dark ? 0 : 1];
        if (layer > -5.2) return ice[dark ? 2 : 3];
        return ice[dark ? (layer > -9 ? 1 : 0) : (layer > -9 ? 2 : 1)];
      };
      for (let i = 0; i < N2; i++) {
        const a = at(i, N2), b = at(i + 1, N2), c = at(N2, i), d = at(N2, i + 1);
        quad(a, b, [b[0], b[1], -12], [a[0], a[1], -12], side(false), [0, 1, 0]);
        quad(c, d, [d[0], d[1], -12], [c[0], c[1], -12], side(true), [1, 0, 0]);
      }
      line([-H, H, -12], [H, H, -12], ice[0], 2);
    },
    over(t) {
      // 尾根を越えて流れる地吹雪
      for (let i = 0; i < 46; i++) {
        const k = (t / 48 * (i % 3 === 0 ? 2 : 1) + (i * 0.618) % 1) % 1;
        const y = -23 + (i * 29) % 47;
        const x = -H + 2 * H * k;
        const z = height(x, y) + 2.5 + Math.sin(k * TAU * 3 + i) * 1.4 + (i % 4);
        const p = [x, y, z];
        pix(p, WHITE); pix(p, WHITE, -1, 0); pix(p, snow[1], -2, -1);
        if (i % 3 === 0) { pix(p, snow[0], -3, -1); pix(p, snow[0], 0, 1); }
      }
      spark([6, -14, 17], 3 * pulse(t, 8, 13, 16, 22), WHITE, ice[0]);
      spark([-14, 10, 14], 2 * pulse(t, 30, 34, 38, 43), WHITE, ice[0]);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wind_sculpted_sastrugi_iso;
},
function(){
const bg_subterranean_crystal_bridge_iso = (() => {
  const N = 80, S = 0.551, OX = 40, OY = 41;
  function scene() {
  const rock = ramp("#141634", "#20234a", "#333866", "#4e548a");
  const stone = ramp("#55527a", "#7c789c", "#aaa6c4", "#dcd8ec");
  const deep = ramp("#08091c", "#0e122c", "#161c40", "#232e60");
  const crys = [ramp("#1c58a8", "#2c8ad8", "#4cc4f4", "#c4f6ff"), ramp("#2c74bc", "#48aae8", "#7ee0ff", "#ffffff")];
  const hexa = (x, y, z, dx, dy, dz, r, m) => {
    const b = [x + dx * 0.68, y + dy * 0.68, z + dz * 0.68];
    G();
    tube([x, y, z], b, r, r, m, null, 6);
    tube(b, [x + dx, y + dy, z + dz], r, 0.1, m, null, 6);
  };
  const noise = (a, b) => ((Math.floor(a) * 73 + Math.floor(b) * 151) % 17 + 17) % 17;
  const wall = (u, v, lv, x, y, z) => {
    const n = noise((x - y) / 6 + Math.floor(z / 5) * 0.5, z / 5);
    return n < 4 ? rock[0] : n < 12 ? rock[1] : rock[2];
  };
  return {
    still() {
      // 底の闇と水脈
      box(-28, -28, -26, 56, 56, 3, (u, v, lv, x, y, z) => {
        const d = Math.abs(x - y * 0.25 - Math.sin(y * 0.2) * 4);
        return z > -23.2 ? (d < 3 ? deep[3] : d < 7 ? deep[2] : deep[1]) : deep[0];
      });
      // 奥の2面の岩壁
      box(-31, -28, -23, 3, 56, 52, wall);
      box(-28, -31, -23, 56, 3, 52, wall);
      for (let i = 0; i < 9; i++) {
        const k = -24 + i * 6;
        G();
        ball([-28, k, 29 - (i * 5) % 4], [4, 4.5, 3.5], rock);
        ball([k, -28, 29 - (i * 7) % 4], [4.5, 4, 3.5], rock);
        ball([-27, k + 2, -21], [4, 5, 5 + i % 3], rock);
        ball([k + 2, -27, -21], [5, 4, 4 + (i * 2) % 4], rock);
      }
      // 両岸の岩棚
      box(-28, -10, -23, 9, 20, 23, wall);
      box(19, -10, -23, 9, 20, 23, wall);
      box(-28, -10, 0, 9, 20, 2, stone);
      box(19, -10, 0, 9, 20, 2, stone);
      // 石のアーチ橋
      const arch = x => -18 + 15 * Math.sqrt(Math.max(0, 1 - (x / 19) * (x / 19)));
      for (let x = -19; x < 19; x += 1) {
        G();
        const a = arch(x), b = arch(x + 1);
        const face = (u, v, lv, px, py, pz) => {
          const low = arch(px);
          if (pz < low + 2.6) return Math.floor((px + 20) / 3.2) % 2 ? stone[2] : stone[1];
          const row = Math.floor(pz / 3.4);
          return pz % 3.4 < 0.7 || (px + row * 3 + 40) % 7 < 0.9 ? stone[0] : stone[1];
        };
        group--;
        quad([x, 7, a], [x + 1, 7, b], [x + 1, 7, 2], [x, 7, 2], face);
        quad([x, -7, a], [x, 7, a], [x + 1, 7, b], [x + 1, -7, b], stone[0]);
        quad([x, -7, 2], [x + 1, -7, 2], [x + 1, 7, 2], [x, 7, 2], (u, v, lv, px, py) => (px + 40) % 5 < 0.8 || Math.abs(py) > 5.6 ? stone[2] : stone[3]);
      }
      for (const y of [-6, 6]) {
        G();
        for (let x = -24; x <= 24; x += 8) box(x - 1, y - 1, 2, 2, 2, 5, stone);
        box(-25, y - 1, 6.5, 50, 2, 1.5, stone);
      }
    },
    move(t) {
      const a = t / 48 * TAU;
      const m = ph => (u, v, lv) => {
        const s = Math.sin(a + ph);
        const set = crys[s > 0.3 ? 1 : 0];
        return set[Math.min(3, lv + (s > 0.75 ? 1 : 0))];
      };
      // 天井から下がる水晶
      [[-28, -18, 30, 6, 2, -19, 3.6], [-28, -12, 30, 4, -1, -12, 2.6], [-24, -28, 30, 2, 5, -15, 3], [-4, -28, 30, -1, 5, -18, 3.6], [1, -28, 30, 3, 4, -11, 2.4], [18, -28, 30, 0, 5, -13, 2.8], [-28, 10, 30, 6, 0, -14, 3]].forEach((c, i) => hexa(...c, m(i * 1.3)));
      // 壁と崖の水晶
      [[-28, 8, -2, 11, 1, 11, 3], [-28, 13, -3, 8, 4, 7, 2.2], [-17, -28, -2, -1, 10, 12, 3], [12, -28, 3, 2, 9, 9, 2.8], [23, 6, 2, 1, 1, 12, 2.8], [26, 2, 2, 3, -1, 8, 2], [-24, 24, -22, 1, -1, 15, 3.4], [-19, 25, -22, 4, 1, 10, 2.4], [24, -22, -22, -2, 2, 16, 3.4]].forEach((c, i) => hexa(...c, m(2 + i * 0.9)));
    },
    over(t) {
      for (let i = 0; i < 22; i++) {
        const k = (t / 48 + (i * 0.618) % 1) % 1;
        const p = [-22 + (i * 13) % 44 + Math.sin(k * TAU + i) * 2, -20 + (i * 23) % 40, 26 - k * 46];
        pix(p, k % 0.3 < 0.15 ? crys[1][3] : crys[0][2]);
        if (i % 4 === 0) { pix(p, crys[0][2], 1, 0); pix(p, crys[0][2], -1, 0); pix(p, crys[0][2], 0, -1); pix(p, crys[0][2], 0, 1); }
      }
      spark([-22, -16, 17], 3 * pulse(t, 6, 11, 15, 22), WHITE, 0);
      spark([14, -23, 12], 3 * pulse(t, 28, 33, 37, 44), WHITE, 0);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_subterranean_crystal_bridge_iso;
},
function(){
const card_shuffler_hand_iso = (() => {
  const N = 80, S = 0.68, OX = 40, OY = 43;
  function scene() {
  const back = ramp("#7c1228", "#ac2034", "#d8323c", "#f46a5c");
  const paper = ramp("#a4a8c4", "#cacee0", "#f4f4f8", "#ffffff");
  const gold = hex("#ffd45a");
  const W = 7.5, D = 12;
  // 切る向きは画面の左右。s=右, f=手前
  const P2 = (s, f, z) => [(f + s) * 0.7071, (f - s) * 0.7071, z];
  // 中心・横方向の傾き（y軸まわり）で置くカード
  const card = (cx, cy, cz, tilt, thick) => {
    G();
    const ux = P2(Math.cos(tilt) * W, 0, Math.sin(tilt) * W), uy = P2(0, D, 0);
    const n = P2(-Math.sin(tilt), 0, Math.cos(tilt));
    const c = P2(cx, cy, cz);
    const P = (i, j, k) => add(add(add(c, ux, i), uy, j), n, k);
    const edge = (u, v) => Math.floor(v * thick * 2) % 2 ? paper[1] : paper[2];
    if (thick > 0.8) {
      quad(P(-1, 1, 0), P(1, 1, 0), P(1, 1, thick), P(-1, 1, thick), edge);
      const s = tilt > 0 ? 1 : -1;
      quad(P(s, -1, 0), P(s, 1, 0), P(s, 1, thick), P(s, -1, thick), edge);
    }
    quad(P(-1, -1, thick), P(1, -1, thick), P(1, 1, thick), P(-1, 1, thick), (u, v) => {
      const x = u * 2 - 1, y = v * 2 - 1;
      if (Math.abs(x) > 0.76 || Math.abs(y) > 0.82) return paper[2];
      const d = Math.abs(x) * 1.25 + Math.abs(y);
      if (d < 0.3) return gold;
      if (d < 0.6) return paper[3];
      return (Math.floor((u * W + v * D) * 0.9) % 4 === 0) ? back[3] : back[2];
    });
  };
  return {
    still() {
      box(-31, -18, -8, 62, 36, 3, ramp("#123c36", "#1a5a48", "#268060", "#3ca878"));
      line([-28, 15, -5], [28, 15, -5], gold, 2); line([-28, -15, -5], [28, -15, -5], gold, 2);
      line([-28, -15, -5], [-28, 15, -5], gold, 2); line([28, -15, -5], [28, 15, -5], gold, 2);
    },
    move(t) {
      // 中央に積まれた束
      card(0, 0, -5, 0, 4 + (t % 8 < 4 ? 0 : 0.8));
      // 左右の束（内側の端を持ち上げる）
      card(-21, 0, 3, 0.4, 7);
      card(21, 0, 3, -0.4, 7);
      // 左右交互に1枚ずつ落ちてアーチを作る
      for (let i = 0; i < 8; i++) {
        const k = ((t / 24 + i / 8) % 1);
        const s = i % 2 ? 1 : -1;
        const x = s * 21 * (1 - k);
        const z = 10 * (1 - k) - 0.5 * k + Math.sin(k * Math.PI) * 19;
        const tilt = -s * (0.4 * (1 - k) + Math.sin(k * Math.PI) * 0.16);
        card(x, -s * 1.2 * (1 - k), z, tilt, 0.4);
      }
    },
    over(t) {
      for (const [s, start] of [[-1, 4], [1, 28]]) {
        const k = pulse(t, start, start + 4, start + 8, start + 14);
        if (k > 0) for (let i = 0; i < 3; i++) {
          const p = [s * (8 + i * 4), -4 + i * 3, 31 + k * 3 - i * 2];
          pix(p, gold); pix(p, gold, 0, -1); pix(p, gold, 0, -2);
        }
      }
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return card_shuffler_hand_iso;
},
function(){
const folding_mini_washer_iso = (() => {
  const N = 80, S = 0.918, OX = 40, OY = 58;
  function scene() {
  const white = ramp("#9ca8c8", "#c8d4e8", "#f2f6fc", "#ffffff");
  const aqua = ramp("#22809c", "#36aec4", "#68d8e2", "#b8f6f6");
  const water = ramp("#1c5cb4", "#2c86da", "#4cb4f0", "#a8e4ff");
  return {
    still() {
      for (const q of [0.35, 1.22, -0.45]) ball([Math.cos(q) * 17, Math.sin(q) * 17, -2], [3.4, 3.4, 2.4], aqua);
      tube([0, 0, 0], [0, 0, 6], 20, 21, white, null, 40);
      const rings = [[6, 17.5], [9, 21.5], [12, 18.5], [15, 22.5], [18, 19.5], [21, 23.5]];
      for (let i = 1; i < rings.length; i++) {
        G();
        const [z0, r0] = rings[i - 1], [z1, r1] = rings[i];
        tube([0, 0, z0], [0, 0, z1], r0, r1, i % 2 ? white : aqua, null, 40);
      }
      G();
      tube([0, 0, 21], [0, 0, 25], 24, 24, white, null, 40);
      disc([0, 0, 25], [24, 0, 0], [0, 24, 0], (u, v) => u * u + v * v > 0.74 ? white[3] : 0, 40);
      disc([0, 0, 23], [21, 0, 0], [0, 21, 0], water[1], 40);
      G();
      box(-4, 20, 0.5, 8, 4, 6, aqua);
      ball([0, 25, 3.5], 2.2, white);
    },
    move(t) {
      disc([0, 0, 23.4], [20.6, 0, 0], [0, 20.6, 0], (u, v) => {
        const r = Math.hypot(u, v), a = Math.atan2(v, u);
        const s = ((a / TAU * 3 + r * 1.9 - t / 16) % 1 + 1) % 1;
        if (r < 0.13) return water[0];
        if (r > 0.9) return water[0];
        if (s < 0.14) return water[3];
        if (s < 0.3) return water[2];
        return s > 0.72 ? water[0] : water[1];
      }, 40);
      dot([3, 25.4, 4.5], t % 16 < 8 ? hex("#ff5a6a") : hex("#8cff9a"), 6);
      // 泡と洗濯物
      G();
      const cloth = t / 48 * TAU;
      ball([Math.cos(cloth) * 9, Math.sin(cloth) * 9, 23], [5, 5, 2.6], ramp("#b43c68", "#e05c88", "#ff8cae", "#ffc4d8"));
      for (let i = 0; i < 9; i++) {
        G();
        const q = t / 48 * TAU + i * 2.4, r = 6 + (i * 5) % 13;
        ball([Math.cos(q) * r, Math.sin(q) * r, 24.5], 1.5 + (i % 3) * 0.8, white);
      }
    },
    over(t) {
      for (let i = 0; i < 4; i++) {
        const k = (t / 48 + i / 4) % 1;
        const p = [[10, -18, 0], [-14, 8, 0], [16, -4, 0], [-4, -14, 0]][i];
        const q = [p[0] + Math.sin(k * TAU) * 2, p[1], 28 + k * 17];
        const r = k > 0.8 ? 1 : i % 2 ? 2 : 3;
        for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
          const d = Math.round(Math.hypot(x, y));
          if (d === r) pix(q, water[2], x, y);
          else if (d === r + 1) pix(q, water[0], x, y);
          else if (d < r) pix(q, water[3], x, y);
        }
        pix(q, WHITE, -1, -1);
      }
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return folding_mini_washer_iso;
},
function(){
const envelope_moistener_roller_iso = (() => {
  const N = 80, S = 0.841, OX = 37, OY = 54;
  function scene() {
  const glass = ramp("#5a8cb4", "#8abcda", "#c2e6f6", "#ffffff");
  const water = ramp("#1e68bc", "#3292de", "#5cc0f4", "#b4ecff");
  const sponge = ramp("#14448c", "#2064bc", "#368ce2", "#86c8ff");
  const cap = ramp("#59638a", "#8791b2", "#c0c9de", "#f4f6fc");
  const paper = ramp("#b4844c", "#d8ac6c", "#f4d294", "#fff0c4");
  const gold = ramp("#96561c", "#c8842a", "#f0b840", "#ffe884");
  const F = 0.7071, side = [F, -F, 0];
  const C = [-7, 7, 0];
  return {
    still() {
      const prof = [[10, 0], [12.5, 3], [12.5, 22], [10, 27], [6.5, 29]];
      for (let i = 1; i < prof.length; i++) {
        const [r0, z0] = prof[i - 1], [r1, z1] = prof[i];
        tube(add(C, [0, 0, z0]), add(C, [0, 0, z1]), r0, r1, (u, v, lv, x, y, z) => z < 15 ? (z > 13.6 ? water[3] : water[Math.min(2, lv + (z > 4 ? 1 : 0))]) : glass[Math.min(3, lv + 1)], null, 32);
      }
      // ラベル
      tube(add(C, [0, 0, 5]), add(C, [0, 0, 16]), 12.9, 12.9, (u, v) => {
        const a = ((v - 0.875 + 1.5) % 1) - 0.5;
        if (Math.abs(a) > 0.105) return 0;
        const x = Math.abs(a) * 40, z = u * 11;
        if (u < 0.08 || u > 0.92 || Math.abs(a) > 0.09) return cap[1];
        if (z > 3 && z < 8.6 && x < (z < 5.6 ? (z - 3) * 1.1 : 1)) return water[1];
        return WHITE;
      }, null, 64);
      line(add(C, [1, 12.6, 4]), add(C, [1, 12.6, 21]), WHITE, 5);
      G();
      tube(add(C, [0, 0, 28]), add(C, [0, 0, 33]), 9, 9, (u, v) => (v * 24) % 1 < 0.3 ? cap[1] : cap, cap, 32);
      for (const s of [-1, 1]) {
        G();
        obox(add(C, [F * 12 * s, -F * 12 * s, 36]), [F * 1.1, -F * 1.1, 0], [F * 2.6, F * 2.6, 0], [0, 0, 5], cap);
      }
      // 横に置いた封筒
      G();
      const E = [15, -3, 0], ex = [8.5, 8.5, 0], ey = [-12, 12, 0];
      const at = (i, j, z) => add(add(add(E, ex, i), ey, j), [0, 0, z]);
      obox(at(0, 0, 1.2), ex, ey, [0, 0, 1.2], paper);
      line(at(-1, -1, 2.6), at(0.15, 0, 2.6), paper[0], 3); line(at(-1, 1, 2.6), at(0.15, 0, 2.6), paper[0], 3);
      line(at(1, -1, 2.6), at(0.05, -0.08, 2.6), paper[1], 3); line(at(1, 1, 2.6), at(0.05, 0.08, 2.6), paper[1], 3);
    },
    move(t) {
      G();
      const spin = t / 24 * TAU;
      const c = add(C, [0, 0, 40]);
      tube(add(c, side, -10.5), add(c, side, 10.5), 7, 7, (u, v, lv) => {
        const a = v * TAU + spin;
        const stripe = ((a / TAU * 7) % 1 + 1) % 1;
        const pore = (Math.floor(u * 9) + Math.floor(((a / TAU * 14) % 14 + 14) % 14)) % 5 === 0;
        if (pore) return sponge[Math.max(0, lv - 1)];
        return stripe < 0.2 ? sponge[Math.min(3, lv + 1)] : sponge[lv];
      }, (u, v) => u * u + v * v < 0.12 ? gold[2] : sponge[1], 32);
      tube(add(c, side, -10.5), add(c, side, -10.6), 7, 7, sponge, sponge[0], 32);
      ball(add(c, side, 14), 2, gold);
      ball(add(c, side, -14), 2, gold);
    },
    over(t) {
      const k = (t % 48) / 48;
      const start = add(add(C, [0, 0, 40]), side, 7);
      const z = k < 0.3 ? -6 - k * 4 : -7.2 - (k - 0.3) * (k - 0.3) * 80;
      if (k < 0.82) {
        const p = add(start, [4, 4, z]);
        const shape = [[0, -3], [0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2]];
        for (const [x, y] of shape) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pix(p, K, x + dx, y + dy);
        for (const [x, y] of shape) pix(p, x > 0 || y > 1 ? water[1] : water[2], x, y);
        pix(p, WHITE, -1, 0);
      }
      spark(add(C, [4, 14, 24]), 3 * pulse(t, 8, 13, 17, 24), WHITE, water[0]);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return envelope_moistener_roller_iso;
},
function(){
const wall_mounted_drop_desk_iso = (() => {
  const N = 80, S = 0.667, OX = 50, OY = 48;
  function scene() {
  const wood = ramp("#6a3626", "#98532e", "#c87c42", "#eeac68");
  const light = ramp("#a4683a", "#d09454", "#f0c078", "#ffe2a8");
  const wall = ramp("#8c98b8", "#b6c0da", "#d8deee", "#f2f4fa");
  const brass = ramp("#8a5618", "#c08a26", "#f0be3c", "#fff08e");
  const red = ramp("#86182c", "#b82c38", "#e4483e", "#ff8a6c");
  const blue = ramp("#1c3c80", "#2c5cac", "#4484d8", "#88bcf8");
  const green = ramp("#1c6444", "#2c8c54", "#48b866", "#90e49a");
  const white = ramp("#a8acc4", "#d0d4e4", "#f8f8fc", "#ffffff");
  return {
    still() {
      box(-30, -5, -14, 60, 4, 56, (u, v, lv, x, y, z) => (x + 60) % 10 < 0.8 ? wall[Math.max(0, lv - 1)] : wall);
      G();
      box(-23, -1, 0, 46, 1.5, 32, wood);
      G();
      box(-23, 0, 0, 3, 11, 32, light); box(20, 0, 0, 3, 11, 32, light);
      box(-23, 0, 30, 46, 12, 3, light); box(-23, 0, 0, 46, 11, 3, light);
      G();
      box(-20, 0, 17, 40, 10, 2, light);
      box(5, 0, 3, 2, 10, 14, light);
      G();
      [[red, 4, 9], [blue, 3, 10], [green, 3, 8], [light, 3, 9]].reduce((x, [m, w, h], i) => {
        G();
        box(x, 3, 19, w, 6, h, m);
        line([x, 9.2, 19 + h - 2], [x + w, 9.2, 19 + h - 2], brass[2], 3);
        return x + w + 0.4;
      }, -18);
      G();
      tube([9, 5, 19], [9, 5, 25], 3.6, 3.6, white, white);
      rod([9, 5, 25], [7, 5, 29], 0.8, red); rod([9, 5, 25], [11, 6, 29], 0.8, blue);
      G();
      box(-15, 2, 3, 15, 7, 2.5, white); box(-15, 2, 5.5, 14, 7, 2, blue);
      G();
      ball([13, 6, 7], 4.2, green);
      tube([13, 6, 3], [13, 6, 6], 2.6, 3.2, red, null);
    },
    move(t) {
      // 1 = 全開（水平）、0 = 閉じた状態
      const open = t < 14 ? 1 : t < 24 ? 1 - ease((t - 14) / 10) : t < 32 ? 0 : t < 42 ? ease((t - 32) / 10) * 1.05 : 1 + 0.05 * (1 - (t - 42) / 6);
      const a = (1 - open) * Math.PI / 2;
      const len = 30, hy = 11.5, hz = 1.5;
      const up = [0, Math.cos(a), Math.sin(a)];
      const nor = [0, -Math.sin(a), Math.cos(a)];
      const c = add(add([0, hy, hz], up, len / 2), nor, 0);
      G();
      // 支えの鎖
      for (const x of [-21.5, 21.5]) {
        const from = [x, 9, 27], to = add([x, hy, hz], up, len * 0.78);
        for (let i = 0; i <= 14; i++) if (i % 2 === 0) ball(mix(from, to, i / 14), 0.85, brass);
      }
      G();
      obox(c, [23, 0, 0], [0, up[1] * len / 2, up[2] * len / 2], [0, nor[1] * 1.4, nor[2] * 1.4], (u, v, lv, x, y, z) => {
        const d = (y - hy) * up[1] + (z - hz) * up[2];
        if (Math.abs(x) > 20.5 || d > len - 2.4 || d < 2) return wood[Math.min(3, lv)];
        return (Math.floor(d * 0.55 + Math.sin(x * 0.12) * 1.2) % 4 === 0) ? light[Math.max(0, lv - 1)] : light;
      });
      const knob = add(add([0, hy, hz], up, len - 5), nor, t > 22 && t < 34 ? 2.6 : 2);
      ball(knob, 2, brass);
      if (open > 0.93) {
        // 開いた天板の上のノートと鉛筆
        G();
        const z = hz + 3;
        box(-12, 20, z, 13, 14, 1.4, white);
        for (let i = 0; i < 4; i++) line([-10, 23 + i * 3, z + 2], [-1, 23 + i * 3, z + 2], blue[2], 2);
        G();
        rod([6, 33, z + 0.5], [15, 22, z + 0.5], 1.2, red);
        ball([5.3, 34, z + 0.5], 1.1, light);
      }
    },
    over(t) {
      spark([-4, 8, 26], 2 * pulse(t, 2, 6, 9, 13));
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return wall_mounted_drop_desk_iso;
},
function(){
const broadcast_field_monitor_iso = (() => {
  const N = 80, S = 0.859, OX = 44, OY = 50;
  function scene() {
  const body = ramp("#141828", "#242a40", "#3a4260", "#6a769c");
  const hood = ramp("#0e1020", "#1a1e30", "#2c3248", "#4c5674");
  const metal = ramp("#4a5272", "#737e9e", "#a8b4ce", "#e2eaf8");
  const red = ramp("#7a1020", "#c01e2a", "#f83c38", "#ff9a7a");
  const bars = ["#f4f4f8", "#f8e43c", "#34d8e4", "#44d05c", "#e452c8", "#f04440", "#3c62e0"].map(hex);
  return {
    still() {
      tube([0, 0, -18], [0, 0, -15], 13, 12, body, body, 32);
      tube([0, 0, -15], [0, 0, -2], 3, 3, metal, null);
      box(-5, -4, -4, 10, 8, 4, metal);
      G();
      box(-25, -6, 0, 50, 11, 34, body);
      for (let x = -18; x <= 18; x += 4) line([x, -3, 34.6], [x + 2, -3, 34.6], hood[0], 2);
      G();
      // 三方を囲む日除けフード
      box(-27, 5, 33, 54, 8, 1.6, hood);
      box(-27, 5, 0, 1.8, 8, 33, hood);
      box(25.2, 5, 0, 1.8, 8, 33, hood);
      line([-27, 13, 34.8], [27, 13, 34.8], hood[3], 3);
      line([27, 5, 34.8], [27, 13, 34.8], hood[3], 3);
      line([-25.3, 13, 1], [-25.3, 13, 33], hood[3], 3);
      G();
      for (let i = 0; i < 4; i++) ball([4 + i * 5, 5.6, 2.4], 1.3, i ? metal : ramp("#14603c", "#1e9452", "#40d86c", "#b0ffc0"));
      for (let x = -20; x < -6; x += 3) line([x, 5.8, 2], [x, 5.8, 4], metal[1], 3);
    },
    move(t) {
      G();
      const scan = 28 - (t % 24) / 24 * 22;
      quad([-23, 5.8, 28], [23, 5.8, 28], [23, 5.8, 5], [-23, 5.8, 5], (u, v, lv, x, y, z) => {
        const i = Math.min(6, Math.floor(u * 7));
        const flash = Math.abs(z - scan) < 0.9;
        if (v > 0.8) {
          const g = Math.floor(((u * 11 + t / 6) % 11 + 11) % 11);
          return [K, bars[6], K, bars[4], K, bars[2], K, bars[0], K, metal[1], metal[2]][g];
        }
        if (v > 0.68) return [bars[6], K, bars[4], K, bars[2], K, bars[0]][i];
        return flash && i ? WHITE : bars[i];
      });
      G();
      const on = t % 24 < 16;
      tube([0, 0, 34], [0, 0, 37], 3.6, 3.6, metal, metal);
      ball([0, 0, 39], 4, on ? (u, v, lv) => red[Math.min(3, lv + 1)] : red[0]);
      if (on) dot([1, 2, 41], WHITE, 6);
    },
    over(t) {
      if (t % 24 < 16) {
        const k = 6 + (t % 24 < 8 ? 0 : 1);
        for (let i = 0; i < 6; i++) {
          const a = Math.PI + i / 5 * Math.PI;
          for (let d = k; d < k + 2; d++) pix([0, 0, 39], red[2], Math.round(Math.cos(a) * d), Math.round(Math.sin(a) * d));
        }
      }
      spark([-19, 6, 27], 2 * pulse(t, 30, 34, 37, 42), WHITE, 0);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return broadcast_field_monitor_iso;
},
function(){
const kepler_ellipse_orbit_iso = (() => {
  const N = 80, S = 0.667, OX = 40, OY = 45;
  function scene() {
  const gold = ramp("#96501a", "#d08420", "#fcb82c", "#ffec80");
  const sun = ramp("#d8641a", "#f89420", "#ffcc30", "#fff7a0");
  const blue = ramp("#183c84", "#246cc0", "#38a4e8", "#a0e8ff");
  const brass = ramp("#6e4420", "#a26c28", "#d49c3a", "#f8d674");
  const wood = ramp("#3c2030", "#62303a", "#8e4a3e", "#bc7450");
  const A = 30, B = 23, E = Math.sqrt(A * A - B * B) / A;
  // 軌道面は画面の横方向を長軸にする
  const F = 0.7071, Z = 18;
  const orbit = (x, y) => [(x + y) * F, (-x + y) * F, Z + x * 0.0 - y * 0.0];
  const at = ea => orbit(A * Math.cos(ea), B * Math.sin(ea));
  const focus = orbit(A * E, 0), other = orbit(-A * E, 0);
  const anomaly = m => { let e = m; for (let i = 0; i < 6; i++) e -= (e - E * Math.sin(e) - m) / (1 - E * Math.cos(e)); return e; };
  return {
    still() {
      tube([0, 0, -16], [0, 0, -11], 16, 15, wood, wood, 32);
      tube([0, 0, -11], [0, 0, -9], 10, 8, brass, brass, 32);
      G();
      tube([0, 0, -9], [0, 0, 3], 2.6, 2.2, brass, null);
      ball([0, 0, -2], 3.8, brass);
      // 軌道を支える腕
      G();
      for (const q of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) rod([0, 0, 3], at(q), 0.9, brass);
      G();
      for (let i = 1; i <= 80; i++) rod(at((i - 1) / 80 * TAU), at(i / 80 * TAU), 1.25, gold);
      G();
      ball(other, 2.4, brass);
      rod(focus, add(focus, [0, 0, 4]), 1.3, brass);
    },
    move(t) {
      const beat = 1 + Math.sin(t / 12 * TAU) * 0.04;
      G();
      const c = add(focus, [0, 0, 6]);
      ball(c, 7 * beat, (u, v, lv) => sun[Math.min(3, Math.max(1, lv + 1))]);
      G();
      const p = at(anomaly(t / 48 * TAU + 0.55));
      ball(add(p, [0, 0, 1]), 5.2, (u, v, lv) => {
        const n = Math.sin(u * TAU * 3 + v * 5) + Math.cos(v * 13 - u * TAU * 2);
        return n > 1 ? ramp("#1c6444", "#2c8c54", "#48b866", "#90e49a")[lv] : blue[lv];
      });
    },
    over(t) {
      const c = add(focus, [0, 0, 6]);
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU + t / 48 * TAU / 2;
        const len = (i + Math.floor(t / 6)) % 2 ? 3 : 5;
        for (let d = 12; d < 12 + len; d++) pix(c, d < 14 ? sun[2] : sun[1], Math.round(Math.cos(a) * d * S * 0.9), Math.round(Math.sin(a) * d * S * 0.9));
      }
      for (let i = 1; i <= 4; i++) {
        const q = add(at(anomaly((t - i * 1.8) / 48 * TAU + 0.55)), [0, 0, 1]);
        if (i > 1) { pix(q, blue[2]); if (i < 4) { pix(q, blue[2], 1, 0); pix(q, blue[3], 0, -1); } }
      }
      spark(add(c, [2, 4, 3]), 2 * pulse(t, 16, 20, 24, 29), WHITE, 0);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return kepler_ellipse_orbit_iso;
},
function(){
const scapula_wing_bone_iso = (() => {
  const N = 80, S = 0.648, OX = 40, OY = 39;
  function scene() {
  const bone = ramp("#9c7c74", "#cfb29a", "#f4e4c8", "#fffaec");
  const rib = ramp("#665068", "#8c7488", "#b49ca6", "#d8c6c8");
  const disk = ramp("#3c5c8c", "#5c88b4", "#8cbcda", "#c8eaf8");
  const F = 0.7071;
  // s=画面右, z=上, f=手前
  const P = (s, z, f = 0) => [(f + s) * F, (f - s) * F, z];
  return {
    still() {
      // 肋骨
      for (let i = 0; i < 5; i++) {
        const z = 17 - i * 10;
        for (const side of [-1, 1]) {
          G();
          const w = 22 + (i > 0 && i < 4 ? 5 : 0) - (i === 4 ? 4 : 0);
          path([P(side * 3, z, -6), P(side * w * 0.55, z - 1, -5), P(side * w, z - 6, -9), P(side * (w + 2), z - 11, -13)], 1.7, rib);
        }
      }
      // 背骨
      for (let i = 0; i < 12; i++) {
        const z = -30 + i * 5.6, r = 4.6 - Math.max(0, i - 7) * 0.45;
        G();
        ball(P(0, z, -2), [r, r, 2.1], bone);
        rod(P(-r - 2, z, -2), P(r + 2, z, -2), 1.3, bone);
        rod(P(0, z, 0), P(0, z - 2.6, 5), 1.7, bone, 1.1);
        if (i < 11) ball(P(0, z + 2.8, -2), [r * 0.75, r * 0.75, 1], disk);
      }
    },
    move(t) {
      const turn = ease(pulse(t, 6, 18, 28, 42));
      for (const side of [-1, 1]) {
        const spin = turn * 0.3, shift = turn * 3.6;
        // 肩甲骨の平面内の点（内側上角・外側上角・下角）
        const at = (s, z, f) => {
          const cs = 14, cz = 8;
          const ds = s - cs, dz = z - cz;
          const rs = cs + ds * Math.cos(spin) - dz * Math.sin(spin) + shift;
          const rz = cz + ds * Math.sin(spin) + dz * Math.cos(spin);
          return P(side * rs, rz, f + 9 - Math.max(0, rs - 14) * 0.25);
        };
        const outline = [[6, 19], [13, 23], [21, 22], [27, 16], [23, 9], [17, -2], [11, -16], [8, -17], [6.5, -6], [5.5, 8]];
        const mid = [14, 8];
        G();
        for (let i = 0; i < outline.length; i++) {
          const a = outline[i], b = outline[(i + 1) % outline.length];
          const ia = [mid[0] + (a[0] - mid[0]) * 0.72, mid[1] + (a[1] - mid[1]) * 0.72];
          const ib = [mid[0] + (b[0] - mid[0]) * 0.72, mid[1] + (b[1] - mid[1]) * 0.72];
          quad(at(a[0], a[1], 1), at(b[0], b[1], 1), at(b[0], b[1], -2), at(a[0], a[1], -2), bone[0]);
          tri(vt(at(mid[0], mid[1], -0.5), 0, 0), vt(at(ia[0], ia[1], -0.2), 0, 0), vt(at(ib[0], ib[1], -0.2), 0, 0), i > 4 ? bone[2] : bone[1]);
          quad(at(ia[0], ia[1], -0.2), at(a[0], a[1], 1), at(b[0], b[1], 1), at(ib[0], ib[1], -0.2), i < 3 ? bone[3] : i < 7 ? bone[1] : bone[2]);
        }
        G();
        // 肩甲棘と肩峰
        rod(at(7, 10, 2), at(18, 15, 4), 1.2, bone, 2);
        rod(at(18, 15, 4), at(27, 21, 3), 2, bone, 2.8);
        ball(at(27.5, 15, 1), 3.2, bone);
        dot(at(27.5, 15, 5), bone[0], 3); dot(at(27.5, 15, 5), bone[0], 3, 1, 0);
      }
    },
    over(t) {
      // 回転の向きを示す小さな矢印
      const k = pulse(t, 7, 11, 24, 30);
      if (k <= 0) return;
      for (const side of [-1, 1]) {
        const c = hex("#3fa8e8");
        const pts = [];
        for (let i = 0; i <= 10; i++) {
          const a = -0.9 + i / 10 * 1.2 * k;
          pts.push(P(side * (14 + Math.cos(a) * 20), 8 + Math.sin(a) * 20, 8));
        }
        for (const p of pts) { pix(p, c); pix(p, c, 1, 0); pix(p, K, 0, 1); }
        const tip = pts[pts.length - 1];
        for (let x = -2; x <= 2; x++) pix(tip, c, x, 0);
        for (let x = -1; x <= 1; x++) pix(tip, c, x, -1);
        pix(tip, c, 0, -2);
      }
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return scapula_wing_bone_iso;
},
function(){
const vaccine_vial_carrier_iso = (() => {
  const N = 80, S = 0.657, OX = 39, OY = 56;
  function scene() {
  const blue = ramp("#163074", "#2350ac", "#327ad8", "#80bcfa");
  const inner = ramp("#8ca4cc", "#b4cae6", "#dcecfa", "#ffffff");
  const glass = ramp("#6a9cc4", "#a2cce6", "#d8f2fc", "#ffffff");
  const cap = ramp("#545c7c", "#8890ac", "#c6cede", "#ffffff");
  const labels = ["#e8507a", "#2ab87c", "#f0a81e", "#9060d8", "#2ab87c", "#e8507a"].map(hex);
  const W = 24, D = 16, H = 20;
  return {
    still() {
      box(-W, -D, -2, 2 * W, 2 * D, 3, blue);
      // 奥の壁と底の保冷材
      box(-W, -D, 1, 2 * W, 4, H - 1, blue);
      box(-W, -D, 1, 4, 2 * D, H - 1, blue);
      quad([-W + 4, -D + 4.1, 1], [W - 4, -D + 4.1, 1], [W - 4, -D + 4.1, H - 1], [-W + 4, -D + 4.1, H - 1], inner[1]);
      quad([-W + 4.1, -D + 4, 1], [-W + 4.1, D - 4, 1], [-W + 4.1, D - 4, H - 1], [-W + 4.1, -D + 4, H - 1], inner[0]);
      quad([-W, -D, 1.2], [W, -D, 1.2], [W, D, 1.2], [-W, D, 1.2], inner[1]);
      // 開いたふた
      G();
      const up = [0, -0.42, 0.91], nor = [0, 0.91, 0.42];
      const c = add([0, -D + 1, H], up, D * 0.85);
      obox(c, [W, 0, 0], [0, up[1] * D * 0.85, up[2] * D * 0.85], [0, nor[1] * 1.8, nor[2] * 1.8], blue);
      G();
      obox(add(c, nor, 2.2), [W - 3.5, 0, 0], [0, up[1] * (D * 0.85 - 3), up[2] * (D * 0.85 - 3)], [0, nor[1] * 0.5, nor[2] * 0.5], (u, v, lv, x, y, z) => z > H + 19 || z < H + 6 ? inner[1] : Math.abs(x + (z - H) * 1.1) < 2.2 ? inner[3] : inner[2]);
      // 6本の薬瓶
      for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
        const x = -12 + i * 12, y = -5 + j * 10;
        const m = labels[j * 3 + i];
        G();
        tube([x, y, 4], [x, y, 23], 4.3, 4.3, (u, v, lv) => {
          if (v > 0.83 && v < 0.9) return WHITE;
          if (u > 0.2 && u < 0.62) return u > 0.36 && u < 0.46 ? WHITE : m;
          return glass[Math.min(3, lv + 1)];
        }, glass[2], 24);
        tube([x, y, 23], [x, y, 25], 2.8, 2.8, glass, null);
        G();
        tube([x, y, 25], [x, y, 28.5], 3.6, 3.6, cap, (u, v) => u * u + v * v < 0.3 ? cap[3] : cap[2]);
      }
      // 右と手前の壁
      G();
      box(W - 4, -D + 4, 1, 4, 2 * D - 4, H - 9, blue);
      G();
      box(-W, D - 4, 1, 2 * W - 4, 4, H - 9, blue);
      line([-W, D, H - 8], [W, D, H - 8], blue[3], 2);
      line([W, -D, H - 8], [W, D, H - 8], blue[3], 2);
      // 雪の結晶マーク
      const s = (dx, dz) => [dx - 2, D + 0.3, 6.5 + dz];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + Math.PI / 2;
        line(s(0, 0), s(Math.cos(a) * 5.6, Math.sin(a) * 5.6), WHITE, 3);
        dot(s(Math.cos(a + 0.45) * 4.2, Math.sin(a + 0.45) * 4.2), WHITE, 4);
        dot(s(Math.cos(a - 0.45) * 4.2, Math.sin(a - 0.45) * 4.2), WHITE, 4);
      }
    },
    over(t) {
      // 縁からあふれる冷気
      const spots = [[-23, 15, 16], [18, 17, 16], [25, 5, 16], [25, -11, 16]];
      const white = hex("#f4faff"), shade = hex("#b4d0f0"), edge = hex("#7c9cd0");
      spots.forEach((p, i) => {
        const k = (t / 48 + i * 0.37) % 1;
        const out = i < 2 ? [0, 1] : [1, 0];
        const q = [p[0] + out[0] * k * 6 + Math.sin(k * TAU + i) * 2, p[1] + out[1] * k * 6, p[2] - k * 12];
        const r = Math.sin(Math.min(1, k * 1.1) * Math.PI) * 3.4 * S + 0.2;
        for (const [ox, oy, rr] of [[0, 0, r], [-r, 1, r * 0.7], [r, 1, r * 0.65]]) {
          const R = Math.round(rr);
          if (R < 1) continue;
          for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
            const d = x * x + y * y;
            if (d > R * R + R * 0.6) continue;
            pix(q, y > R * 0.4 ? shade : d > R * R - R * 0.4 && y > 0 ? edge : white, x + Math.round(ox), y + oy);
          }
        }
      });
      spark([-12, -2, 24], 3 * pulse(t, 4, 9, 13, 19), WHITE, blue[1]);
      spark([12, 6, 22], 3 * pulse(t, 26, 31, 35, 41), WHITE, blue[1]);
    }
  };
}
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), zb = new Float32Array(N * N), gr = new Int16Array(N * N);
  const TAU = Math.PI * 2;
  let group = 1;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗い順の4階調（右面・左面・上面・ハイライト）
  function ramp(a, b, c, d) { return [hex(a), hex(b), hex(c), hex(d)]; }
  const K = hex("#251728"), WHITE = hex("#fffefd");
  function G() { group++; }
  function add(a, b, s = 1) { return [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // 斜め投影 sx = cx + (x - y), sy = cy + (x + y) / 2 - z
  function sx(p) { return OX + (p[0] - p[1]) * S; }
  function sy(p) { return OY + ((p[0] + p[1]) / 2 - p[2]) * S; }
  function level(nx, ny, nz) {
    const l = (0.12 * nx + 0.5 * ny + 0.857 * nz) / (Math.hypot(nx, ny, nz) || 1);
    return l > 0.955 ? 3 : l > 0.66 ? 2 : l > 0.3 ? 1 : 0;
  }
  function paint(i, depth, mat, lv, u, v, x, y, z) {
    if (depth <= zb[i]) return;
    let m = typeof mat === "function" ? mat(u, v, lv, x, y, z) : mat;
    if (typeof m !== "number") m = m[lv];
    if (!m) return;
    col[i] = m; zb[i] = depth; gr[i] = group;
  }
  function tri(a, b, c, mat, n) {
    let nx, ny, nz;
    if (n) { nx = n[0]; ny = n[1]; nz = n[2]; }
    else {
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const fx = c[0] - a[0], fy = c[1] - a[1], fz = c[2] - a[2];
      nx = ey * fz - ez * fy; ny = ez * fx - ex * fz; nz = ex * fy - ey * fx;
    }
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const lv = level(nx, ny, nz);
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b), cx = sx(c), cy = sy(c);
    const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(1, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(N - 2, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(1, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(N - 2, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const qx = x + 0.5, qy = y + 0.5;
        const w0 = ((bx - qx) * (cy - qy) - (by - qy) * (cx - qx)) / area;
        const w1 = ((cx - qx) * (ay - qy) - (cy - qy) * (ax - qx)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < -0.002 || w1 < -0.002 || w2 < -0.002) continue;
        const px = w0 * a[0] + w1 * b[0] + w2 * c[0];
        const py = w0 * a[1] + w1 * b[1] + w2 * c[1];
        const pz = w0 * a[2] + w1 * b[2] + w2 * c[2];
        paint(y * N + x, px + py + pz, mat, lv, w0 * a[3] + w1 * b[3] + w2 * c[3], w0 * a[4] + w1 * b[4] + w2 * c[4], px, py, pz);
      }
    }
  }
  function vt(p, u, v) { return [p[0], p[1], p[2], u, v]; }
  function quad(a, b, c, d, mat, n) {
    const p = vt(a, 0, 0), q = vt(b, 1, 0), r = vt(c, 1, 1), s = vt(d, 0, 1);
    tri(p, q, r, mat, n); tri(p, r, s, mat, n);
  }
  // 中心と3本の半軸で置く直方体
  function obox(c, ax, ay, az, mat) {
    const P = (i, j, k) => add(add(add(c, ax, i), ay, j), az, k);
    for (const s of [-1, 1]) {
      quad(P(s, -1, -1), P(s, 1, -1), P(s, 1, 1), P(s, -1, 1), mat);
      quad(P(-1, s, -1), P(1, s, -1), P(1, s, 1), P(-1, s, 1), mat);
      quad(P(-1, -1, s), P(1, -1, s), P(1, 1, s), P(-1, 1, s), mat);
    }
  }
  function box(x, y, z, w, d, h, mat) {
    obox([x + w / 2, y + d / 2, z + h / 2], [w / 2, 0, 0], [0, d / 2, 0], [0, 0, h / 2], mat);
  }
  function basis(d) {
    const l = Math.hypot(d[0], d[1], d[2]) || 1, w = [d[0] / l, d[1] / l, d[2] / l];
    const h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]];
    const m = Math.hypot(u[0], u[1], u[2]);
    u = [u[0] / m, u[1] / m, u[2] / m];
    return [u, [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], w, l];
  }
  // 任意の向きの円柱・円すい台。u は軸方向、v は周方向
  function tube(a, b, r0, r1, mat, cap, seg = 20) {
    const [e, f, w, len] = basis([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const slope = (r0 - r1) / len;
    const rim = (c, r, t) => add(add(c, e, Math.cos(t) * r), f, Math.sin(t) * r);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU, m = (t0 + t1) / 2;
      const n = add(add([w[0] * slope, w[1] * slope, w[2] * slope], e, Math.cos(m)), f, Math.sin(m));
      const p = vt(rim(a, r0, t0), 0, i / seg), q = vt(rim(a, r0, t1), 0, (i + 1) / seg);
      const r = vt(rim(b, r1, t1), 1, (i + 1) / seg), s = vt(rim(b, r1, t0), 1, i / seg);
      const facing = n[0] + n[1] + n[2] > -0.05;
      if (facing || !cap) { tri(p, q, r, mat, n); tri(p, r, s, mat, n); }
    }
    if (cap) disc(b, [e[0] * r1, e[1] * r1, e[2] * r1], [f[0] * r1, f[1] * r1, f[2] * r1], cap);
  }
  // 2本の半径ベクトルで張る楕円板。u, v は板の中の座標（-1〜1）
  function disc(c, a, b, mat, seg = 24) {
    const mid = vt(c, 0, 0);
    for (let i = 0; i < seg; i++) {
      const t0 = i / seg * TAU, t1 = (i + 1) / seg * TAU;
      tri(mid, vt(add(add(c, a, Math.cos(t0)), b, Math.sin(t0)), Math.cos(t0), Math.sin(t0)),
        vt(add(add(c, a, Math.cos(t1)), b, Math.sin(t1)), Math.cos(t1), Math.sin(t1)), mat);
    }
  }
  // 視線 (1,1,1) と楕円体の交点を画素ごとに解く
  function ball(c, r, mat) {
    const rx = typeof r === "number" ? r : r[0], ry = typeof r === "number" ? r : r[1], rz = typeof r === "number" ? r : r[2];
    const cx = sx(c), cy = sy(c), w = (rx + ry) * S + 1, h = (Math.max(rx, ry) + rz) * S + 1;
    const x0 = Math.max(1, Math.floor(cx - w)), x1 = Math.min(N - 2, Math.ceil(cx + w));
    const y0 = Math.max(1, Math.floor(cy - h)), y1 = Math.min(N - 2, Math.ceil(cy + h));
    const A = 1 / (rx * rx) + 1 / (ry * ry) + 1 / (rz * rz);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const X = (x + 0.5 - OX) / S, Y = (y + 0.5 - OY) / S;
        const ox = Y + X / 2 - c[0], oy = Y - X / 2 - c[1], oz = -c[2];
        const B = ox / (rx * rx) + oy / (ry * ry) + oz / (rz * rz);
        const C = ox * ox / (rx * rx) + oy * oy / (ry * ry) + oz * oz / (rz * rz) - 1;
        const D = B * B - A * C;
        if (D < 0) continue;
        const k = (-B + Math.sqrt(D)) / A;
        const dx = ox + k, dy = oy + k, dz = oz + k;
        const u = (Math.atan2(dy, dx) / TAU + 1) % 1, v = Math.max(0, Math.min(1, (dz / rz + 1) / 2));
        paint(y * N + x, 2 * Y + 3 * k, mat, level(dx / (rx * rx), dy / (ry * ry), dz / (rz * rz)), u, v, c[0] + dx, c[1] + dy, c[2] + dz);
      }
    }
  }
  function rod(a, b, r, mat, r2 = r) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, Math.min(r, r2) * 0.45)));
    for (let i = 0; i <= n; i++) ball(mix(a, b, i / n), r + (r2 - r) * i / n, mat);
  }
  function path(p, r, mat) { for (let i = 1; i < p.length; i++) rod(p[i - 1], p[i], r, mat); }
  function put(x, y, depth, c) {
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    const i = y * N + x;
    if (col[i] && depth < zb[i]) return;
    if (!col[i]) { gr[i] = group; zb[i] = depth; }
    col[i] = c;
  }
  // 1px の模様線。bias 分だけ手前扱いにする
  function line(a, b, c, bias = 1.5) {
    const ax = sx(a), ay = sy(a), bx = sx(b), by = sy(b);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t), da + (db - da) * t + bias, c);
    }
  }
  function dot(p, c, bias = 1.5, dx = 0, dy = 0) {
    put(Math.floor(sx(p)) + dx, Math.floor(sy(p)) + dy, p[0] + p[1] + p[2] + bias, c);
  }
  // 仕上げの後に重ねる光やしぶき（画面の画素単位）
  function pix(p, c, dx = 0, dy = 0) {
    const x = Math.floor(sx(p)) + dx, y = Math.floor(sy(p)) + dy;
    if (x < 1 || y < 1 || x > N - 2 || y > N - 2) return;
    screen[y * N + x] = c;
  }
  function spark(p, r, c = WHITE, edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    if (edge) {
      for (let i = -r; i <= r; i++) for (let j = -1; j <= 1; j += 2) { pix(p, edge, i, j); pix(p, edge, j, i); }
      pix(p, edge, r + 1, 0); pix(p, edge, -r - 1, 0); pix(p, edge, 0, r + 1); pix(p, edge, 0, -r - 1);
    }
    for (let i = -r; i <= r; i++) { pix(p, c, i, 0); pix(p, c, 0, i); }
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function ease(x) { return x * x * (3 - 2 * x); }
  // 外周の輪郭と、手前の部品との段差の影
  function finish() {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x, c = col[i];
        if (!c) {
          screen[i] = (x > 0 && col[i - 1]) || (x < N - 1 && col[i + 1]) || (y > 0 && col[i - N]) || (y < N - 1 && col[i + N]) ? K : 0;
          continue;
        }
        let edge = false;
        for (const j of [i - 1, i + 1, i - N, i + N]) {
          if (col[j] && gr[j] !== gr[i] && zb[j] - zb[i] > 3) { edge = true; break; }
        }
        screen[i] = edge ? (0xff000000 | (((c & 0xfefefe) >>> 1) + 0x140a10)) >>> 0 : c;
      }
    }
  }
  zb.fill(-1e9);
  const art = scene();
  if (art.still) art.still();
  const baseCol = col.slice(), baseZ = zb.slice(), baseG = gr.slice(), baseGroup = group;

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    col.set(baseCol); zb.set(baseZ); gr.set(baseG); group = baseGroup;
    if (art.move) art.move(t);
    finish();
    if (art.over) art.over(t);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return vaccine_vial_carrier_iso;
}
]);
