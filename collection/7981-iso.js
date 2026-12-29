window.pixelBatch("7981-iso",[
function(){
const ceramic_match_striker_iso = (() => {
  const N = 80, S = 0.919, OX = 41, OY = 66;
  function scene() {
  const blue = ramp("#172358", "#23388c", "#3558c4", "#8cb4ff");
  const clay = ramp("#8a4a30", "#b46a40", "#d8935c", "#f0ba82");
  const wood = ramp("#a8723c", "#d09c58", "#f0c880", "#ffe8b4");
  const red = ramp("#7c1428", "#b4242e", "#e84438", "#ff9070");
  const prof = [[10, 0], [15.5, 3], [18, 9], [18, 14], [15.5, 20], [10.5, 24], [10, 27], [12, 29]];
  return {
    still() {
      for (let i = 1; i < prof.length; i++) {
        const [r0, z0] = prof[i - 1], [r1, z1] = prof[i];
        const band = z1 <= 14 && z0 >= 3;
        tube([0, 0, z0], [0, 0, z1], r0, r1, (u, v, lv) => {
          if (band) return ((Math.floor(v * 72) * 7 + Math.floor(u * 5) * 3) % 11 === 0) ? clay[Math.max(0, lv - 1)] : clay;
          return blue;
        }, null, 36);
      }
      G();
      disc([0, 0, 29], [12, 0, 0], [0, 12, 0], (u, v) => u * u + v * v > 0.66 ? blue[3] : u + v < -0.3 ? blue[0] : K);
      // 釉薬の照り
      line([-3, 17.6, 17], [-7, 14.6, 20.5], blue[3], 4);
      line([-9, 15.5, 15], [-9, 15.5, 16], WHITE, 5);
    },
    move(t) {
      const sway = Math.sin(t / 48 * TAU);
      const sticks = [[-6, -2, -13, -4, 45], [-1, -6, -3, -12, 49], [5, -3, 11, -9, 46], [-4, 3, -10, 6, 42], [6, 3, 13, 3, 43], [1, 4, 2, 9, 47]];
      sticks.forEach(([x0, y0, x1, y1, z], i) => {
        G();
        const tip = [x1 + sway * 0.5 * (i % 2 ? 1 : -1), y1, z];
        rod([x0, y0, 25], tip, 1.05, wood);
        ball(add(tip, [0, 0, 1.6]), [2.5, 2.5, 3.2], red);
      });
    },
    over(t) {
      spark([-3, -12, 52], 4 * pulse(t, 6, 12, 16, 24), hex("#fff0a0"));
      spark([11, -9, 49], 2 * pulse(t, 28, 32, 34, 40), WHITE);
      spark([-9, 15.5, 16], 2 * pulse(t, 36, 40, 42, 47));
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
return ceramic_match_striker_iso;
},
function(){
const fx_dandelion_wish_drift_iso = (() => {
  const N = 80, S = 0.554, OX = 40, OY = 41;
  function scene() {
  const fluff = ramp("#8d9ccc", "#b9c6e6", "#eef3ff", "#ffffff");
  const seed = ramp("#4a2c22", "#74482a", "#a66c34", "#d49a54");
  const gold = ramp("#b86c1e", "#eca028", "#ffd24a", "#fff3a0");
  const wind = [hex("#6fbf93"), hex("#a9e4bc"), hex("#f4fff8"), hex("#4a9a7a")];
  const along = (u, off, t) => {
    const w = Math.sin(u * TAU * 1.5 + off - t / 48 * TAU) * 5;
    return [w * 0.7 - off * 1.35, 24 - 48 * u - w * 0.2, -22 + 44 * u + off * 0.75];
  };
  return {
    move(t) {
      // 風の流線
      [[-9, 0.0], [0, 0.33], [9, 0.66]].forEach(([off, ph], n) => {
        G();
        for (let i = 0; i < 40; i++) {
          const k = i / 40, moving = ((k - t / 48 + ph) % 1 + 1) % 1;
          if (moving > 0.62) continue;
          const r = moving < 0.12 || moving > 0.5 ? 0.5 : 1;
          const c = moving > 0.4 ? wind[2] : moving > 0.18 ? wind[1] : wind[0];
          rod(along(k, off, t), along(k + 0.026, off, t), r, c);
        }
      });
      const offs = [-13, 9, -1, 14, -7, 4];
      for (let i = 0; i < 6; i++) {
        G();
        const u = (i / 6 + t / 48) % 1;
        const fade = Math.min(1, 0.4 + Math.min(u, 1 - u) * 5);
        const c = along(u, offs[i], t);
        const spin = t / 48 * TAU * (i % 2 ? 1 : -1) + i;
        const head = add(c, [Math.cos(spin) * 1.5, Math.sin(spin) * 1.5, 6]);
        const bottom = add(c, [-Math.cos(spin) * 1.5, -Math.sin(spin) * 1.5, -3]);
        line(bottom, head, wind[3], 0);
        ball(bottom, [1.3, 1.3, 2.2], seed);
        for (let j = 0; j < 9; j++) {
          const a = spin + j / 9 * TAU;
          const tip = add(head, [Math.cos(a) * 7.5 * fade, Math.sin(a) * 7.5 * fade, (3 + (j % 3)) * fade]);
          line(head, tip, fluff[0], 1);
          dot(tip, fluff[3], 2); dot(tip, fluff[1], 2, 0, 1); dot(tip, fluff[2], 2, 1, 0);
        }
        ball(head, 1.8, fluff);
      }
      for (let i = 0; i < 7; i++) {
        G();
        const u = (i / 7 + t / 48 + 0.07) % 1;
        const p = along(u, (i * 11) % 27 - 13, t);
        ball(add(p, [3, -3, -3]), 1.2 + Math.sin((t / 24 + i / 7) * TAU) * 0.6 + 0.5, gold);
      }
    },
    over(t) {
      spark(along(0.3, 14, t), 3 * pulse(t, 2, 8, 12, 20), hex("#fff3a0"));
      spark(along(0.7, -12, t), 3 * pulse(t, 24, 30, 34, 44), hex("#fff3a0"));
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
return fx_dandelion_wish_drift_iso;
},
function(){
const toy_popcorn_popper_walker_iso = (() => {
  const N = 80, S = 0.819, OX = 43, OY = 55;
  function scene() {
  const white = ramp("#a2aac8", "#ccd4e8", "#f4f6fc", "#ffffff");
  const blue = ramp("#1a3484", "#2654bc", "#3a82e8", "#8cc6ff");
  const red = ramp("#8a1a30", "#c02c38", "#ee4c42", "#ff9678");
  const yellow = ramp("#b4701a", "#e8a41e", "#ffd232", "#fff48c");
  const green = ramp("#1c6a44", "#2a9a52", "#48cc62", "#a6f49a");
  const glass = ramp("#6e9cc0", "#98c6e0", "#c8ecf8", "#ffffff");
  const C = [6, 0, 8], R = 15;
  return {
    still() {
      // 台車の皿
      tube([6, 0, 0], [6, 0, 7], 14, 16.5, red, null, 32);
      disc([6, 0, 7], [16.5, 0, 0], [0, 16.5, 0], (u, v) => u * u + v * v > 0.78 ? red[3] : hex("#c3d8ee"), 32);
      G();
      // 押し棒と握り玉
      rod([-7, 0, 6], [-31, 0, 36], 1.7, white);
      G();
      rod([-31, -6, 36], [-31, 6, 36], 2.4, red);
      ball([-31, -7, 36], 3.4, yellow); ball([-31, 7, 36], 3.4, yellow);
    },
    move(t) {
      const spin = t / 24 * TAU;
      // 後輪・前輪
      for (const s of [-1, 1]) {
        G();
        const y = s * 18.5;
        tube([6, y - 2.2, 1], [6, y + 2.2, 1], 9, 9, blue, (u, v) => {
          const r = Math.hypot(u, v), a = Math.atan2(v, u) + spin * s;
          if (r > 0.72) return blue[1];
          if (r < 0.26) return yellow[2];
          return ((a / TAU * 5) % 1 + 1) % 1 < 0.5 ? blue[3] : blue[2];
        }, 28);
        ball([6, y + 2.6, 1], 1.8, yellow);
      }
      G();
      const balls = [[-7, -3, red, 0], [-1, 7, blue, 13], [6, -7, yellow, 29], [3, 2, green, 7], [9, 4, red, 37], [-3, -8, yellow, 19], [8, -1, blue, 43]];
      balls.forEach(([x, y, m, ph], i) => {
        G();
        const k = ((t + ph) % (i % 2 ? 16 : 24)) / (i % 2 ? 16 : 24);
        const z = 10.5 + 4 * k * (1 - k) * (i % 3 === 0 ? 11 : 8);
        ball([C[0] + x * 0.9, C[1] + y * 0.9, z], 3.7, m);
      });
    },
    over() {
      // ガラスドームの縁と映り込み（中の玉は透けて見える）
      const P = (a, h) => [C[0] + Math.cos(a) * R * Math.cos(h), C[1] + Math.sin(a) * R * Math.cos(h), C[2] + R * 1.12 * Math.sin(h)];
      for (let j = 0; j < 9; j++) for (let i = 0; i < 90; i++) {
        const a = i / 90 * TAU, h = j / 9 * Math.PI / 2;
        if (Math.cos(a - 0.8) > 0.2 && (i + j * 3) % 9 === 0 && j % 2) pix(P(a, h), glass[2]);
      }
      // 外形（視線に直交する大円）
      for (let i = 0; i <= 150; i++) {
        const a = i / 150 * Math.PI;
        const h = Math.cos(a), v = Math.sin(a);
        const x = Math.floor(OX + (C[0] - C[1]) * S + h * R * 1.414 * S);
        const y = Math.floor(OY + ((C[0] + C[1]) / 2 - C[2]) * S - v * R * 1.36 * S);
        for (const [dx, dy, c] of [[0, 0, glass[0]], [h < 0 ? 1 : -1, 1, glass[2]]]) if (y + dy < N - 1 && x + dx > 0) screen[(y + dy) * N + x + dx] = c;
      }
      for (let i = 0; i < 26; i++) {
        const h = 0.35 + i / 26 * 0.75;
        pix(P(2.25, h), WHITE); pix(P(2.25, h), WHITE, 1, 0);
        if (i < 7) pix(P(2.3, 0.1 + i / 40), WHITE);
      }
      spark([6, 0, 8 + R * 1.12 + 2], 1, yellow[3]);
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
return toy_popcorn_popper_walker_iso;
},
function(){
const orient_control_flag_iso = (() => {
  const N = 80, S = 0.781, OX = 38, OY = 53;
  function scene() {
  const white = ramp("#9ea6c2", "#c9cfe2", "#f3f4fa", "#ffffff");
  const red = ramp("#86162c", "#bc2634", "#ea4038", "#ff8c6c");
  const grass = ramp("#1e5638", "#2e8044", "#56b04e", "#a4e070");
  const soil = ramp("#4a2e2c", "#6c4434", "#94623e", "#c09060");
  const metal = ramp("#3a4260", "#5c6888", "#96a4c0", "#d8e2f2");
  const yellow = ramp("#b4701a", "#e8a41e", "#ffd232", "#fff48c");
  return {
    still() {
      box(-17, -17, -8, 34, 34, 5, soil);
      box(-17, -17, -3, 34, 34, 3, (u, v, lv, x, y, z) => z > -0.2 ? ((Math.floor(x * 0.7) * 3 + Math.floor(y * 0.7) * 5) % 13 === 0 ? grass[3] : grass) : grass[0]);
      for (const [x, y, h] of [[-12, 9, 8], [9, 11, 6], [13, -8, 7], [-10, -11, 5], [4, 13, 4], [-14, -1, 5]]) {
        G();
        for (const [dx, dy, k] of [[-3, 1, 0.7], [0, 0, 1], [3, -1, 0.75]]) tube([x, y, 0], [x + dx, y + dy, h * k], 1.6, 0.2, grass);
        dot([x, y + 1, h + 1], yellow[2], 4);
      }
      G();
      tube([0, 0, 0], [0, 0, 44], 1.8, 1.8, (u) => Math.floor(u * 9) % 2 ? red : white, white);
      tube([0, 0, 0], [0, 0, 3], 3.4, 2.6, metal, metal);
    },
    move(t) {
      const sway = Math.sin(t / 48 * TAU), turn = sway * 0.22 + 0.15;
      G();
      const R = 14, z1 = 44 + Math.sin(t / 24 * TAU) * 0.6, z0 = z1 - 23;
      const corner = i => {
        const a = turn + i / 3 * TAU + Math.PI / 4;
        return [Math.cos(a) * R + sway * 1.5, Math.sin(a) * R - sway * 1.5];
      };
      for (let i = 0; i < 3; i++) {
        const a = corner(i), b = corner((i + 1) % 3);
        const m = (u, v, lv) => Math.abs(u + v - 1) < 0.035 ? red[0] : u < 0.06 || u > 0.94 || v > 0.94 || v < 0.06 ? metal[1] : u + v > 1 ? red[lv + 1] : white[lv + 1];
        quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], m);
      }
      G();
      tri(vt([...corner(0), z1], 0, 0), vt([...corner(1), z1], 0, 0), vt([0, 0, z1], 0, 0), red[3]);
      tri(vt([...corner(1), z1], 0, 0), vt([...corner(2), z1], 0, 0), vt([0, 0, z1], 0, 0), white[2]);
      tri(vt([...corner(2), z1], 0, 0), vt([...corner(0), z1], 0, 0), vt([0, 0, z1], 0, 0), white[3]);
      G();
      for (let i = 0; i < 3; i++) rod([0, 0, 49], [...corner(i), z1], 0.6, metal);
      rod([0, 0, 43], [0, 0, 49], 1.6, metal);
      ball([0, 0, 50], 2.6, yellow);
      // 紐でつるしたパンチ
      G();
      const hang = [13 - sway * 2, 11 + sway * 2, 9];
      path([[1, 1, 23], [8, 7, 17], hang], 0.6, soil);
      G();
      obox(add(hang, [0, 0, -3]), [3.6, 0, 0], [0, 1.8, 0], [0, 0, 3.6], red);
      obox(add(hang, [0, 1.9, -3]), [2.4, 0, 0], [0, 0.4, 0], [0, 0, 1], metal);
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z += 2) dot(add(hang, [x * 1.4, 2.6, -5 - z * 0.6]), K, 4);
    },
    over(t) {
      const leaf = [[0, 0, 3], [1, 0, 3], [1, -1, 2], [2, -1, 2], [2, 0, 1], [3, -1, 1], [-1, 1, 1], [0, 1, 1]];
      for (let i = 0; i < 2; i++) {
        const k = (t / 48 + i / 2) % 1;
        const p = [-18 + k * 36, i * 6 - 14 - k * 4, 40 - i * 14 + Math.sin(k * TAU * 2) * 4];
        if (k < 0.3 || k > 0.7) for (const [x, y, c] of leaf) pix(p, grass[c], x, y);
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
return orient_control_flag_iso;
},
function(){
const knitted_fingerless_mitts_iso = (() => {
  const N = 80, S = 0.85, OX = 40, OY = 61;
  function scene() {
  const red = ramp("#7a1430", "#aa2238", "#d8383e", "#f87060");
  const white = ramp("#a8a4c0", "#d0cede", "#f6f2f4", "#ffffff");
  const skin = ramp("#b4685a", "#de9478", "#fcbe98", "#ffe0c4");
  // 雪の結晶（9x9）
  const flake = ["....#....", ".#..#..#.", "..#.#.#..", "...###...", "####.####", "...###...", "..#.#.#..", ".#..#..#.", "....#...."];
  const knit = (u, v, l) => {
    const lv = Math.min(2, l + 1);
    const z = u * 34;
    const a = Math.floor(v * 40);
    if (u < 0.17 || u > 0.87) return (a % 3 === 0 ? red[Math.max(0, lv - 1)] : u < 0.05 || u > 0.95 ? white : red);
    if ((z > 6.2 && z < 7.6) || (z > 27.6 && z < 29)) return white;
    if ((z > 8.6 && z < 10) || (z > 25.6 && z < 26.8)) return a % 2 ? white : red;
    const col = Math.floor(((v - 0.375 + 2) % 1) * 40) - 16, row = Math.floor((z - 12) / 1.45);
    if (row >= 0 && row < 9 && col >= 0 && col < 9 && flake[8 - row][col] === "#") return white[3];
    return (a + Math.floor(z * 1.4)) % 7 === 0 ? red[Math.max(0, lv - 1)] : red[lv];
  };
  return {
    move(t) {
      const sway = Math.sin(t / 48 * TAU);
      // left=-1 は画面左、+1 は画面右
      for (const side of [-1, 1]) {
        const base = [side * 12, -side * 12, 0];
        const lean = side * sway * 2.6;
        const top = add(base, [-side * 1.5 + lean, side * 1.5 - lean, 34]);
        const mid = mix(base, top, 0.5);
        G();
        tube(base, mid, 8, 7.4, (u, v, lv) => knit(u * 0.5, v, lv), null, 32);
        tube(mid, top, 7.4, 9, (u, v, lv) => knit(0.5 + u * 0.5, v, lv), null, 32);
        disc(top, [9, 0, 0], [0, 9, 0], (u, v) => u * u + v * v > 0.6 ? red[3] : hex("#4a1022"), 32);
        // 4本指
        const across = [0.7071, -0.7071, 0];
        for (let i = 0; i < 4; i++) {
          G();
          const s = (i - 1.5) * 4.1;
          const len = [8, 10.5, 11, 9][side < 0 ? i : 3 - i];
          const from = add(add(top, across, s), [0, 0, -2]);
          const to = add(add(top, across, s * 1.12), [0, 0, len]);
          rod(from, to, 2.15, skin);
          tube(add(from, [0, 0, 1]), add(from, [0, 0, 4]), 2.6, 2.6, red, null, 12);
          dot(add(to, [1.5, 1.5, 0.5]), skin[3], 3);
        }
        // 親指（向かい合わせ）
        G();
        const root = add(mid, across, -side * 6);
        const t0 = add(root, [3, 3, 5]), t1 = add(add(root, across, -side * 6), [3, 3, 11 + sway * side]);
        rod(t0, t1, 2.3, skin);
        rod(root, mix(t0, t1, 0.35), 3.6, red, 3);
      }
    },
    over(t) {
      const heart = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
      const p = [0, 0, 49 + Math.sin(t / 24 * TAU) * 2];
      for (let j = -1; j <= 6; j++) for (let i = -1; i <= 7; i++) {
        const has = (x, y) => heart[y] && heart[y][x] === "#";
        if (has(i, j)) pix(p, i < 3 && j < 2 ? hex("#ff9ab0") : hex("#f0567a"), i - 3, j - 3);
        else if (has(i - 1, j) || has(i + 1, j) || has(i, j - 1) || has(i, j + 1)) pix(p, K, i - 3, j - 3);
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
return knitted_fingerless_mitts_iso;
},
function(){
const chrysanthemum_flower_tea_iso = (() => {
  const N = 80, S = 0.872, OX = 40, OY = 53;
  function scene() {
  const tea = ramp("#c9a440", "#e4c85a", "#f6e58a", "#fff8c4");
  const petal = ramp("#c66a12", "#ee9a14", "#ffc61e", "#ffee6a");
  const glass = ramp("#6a98bc", "#9cc8e2", "#d2f0fa", "#ffffff");
  const wood = ramp("#4a2a30", "#743e32", "#a2643e", "#d29660");
  const flower = (c, r, spin) => {
    G();
    for (let layer = 0; layer < 2; layer++) {
      const n = layer ? 7 : 10, rr = r * (layer ? 0.62 : 1), z = layer * 2.2;
      for (let i = 0; i < n; i++) {
        const a = spin + i / n * TAU + layer * 0.3;
        G();
        rod(add(c, [0, 0, z]), add(c, [Math.cos(a) * rr, Math.sin(a) * rr, z + 0.6 + layer]), 0.8, i % 2 ? petal : petal[1], i % 2 ? 1.3 : 1.1);
        line(add(c, [Math.cos(a) * 2, Math.sin(a) * 2, z + 2]), add(c, [Math.cos(a) * rr, Math.sin(a) * rr, z + 2 + layer]), i % 2 ? petal[3] : petal[0], 3);
      }
    }
    ball(add(c, [0.6, 0.6, 3.2]), [2.2, 2.2, 1.8], ramp("#8a4a10", "#b46a12", "#dc8e18", "#ffc03a"));
  };
  return {
    still() {
      tube([0, 0, -5], [0, 0, 0], 25, 26, wood, (u, v) => {
        const r = Math.hypot(u, v);
        return r > 0.9 ? wood[3] : Math.floor(r * 9) % 3 === 0 ? wood[1] : wood[2];
      }, 36);
      G();
      // 湯の入った胴
      const prof = [[13, 0], [17, 3], [19, 10], [20, 18], [20, 23]];
      for (let i = 1; i < prof.length; i++) {
        const [r0, z0] = prof[i - 1], [r1, z1] = prof[i];
        tube([0, 0, z0], [0, 0, z1], r0, r1, (u, v, lv) => {
          const a = v * 36;
          if (a > 11.2 && a < 12.3) return glass[3];
          if (i === 1) return u < 0.55 ? glass[0] : glass[1];
          return lv === 0 ? tea[0] : tea[Math.min(3, lv + (i === 4 ? 1 : 0))];
        }, null, 36);
      }
      disc([0, 0, 23], [20, 0, 0], [0, 20, 0], (u, v) => u * u + v * v > 0.82 ? tea[3] : tea[2], 36);
    },
    move(t) {
      const a = t / 48 * TAU;
      flower([-9 + Math.cos(a), 3, 23.5 + Math.sin(a) * 0.7], 8.6, Math.sin(a) * 0.25);
      flower([6, -10 + Math.sin(a), 23.5 - Math.sin(a) * 0.7], 7.6, 1 - Math.sin(a) * 0.3);
      // 手前の花は湯の中に沈んで側面越しに見える
      const sunk = [14, 14, 11 + Math.sin(a + 2) * 1.6];
      G();
      for (let i = 0; i < 11; i++) {
        const q = i / 11 * TAU + Math.sin(a) * 0.3;
        const tip = add(sunk, [Math.cos(q) * 5, -Math.cos(q) * 5, Math.sin(q) * 6.4]);
        rod(sunk, tip, 0.9, petal, 1.2);
      }
      ball(add(sunk, [1, 1, 0]), 2.4, petal[1]);
      // ガラスの縁
      G();
      const ring = [];
      for (let i = 0; i <= 28; i++) { const q = i / 28 * TAU; ring.push([Math.cos(q) * 20.5, Math.sin(q) * 20.5, 30]); }
      for (let i = 1; i < ring.length; i++) rod(ring[i - 1], ring[i], 0.9, glass);
      for (const q of [-0.7854, 2.3562]) line([Math.cos(q) * 20.3, Math.sin(q) * 20.3, 23], [Math.cos(q) * 20.3, Math.sin(q) * 20.3, 30], glass[0], 0);
      line([2, 20.5, 6], [2, 20.5, 27], WHITE, 6);
      line([-3, 20, 18], [-3, 20, 25], glass[3], 6);
    },
    over(t) {
      for (let s = 0; s < 3; s++) {
        for (let i = 0; i < 14; i++) {
          const k = i / 14, rise = ((k - t / 48 + s / 3) % 1 + 1) % 1;
          if (rise > 0.66) continue;
          const w = Math.sin(k * TAU * 1.3 - t / 48 * TAU * 2 + s * 2) * 2.6;
          const p = [(s - 1) * 8 + w - 3, (1 - s) * 8 - w - 3, 33 + k * 19];
          pix(p, hex("#8fa4cc")); pix(p, k > 0.6 ? hex("#b8c8e4") : WHITE, 1, 0);
        }
      }
      spark([-14, 14.6, 28], 2 * pulse(t, 20, 24, 27, 32));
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
return chrysanthemum_flower_tea_iso;
},
function(){
const brass_crescent_hairpin_iso = (() => {
  const N = 80, S = 0.819, OX = 44, OY = 44;
  function scene() {
  const brass = ramp("#8a4c14", "#c68218", "#f2b62a", "#ffe878");
  const gem = ramp("#8a1c52", "#c2326e", "#f05c8e", "#ffb0c8");
  const F = 0.7071;
  // 画面に向いた面の座標（s=右, z=上, f=手前）
  const P = (s, z, f = 0) => [(f + s) * F, (f - s) * F, z];
  const star = (c, r, turn) => {
    G();
    const at = (i, f) => {
      const a = i / 10 * TAU + Math.PI / 2, rr = i % 2 ? r * 0.46 : r;
      return add(c, P(Math.cos(a) * rr * Math.cos(turn), Math.sin(a) * rr, Math.cos(a) * rr * Math.sin(turn) + f));
    };
    for (let i = 0; i < 10; i++) {
      quad(at(i, -1.2), at(i + 1, -1.2), at(i + 1, 1.2), at(i, 1.2), brass);
      tri(vt(add(c, P(0, 0, 3)), 0, 0), vt(at(i, 1.2), 0, 0), vt(at(i + 1, 1.2), 0, 0), i % 2 ? brass[3] : brass[2]);
    }
  };
  return {
    still() {
      // 三日月：外弧と内弧の帯を厚みつきで作る
      const n = 30, R = 19;
      const outer = i => { const a = 0.62 + i / n * 4.45; return [Math.cos(a) * R, 25 + Math.sin(a) * R]; };
      const inner = i => {
        const k = i / n, o = outer(i), w = Math.sin(k * Math.PI) * 10.5;
        const dx = -o[0], dz = 25 - o[1], l = Math.hypot(dx, dz);
        return [o[0] + dx / l * w, o[1] + dz / l * w];
      };
      for (let i = 0; i < n; i++) {
        const a = outer(i), b = outer(i + 1), c = inner(i + 1), d = inner(i);
        const q = (p, f) => P(p[0], p[1], f);
        quad(q(a, -2.4), q(b, -2.4), q(b, 2.4), q(a, 2.4), brass);
        quad(q(d, -2.4), q(c, -2.4), q(c, 2.4), q(d, 2.4), brass[0]);
        const e = j => mix([j[0], j[1], 0], [0, 0, 0], 0);
        const mo = e(a), mi = e(d), mo1 = e(b), mi1 = e(c);
        const m0 = mix(mo, mi, 0.3), m1 = mix(mo1, mi1, 0.3);
        quad(q(a, 2.4), q(b, 2.4), q(m1, 3.4), q(m0, 3.4), brass[3]);
        quad(q(m0, 3.4), q(m1, 3.4), q(c, 2.4), q(d, 2.4), brass[2]);
      }
      G();
      for (let i = 4; i < 27; i += 3) dot(P(outer(i)[0] * 0.86, 25 + (outer(i)[1] - 25) * 0.86, 4), brass[0], 3);
      G();
      // 一本足のかんざし
      rod(P(-12, 13, -1), P(-30, -11, -1), 2.3, brass, 0.7);
      ball(P(-12, 13, 0), 3.4, brass);
      G();
      ball(P(-16, 25, 4), 4, gem);
      dot(P(-17, 26.5, 8), WHITE, 6);
    },
    move(t) {
      const a = t / 48 * TAU;
      [[-3, 7, 21, 0, 6.4], [7, 8, 9, 1.8, 5.8]].forEach(([s, z, len, ph, r]) => {
        const swing = Math.sin(a + ph) * 0.26;
        G();
        for (let d = 1; d < len; d += 3.3) {
          const p = P(s + Math.sin(swing) * d, z - Math.cos(swing) * d, 1);
          ball(p, 1.45, brass);
        }
        star(P(s + Math.sin(swing) * (len + r - 1), z - Math.cos(swing) * (len + r - 1), 1), r, Math.sin(a + ph) * 0.5);
        ball(P(s, z, 1), 1.9, brass);
      });
    },
    over(t) {
      spark(P(9, -26, 6), 4 * pulse(t, 8, 14, 18, 26), hex("#fff6b4"));
      spark(P(-2, 44, 6), 3 * pulse(t, 26, 31, 35, 42), hex("#fff6b4"));
      spark(P(22, -6, 6), 2 * pulse(t, 0, 4, 6, 12));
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
return brass_crescent_hairpin_iso;
},
function(){
const dragonfly_wing_foil_iso = (() => {
  const N = 80, S = 0.932, OX = 46, OY = 47;
  function scene() {
  const gold = ramp("#96581a", "#cc8c22", "#f4c23a", "#fff08c");
  const hues = ["#5a3ca8", "#6a5ad0", "#5286e0", "#3cb4dc", "#4cd4c0", "#8ceaa4", "#cdf7c0", "#8ceaa4", "#4cd4c0", "#3cb4dc", "#5286e0", "#6a5ad0"].map(hex);
  return {
    move(t) {
      const a = t / 48 * TAU;
      // 2枚の翅片。根元・向き・長さ・幅・位相
      [[[-24, 6, -11], [20, -34, 32], 15, 0], [[-17, 17, -18], [34, -20, 9], 11, 2.1]].forEach(([root, dir, width, ph], n) => {
        const flut = Math.sin(a + ph) * 3.4;
        const side = n ? [-0.08, 0.08, 0.95] : [0.62, 0.3, -0.05];
        const at = (u, v, lift = 0) => {
          const w = width * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.06 + u * 0.93)), 0.6) * (0.55 + u * 0.55);
          const z = flut * u * u + lift;
          return [root[0] + dir[0] * u + side[0] * v * w, root[1] + dir[1] * u + side[1] * v * w, root[2] + dir[2] * u + side[2] * v * w + z];
        };
        G();
        const NU = 22, NV = 6;
        for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
          const u0 = i / NU, u1 = (i + 1) / NU, v0 = j / NV * 2 - 1, v1 = (j + 1) / NV * 2 - 1;
          const m = (p, q, lv, x, y, z) => {
            const h = (u0 + (u1 - u0) * p) * 8 + (v0 + (v1 - v0) * q) * 2.2 + t / 4 + n * 4 + Math.sin(u0 * 9 + v0 * 4) * 0.8;
            return hues[((Math.floor(h) % 12) + 12) % 12];
          };
          quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), m);
        }
        const run = (fn, r, mat, bias, thick) => {
          let prev = fn(0);
          for (let i = 1; i <= 20; i++) {
            const next = fn(i / 20);
            if (thick) rod(prev, next, r, mat); else line(prev, next, mat, bias);
            prev = next;
          }
        };
        // 翅脈
        for (let k = 0; k < 4; k++) {
          const u = 0.14 + k * 0.19;
          for (const s of [-1, 1]) line(at(u, 0.05 * s, 0.3), at(u + 0.16, 0.95 * s, 0.3), gold[2], 2);
        }
        run(k => at(k, 0, 0.4), 0, gold[1], 2, false);
        run(k => at(k, -1, 0.2), 0.75, gold, 0, true);
        run(k => at(k, 1, 0.2), 0.75, gold, 0, true);
        ball(at(0, 0), 3, gold);
        ball(at(0.88, -0.55, 1), 1.9, ramp("#4a1c5c", "#6e2c84", "#9a44ac", "#e096f0"));
      });
    },
    over(t) {
      spark([-3, -17, 22], 4 * pulse(t, 4, 10, 14, 22));
      spark([10, -2, -7], 3 * pulse(t, 24, 29, 33, 40));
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
return dragonfly_wing_foil_iso;
},
function(){
const waterphone_metal_bowl_iso = (() => {
  const N = 80, S = 0.745, OX = 40, OY = 59;
  function scene() {
  const steel = ramp("#333d62", "#596a92", "#93a8c8", "#e6f2ff");
  const rodm = ramp("#3c4870", "#6c7ea8", "#b0c2dc", "#ffffff");
  const brass = ramp("#8a5a22", "#c28c30", "#eec050", "#fff09a");
  const waves = [hex("#2f62c8"), hex("#4ea6ec"), hex("#9ae2ff")];
  return {
    still() {
      const prof = [[9, -7], [19, -5], [24, -1], [24, 2], [18, 5], [7, 7]];
      for (let i = 1; i < prof.length; i++) {
        const [r0, z0] = prof[i - 1], [r1, z1] = prof[i];
        tube([0, 0, z0], [0, 0, z1], r0, r1, (u, v, lv) => i === 3 ? steel[Math.min(3, lv + 1)] : steel, null, 36);
      }
      disc([0, 0, 7], [7, 0, 0], [0, 7, 0], steel);
      line([3, 23.8, 1], [-9, 22.2, 1], WHITE, 3);
    },
    move(t) {
      const a = t / 48 * TAU;
      for (let i = 0; i < 14; i++) {
        const q = i / 14 * TAU + 0.22, h = 13 + [10, 2, 7, 0, 12, 5, 8][i % 7];
        const sway = Math.sin(a * 2 + i * 1.7) * 1.5;
        const root = [Math.cos(q) * 21.5, Math.sin(q) * 21.5, 2];
        const tip = [Math.cos(q) * (23 + sway), Math.sin(q) * (23 + sway), h];
        G();
        ball(root, 1.8, brass);
        rod(root, tip, 0.75, rodm);
        ball(tip, 1.8, rodm);
      }
      G();
      tube([0, 0, 6], [0, 0, 9], 8, 6, brass, null);
      tube([0, 0, 8], [0, 0, 33], 6, 6, (u, v) => v > 0.84 && v < 0.89 ? steel[3] : steel, null, 28);
      tube([0, 0, 33], [0, 0, 36], 7.4, 7.4, brass, (u, v) => u * u + v * v < 0.55 ? K : brass[3], 28);
    },
    over(t) {
      for (let w = 0; w < 3; w++) {
        const k = (t / 48 + w / 3) % 1, r = 11 + k * 19;
        const c = waves[k < 0.35 ? 2 : k < 0.7 ? 1 : 0];
        for (let i = 0; i < 120; i++) {
          const q = i / 120 * TAU;
          // 画面の左右に開く音の弧だけを描く
          if (Math.abs(Math.cos(q + 0.7854)) > 0.42) continue;
          const p = [Math.cos(q) * r, Math.sin(q) * r, 41 + k * 9];
          pix(p, c);
          if (k < 0.55) pix(p, c, 0, 1);
        }
      }
      spark([-12, 19, 4], 2 * pulse(t, 10, 14, 18, 23));
      spark([16, -15, 26], 3 * pulse(t, 28, 33, 36, 42), waves[2]);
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
return waterphone_metal_bowl_iso;
},
function(){
const train_departure_flap_board_iso = (() => {
  const N = 80, S = 0.681, OX = 40, OY = 36;
  function scene() {
  const frame = ramp("#161a2e", "#282e48", "#414a6a", "#7884a6");
  const metal = ramp("#4a5272", "#717c9e", "#a4b0cc", "#e0e8f6");
  const stone = ramp("#6a6c86", "#9294aa", "#c2c2d0", "#e8e8ee");
  const lamp = ramp("#a85e14", "#e29a1c", "#ffd23a", "#fff6a0");
  const tiles = [["#e8483c", "#a4222e"], ["#ffc832", "#c4801a"], ["#2f9ae4", "#1c5aa8"], ["#f4f4fa", "#b4b8d0"], ["#4cc468", "#22824c"], ["#ff8a2a", "#bc5416"]].map(p => p.map(hex));
  const W = 25, D = 5;
  return {
    still() {
      box(-31, -8, -34, 62, 17, 4, stone);
      for (const x of [-19, 19]) {
        G();
        tube([x, 0, -30], [x, 0, -16], 2.6, 2.6, metal);
        tube([x, 0, -30], [x, 0, -28], 4.2, 4.2, metal, metal);
      }
      G();
      box(-W - 3, -D, -17, 2 * W + 6, 2 * D, 37, frame);
      G();
      box(-W - 5, -D - 1, 20, 2 * W + 10, 2 * D + 4, 3, metal);
      G();
      for (const x of [-18, 18]) { rod([x, 0, 23], [x, 0, 27], 1.2, metal); ball([x, 0, 29], 2.6, lamp); }
      for (let x = -W + 1; x < W; x += 3) dot([x, D, 18], (x + 99) % 9 < 3 ? lamp[2] : metal[0], 3);
    },
    move(t) {
      const cols = 5, rows = 3, cw = 2 * W / cols, rh = 11;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        G();
        const x0 = -W + c * cw + 0.9, x1 = x0 + cw - 1.8;
        const z1 = 15 - r * rh, zm = z1 - 4.8, z0 = z1 - 9.6;
        // 札は4コマで1枚めくれる。列ごとに少しずつ遅れる
        const local = (t + 48 - c * 3 - r * 2) % 48;
        const flipping = local < 24;
        const step = flipping ? Math.floor(local / 4) : 0;
        const id = n => tiles[(c * 2 + r * 3 + n) % 6];
        const cur = id(step % 6), next = id((step + 1) % 6);
        const y = D + 0.6;
        const plate = (za, zb, m) => quad([x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb], m);
        plate(zm + 0.3, z1, flipping ? next[0] : cur[0]);
        plate(z0, zm - 0.3, cur[1]);
        line([x0, y, zm], [x1, y, zm], K, 2);
        if (flipping) {
          G();
          const phase = (local % 4) / 4 + 0.125;
          const ang = phase * Math.PI;
          const ey = y + Math.sin(ang) * 6, ez = zm + Math.cos(ang) * 4.8;
          quad([x0, y, zm], [x1, y, zm], [x1, ey, ez], [x0, ey, ez], phase < 0.5 ? cur[0] : next[1]);
          line([x0, ey, ez], [x1, ey, ez], phase < 0.5 ? WHITE : next[0], 2);
        }
      }
    },
    over(t) {
      for (const x of [-18, 18]) spark([x, 0, 30], 2 * pulse((t + (x > 0 ? 24 : 0)) % 48, 2, 6, 10, 16), lamp[3]);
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
return train_departure_flap_board_iso;
}
]);
