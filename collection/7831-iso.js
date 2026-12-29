window.pixelBatch("7831-iso",[
function(){
const butterfly_proboscis_iso = (() => {
  // くるんと伸び縮みする蝶の口吻　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.642, OX = 40, OY = 48;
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
  const fur = R("100c18 1c1626 2c2438 433850 6a5a78");
  const eye = R("1a0a12 3a1420 5e222c 8c3a36 c86a4a");
  const gold = R("5e3406 935708 c6820e eeb024 ffe070");
  const wing = R("0e0a16 18121f 241c30 362a44 54456a");
  const yel = hex("#ffd83c"), blue = hex("#4fb8ff"), white = hex("#ffffff");
  return function (t) {
    const w = t / 48 * TAU;
    const open = 0.5 - 0.5 * Math.cos(w);
    const flap = Math.sin(w * 2) * 2;
    // 羽は画面の左右に広げ、黄と青の斑で黒一色を避ける
    function wingPart(side, pts, spot) {
      const f = 1 + flap * 0.035;
      const P = pts.map(p => [side * p[0] * 0.707 * f - 7, -side * p[0] * 0.707 * f - 7, p[1]]);
      const tex = (x, y, z) => {
        const h = Math.abs(x - y) * 0.707;
        for (const s of spot) if (Math.hypot(h - s[0], z - s[1]) < s[2]) return s[3];
        return undefined;
      };
      group(() => { for (let i = 1; i < P.length - 1; i++) tri(P[0], P[i], P[i + 1], wing, tex); });
      for (let i = 0; i < P.length; i++) line(P[i], P[(i + 1) % P.length], wing[4], 0.6);
    }
    for (const side of [-1, 1]) {
      wingPart(side, [[4, 24], [15, 46], [27, 49], [29, 39], [20, 29]], [[22, 42, 4.4, yel], [26, 46, 1.6, white], [15, 36, 2.4, blue]]);
      wingPart(side, [[4, 22], [22, 25], [24, 15], [16, 8], [9, 12]], [[17, 17, 3.6, blue], [21, 22, 1.8, yel]]);
    }
    ell(-4, -8, 22, 8, 8, 8, fur);
    ell(2, 0, 28, 12, 12, 11, fur, (x, y, z, k) => ((Math.round(x * 2.1) + Math.round(z * 3.3) + Math.round(y * 1.7)) % 7 === 0 ? fur[Math.min(4, k + 1)] : undefined));
    ell(12, 2, 30, 5, 6.5, 7.5, eye);
    ell(-1, 11, 30, 7, 5, 7.5, eye);
    thin(() => {
      stamp(-3, 15, 33, ["WW.", "WW.", "..w"], { W: white, w: eye[4] }, 9);
      stamp(15, 4, 33, ["WW", "W."], { W: white }, 9);
    });
    const sw = Math.sin(w) * 2;
    for (const side of [[-6, 1], [5, -7]]) {
      const tip = [side[0] * 2.3 + sw, side[1] * 2.3 - sw + 2, 56];
      bar([side[0] * 0.5, side[1] * 0.5 + 2, 36], [side[0] * 1.3, side[1] * 1.3 + 2, 48], 0.9, fur);
      bar([side[0] * 1.3, side[1] * 1.3 + 2, 48], tip, 0.9, fur);
      ell(tip[0], tip[1], tip[2] + 1, 2.4, 2.4, 3, fur);
      dot(tip[0], tip[1], tip[2] + 4, yel, 5);
    }
    // 口吻：曲率を変えて渦巻き⇔まっすぐ
    let y = 9, z = 22, dir = -1.15;
    const pts = [];
    for (let i = 0; i <= 56; i++) {
      const s = i / 56;
      pts.push([9, y, z]);
      dir += (1 - open) * (0.045 + s * s * 0.42) + open * 0.006;
      y += Math.cos(dir) * 0.78;
      z += Math.sin(dir) * 0.78;
    }
    group(() => {
      pts.forEach((p, i) => ball(p[0], p[1], p[2], 2.1 - i / 56 * 1.1, gold, (x, yy, zz, k) => (i % 5 === 0 ? gold[Math.max(0, k - 1)] : undefined)));
    });
    const tip = pts[56];
    if (open > 0.85) glint(tip[0], tip[1], tip[2] - 2, open > 0.96 ? 2 : 1, yel, 8);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return butterfly_proboscis_iso;
},
function(){
const herb_decoction_pot_iso = (() => {
  // 漢方薬を煎じる土瓶型の煎じ薬鍋　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.829, OX = 29, OY = 62;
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
  const clay = R("321712 57281a 7e3e22 a45a2e cc8048");
  const lidc = R("3c1c14 66321c 8e4a28 b66a36 de9656");
  const cane = R("584016 8a6820 b8902e dcb848 f8e084");
  const paper = hex("#f4e6c0"), ink = hex("#8c1f1c"), steam = hex("#e2e9f6"), shade = hex("#96a4c2"), herb = hex("#2f7a34"), herbL = hex("#9cd454");
  return function (t) {
    ell(0, 0, 2, 11, 11, 3, clay);
    ell(0, 0, 15, 18, 18, 14, clay, (x, y, z, k) => {
      const u = (x - y), v = z - 15;
      if (x + y > 14 && Math.abs(u) < 9 && Math.abs(v) < 7) {
        const h = u * 0.5, r = Math.round(v);
        if (Math.abs(u) > 7.4 || Math.abs(r) > 5) return ink;
        const d = (h + r * 0.55) * (h + r * 0.55) / 4 + (r - h * 0.9) * (r - h * 0.9) / 22;
        if (d < 1) return Math.abs(r - h * 0.9) < 0.7 ? herbL : herb;
        return paper;
      }
      if (Math.abs(z - 23) < 0.8) return clay[Math.max(0, k - 1)];
      return undefined;
    });
    bar([11, -11, 14], [20, -20, 26], 3.4, clay);
    bar([18.5, -18.5, 24], [21, -21, 27.5], 2.9, lidc);
    cone(0, 0, 25, 29, 12.5, 11.5, lidc);
    ell(0, 0, 29, 10.5, 10.5, 4, lidc);
    cone(0, 0, 32, 36, 2.6, 3.8, lidc);
    ell(-11.5, 11.5, 23, 3, 3, 3.4, lidc);
    ell(11.5, -11.5, 23, 3, 3, 3.4, lidc);
    for (let i = 0; i <= 40; i++) {
      const q = Math.PI * i / 40;
      const x = -Math.cos(q) * 11.5, z = 24 + Math.pow(Math.sin(q), 0.7) * 25;
      ball(x, -x, z, i % 10 === 5 ? 2.4 : 1.9, cane, (px, py, pz, k) => (i % 10 === 5 ? cane[Math.max(0, k - 1)] : undefined));
    }
    function wisp(bx, by, bz, off, rise, amp) {
      for (let j = 0; j < 3; j++) {
        const p = (t / 48 + j / 3 + off) % 1;
        const z = bz + p * rise;
        const s = Math.sin(p * 7 + j) * amp * p;
        const r = p < 0.15 ? 1.2 : p > 0.8 ? 1.1 : 2.3;
        thin(() => {
          ball(bx + s, by - s, z, r, [shade, shade, shade, steam, steam]);
          ball(bx - s * 0.4, by + s * 0.4, z + 4, r * 0.7, [shade, shade, steam, steam, steam]);
        });
      }
    }
    wisp(22, -22, 31, 0, 22, 4);
    wisp(-7, 7, 36, 0.5, 20, 4.5);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return herb_decoction_pot_iso;
},
function(){
const ui_game_warp_waystone_iso = (() => {
  // ルーンが青く灯る拠点ワープ石標アイコンUI　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.895, OX = 40, OY = 60;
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
  const stone = R("262a3c 3c4256 586076 7c8698 aab6c2");
  const moss = R("1e3a24 2f5a2c 48802f 70a83a a8d458");
  const gem = R("0b2a78 1450b8 1e86e6 46bcff a8ecff");
  const white = hex("#ffffff"), glow = hex("#7fe4ff"), rune = hex("#2a9cf0"), groove = hex("#2b3044");
  return function (t) {
    const w = t / 48 * TAU;
    const pulse = Math.sin(w * 2);
    const speckle = (x, y, z, k) => ((Math.round(x * 1.7) * 5 + Math.round(z * 2.3) * 3 + Math.round(y)) % 13 === 0 ? stone[Math.max(0, k - 1)] : undefined);
    const mossy = (x, y, z, k) => (z > 46 + Math.sin(x * 0.9) * 3 || (x < -10 && z > 36 + Math.sin(y + x) * 3) ? moss[k] : speckle(x, y, z, k));
    box(-19, -11, 0, 19, 11, 5, stone, speckle);
    box(-16, -8, 5, 16, 8, 9, stone, speckle);
    const face = (x, y, z, k, nx, ny) => {
      if (ny > 0.9) {
        const u = Math.abs(x), v = Math.abs(z - 29);
        const d = u / 8 + v / 12;
        if (d < 0.34 + pulse * 0.06) return white;
        if (d < 0.62) return x + (z - 29) < 0 ? gem[4] : gem[3];
        if (d < 0.86) return x < 0 ? gem[3] : gem[2];
        if (d < 1.06) return groove;
        if (d > 1.3 && d < 1.45) return pulse > -0.2 ? glow : rune;
        const e = Math.max(u / 13, v / 17);
        if (e > 0.9 && e < 0.98) return groove;
        if (u < 1 && v > 17 && v < 21) return pulse > 0.3 ? glow : rune;
      }
      return mossy(x, y, z, k);
    };
    group(() => {
      box(-15, -5, 9, 15, 5, 40, stone, face);
      for (let i = 0; i < 1; i++) {
        bar([0, -5, 39], [0, 5, 39], 15, stone, (x, y, z, k, nx, ny, nz) => (z < 39 ? null : face(x, y, z, k, nx, ny)));
      }
    });
    ell(-15, 8, 7, 5, 4, 2.6, moss);
    ell(14, 10, 4, 5, 3, 3.2, moss);
    ell(-9, 0, 51, 4, 4, 2, moss);
    for (let i = 0; i < 10; i++) {
      const p = (t / 48 + i * 0.317) % 1;
      const side = i % 2 ? 1 : -1;
      const x = side * (17 + (i % 3) * 2) - p * side * 4, y = 6 - (i % 4) * 3, z = 8 + p * 44;
      if (i % 3 === 0) glint(x, y, z, p < 0.2 || p > 0.8 ? 1 : 2, glow);
      else thin(() => { dot(x, y, z, glow, 8); dot(x, y, z - 1, rune, 7.9); });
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
return ui_game_warp_waystone_iso;
},
function(){
const velomobile_streamline_trike_iso = (() => {
  // 流線型の黄色い殻で覆われた人力三輪車　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.829, OX = 44, OY = 51;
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
  const paintc = R("8a5200 c48200 f0b000 ffd61c fff48a");
  const tire = R("0e0c14 1a1724 2a2636 40394c 625a70");
  const rim = R("4a5068 757e98 a4b0c6 d4deee ffffff");
  const helmet = R("6a0e14 a0181c d82a28 ff5a44 ffa088");
  const skin = R("7a4030 a86048 d48a66 f4b48a ffd8b4");
  const dark = hex("#1d1826"), white = hex("#ffffff"), stripe = hex("#2a2634"), lamp = hex("#bfefff"), wind = hex("#9db4d8");
  return function (t) {
    const spin = t / 48 * TAU * 4;
    const bob = Math.round(Math.sin(t / 48 * TAU * 4) * 0.6);
    function wheel(x, y, r) {
      bar([x, y - 2, r], [x, y + 2, r], r, tire, (px, py, pz, k, nx, ny) => {
        if (ny < 0.9) return undefined;
        const d = Math.hypot(px - x, pz - r);
        if (d > r - 2) return tire[2];
        if (d < 1.6) return rim[4];
        if (d > r - 3.2) return rim[3];
        const a = Math.atan2(pz - r, px - x) + spin;
        return Math.cos(a * 3) > 0.55 ? rim[2] : tire[1];
      });
    }
    wheel(12, -13, 8);
    wheel(-22, 0, 7);
    const body = (x, y, z, k) => {
      const hole = Math.hypot((x + 3) / 8, y / 6);
      if (z > 21 + bob && hole < 1) return hole > 0.74 ? stripe : dark;
      if (Math.abs(z - (15 + bob) + x * 0.05) < 1.1) return stripe;
      if (z < 11 + bob) return paintc[Math.max(0, k - 1)];
      return undefined;
    };
    group(() => {
      ell(4, 0, 17 + bob, 24, 11, 10, paintc, body);
      for (let i = 0; i < 9; i++) {
        const u = i / 8;
        ell(-8 - u * 22, 0, 17 + bob + u * 1.5, 7, 9.5 - u * 8, 8.5 - u * 7, paintc, body);
      }
    });
    bar([10, -12, 9], [10, 12, 9], 1.2, tire);
    wheel(12, 13, 8);
    ell(-3, 0, 27 + bob, 4.2, 4.2, 4.5, skin);
    ell(-3.5, 0, 30 + bob, 5.4, 5.4, 4.6, helmet, (x, y, z) => (z < 29 + bob && x > -2 ? null : Math.abs(y) < 0.9 ? white : undefined));
    line([1, 2, 28 + bob], [2, -2, 28 + bob], dark, 4, true);
    ell(27, 3, 17 + bob, 2.4, 2.4, 2.2, rim, () => lamp);
    const g = (t % 24) / 24;
    if (g < 0.6) glint(22 - g * 60, 9, 26 + bob - g * 6, g > 0.15 && g < 0.45 ? 2 : 1, paintc[4], 20);
    thin(() => {
      for (let i = 0; i < 4; i++) {
        const p = (t / 12 + i * 0.29) % 1;
        const x = -28 - p * 9, z = 7 + i * 6, y = i % 2 ? 6 : -4;
        line([x, y, z], [x - 7 + p * 4, y, z], wind);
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
return velomobile_streamline_trike_iso;
},
function(){
const sundial_plaza_pedestal_iso = (() => {
  // 広場の石台に影を落とす青銅の大型日時計　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.764, OX = 40, OY = 63;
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
  const stone = R("6e6a80 928ea0 b8b4c0 dedad8 fbf8ee");
  const bronze = R("12403c 1d625a 2d8a7a 4fb49c 96e0c4");
  const brass = R("5a3a12 88601c b8882c e0b444 fade80");
  const vein = hex("#a09aae"), mark = hex("#5a5270"), shade = hex("#6a6282"), shade2 = hex("#544c6c"), sun = hex("#ffd23c"), sunlit = hex("#fff1a0");
  return function (t) {
    const a = t / 48 * TAU;
    cone(0, 0, 0, 4, 19, 19, stone);
    cone(0, 0, 4, 7, 15, 15, stone);
    cone(0, 0, 7, 24, 10.5, 9.5, stone, (x, y, z, k) => {
      const u = Math.atan2(y, x) * 8;
      if (z < 9 || z > 21.5) return stone[Math.min(4, k + 1)];
      return Math.cos(u * 2) > 0.45 ? stone[Math.max(0, k - 1)] : undefined;
    });
    cone(0, 0, 24, 27, 11, 18, stone);
    cone(0, 0, 27, 32, 22, 22, stone, (x, y, z, k, nx, ny, nz) => {
      if (nz < 0.9) return Math.abs(z - 29.5) < 0.6 ? vein : undefined;
      const d = Math.hypot(x, y), ang = Math.atan2(y, x);
      if (d > 20.5) return stone[4];
      if (d > 19) return mark;
      const diff = Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a)));
      if (d < 18 && diff < 0.46 * (1 - d / 28)) return d < 9 ? shade2 : shade;
      if (d > 14.5 && Math.abs(Math.sin(ang * 6)) < 0.22 * 15 / d) return mark;
      if (Math.abs(d - 12.5) < 0.6) return vein;
      return stone[3];
    });
    cone(0, 0, 32, 33.5, 4, 3.5, bronze);
    const g = [[-10, 0, 32], [9, 0, 32], [-10, 0, 50]];
    for (let y = -1.2; y <= 1.3; y += 0.8) {
      group(() => tri([g[0][0], y, g[0][2]], [g[1][0], y, g[1][2]], [g[2][0], y, g[2][2]], bronze,
        (x, yy, z) => (x > -7 && z > 34.5 && z < 41 && x + (z - 34.5) * 1.05 < -1 ? bronze[1] : bronze[y > 0.5 ? 2 : 1])));
    }
    bar(g[2], g[1], 1.3, bronze);
    bar(g[0], g[2], 1.3, bronze);
    ball(-10, 0, 51, 2.4, brass);
    const sunx = Math.cos(a + Math.PI) * 24, suny = Math.sin(a + Math.PI) * 24;
    thin(() => stamp(sunx, suny, 52 + Math.sin(a) * 3, ["...o...", ".o...o.", "..sss..", "o.sWs.o", "..sss..", ".o...o.", "...o..."], { o: sun, s: sun, W: sunlit }));
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return sundial_plaza_pedestal_iso;
},
function(){
const tide_gate_stone_sluice_iso = (() => {
  // 木板の仕切りを越えて水が溢れる石の堰　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.883, OX = 41, OY = 48;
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
  const stone = R("34364a 4e526a 6e748a 949cac c0c8d0");
  const wood = R("3a1e10 643416 8e4e20 b87030 e29c4c");
  const water = R("0c3e86 1260b4 1c86da 3cb0f4 90dcff");
  const moss = R("1e3c20 2e5e28 46862c 6cb038 a4da56");
  const white = hex("#ffffff"), foam = hex("#d4f2ff"), gap = hex("#2a2b3e");
  return function (t) {
    const flow = t / 48 * 24;
    const block = (h) => (x, y, z, k, nx, ny, nz) => {
      const row = Math.floor(z / 5);
      if (nz) return Math.abs(((y + 17) % 9) - 0) < 1 ? gap : ((Math.round(x * 2 + y * 3) % 17) === 0 ? stone[2] : stone[3]);
      const u = nx ? y : x;
      if (z % 5 < 0.9) return gap;
      if ((((u + row * 4) % 9) + 9) % 9 < 0.9) return gap;
      if (z > h - 2 + Math.sin(u * 0.8) * 1.4) return moss[k + 1];
      return undefined;
    };
    box(-19, -18, 0, -11, 20, 20, stone, block(20));
    const ripple = (x, y, z, k, nx, ny, nz) => {
      if (!nz) return ((Math.round(z + x - flow) % 6) + 6) % 6 === 0 ? water[3] : water[1];
      const v = ((y - flow / 2 + Math.sin(x * 0.7) * 1.5) % 6 + 6) % 6;
      return v < 1 ? water[4] : v < 2 ? water[3] : water[2];
    };
    box(-11, -18, 0, 11, -2, 14, water, ripple);
    box(-11, 2, 0, 11, 20, 2.5, water, ripple);
    box(-11, -2, 0, 11, 2, 13.5, wood, (x, y, z, k, nx, ny) => ((z % 4.4) < 0.9 ? wood[0] : z > 9 ? wood[Math.min(4, k + 2)] : wood[Math.min(4, k + 1)]));
    const fall = (x, y, z) => {
      const s = ((z + flow * 1.5 + Math.sin(x * 2.1) * 4) % 8 + 8) % 8;
      return s < 3 ? white : s < 5 ? foam : water[3];
    };
    quad([-6, -3, 14.6], [5, -3, 14.6], [5, 2.5, 15], [-6, 2.5, 15], water, (x, y) => (((y - flow / 2 + x * 0.3) % 4 + 4) % 4 < 1.2 ? white : water[4]));
    quad([-6, 2.5, 15], [5, 2.5, 15], [5, 5, 10], [-6, 5, 10], water, fall);
    quad([-6, 5, 10], [5, 5, 10], [5, 6.5, 2], [-6, 6.5, 2], water, fall);
    for (let i = 0; i < 9; i++) {
      const p = (t / 12 + i * 0.37) % 1;
      const x = -7 + i * 1.6;
      ball(x, 7.5 + p * 2, 3.5 + Math.sin(p * Math.PI) * 1.2, 2.2 - p * 0.9, [foam, foam, foam, white, white]);
      if (i % 2) thin(() => dot(x + Math.sin(i), 9 + p * 5, 5 + Math.sin(p * Math.PI) * 6, white, 4));
    }
    box(11, -18, 0, 18, 20, 10, stone, block(10));
    box(-20, -5, 20, -10, 4, 23, stone);
    box(-13, -2, 14, -10, 2, 25, wood);
    box(11, -2, 12, 13.5, 2, 19, wood);
    ell(-16, 16, 21, 3.5, 3.5, 2, moss);
    ell(15, -12, 11, 3, 4, 2, moss);
    const s = t % 24;
    if (s < 8) glint(s < 4 ? -4 : 3, -10 + s, 16, s > 1 && s < 6 ? 2 : 1, foam);
  };
})();

  return function(frame = 0) {
    begin();
    scene(((frame % 48) + 48) % 48);
    finish();
    return canvas;
  };
})();
return tide_gate_stone_sluice_iso;
},
function(){
const bg_kelp_forest_sunbeams_iso = (() => {
  // ゆらめく海中林に光条が差す昆布の森景　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.861, OX = 40, OY = 59;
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
  const sea = R("062038 0a3050 0e4466 14607c 2088a0");
  const sand = R("4c4a48 76705a a29870 c8bc88 ece0a8");
  const rock = R("14222c 22343c 34484c 4c6260 6e847a");
  const kelp = R("3a2a06 644a0a 927012 c29c1e eeca44");
  const beam = hex("#3aa6ae"), beam2 = hex("#62c8c0"), bub = hex("#c8f4ff"), white = hex("#ffffff"), surf = hex("#7ee0dc");
  return function (t) {
    const w = t / 48 * TAU;
    const water = (x, y, z) => {
      const u = x - y;
      const depth = z > 34 ? 4 : z > 24 ? 3 : z > 14 ? 2 : 1;
      if (z > 40 + Math.sin(u * 0.45 + w * 2) * 1.2) return surf;
      const s = u - z * 0.45 + Math.sin(w) * 3;
      const m = ((s % 17) + 17) % 17;
      if (z > 12 && m < 5) return m < 2.2 && z > 24 ? beam2 : z > 18 ? beam : sea[Math.min(4, depth + 1)];
      return sea[depth];
    };
    box(-18, -18, 6, -16, 16, 43, sea, water);
    box(-16, -18, 6, 16, -16, 43, sea, water);
    box(-18, -18, 0, 16, 16, 6, sand, (x, y, z, k, nx, ny, nz) => {
      if (!nz) return z < 2 ? rock[k] : ((Math.round(x * 2 + y * 2 + z * 5) % 13) === 0 ? sand[0] : undefined);
      const caustic = Math.sin(x * 0.6 + w) + Math.sin(y * 0.6 - w);
      return caustic > 1.2 ? sand[4] : (Math.round(x * 3 + y * 7) % 11 === 0 ? sand[2] : sand[3]);
    });
    ell(-9, 6, 7, 6, 5, 4, rock);
    ell(8, -8, 7, 5, 6, 5, rock);
    ell(9, 9, 6, 3, 3, 2.4, rock);
    function frond(bx, by, h, ph, s) {
      let prev = [bx, by, 6];
      for (let i = 1; i <= 9; i++) {
        const z = 6 + h * i / 9;
        const d = Math.sin(w - i * 0.55 + ph) * (i / 9) * 3;
        const p = [bx + d, by - d, z];
        bar(prev, p, 1, kelp, () => kelp[2]);
        if (i > 1 && i % 2 === 0) {
          const side = i % 4 ? 1 : -1;
          const fl = Math.sin(w * 2 - i + ph) * 1.2;
          const tip = [p[0] + side * 6 * s + fl, p[1] - side * 6 * s - fl, z + 4.5];
          const mid = [(p[0] + tip[0]) / 2, (p[1] + tip[1]) / 2, z + 0.4];
          quad(p, mid, tip, [mid[0] - side * 0.6, mid[1] + side * 0.6, z + 4.6], kelp, () => (side < 0 ? kelp[4] : kelp[2]));
          line(p, tip, side < 0 ? kelp[3] : kelp[1], 0.6);
        }
        prev = p;
      }
      ball(prev[0], prev[1], prev[2] + 1, 1.5, kelp);
    }
    frond(-10, 5, 30, 4, 1);
    frond(-9, -10, 33, 0, 0.95);
    frond(6, -10, 26, 2.1, 0.9);
    frond(8, 6, 12, 3.1, 0.65);
    for (let i = 0; i < 9; i++) {
      const p = (t / 48 + i * 0.383) % 1;
      const x = [-4, 7, -1, 11, -8][i % 5] + Math.sin(p * 12 + i), y = [6, -3, 11, 4, 12][i % 5];
      const z = 8 + p * 33;
      thin(() => {
        if (i % 3 === 0) stamp(x, y, z, [".oo.", "oW.o", "o..o", ".oo."], { o: bub, W: white }, 20);
        else stamp(x, y, z, ["Wo", "oo"], { o: bub, W: white }, 20);
      });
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
return bg_kelp_forest_sunbeams_iso;
},
function(){
const floating_boathouse_veranda_iso = (() => {
  // 水面に浮かび小舟を収める木造の船庫ハウス　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.895, OX = 43, OY = 50;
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
  const water = R("0c3a78 125aa8 1a80d0 34a8ec 8cdcff");
  const wall = R("2c5a74 3f82a0 5caac4 86ccdc c0ecf2");
  const roof = R("5a0e16 8c1a1c bc2a24 e2463a ff8068");
  const wood = R("3c2012 683818 945422 c07832 e8a450");
  const trim = R("8c8a98 b4b2bc d4d2d6 f0eee8 ffffff");
  const dark = hex("#14182e"), glass = hex("#ffdc70"), white = hex("#ffffff");
  return function (t) {
    const w = t / 48 * TAU;
    const bob = Math.sin(w * 2) * 1.2;
    box(-18, -16, -3, 17, 23, 2, water, (x, y, z, k, nx, ny, nz) => {
      if (!nz) return z > 0.6 ? water[3] : water[1];
      const v = ((y + Math.sin(x * 0.5 + w) * 2 - t / 8) % 6 + 6) % 6;
      if (v < 1 && Math.sin(x * 0.7 - w) > 0) return water[4];
      if (Math.abs(x + 1) < 7 && y > 9) return water[1];
      return v < 3 ? water[2] : water[3];
    });
    for (const p of [[-13, -12], [11, -12], [-13, 9], [11, 9]]) bar([p[0], p[1], 0], [p[0], p[1], 5], 1.6, wood);
    box(-15, -13, 4, 13, 11, 6, wood, (x, y, z, k, nx, ny, nz) => (nz && ((x + 20) % 4) < 0.9 ? wood[1] : undefined));
    box(-12, -11, 6, 9, 8, 24, wall, (x, y, z, k, nx, ny) => {
      if (ny) {
        const u = x + 1.5;
        const arch = Math.abs(u) < 7.5 && (z < 13 || u * u + (z - 13) * (z - 13) < 56);
        if (arch) return dark;
        const rim = Math.abs(u) < 9 && (z < 13 || u * u + (z - 13) * (z - 13) < 81);
        if (rim) return trim[3];
      }
      if (nx) {
        const u = Math.abs(y + 1.5), v = Math.abs(z - 15);
        if (u < 4.6 && v < 4.6) return u > 3.4 || v > 3.4 || u < 0.6 || v < 0.6 ? trim[3] : glass;
      }
      return Math.round(z) % 4 === 0 ? wall[Math.max(0, k - 1)] : undefined;
    });
    const tiles = (x, y, z, k) => {
      const row = Math.round(z) % 4;
      if (row === 0) return roof[Math.max(0, k - 1)];
      return ((Math.round(y + Math.floor(z / 4) * 2) % 4) + 4) % 4 === 0 ? roof[Math.max(0, k - 1)] : undefined;
    };
    quad([-15, -13, 22], [-1.5, -13, 36], [-1.5, 10.5, 36], [-15, 10.5, 22], roof, tiles);
    quad([12, -13, 22], [-1.5, -13, 36], [-1.5, 10.5, 36], [12, 10.5, 22], roof, tiles);
    tri([-12, 8, 24], [9, 8, 24], [-1.5, 8, 34.5], wall, (x, y, z) => {
      const d = Math.hypot(x + 1.5, z - 28);
      return d < 2.4 ? glass : d < 3.8 ? trim[3] : Math.round(z) % 4 === 0 ? wall[1] : wall[2];
    });
    bar([-1.5, 11, 36], [-15.5, 11, 21.5], 1.1, trim);
    bar([-1.5, 11, 36], [12.5, 11, 21.5], 1.1, trim);
    bar([-1.5, -13, 36.5], [-1.5, 11, 36.5], 1.4, roof);
    box(-5, -6, 30, -2, -2, 40, trim);
    for (const x of [-15, -10, 8, 13]) bar([x, 11, 6], [x, 11, 11], 0.9, trim);
    bar([-15, 11, 11], [-10, 11, 11], 0.9, trim);
    bar([8, 11, 11], [13, 11, 11], 0.9, trim);
    for (const y of [-7, 2]) bar([13, y, 6], [13, y, 11], 0.9, trim);
    bar([13, -12, 11], [13, 11, 11], 0.9, trim);
    const z = 2 + bob;
    const bow = [-1.5, 22, z + 7], lk = [-7, 8, z + 5], rk = [4, 8, z + 5], lm = [-6.5, 14, z + 5.4], rm = [3.5, 14, z + 5.4];
    const keel = [-1.5, 17, z];
    const hull = (x, y, zz) => (zz > z + 3.8 ? trim[3] : undefined);
    group(() => {
      tri(lk, lm, keel, wood, hull); tri(lm, bow, keel, wood, hull);
      tri(rk, rm, keel, wood, hull); tri(rm, bow, keel, wood, hull);
      tri([-5, 8, z], lk, keel, wood, hull); tri([2, 8, z], rk, keel, wood, hull);
    });
    group(() => { quad(lk, lm, rm, rk, wood, () => wood[3]); tri(lm, rm, bow, wood, () => wood[4]); });
    bar(lm, rm, 0.9, wood);
    bar(lm, bow, 1.1, trim);
    bar(rm, bow, 1.1, trim);
    bar(lk, lm, 1.1, trim);
    bar(rk, rm, 1.1, trim);
    thin(() => {
      for (let i = 0; i < 3; i++) {
        const p = (t / 24 + i / 3) % 1;
        line([-9 - p * 4, 15 + p * 3, 2.6], [-9 - p * 4, 21 + p * 2, 2.6], white, 1);
        line([6 + p * 5, 17 + p * 2, 2.6], [10 + p * 5, 17 + p * 2, 2.6], white, 1);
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
return floating_boathouse_veranda_iso;
},
function(){
const bamboo_leaf_boomerang_iso = (() => {
  // 青竹を削り出し葉飾りが舞う風切りの竹輪刃　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.648, OX = 40, OY = 53;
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
  const cane = R("0f4420 1a6a2a 2c9436 52bc42 a4e460");
  const node = R("2a4a10 4a7018 74981e a8c430 e4ee78");
  const leaf = R("14541e 22802a 38a832 6cce3c bcf064");
  const twine = R("6a1810 9a2c18 cc4424 f46c3c ffa878");
  const gust = hex("#3fd08c"), gust2 = hex("#a8f4c8"), white = hex("#ffffff");
  return function (t) {
    const w = t / 48 * TAU;
    const shake = Math.sin(w * 6) * 0.045 + Math.sin(w) * 0.07;
    const lift = Math.sin(w * 2) * 1.5;
    const at = (h, v, d) => {
      const c = Math.cos(shake), s = Math.sin(shake);
      const H = h * c - v * s, V = h * s + v * c;
      return [H * 0.72 - V * 0.18 + d, -H * 0.72 - V * 0.18 + d, V * 0.86 + 20 + lift];
    };
    group(() => {
      for (let i = 0; i <= 90; i++) {
        const u = i / 90, a = Math.PI * (1.06 - u * 1.12);
        const r = 1.6 + Math.pow(Math.sin(u * Math.PI), 0.6) * 3.4;
        const p = at(Math.cos(a) * 26, Math.sin(a) * 25, 0);
        const isNode = i % 18 === 9;
        ball(p[0], p[1], p[2], isNode ? r + 0.5 : r, isNode ? node : cane,
          isNode ? undefined : (x, y, z, k) => (i % 18 === 10 ? cane[0] : k === 2 && i % 18 > 11 && i % 18 < 16 ? cane[3] : undefined));
      }
    });
    const knot = at(-25, -3, 3);
    group(() => {
      for (let i = 0; i < 3; i++) {
        const a = at(-28.5, -1 - i * 2.2, 4), b = at(-21, 1 - i * 2.2, 5);
        bar(a, b, 1.1, twine);
      }
    });
    function blade(ang, len, wid, depth) {
      const fl = ang + Math.sin(w * 4 + ang * 3) * 0.13;
      const c = Math.cos(fl), s = Math.sin(fl), hx = -24, hy = -5;
      const pt = (l, o, d) => at(hx + c * l - s * o, hy + s * l + c * o, depth + d);
      const root = pt(0, 0, 0), tip = pt(len, 0, 0);
      quad(root, pt(len * 0.42, wid, 0), tip, pt(len * 0.6, 0, 1), leaf, () => leaf[3]);
      quad(root, pt(len * 0.6, 0, 1), tip, pt(len * 0.42, -wid, 0), leaf, () => leaf[2]);
      line(root, pt(len * 0.85, 0, 1.4), leaf[4], 1.5);
    }
    blade(-0.45, 24, 6.5, 6);
    blade(-1.45, 20, 5.5, 7);
    ball(knot[0] + 2, knot[1] + 2, knot[2] - 1, 2.4, twine);
    thin(() => {
      for (let j = 0; j < 3; j++) {
        const p = (t / 24 + j / 3) % 1;
        const r = 33 + (j % 2) * 3;
        const head = 1.02 - p * 1.0;
        for (let i = 0; i < 14; i++) {
          const a = Math.PI * (head + i * 0.014);
          if (a > Math.PI * 1.02) break;
          const q = at(Math.cos(a) * r, Math.sin(a) * (r - 1), 0);
          dot(q[0], q[1], q[2], i < 5 ? gust : gust2);
        }
      }
    });
    const g = t % 16;
    if (g < 6) {
      const q = at(-10 + Math.floor(t / 16) * 14, 27 - Math.floor(t / 16) * 3, 6);
      glint(q[0], q[1], q[2], g > 1 && g < 4 ? 2 : 1, gust2, 20);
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
return bamboo_leaf_boomerang_iso;
},
function(){
const volcanic_peles_hair_iso = (() => {
  // 溶岩が風に引かれた黄金色の細い火山ガラス糸　12fps・48コマ（2:1アイソメ立体）
  const N = 80, S = 0.68, OX = 33, OY = 53;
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
  const lava = R("0d0a12 191420 282232 3e364a 6a5e78");
  const glow = R("6a1408 a0260a d8480c ff7a14 ffc040");
  const g1 = hex("#8a5608"), g2 = hex("#c8870c"), g3 = hex("#f0b820"), g4 = hex("#ffe45a"), g5 = hex("#fff8c8");
  return function (t) {
    const w = t / 48 * TAU;
    const crack = (x, y, z, k) => {
      const n = Math.sin(x * 0.55 + z * 0.3) + Math.sin(y * 0.5 - z * 0.45);
      if (Math.abs(n) < 0.09 && z < 16) return glow[2 + (Math.sin(w * 2 + x) > 0 ? 1 : 0)];
      return (Math.round(x * 2.3) * 3 + Math.round(y * 1.9) * 5 + Math.round(z * 2)) % 17 === 0 ? lava[Math.min(4, k + 1)] : undefined;
    };
    function shard(cx, cy, r, h, lean) {
      const base = [];
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + 0.3;
        base.push([cx + Math.cos(a) * r * (i % 2 ? 1 : 0.82), cy + Math.sin(a) * r * (i % 2 ? 0.85 : 1), 0]);
      }
      const mid = base.map((p, i) => [cx + (p[0] - cx) * 0.82 + lean * 0.4, cy + (p[1] - cy) * 0.82 - lean * 0.4, h * (0.55 + (i % 3) * 0.09)]);
      const top = [cx + lean, cy - lean, h];
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        quad(base[i], base[j], mid[j], mid[i], lava, crack);
        tri(mid[i], mid[j], top, lava, crack);
      }
    }
    shard(-12, 12, 12, 22, 3);
    shard(-2, 16, 7, 11, 1);
    shard(-18, 2, 6, 13, -2);
    const root = [-9, 9, 21];
    thin(() => {
      for (let s = 0; s < 17; s++) {
        const spread = (s / 16 - 0.5);
        const len = 40 + ((s * 7) % 5) * 3.4;
        const main = [g2, g3, g4, g3][s % 4];
        let prev = [root[0] + (s % 3), root[1] - (s % 3), root[2] - (s % 4)];
        for (let i = 1; i <= 14; i++) {
          const u = i / 14;
          const h = u * len * 0.72;
          const z = root[2] + u * (20 + spread * 40) - u * u * 13 + Math.sin(w * 2 - u * 6 + s * 0.6) * u * 3 - (s % 4) * (1 - u);
          const d = spread * u * 9;
          const p = [root[0] + h + d, root[1] - h + d, z];
          const shine = (Math.floor(t / 2) + s * 5 - i + 96) % 24;
          line(prev, p, shine < 2 ? g5 : main, s * 0.05);
          line([prev[0], prev[1], prev[2] - 1], [p[0], p[1], p[2] - 1], g1, -0.5);
          prev = p;
        }
      }
    });
    bar([-13, 11, 17], [-8, 8, 23], 2.2, glow);
    for (let i = 0; i < 6; i++) {
      const p = (t / 24 + i * 0.41) % 1;
      const x = 2 + i * 4.2, z = 28 + ((i * 11) % 24) - p * 3;
      if (p < 0.4) glint(x, -x * 0.9, z, p > 0.1 && p < 0.3 ? 2 : 1, g4, 30);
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
return volcanic_peles_hair_iso;
}
]);
