window.pixelBatch("7841-iso",[
function(){
const cider_apple_corer_iso = (() => {
  // 中心をくり抜く円筒刃のリンゴ芯抜き具　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.932, OX = 45, OY = 66;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const red = R("5c0a14 900f1c c41a26 ee3a38 ff8a76");
  const steel = R("3e445e 6a7492 98a4bc ccd6e6 ffffff");
  const apple = R("5a8a20 84b42c b0da44 d8f470 f4ffb8");
  const inside = R("171a2c 262b42 3a425c 525c78 6e7a96");
  const white = hex("#ffffff"), cyan = hex("#b8ecff");
  return function (t) {
    const u = (t % 48) / 48;
    const ease = 0.5 - 0.5 * Math.cos(Math.min(1, u * 1.6) * Math.PI);
    const back = u > 0.65 ? 0.5 - 0.5 * Math.cos((u - 0.65) / 0.35 * Math.PI) : 0;
    const roll = (ease - back) * Math.PI;
    const bob = Math.sin(u * TAU) * 1.2;
    const dir = [0.5, -0.5, 0.707];
    const perp = [0.707, 0.707, 0];
    const up = [-0.5, 0.5, 0.707];
    const at = (s, a, r) => {
      const c = Math.cos(a) * r, n = Math.sin(a) * r;
      return [-18 + dir[0] * s + perp[0] * c + up[0] * n, 18 + dir[1] * s + perp[1] * c + up[1] * n, 6 + bob + dir[2] * s + up[2] * n];
    };
    group(() => {
      for (let i = 0; i <= 30; i++) {
        const q = i / 30;
        const r = 5.4 + Math.sin(q * Math.PI) * 2.2 + (q < 0.12 ? (q - 0.12) * 18 : 0);
        const p = at(q * 23, 0, 0);
        ball(p[0], p[1], p[2], r, red);
      }
    });
    bar(at(2, 1.0, 6.2), at(15, 1.0, 7.4), 0.8, red, () => red[4]);
    bar(at(23, 0, 0), at(27, 0, 0), 7, steel);
    bar(at(27, 0, 0), at(30, 0, 0), 4.6, steel, () => steel[1]);
    const tube = (x, y, z, k, nx, ny, nz) => {
      const dx = x + 18, dy = y - 18, dz = z - 6 - bob;
      const s = dx * dir[0] + dy * dir[1] + dz * dir[2];
      const a = Math.atan2(dx * up[0] + dy * up[1] + dz * up[2], dx * perp[0] + dy * perp[1]);
      const d = Math.atan2(Math.sin(a - roll), Math.cos(a - roll));
      const rx = dx - dir[0] * s, ry = dy - dir[1] * s, rz = dz - dir[2] * s;
      if (rx * nx + ry * ny + rz * nz < 0) return inside[s > 46 ? 1 : 0];
      if ((Math.abs(d) < 0.28 || Math.abs(d) > 2.86) && s > 33 && s < 48) return steel[0];
      if (Math.abs(d - 0.55) < 0.13) return white;
      if (s < 32) return steel[Math.max(0, k - 1)];
      return steel[Math.min(4, k + 1)];
    };
    bar(at(29, 0, 0), at(52, 0, 0), 7.6, steel, tube, true);
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * TAU + roll;
      const p0 = at(51.5, a - 0.3, 7.6), p1 = at(51.5, a + 0.3, 7.6), tip = at(58, a, 7.3);
      tri(p0, p1, tip, steel, () => steel[Math.sin(a) > 0 ? 4 : 2]);
    }
    for (let i = 0; i < 36; i++) {
      const p = at(52, i / 36 * TAU, 7.6);
      dot(p[0], p[1], p[2], steel[3], 0.8);
    }
    const s = (t + 40) % 48;
    if (s < 12) {
      const p = at(56, 1.8, 8);
      glint(p[0], p[1], p[2] + 2, s > 3 && s < 9 ? 2 : 1, cyan, 20);
    }
    if (u > 0.2 && u < 0.6) {
      const p = at(30 + (u - 0.2) * 50, 1.3, 9);
      glint(p[0], p[1], p[2], 1, cyan, 20);
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return cider_apple_corer_iso;
},
function(){
const mon_snowflake_ermine_spirit_iso = (() => {
  // 結晶の王冠を頂く真っ白な吹雪オコジョ精霊　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.872, OX = 40, OY = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const fur = R("7c86b8 a8b4dc d0dcf2 f4f8ff ffffff");
  const tip = R("0e0c18 1a1726 2a2638 403a52 6a6284");
  const ice = R("12479a 1c70d0 34a0f4 78d0ff d8f6ff");
  const eye = hex("#14101f"), white = hex("#ffffff"), pink = hex("#ff8ca8"), cheek = hex("#ffc0d0"), snow = hex("#8ccfff");
  return function (t) {
    const w = t / 48 * TAU;
    const hop = Math.abs(Math.sin(w)) * 6;
    const wig = Math.sin(w * 2);
    // 尾から胸まで S 字につながる胴
    const spine = [[12, -18, 24], [18, -14, 14], [14, -8, 8], [4, -8, 9], [-2, -2, 10], [-1, 5, 13], [0, 8, 20]];
    const rad = [2.4, 3.2, 4, 6.6, 6.2, 6.4, 5.6];
    const pts = spine.map((p, i) => [p[0] + Math.sin(w * 2 - i * 0.9) * 1.6 * (1 - i / 9), p[1] + Math.sin(w * 2 - i * 0.9) * 1.6 * (1 - i / 9), p[2] + hop * (0.35 + i / 9)]);
    group(() => {
      for (let s = 0; s < pts.length - 1; s++) {
        for (let i = 0; i <= 5; i++) {
          const u = i / 5, a = pts[s], b = pts[s + 1];
          const r = rad[s] + (rad[s + 1] - rad[s]) * u;
          const dark = s === 0 || (s === 1 && i < 2);
          ball(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, dark ? tip : fur);
        }
      }
    });
    for (const p of [[-7, 7, 0], [4, 10, 0], [-3, -6, 1], [10, -3, 1]]) {
      const z = 4 + hop * 0.9 + (p[2] ? 0 : 2);
      ell(p[0], p[1], z, 2.6, 3.2, 2.4, fur);
    }
    const hz = 27 + hop + wig * 0.6;
    ell(-7, 8, hz + 9, 2.8, 2.2, 4.4, fur);
    ell(5, 6, hz + 9, 2.8, 2.2, 4.4, fur);
    ell(-6.6, 9.6, hz + 9.4, 1.3, 1.1, 2.4, fur, () => cheek);
    ell(5.4, 7.6, hz + 9.4, 1.3, 1.1, 2.4, fur, () => cheek);
    ell(-1, 9, hz, 9.4, 8.6, 8, fur);
    ell(-1, 15, hz - 2.4, 4.6, 4, 3.6, fur);
    const blink = t % 48 > 40 && t % 48 < 44;
    const eyes = { o: eye, W: white };
    for (const e of [[-6.4, 15.6], [4.4, 14]]) {
      thin(() => stamp(e[0], e[1], hz + 0.6, blink ? ["...", "ooo", "..."] : ["oWo", "ooo", "ooo"], eyes, 8));
      thin(() => stamp(e[0] + (e[0] < 0 ? -1.4 : 1.4), e[1] - 0.6, hz - 3.6, ["pp"], { p: cheek }, 8));
    }
    thin(() => stamp(-0.6, 18.8, hz - 1.6, ["ooo", ".o."], { o: pink }, 8));
    // 結晶の王冠
    const cz = hz + 18 + Math.sin(w * 2) * 1.2;
    const cx = -1, cy = 7;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + Math.PI / 2;
      const at = (r, off) => {
        const c = Math.cos(a + off) * r, s = Math.sin(a + off) * r;
        return [cx + c * 0.72, cy - c * 0.72, cz + s];
      };
      bar([cx, cy, cz], at(8, 0), 0.9, ice, () => ice[3]);
      bar(at(5, 0), at(7.4, 0.42), 0.65, ice, () => ice[2]);
      bar(at(5, 0), at(7.4, -0.42), 0.65, ice, () => ice[2]);
    }
    ball(cx + 1, cy + 1, cz, 2.1, ice);
    for (let i = 0; i < 12; i++) {
      const p = (t / 48 + i * 0.271) % 1;
      const a = i * 2.3 + w * 0.5;
      const x = Math.cos(a) * (19 + (i % 3) * 3), y = Math.sin(a) * (19 + (i % 3) * 3), z = 46 - p * 44;
      if (i % 4 === 0) glint(x, y, z, p > 0.25 && p < 0.7 ? 2 : 1, snow);
      else thin(() => { dot(x, y, z, snow, 6); if (i % 2) dot(x, y, z + 1, ice[2], 6); });
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return mon_snowflake_ermine_spirit_iso;
},
function(){
const ocho_domino_train_iso = (() => {
  // 駅盤から伸びるメキシカントレイン　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.764, OX = 36, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const wood = R("3e2010 6c3a16 9a5a22 c88234 eeb058");
  const ivory = R("7a7488 a8a2b0 d0cccc f6f2e6 ffffff");
  const red = R("5e0a12 92101a c82024 f04434 ff9074");
  const iron = R("0e0c16 1c1926 2e2a3c 48425a 706888");
  const gold = R("6a4208 9c680c cc9414 f4c22c ffe678");
  const pips = [hex("#1c1830"), hex("#1f7ad8"), hex("#d8342c"), hex("#2c9c48"), hex("#8c3cc0")];
  const smoke = hex("#e8edf8"), smoke2 = hex("#aab6d0"), lit = hex("#ffe678");
  return function (t) {
    const layout = [[1, 1], [2, 3]];
    function tile(x0, y0, x1, y1, alongX, a, b) {
      box(x0, y0, 0, x1, y1, 3.6, ivory, (x, y, z, k, nx, ny, nz) => {
        if (!nz) return z < 1.4 ? ivory[0] : undefined;
        const L = alongX ? (x - x0) / (x1 - x0) : (y - y0) / (y1 - y0);
        const S2 = alongX ? (y - y0) / (y1 - y0) : (x - x0) / (x1 - x0);
        if (Math.abs(L - 0.5) < 0.06) return ivory[0];
        const n = L < 0.5 ? a : b;
        const u = L < 0.5 ? L * 2 : (L - 0.5) * 2;
        const spots = n === 1 ? [[0.5, 0.5]] : n === 2 ? [[0.28, 0.28], [0.72, 0.72]] : n === 3 ? [[0.25, 0.22], [0.5, 0.5], [0.75, 0.78]] : [[0.28, 0.25], [0.72, 0.25], [0.28, 0.75], [0.72, 0.75]];
        for (const s of spots) if (Math.abs(u - s[0]) < 0.17 && Math.abs(S2 - s[1]) < 0.14) return pips[n % 5];
        return ivory[3];
      });
    }
    // ハブ（八角形の木盤）
    const oct = [];
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * TAU;
      oct.push([Math.cos(a) * 11.5, Math.sin(a) * 11.5]);
    }
    for (let i = 0; i < 8; i++) {
      const p = oct[i], q = oct[(i + 1) % 8];
      quad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], 4], [p[0], p[1], 4], wood);
      tri([0, 0, 4], [p[0], p[1], 4], [q[0], q[1], 4], wood, (x, y) => {
        const d = Math.hypot(x, y);
        return d > 9 ? wood[4] : d > 7.8 || (d > 3.6 && d < 4.8) ? wood[1] : wood[3];
      });
    }
    tile(-22, -4, -11, 3, true, 4, 2);
    tile(-34, -4, -23, 3, true, 2, 3);
    tile(-4, -22, 3, -11, false, 3, 1);
    tile(-4, -34, 3, -23, false, 4, 3);
    tile(-4, 11, 3, 22, false, 1, 4);
    tile(-4, 23, 3, 34, false, 4, 2);
    tile(11, -4, 21, 3, true, 1, 2);
    tile(22, -4, 32, 3, true, 2, 4);
    tile(33, -4, 43, 3, true, 4, 3);
    // 汽車駒：中央から先頭へ跳ねて止まる
    const steps = [2, 16, 27, 38];
    const seg = t < 6 ? 0 : t < 14 ? 1 : t < 22 ? 2 : t < 30 ? 3 : 4;
    let x = steps[0], hop = 0;
    if (seg >= 1 && seg <= 3) {
      const u = (t - (6 + (seg - 1) * 8)) / 8;
      x = steps[seg - 1] + (steps[seg] - steps[seg - 1]) * Math.min(1, u * 1.15);
      hop = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 7;
    } else if (seg === 4) {
      if (t < 40) x = steps[3];
      else {
        const u = (t - 40) / 8;
        x = steps[3] + (steps[0] - steps[3]) * (0.5 - 0.5 * Math.cos(u * Math.PI));
        hop = Math.sin(u * Math.PI) * 16;
      }
    }
    const z = (x < 9 ? 4 : 3.6) + hop;
    box(x - 6, -4, z + 2, x + 6, 3, z + 4, iron);
    for (const dx of [-3.6, 3.6]) {
      bar([x + dx, 2.6, z + 2.4], [x + dx, 4.4, z + 2.4], 2.4, gold);
    }
    bar([x - 1, -0.5, z + 7.6], [x + 6.6, -0.5, z + 7.6], 3.6, red);
    bar([x + 6, -0.5, z + 7.6], [x + 7.4, -0.5, z + 7.6], 2.8, iron);
    box(x - 6, -4, z + 4, x - 0.5, 3, z + 14, red, (px, py, pz, k, nx, ny) => (ny && pz > z + 8 && pz < z + 12 && px > x - 4.6 && px < x - 2 ? lit : undefined));
    box(x - 7, -5, z + 14, x + 0.5, 4, z + 16, gold);
    cone(x + 3.6, -0.5, z + 10, z + 15, 1.5, 2.4, iron);
    ball(x + 1, -0.5, z + 11.4, 1.6, gold);
    for (let i = 0; i < 3; i++) {
      const p = (t / 16 + i / 3) % 1;
      thin(() => ball(x + 3.6 - p * 7, -0.5 + p * 2, z + 18 + p * 10, 1.2 + Math.sin(p * Math.PI) * 1.5, [smoke2, smoke2, smoke2, smoke, smoke]));
    }
    if (t >= 30 && t < 40) glint(38, 6, 24, t > 32 && t < 37 ? 2 : 1, lit, 30);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return ocho_domino_train_iso;
},
function(){
const countertop_dish_dryer_iso = (() => {
  // 透明ドームの卓上温風食器乾燥機　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.883, OX = 40, OY = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const body = R("6c7090 969ab4 c0c4d6 e8eaf2 ffffff");
  const tray = R("3a425e 58627e 7c88a2 a4b0c6 d0dcea");
  const china = R("8c90b4 b4bcd8 dce4f4 fafcff ffffff");
  const mug = R("0e4a6a 16749a 24a0c4 50c8e4 b0f0fa");
  const glass = hex("#a8dcf4"), glass2 = hex("#e0f6ff"), white = hex("#ffffff"), blue = hex("#3c78d8"), warm = hex("#ff9a2c"), warm2 = hex("#ffd060"), green = hex("#38d868"), dk = hex("#2c3048");
  return function (t) {
    const w = t / 48 * TAU;
    cone(0, 0, 0, 3, 21, 23, tray);
    cone(0, 0, 3, 12, 23, 23, body, (x, y, z, k) => {
      const u = x - y;
      if (x + y > 20 && Math.abs(u) < 10 && z > 5 && z < 10) {
        if (Math.abs(u + 6) < 2.2) return Math.sin(w * 4) > -0.3 ? green : tray[1];
        if (Math.abs(u - 3) < 5 && z > 6 && z < 9) return Math.round(u) % 2 ? warm : dk;
        return dk;
      }
      return Math.abs(z - 11) < 0.7 ? body[Math.min(4, k + 1)] : undefined;
    });
    cone(0, 0, 12, 13.5, 20.5, 20.5, tray, (x, y, z, k, nx, ny, nz) => (nz && ((Math.round(x - y) % 5) + 5) % 5 === 0 ? tray[1] : undefined));
    const plate = x0 => {
      bar([x0, -4, 25], [x0 + 2, -4, 25], 11, china, (x, y, z, k, nx) => {
        if (nx < 0.9) return undefined;
        const d = Math.hypot(y + 4, z - 25);
        return d > 9.6 ? china[4] : d > 8 ? blue : d > 6.6 ? china[3] : d > 5.6 ? china[1] : china[3];
      });
    };
    plate(-13);
    plate(-6);
    plate(1);
    cone(9, 8, 13.5, 25, 6, 6.6, mug, (x, y, z, k) => (Math.abs(z - 20) < 1.4 ? china[3] : undefined));
    cone(9, 8, 24.4, 25.2, 5, 5, mug, () => mug[0]);
    for (let i = 0; i <= 12; i++) {
      const q = Math.PI * i / 12;
      const o = 6 + Math.sin(q) * 4;
      ball(9 - o * 0.707, 8 + o * 0.707, 23 - i * 0.62, 1.3, mug);
    }
    thin(() => {
      for (let j = 0; j < 3; j++) {
        const head = w * 2 + j * TAU / 3;
        for (let i = 0; i < 14; i++) {
          const a = head - i * 0.1;
          const r = 15.5 - j * 1.5;
          dot(Math.cos(a) * r, Math.sin(a) * r, 17 + j * 8 + Math.sin(a * 2 + j) * 2.5 - i * 0.1, i < 4 ? warm2 : warm, 1);
        }
      }
    });
    // 透明ドーム：縁と反射だけを描いて中を見せる
    thin(() => ell(0, 0, 13, 22, 22, 27, body, (x, y, z, k, nx, ny, nz) => {
      if (z < 13) return null;
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      const face = (nx + ny + nz) / l / 1.732;
      if (face < 0.27) return glass;
      const u = x - y, v = (x + y) / 2 - z;
      const a = Math.atan2(ny, nx);
      if (z > 16 && a > 1.9 && a < 2.25 && face < 0.8) return white;
      if (z > 18 && a > 1.55 && a < 1.7 && face < 0.85) return glass2;
      if (z < 14.6) return glass2;
      return face < 0.42 && (Math.round(u) + Math.round(v)) % 3 === 0 ? glass2 : null;
    }));
    cone(0, 0, 39, 42, 5, 4, body);
    ell(0, 0, 42, 4, 4, 2.4, tray);
    const s = t % 24;
    if (s < 10) {
      const first = t < 24;
      glint(first ? 3 : 14, first ? -10 : 10, first ? 30 : 24, s > 2 && s < 7 ? 2 : 1, warm2, 25);
    }
    thin(() => {
      for (let i = 0; i < 2; i++) {
        const p = (t / 24 + i / 2) % 1;
        for (let j = 0; j < 5; j++) {
          const q = p * 8 + j;
          dot(-6 + i * 12 + Math.sin(q * 1.2) * 1.6, -6 + i * 12 - Math.sin(q * 1.2) * 1.6, 44 + p * 7 + j, warm, 2);
        }
      }
    });
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return countertop_dish_dryer_iso;
},
function(){
const chalk_compass_wood_iso = (() => {
  // 黒板に大きな円を描く木製黒板コンパス　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.872, OX = 40, OY = 62;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const wood = R("6a4416 9a6a24 c89636 ecc258 fce694");
  const brass = R("5a3a10 8a5e16 ba8a22 e6b83a ffe47a");
  const rubber = R("3c0c14 68121c 98202a c83a3c f27a6a");
  const chalk = R("8c90ac bcc0d4 e0e4f0 fbfcff ffffff");
  const steel = R("3e445e 68708c 96a0b8 cad2e2 ffffff");
  const mark = hex("#a6b0d0"), mark2 = hex("#7c86a8");
  return function (t) {
    const w = t / 48 * TAU;
    const open = 0.5 - 0.5 * Math.cos(w);
    const span = 23 + open * 13;
    const az = -0.55 + open * 0.8;
    const pivot = [-10, 10, 0];
    const foot = [pivot[0] + Math.cos(az - 0.6) * span, pivot[1] + Math.sin(az - 0.6) * span, 0];
    const H = Math.sqrt(52 * 52 - span * span * 0.9);
    const hinge = [(pivot[0] + foot[0]) / 2, (pivot[1] + foot[1]) / 2, H];
    const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    // 描いた弧
    thin(() => {
      for (let i = 0; i <= 40; i++) {
        const a = -0.55 + i / 40 * 0.8;
        const o = 0.5 - 0.5 * Math.cos(w);
        if ((a + 0.55) / 0.8 > (t <= 24 ? o : 1)) break;
        const s = 23 + (a + 0.55) / 0.8 * 13;
        const x = pivot[0] + Math.cos(a - 0.6) * s, y = pivot[1] + Math.sin(a - 0.6) * s;
        if (t > 36 && i % 2) continue;
        dot(x, y, 0.5, mark, 0);
        dot(x, y, -0.5, mark2, 0);
      }
    });
    const grain = (x, y, z, k) => ((Math.round(z + Math.sin(x * 0.8 + y * 0.5) * 2.5) % 9 + 9) % 9 === 0 ? wood[Math.max(0, k - 1)] : undefined);
    bar(lerp(hinge, pivot, 0.02), lerp(hinge, pivot, 0.86), 2.7, wood, grain);
    bar(lerp(hinge, foot, 0.02), lerp(hinge, foot, 0.82), 2.7, wood, grain);
    bar(lerp(hinge, pivot, 0.85), lerp(hinge, pivot, 0.94), 1.8, steel);
    cone(pivot[0], pivot[1], 0.6, 5, 5.6, 2.2, rubber);
    cone(pivot[0], pivot[1], 0, 1.2, 6.4, 6, rubber);
    bar(lerp(hinge, foot, 0.78), lerp(hinge, foot, 0.88), 3.4, brass);
    bar(lerp(hinge, foot, 0.87), lerp(hinge, foot, 0.985), 2.2, chalk);
    const knob = lerp(hinge, foot, 0.83);
    ball(knob[0] + 2.4, knob[1] + 2.4, knob[2], 1.6, brass);
    const m1 = lerp(hinge, pivot, 0.34), m2 = lerp(hinge, foot, 0.34);
    bar(m1, m2, 1.1, brass);
    ball((m1[0] + m2[0]) / 2 + 1.5, (m1[1] + m2[1]) / 2 + 1.5, m1[2], 2, brass);
    bar([hinge[0] - 2.5, hinge[1] - 2.5, H], [hinge[0] + 2.5, hinge[1] + 2.5, H], 5, brass, (x, y, z, k, nx, ny, nz) => {
      const d = Math.hypot(x - hinge[0] - 2.5, y - hinge[1] - 2.5, z - H);
      return d < 1.7 ? steel[3] : d < 2.7 ? brass[0] : undefined;
    });
    bar([hinge[0], hinge[1], H + 4], [hinge[0], hinge[1], H + 8], 1.8, brass);
    ball(hinge[0], hinge[1], H + 10, 3.2, rubber);
    if (t > 6 && t < 26) {
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 3) % 12) / 12;
        thin(() => dot(foot[0] - p * 4 + i, foot[1] + p * 3 + i * 0.5, 3 + Math.sin(p * Math.PI) * 4, chalk[1], 8));
      }
    }
    const s = (t + 36) % 48;
    if (s < 10) glint(hinge[0] + 4, hinge[1] + 4, H + 3, s > 2 && s < 7 ? 2 : 1, brass[4], 30);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return chalk_compass_wood_iso;
},
function(){
const sheet_music_cabinet_iso = (() => {
  // 薄い引き出しが十段並ぶ楽譜収納棚　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.907, OX = 43, OY = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const wood = R("2e120e 521f14 7a321a a44c22 d07436");
  const top = R("3c1a10 642c16 90441e ba6228 e89644");
  const brass = R("5a3a0c 8a6012 bc8c1c ecbc34 fff088");
  const paper = R("8c88a0 b8b4bc dcd8d0 fcf8e8 ffffff");
  const gap = hex("#1e0a0a"), ink = hex("#282438");
  return function (t) {
    const w = t / 48 * TAU;
    const pull = Math.max(0, Math.min(1, Math.sin(w - 0.5) * 1.5 + 0.35)) * 11;
    function leg(x, y, dx, dy) {
      group(() => {
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const out = Math.sin(u * Math.PI) * 2 + (u < 0.2 ? (0.2 - u) * 8 : 0);
          ball(x + dx * out * 0.7, y + dy * out * 0.7, 1 + u * 7, 1.1 + u * 1.4, wood);
        }
      });
    }
    leg(-10, -5, -1, -1);
    leg(10, -5, 1, -1);
    leg(-10, 5, -1, 1);
    leg(10, 5, 1, 1);
    box(-12, -7, 7, 12, 7, 9, top);
    const DH = 4, BASE = 10;
    box(-11, -6, 9, 11, 6, 51, wood, (x, y, z, k, nx, ny) => {
      if (ny) {
        if (Math.abs(x) > 9.6 || z < BASE || z > BASE + DH * 10) return wood[2];
        const r = (z - BASE) % DH, i = Math.floor((z - BASE) / DH);
        if (r < 1) return gap;
        if (i === 5 && pull > 0.5) return gap;
        if (Math.abs(x) < 1.5 && r >= 1.5 && r < 3.5) return brass[r > 2.5 ? 4 : 2];
        return r >= 3 ? wood[4] : wood[3];
      }
      if (nx && Math.abs(y) < 4 && z > 13 && z < 47) return Math.abs(y) > 2.9 || z < 14.5 || z > 45.5 ? wood[0] : wood[1];
      return undefined;
    });
    box(-12.5, -7.5, 51, 12.5, 7.5, 54, top, (x, y, z, k, nx, ny, nz) => (nz && (Math.abs(x) > 11 || Math.abs(y) > 6) ? top[4] : undefined));
    if (pull > 0.5) {
      const z0 = BASE + DH * 5 + 0.5, z1 = z0 + 3;
      box(-9.6, 6, z0, -8.4, 6 + pull, z1, wood);
      box(-9.6, 6, z0, 9.6, 6 + pull, z0 + 1, wood);
      box(-8, 6, z0 + 1, 8, 5 + pull, z0 + 2, paper, (x, y, z, k, nx, ny, nz) => (nz && Math.abs(x) < 6 && ((Math.round(y) % 3) + 3) % 3 === 0 ? ink : undefined));
      box(8.4, 6, z0, 9.6, 6 + pull, z1, wood);
      box(-9.6, 6 + pull, z0, 9.6, 7.6 + pull, z1 + 0.5, wood, (x, y, z, k, nx, ny) => {
        if (!ny) return undefined;
        if (Math.abs(x) < 1.5 && z > z0 + 0.8 && z < z0 + 2.8) return brass[3];
        return z > z1 - 0.5 ? wood[4] : wood[3];
      });
    }
    box(-6, -3, 54, 5, 4, 55.5, paper, (x, y, z, k, nx, ny, nz) => (nz && ((Math.round(y) % 2) + 2) % 2 === 0 && Math.abs(x) < 3.5 ? ink : undefined));
    const s = (t + 20) % 48;
    if (s < 9) glint(3, 8, 49, s > 2 && s < 6 ? 2 : 1, brass[4], 20);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return sheet_music_cabinet_iso;
},
function(){
const parking_ticket_validator_iso = (() => {
  // 切符を差し込むと穴を開ける電子検札機　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.84, OX = 41, OY = 63;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const yel = R("7a4a00 b47600 e8a800 ffd018 fff070");
  const iron = R("1c1a2a 302c42 48445e 6a6682 9894ac");
  const metal = R("4a506a 757e98 a6b0c6 d8e0ee ffffff");
  const paper = R("9094ac bec2d2 e2e4ec fcfcf6 ffffff");
  const slot = hex("#120e1c"), green = hex("#2cf06c"), greenD = hex("#14803c"), greenL = hex("#d8ffe4"), red = hex("#e23c3c"), ink = hex("#3c4a8c"), dk = hex("#221d30"), lcd = hex("#5ad8e8");
  return function (t) {
    // 0-10 待機, 10-20 差し込み, 20-28 穿孔, 28-40 押し戻し
    let len = 15;
    if (t >= 8 && t < 18) len = 15 - (t - 8) / 10 * 11;
    else if (t >= 18 && t < 27) len = 4;
    else if (t >= 27 && t < 36) len = 4 + (t - 27) / 9 * 11;
    const lamp = t >= 20 && t < 40;
    const click = t >= 20 && t < 26;
    const punched = t >= 22;
    box(-13, -11, 0, 13, 11, 4, iron);
    box(-11, -9, 4, 11, 9, 7, metal);
    box(-10, -8, 7, 10, 8, 48, yel, (x, y, z, k, nx, ny) => {
      if (ny) {
        if (z > 37 && z < 45 && Math.abs(x + 2.5) < 5.5) {
          if (z > 43.6 || z < 38.4 || Math.abs(x + 2.5) > 4.4) return dk;
          return (Math.round(z) % 2 === 0 && x + 2.5 < 3 - ((Math.round(z) * 3) % 4)) ? lcd : hex("#123848");
        }
        if (z > 30 && z < 33 && Math.abs(x) < 8) return metal[1];
        if (Math.abs(x) < 8 && z > 23 && z <= 30) return z > 28.6 || z < 24.4 || Math.abs(x) > 6.8 ? metal[3] : z > 25 && z < 27.6 ? slot : metal[1];
        const ax = Math.abs(x);
        if (z > 13 && z < 21 && ax < (z - 13) * 0.6 + 0.5 && z < 18) return dk;
        if (z >= 18 && z < 22 && ax < 1.2) return dk;
      }
      if (nx) {
        if (z > 11 && z < 40 && Math.abs(y) < 5.5) {
          if (Math.abs(y) > 4.4 || z < 12.2 || z > 38.8) return yel[0];
          if (z > 18 && z < 30 && ((Math.round(z + y) % 4) + 4) % 4 < 2) return yel[0];
        }
        if (z < 9) return yel[0];
      }
      return undefined;
    });
    box(-11, -9, 48, 11, 9, 52, iron);
    cone(4, 0, 52, 55, 4.2, 4.2, metal);
    ell(4, 0, 55, 3.6, 3.6, 4, metal, () => (lamp ? (t % 4 < 2 ? green : greenL) : greenD));
    ball(-5, 2, 53, 2, metal, () => (lamp ? greenD : red));
    ell(6, 9, 40, 1.8, 1.4, 1.8, metal, () => (lamp ? green : greenD));
    const y0 = 8.2, y1 = y0 + len;
    const feed = y1 - 15;
    box(-5, y0, 26.2, 5, y1, 27.4, paper, (x, y, z, k, nx, ny, nz) => {
      if (!nz) return paper[1];
      const v = y - feed;
      if (punched && Math.hypot(x, v - 17.5) < 2.2) return slot;
      if (v > 19 && v < 21) return red;
      if (Math.abs(x) < 3.4 && ((v > 12 && v < 13.4) || (v > 14.5 && v < 15.9))) return ink;
      return paper[3];
    });
    box(-7.4, 8, 27.8, 7.4, 10.4, 29, metal);
    if (click) {
      const s = t - 20;
      glint(-9, 13, 29, s < 3 ? 2 : 1, yel[4], 20);
      glint(10, 11, 33, s > 1 ? 2 : 1, yel[4], 20);
      thin(() => {
        const r = 8 + s;
        line([-r, 10, 30 + s], [-r - 3, 10, 33 + s], dk, 20);
        line([r, 10, 30 + s], [r + 3, 10, 33 + s], dk, 20);
      });
    }
    if (lamp) {
      thin(() => {
        const r = 7 + (t % 4);
        for (const a of [[-r, 0], [r, 0], [0, r], [-r * 0.7, r * 0.7], [r * 0.7, r * 0.7]]) {
          line([4 + a[0] * 0.55, -a[0] * 0.55, 56 + a[1]], [4 + a[0] * 0.85, -a[0] * 0.85, 56 + a[1] * 1.4], green, 20);
        }
      });
    }
    if (t < 8) {
      thin(() => stamp(0, 27 - (t % 4), 27, ["..o", ".o.", "o..", ".o.", "..o"], { o: ink }));
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return parking_ticket_validator_iso;
},
function(){
const hydra_budding_polyp_iso = (() => {
  // 触手を揺らし芽を出す淡水ヒドラ観察　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.84, OX = 38, OY = 65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const skin = R("2c6a4c 46986a 6cc488 9ee4a8 daffd4");
  const core = R("2a6444 3c8854 5aac62 84cc74 b8ec94");
  const leaf = R("12361e 1c5428 2c7a34 48a440 80cc58");
  const water = R("1c5a9c 2c80c4 48a8e4 80d0fa d0f4ff");
  const white = hex("#ffffff"), bub = hex("#7cc8f4"), mouth = hex("#2c5a40");
  return function (t) {
    const w = t / 48 * TAU;
    ell(0, 0, 3, 19, 15, 3, leaf, (x, y, z, k, nx, ny, nz) => {
      if (Math.abs(x * 0.25 - y) < 0.8) return leaf[4];
      const v = ((x - Math.abs(y) * 1.3) % 7 + 7) % 7;
      return v < 0.9 && x * x / 361 + y * y / 225 < 0.8 ? leaf[3] : undefined;
    });
    const sway = i => Math.sin(w - i * 0.22) * i * 0.2;
    ell(0, 0, 7, 6.5, 6.5, 3, core);
    const stalk = [];
    for (let i = 0; i <= 26; i++) {
      const s = sway(i * 0.55);
      stalk.push([s, -s, 7 + i * 1.05]);
    }
    group(() => {
      stalk.forEach((p, i) => ball(p[0], p[1], p[2], 3.3 + Math.sin(i / 26 * Math.PI) * 1.4 + (i > 22 ? (i - 22) * 0.35 : 0), skin, (x, y, z, k) => {
        if ((Math.round(x * 1.4) * 3 + Math.round(z * 1.2) * 5 + Math.round(y)) % 19 === 0) return skin[Math.min(4, k + 2)];
        return Math.hypot(x - p[0] - 1.5, y - p[1] - 1.5) < 2.4 && z < 30 ? core[Math.min(4, k + 1)] : undefined;
      }));
    });
    const head = stalk[26];
    const hz = head[2] + 3;
    function tentacle(base, ang, len, rise, ph, r0) {
      let x = base[0], y = base[1], z = base[2];
      group(() => {
        const n = Math.round(len * 1.2);
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const wave = Math.sin(w * 2 - u * 5 + ph) * u;
          const a = ang + wave * 0.55;
          const px = base[0] + Math.cos(a) * u * len * 0.82;
          const py = base[1] + Math.sin(a) * u * len * 0.82;
          const pz = base[2] + Math.sin(u * Math.PI * 0.72) * rise + wave * 3.4;
          x = px; y = py; z = pz;
          ball(px, py, pz, r0 * (1 - u * 0.5), skin, i % 4 === 0 ? () => skin[3] : undefined);
        }
      });
      ball(x, y, z, r0 * 0.9, skin, () => skin[4]);
    }
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + 0.5;
      tentacle([head[0] + Math.cos(a) * 2.5, head[1] + Math.sin(a) * 2.5, hz], a, 20 + (i % 2) * 3, 16 - (i % 3) * 2, i * 1.3, 1.9);
    }
    ell(head[0], head[1], hz + 1, 3.6, 3.6, 3, core);
    ell(head[0] + 1, head[1] + 1, hz + 3, 1.4, 1.4, 1.2, core, () => mouth);
    // 脇の小芽
    const g = 0.5 - 0.5 * Math.cos(w);
    const b0 = stalk[10];
    const br = 2.4 + g * 3.2;
    const bud = [b0[0] - 4 - g * 4, b0[1] + 4 + g * 4, b0[2] + 3 + g * 2];
    bar(b0, bud, 1.6 + g, skin);
    ball(bud[0], bud[1], bud[2], br, skin);
    if (g > 0.3) {
      for (let i = 0; i < 3; i++) {
        const a = [1.4, 2.6, 3.6][i];
        tentacle([bud[0], bud[1], bud[2] + br * 0.8], a, (g - 0.3) * 11 + 1, 6, i * 2, 1.1);
      }
    }
    for (let i = 0; i < 8; i++) {
      const p = (t / 48 + i * 0.377) % 1;
      const side = i % 2 ? 1 : -1;
      const h = side * (13 + (i % 3) * 3) + Math.sin(p * 10 + i);
      thin(() => stamp(h * 0.7, -h * 0.7, 6 + p * 46, i % 3 === 0 ? [".oo.", "oW.o", "o..o", ".oo."] : ["Wo", "oo"], { o: bub, W: white }));
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return hydra_budding_polyp_iso;
},
function(){
const animal_ribbon_seal_ring_iso = (() => {
  // 黒い体に白い輪模様がくっきり入るクラカケアザラシ　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.782, OX = 42, OY = 47;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const coat = R("0b0913 171424 25213a 3c3a5c 747aa8");
  const ring = R("9a9cbc c4c6da e4e6f0 fcfcff ffffff");
  const muzzle = R("2a2638 3e3a50 57526a 767088 a29cb4");
  const eye = hex("#05030a"), white = hex("#ffffff"), rimc = hex("#6c70a0"), nose = hex("#0a0812"), whisk = hex("#d8dcf0");
  return function (t) {
    const w = t / 48 * TAU;
    const jig = Math.sin(w * 2);
    const lift = Math.max(0, Math.sin(w)) * 3.5;
    const coatTex = (x, y, z, k) => {
      const waist = y + z * 0.28;
      if (waist > -9.5 && waist < -4.5) return ring[Math.max(1, k)];
      const neck = y + (z - 16) * 0.55 - lift * 0.3;
      if (neck > 9 && neck < 13.6) return ring[Math.max(1, k)];
      const f = Math.hypot(y - 2, z - 9);
      if (Math.abs(x) > 7 && f > 6.2 && f < 9.6 && waist > -4.5) return ring[Math.max(1, k)];
      return undefined;
    };
    // 尾びれ
    const kick = Math.sin(w * 2 + 1) * 2;
    ell(-5 - kick * 0.5, -27, 6 + kick, 3.4, 7, 2.2, coat);
    ell(5 + kick * 0.5, -26, 6 - kick * 0.4, 3.4, 7, 2.2, coat);
    group(() => {
      ell(0, -17, 8, 6.5, 9, 6, coat, coatTex);
      ell(0, -8, 10 + jig * 0.3, 10 + jig * 0.3, 11, 9 + jig * 0.5, coat, coatTex);
      ell(0, 2, 11.5 + jig * 0.5, 12 + jig * 0.5, 12, 11 + jig * 0.8, coat, coatTex);
      for (let i = 1; i <= 5; i++) {
        const u = i / 5;
        ball(0, 6 + u * 9, 13 + u * (10 + lift), 10 - u * 1.8, coat, coatTex);
      }
    });
    // 前びれ
    const fl = Math.sin(w * 2) * 1.5;
    ell(13, 4, 4, 4, 7.5, 2.4, coat, (x, y, z, k) => (y > -1 && y < 2 ? ring[Math.max(1, k)] : undefined));
    ell(16, 10 + fl, 3.2, 4.5, 4, 1.8, coat);
    ell(-13, 5, 4, 4, 7, 2.4, coat);
    const hx = 0, hy = 18, hz = 27 + lift;
    ell(hx, hy, hz, 9.6, 9, 9, coat);
    ell(hx, hy + 8, hz - 2.6, 5.4, 4, 3.8, muzzle);
    const blink = t % 48 >= 34 && t % 48 < 38;
    for (const e of [[-5.6, 8], [6, 6.4]]) {
      thin(() => stamp(hx + e[0], hy + e[1], hz + 1.6,
        blink ? [".....", "r...r", ".rrr."] : [".ooo.", "oWWoo", "oWooo", "ooooo", ".ooo."],
        { o: eye, W: white, r: whisk }, 8));
      if (!blink) thin(() => stamp(hx + e[0], hy + e[1], hz + 5.6, [".rrr."], { r: rimc }, 8));
    }
    thin(() => {
      stamp(hx, hy + 12, hz - 1.6, ["ooo", ".o."], { o: nose }, 8);
      stamp(hx, hy + 11.6, hz - 4.6, ["r.r", ".r."], { r: whisk }, 8);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 2; i++) {
          line([hx + s * 3, hy + 11 - s, hz - 3 - i * 1.6], [hx + s * 10, hy + 11 - s * 7, hz - 2.4 - i * 3.6], whisk, 9);
        }
      }
    });
    const p = (t + 24) % 48;
    if (p < 12) glint(-6, -2, 27, p > 3 && p < 9 ? 2 : 1, rimc, 20);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return animal_ribbon_seal_ring_iso;
},
function(){
const toy_accordion_mini_kids_iso = (() => {
  // 小さな手で伸縮させる赤い子どもアコーディオン　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.883, OX = 40, OY = 57;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const out = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(N * N), dark = new Uint32Array(N * N), dep = new Float32Array(N * N);
  const ids = new Int16Array(N * N), bare = new Uint8Array(N * N);
  const TAU = Math.PI * 2;
  let gid = 0, held = false, noline = 0;

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  // 暗→明の5階調
  function R(s) { return s.split(" ").map(c => hex("#" + c)); }
  const K = hex("#251728");

  function level(nx, ny, nz) {
    const d = (nx * 0.15 + ny * 0.5 + nz * 0.85) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    return d < 0.02 ? 0 : d < 0.33 ? 1 : d < 0.68 ? 2 : d < 0.93 ? 3 : 4;
  }
  function next() { if (!held) gid++; }
  function group(fn) { next(); const was = held; held = true; fn(); held = was; }
  function thin(fn) { noline++; fn(); noline--; }

  function put(i, c, d, dk) {
    if (d < dep[i]) return;
    dep[i] = d; col[i] = c; dark[i] = dk; ids[i] = gid; bare[i] = noline;
  }
  function paint(i, rm, tex, d, x, y, z, nx, ny, nz) {
    if (d < dep[i]) return;
    const k = level(nx, ny, nz);
    let c = tex ? tex(x, y, z, k, nx, ny, nz) : undefined;
    if (c === null) return;
    if (c === undefined) c = rm[k];
    else if (typeof c !== "number") c = c[k];
    put(i, c, d, rm[0]);
  }
  // 画素ごとに (1,1,1) 方向の視線を作り、手前の面を探す
  function scan(x0, x1, y0, y1, z0, z1, fn) {
    const l = Math.max(0, Math.floor(OX + S * (x0 - y1))), r = Math.min(N - 1, Math.ceil(OX + S * (x1 - y0)));
    const u = Math.max(0, Math.floor(OY + S * ((x0 + y0) / 2 - z1))), v = Math.min(N - 1, Math.ceil(OY + S * ((x1 + y1) / 2 - z0)));
    for (let py = u; py <= v; py++) {
      const b = (py - OY) / S;
      for (let px = l; px <= r; px++) {
        const a = (px - OX) / S;
        fn(py * N + px, a / 2 + b + 0.013, b - a / 2 + 0.007, b * 2 / 3);
      }
    }
  }

  function box(x0, y0, z0, x1, y1, z1, rm, tex) {
    next();
    scan(x0, x1, y0, y1, z0, z1, (i, ox, oy, db) => {
      const ex = x1 - ox, ey = y1 - oy;
      const lo = Math.max(x0 - ox, y0 - oy, z0), t = Math.min(ex, ey, z1);
      if (lo > t) return;
      const fx = t === ex ? 1 : 0, fy = !fx && t === ey ? 1 : 0;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, fx, fy, fx || fy ? 0 : 1);
    });
  }

  function ell(cx, cy, cz, rx, ry, rz, rm, tex) {
    next();
    const p = 1 / (rx * rx), q = 1 / (ry * ry), s = 1 / (rz * rz), A = p + q + s;
    scan(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      const B = 2 * (u * p + v * q - cz * s), C = u * u * p + v * v * q + cz * cz * s - 1;
      const D = B * B - 4 * A * C;
      if (D < 0) return;
      const t = (-B + Math.sqrt(D)) / (2 * A);
      paint(i, rm, tex, t + db, ox + t, oy + t, t, (u + t) * p, (v + t) * q, (t - cz) * s);
    });
  }
  function ball(x, y, z, r, rm, tex) { ell(x, y, z, r, r, r, rm, tex); }

  // 縦向きの筒・円すい台。open は上が空いた器
  function cone(cx, cy, z0, z1, r0, r1, rm, tex, open) {
    next();
    const k = (r1 - r0) / (z1 - z0), m = r0 - k * z0, big = Math.max(r0, r1), A = 2 - k * k;
    scan(cx - big, cx + big, cy - big, cy + big, z0, z1, (i, ox, oy, db) => {
      const u = ox - cx, v = oy - cy;
      if (!open && (u + z1) * (u + z1) + (v + z1) * (v + z1) <= r1 * r1) {
        paint(i, rm, tex, z1 + db, ox + z1, oy + z1, z1, 0, 0, 1);
        return;
      }
      const B = 2 * (u + v - m * k), C = u * u + v * v - m * m, D = B * B - 4 * A * C;
      if (D < 0) return;
      let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
      if (t < z0 || t > z1) {
        if (!open) return;
        t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
        if (t < z0 || t > z1) return;
      }
      const r = m + k * t || 1;
      paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (u + t) / r, f * (v + t) / r, -f * k);
    });
  }

  // 任意の向きの丸棒（p→q）。端面つき
  function bar(p, q, r, rm, tex, open) {
    next();
    let ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2];
    const len = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
    ax /= len; ay /= len; az /= len;
    const da = ax + ay + az;
    const nx = 1 - da * ax, ny = 1 - da * ay, nz = 1 - da * az, A = nx * nx + ny * ny + nz * nz;
    scan(Math.min(p[0], q[0]) - r, Math.max(p[0], q[0]) + r, Math.min(p[1], q[1]) - r, Math.max(p[1], q[1]) + r,
      Math.min(p[2], q[2]) - r, Math.max(p[2], q[2]) + r, (i, ox, oy, db) => {
        const wx = ox - p[0], wy = oy - p[1], wz = -p[2];
        const wa = wx * ax + wy * ay + wz * az;
        const mx = wx - wa * ax, my = wy - wa * ay, mz = wz - wa * az;
        const B = 2 * (mx * nx + my * ny + mz * nz), C = mx * mx + my * my + mz * mz - r * r;
        const D = B * B - 4 * A * C;
        if (D < 0 || A < 1e-6) return;
        let t = (-B + Math.sqrt(D)) / (2 * A), f = 1;
        const end = da > 0 ? len : 0;
        const s = wa + t * da;
        if (s < 0 || s > len) {
          // 端面
          if (Math.abs(da) > 1e-6) {
            const tc = (end - wa) / da;
            const ex = mx + tc * nx, ey = my + tc * ny, ez = mz + tc * nz;
            if (!open && ex * ex + ey * ey + ez * ez <= r * r) {
              const g = da > 0 ? 1 : -1;
              paint(i, rm, tex, tc + db, ox + tc, oy + tc, tc, g * ax, g * ay, g * az);
              return;
            }
          }
          if (!open) return;
        }
        if (s < 0 || s > len || open) {
          if (s < 0 || s > len) {
            t = (-B - Math.sqrt(D)) / (2 * A); f = -1;
            const s2 = wa + t * da;
            if (s2 < 0 || s2 > len) return;
          }
        }
        paint(i, rm, tex, t + db, ox + t, oy + t, t, f * (mx + t * nx), f * (my + t * ny), f * (mz + t * nz));
      });
  }

  function tri(a, b, c, rm, tex) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const den = nx + ny + nz;
    if (Math.abs(den) < 1e-6) return;
    if (den < 0) { nx = -nx; ny = -ny; nz = -nz; }
    next();
    const px = e2z - e2y, py = e2x - e2z, pz = e2y - e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    scan(Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[1], b[1], c[1]), Math.max(a[1], b[1], c[1]),
      Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2]), (i, ox, oy, db) => {
        const sx = ox - a[0], sy = oy - a[1], sz = -a[2];
        const u = (sx * px + sy * py + sz * pz) / det;
        if (u < -0.001 || u > 1.001) return;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
        const v = (qx + qy + qz) / det;
        if (v < -0.001 || u + v > 1.001) return;
        const t = (e2x * qx + e2y * qy + e2z * qz) / det;
        paint(i, rm, tex, t + db, ox + t, oy + t, t, nx, ny, nz);
      });
  }
  function quad(a, b, c, d, rm, tex) { group(() => { tri(a, b, c, rm, tex); tri(a, c, d, rm, tex); }); }

  function sx(x, y) { return Math.round(OX + S * (x - y)); }
  function sy(x, y, z) { return Math.round(OY + S * ((x + y) / 2 - z)); }
  function plot(x, y, c, d) {
    if (x > 0 && y > 0 && x < N - 1 && y < N - 1) put(y * N + x, c, d, K);
  }
  function dot(x, y, z, c, bias) { next(); plot(sx(x, y), sy(x, y, z), c, (x + y + z) / 3 + (bias || 0)); }
  function line(a, b, c, bias, wide) {
    next();
    const x0 = sx(a[0], a[1]), y0 = sy(a[0], a[1], a[2]), x1 = sx(b[0], b[1]), y1 = sy(b[0], b[1], b[2]);
    const d0 = (a[0] + a[1] + a[2]) / 3, d1 = (b[0] + b[1] + b[2]) / 3;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      const d = d0 + (d1 - d0) * i / n + (bias || 0);
      plot(x, y, c, d);
      if (wide) plot(x, y + 1, c, d);
    }
  }
  // 画面向きの小さな記号（きらめき・音符など）
  function stamp(x, y, z, rows, map, bias) {
    next();
    const u = sx(x, y), v = sy(x, y, z), d = (x + y + z) / 3 + (bias === undefined ? 40 : bias);
    const h = rows.length >> 1, w = rows[0].length >> 1;
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const c = map[rows[j][i]];
        if (c) plot(u + i - w, v + j - h, c, d);
      }
    }
  }
  function glint(x, y, z, size, c, bias) {
    if (size <= 0) return;
    const rows = size > 1 ? ["..o..", "..o..", "ooWoo", "..o..", "..o.."] : [".o.", "oWo", ".o."];
    thin(() => stamp(x, y, z, rows, { o: c, W: hex("#ffffff") }, bias));
  }

  function begin() { dep.fill(-1e9); col.fill(0); out.fill(0); gid = 0; }
  function finish() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) {
          let c = col[i];
          if (!bare[i]) {
            for (const j of [i - 1, i + 1, i - N, i + N]) {
              if (col[j] && ids[j] !== ids[i] && !bare[j] && dep[j] - dep[i] > 2.4) { c = dark[i]; break; }
            }
          }
          out[i] = c;
        } else if ((col[i - 1] && !bare[i - 1]) || (col[i + 1] && !bare[i + 1]) ||
                   (col[i - N] && !bare[i - N]) || (col[i + N] && !bare[i + N])) {
          out[i] = K;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  const scene = (function () {
  const red = R("5c0812 92101c c41c28 ee3c3a ff8c78");
  const paper = R("8a86a4 b4b0c4 d8d6de fbf9f2 ffffff");
  const gold = R("6a4208 9c680c cc9414 f4c22c ffe678");
  const strap = R("3a1810 5c2a18 844024 ac5a34 d8804c");
  const btn = R("8c88a8 bcbad0 e4e4ee ffffff ffffff");
  const fold = hex("#6c6890"), dk = hex("#2a0c18"), n1 = hex("#2c8cf0"), n2 = hex("#f0b400"), n3 = hex("#38b860");
  return function (t) {
    const w = t / 48 * TAU;
    const gap = 11.5 - Math.cos(w * 2) * 5;
    const bob = Math.round(Math.sin(w * 2) * 1);
    const z0 = 0 + bob, z1 = 32 + bob;
    function end(x0, x1) {
      box(x0, -10, z0, x1, 10, z1, red, (x, y, z, k, nx, ny, nz) => {
        if (nx) {
          if (Math.abs(y) > 8 || z < z0 + 2 || z > z1 - 2) return gold[2];
          if (Math.abs(y) < 4.6 && z > z0 + 6 && z < z1 - 6) {
            return ((Math.round(y) % 3) + 3) % 3 === 0 ? gold[3] : dk;
          }
          return red[2];
        }
        if (ny) {
          if (x < x0 + 1.2 || x > x1 - 1.2 || z < z0 + 1.6 || z > z1 - 1.6) return gold[3];
          return undefined;
        }
        return x < x0 + 1.2 || x > x1 - 1.2 || Math.abs(y) > 8.6 ? gold[4] : undefined;
      });
    }
    end(-gap - 10, -gap);
    const folds = 6;
    group(() => {
      for (let i = 0; i < folds; i++) {
        const a = -gap + i * (gap * 2 / folds), d = gap * 2 / folds;
        const peak = a + d / 2;
        const lo = 7.2, hi = 10;
        const zl = z0 + 2, zh = z1 - 1.5, il = z0 + 4.5, ih = z1 - 4.5;
        quad([a, lo, il], [peak, hi, zl], [peak, hi, zh], [a, lo, ih], paper, () => paper[3]);
        quad([peak, hi, zl], [a + d, lo, il], [a + d, lo, ih], [peak, hi, zh], paper, () => paper[1]);
        quad([a, -lo, ih], [peak, -hi, zh], [peak, hi, zh], [a, lo, ih], paper, () => paper[4]);
        quad([peak, -hi, zh], [a + d, -lo, ih], [a + d, lo, ih], [peak, hi, zh], paper, () => paper[2]);
        line([a, lo, il], [a, lo, ih], fold, 1.6);
        line([a + 0.8, lo, il], [a + 0.8, lo, ih], fold, 1.6);
        line([peak, hi, zl + 1], [peak, hi, zh - 1], paper[4], 1.2);
        line([a, lo, ih], [a, -lo, ih], fold, 0.6);
        line([peak, hi, zh], [a + d, lo, ih], red[2], 0.6);
        line([a, lo, il], [peak, hi, zl], red[2], 0.6);
      }
    });
    end(gap, gap + 10);
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 4; r++) {
        const x = -gap - 7.4 + c * 4.6, z = z0 + 6 + r * 6.6 + c * 2;
        bar([x, 10, z], [x, 11.6, z], 1.8, btn);
      }
    }
    for (let r = 0; r < 3; r++) {
      const x = gap + 5, z = z0 + 8 + r * 8;
      const down = Math.floor(t / 6) % 3 === r;
      bar([x, 10, z], [x, down ? 10.8 : 12.2, z], 2.4, btn);
    }
    for (const s of [-1, 1]) {
      const cx = s * (gap + 5);
      for (let i = 0; i <= 16; i++) {
        const q = Math.PI * i / 16;
        ball(cx, -Math.cos(q) * 6.5, z1 + Math.sin(q) * 4.5, 1.4, strap);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = (t / 24 + i / 3) % 1;
      const x = [-6, 8, 0][i] + Math.sin(p * 7 + i) * 2, y = [2, -4, 0][i];
      const c = [n1, n2, n3][i];
      if (p < 0.9) thin(() => stamp(x, y, z1 + 7 + p * 17, i === 1 ? [".ooooo", ".o...o", ".o...o", "oo..oo", "oo..oo"] : ["..oo.", "..o.o", "..o..", "ooo..", "ooo.."], { o: c }));
    }
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return toy_accordion_mini_kids_iso;
}
]);
