window.pixelBatch("9981-iso",[
function(){
const play_spinner_arrow_iso = (() => {
  // ルーレット矢印盤　12fps・36コマ
  const N = 36, OX = 40, OY = 44;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // 基準色から影（紫寄り）と光（暖色寄り）の5段階を作る
  function ramp(h, k = 0.55) {
    const c = rgb(h);
    const m = (to, a) => pack(...c.map((v, i) => Math.round(v + (to[i] - v) * a)));
    return [m([48, 16, 66], k), m([48, 16, 66], k * 0.5), ink(h), m([255, 250, 230], 0.26), m([255, 250, 230], 0.64)];
  }
  function yaw(o, a) { return frame(o, [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0]); }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  // pts は反時計回りの凸多角形。z0〜z1 の厚みを持つ
  function prism(f, pts, z0, z1, mat, o = {}) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
    });
    push(hitPlanes, f, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), z0, z1], mat, o, { pl: Float64Array.from(pl) });
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }

  const white = tones("#5c5888 #a6a8cc #d6d8ea #f4f5fd #ffffff");
  const black = tones("#0e0916 #191226 #281f3a #3a3054 #a29cc4");
  const steel = tones("#454668 #7478a0 #b0b8d4 #e2e7f6 #ffffff");
  const gold = ramp("#e6a528");
  const quad = [ramp("#d8303c"), ramp("#2c74d6"), ramp("#eeb41c", 0.45), ramp("#28a256")];
  const glow = [ramp("#ff6c66", 0.4), ramp("#58b0ff", 0.4), ramp("#ffe262", 0.3), ramp("#5ade88", 0.4)];

  function scene(t) {
    const u = Math.min(1, t / 28), turn = u * u * (3 - 2 * u);
    const wobble = t > 28 ? 0.13 * Math.sin((t - 28) * 1.9) * Math.max(0, 1 - (t - 28) / 8) : 0;
    const angle = -0.66 + turn * Math.PI * 4 + wobble;
    const hit = t >= 29 && t % 4 !== 2;

    // 四色の盤（奥=赤、右=青、手前=黄、左=緑）
    cyl(frame([0, 0, 0]), 23, 23, 0, 6, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return z > 1.8 && z < 3.8 ? gold : white;
      if (Math.abs(x) < 0.8 || Math.abs(y) < 0.8) return white;
      if (Math.hypot(Math.abs(x) - 10.4, Math.abs(y) - 10.4) < 2.4) return white;
      const q = y < 0 ? (x < 0 ? 0 : 1) : (x < 0 ? 3 : 2);
      return hit && q === 1 ? glow[q] : quad[q];
    });
    cyl(frame([0, 0, 0]), 23, 23, 6, 7.8, white, { ri: 20.4, rim: 1 });

    // 黒い樹脂の矢印
    const f = yaw([0, 0, 9.4], angle), id = 901;
    box(frame(at(f, -2, 0, 0), f.X, f.Y, f.Z), 11, 2, 1.2, black, { id, hard: 1, rim: 1 });
    prism(f, [[8, -5.8], [20, 0], [8, 5.8]], -1.2, 1.2, black, { id, hard: 1, rim: 1 });
    cyl(frame(at(f, -14, 0, 0), f.X, f.Y, f.Z), 4.2, 4.2, -1.2, 1.2, black, { id, hard: 1, rim: 1 });
    ball(at(f, -14, 0, 1.3), 1.6, steel, { id: 902, hard: 1 });
    cyl(frame([0, 0, 0]), 4.2, 3.4, 6, 11.4, steel, { hard: 1 });
    ball([0, 0, 11.4], 2.4, quad[0], { hard: 1 });

    // 回転中の軌跡
    if (t > 5 && t < 23) {
      for (let k = 2; k < 9; k++) {
        const a = angle - k * 0.17;
        const p = proj([Math.cos(a) * 18.5, Math.sin(a) * 18.5, 9]);
        streak(p[0], p[1], p[0] + (k < 5 ? 1 : 0), p[1], WHITE);
      }
    }
    const s = proj([13, -13, 8]);
    twinkle(t, 29, s[0] + 3, s[1] - 4, ink("#ffd23c"), 4);
    twinkle(t, 31, s[0] - 6, s[1] + 5, ink("#ffd23c"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_spinner_arrow_iso;
},
function(){
const play_fukuwarai_fan_iso = (() => {
  // お正月の羽子板　12fps・48コマ
  const N = 48, OX = 39, OY = 62;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // 基準色から影（紫寄り）と光（暖色寄り）の5段階を作る
  function ramp(h, k = 0.55) {
    const c = rgb(h);
    const m = (to, a) => pack(...c.map((v, i) => Math.round(v + (to[i] - v) * a)));
    return [m([48, 16, 66], k), m([48, 16, 66], k * 0.5), ink(h), m([255, 250, 230], 0.26), m([255, 250, 230], 0.64)];
  }
  // n を正面にした板の座標系（x=画面右、y=上、z=厚み）
  function toward(o, n, roll = 0) {
    const Z = unit(n), X = unit(cross(Z, UP)), Y = cross(X, Z), c = Math.cos(roll), s = Math.sin(roll);
    return frame(o, add(add([0, 0, 0], X, c), Y, s), add(add([0, 0, 0], Y, c), X, -s), Z);
  }
  // 画面の横位置・高さ・奥行きから空間座標へ
  function sp(x, h, d = 0) { return [d + x / 2, d - x / 2, h]; }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  // pts は反時計回りの凸多角形。z0〜z1 の厚みを持つ
  function prism(f, pts, z0, z1, mat, o = {}) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
    });
    push(hitPlanes, f, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), z0, z1], mat, o, { pl: Float64Array.from(pl) });
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }

  const wood = ramp("#c8874a");
  const red = ramp("#d22c3a"), redLit = ramp("#ff6660", 0.35);
  const gold = ramp("#f0b42a"), goldLit = ink("#fff4b4");
  const petal = tones("#8c5a84 #cc90aa #f4cbd2 #fff2ee #ffffff");
  const pink = ramp("#ee6c88"), grip = ramp("#74389a");
  const black = tones("#120b1a #221934 #372a52 #55466f #b4aad8");
  const feathers = [ramp("#e6343c"), ramp("#f6bc20", 0.45), ramp("#2cae58"), ramp("#2c8ce2")];
  const blade = [[-6.6, 12], [6.6, 12], [12.2, 39], [10.2, 46.6], [3.8, 50], [-3.8, 50], [-10.2, 46.6], [-12.2, 39]];

  function margin(x, y) {
    let m = 99;
    blade.forEach((p, i) => {
      const q = blade[(i + 1) % blade.length], ex = q[0] - p[0], ey = q[1] - p[1];
      m = Math.min(m, (ex * (y - p[1]) - ey * (x - p[0])) / Math.hypot(ex, ey));
    });
    return m;
  }
  function bloom(x, y, cx, cy, r, n) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    const edge = r * (0.68 + 0.32 * Math.abs(Math.cos(Math.atan2(dy, dx) * n / 2)));
    return d < edge ? d / r : -1;
  }

  function scene(t) {
    const sweep = (t % 24) * 4.6 - 18;
    const f = toward(sp(-12, 0, 0), [0.4, 0.92, 0], 0.09), id = 901;
    const face = (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return wood;
      const lit = Math.abs(x * 0.9 + y - sweep) < 2.8;
      if (margin(x, y) < 1.8) return lit ? goldLit : gold;
      let b = bloom(x, y, 1, 31.5, 9.2, 8);
      if (b >= 0) return b < 0.3 ? gold : b < 0.56 ? pink : petal;
      if (bloom(x, y, 1, 31.5, 10.6, 8) >= 0) return red[1];
      b = bloom(x, y, -3.8, 19, 5.2, 5);
      if (b >= 0) return b < 0.3 ? gold : petal;
      b = bloom(x, y, 5.2, 43, 4.8, 5);
      if (b >= 0) return b < 0.34 ? pink : gold;
      if (bloom(x, y, 5.6, 20, 2.5, 4) >= 0) return gold;
      return lit ? redLit : red;
    };
    prism(f, blade, -2.8, 2.8, face, { id });
    prism(f, [[-3.3, 6.4], [3.3, 6.4], [6.6, 12], [-6.6, 12]], -2.8, 2.8, (x, y) => y > 9.8 ? gold : red, { id });
    box(frame(at(f, 0, 2.6, 0), f.X, f.Y, f.Z), 3.1, 5.4, 2.8, (x, y, z) => ((y + x * 0.9 - z * 0.9 + 40) % 3.6) < 1.3 ? gold : grip, { hard: 1 });
    box(frame(at(f, 0, -3.8, 0), f.X, f.Y, f.Z), 4, 1.7, 3.6, gold, { hard: 1, rim: 1 });

    // 羽根（1周で2回はずむ）
    const u = (t % 24) / 24, lift = 4 * u * (1 - u), squash = lift < 0.2 ? 0.86 : 1;
    const p = sp(16.6, 11 + 13 * lift, 4);
    const sway = 0.1 * Math.sin(t / 24 * Math.PI * 2);
    ell(frame(p), 6 / squash, 6 / squash, 5.8 * squash, black, { hard: 1 });
    cyl(frame(p), 3.4, 3, 4.4, 7, gold, { hard: 1, rim: 1 });
    [-0.95, -0.33, 0.33, 0.95].forEach((base, k) => {
      const a = base + sway;
      const dir = unit(add(add([0, 0, 0], E1, Math.sin(a) * 0.72), UP, Math.cos(a)));
      const X = unit(cross(E2, dir)), Y = cross(dir, X);
      const c = add(add(p, UP, 6.4), dir, 8);
      ell(frame(c, X, Y, dir), 3.3, 1.7, 9, (x, y, z) => Math.abs(x) < 0.65 && z < 5 ? WHITE : feathers[k], { hard: 1 });
    });
    stamp(add(p, [1, 1, 1], 5), [".WW", "W..", "W.."], { W: ink("#cfc4f0") }, 6);

    if (u < 0.17 || u > 0.9) {
      const b = proj(add(p, UP, -7));
      streak(b[0] - 9, b[1] - 1, b[0] - 6, b[1] + 1, ink("#d89424"));
      streak(b[0] + 6, b[1] + 1, b[0] + 9, b[1] - 1, ink("#d89424"));
      streak(b[0] - 1, b[1] + 2, b[0] + 1, b[1] + 2, ink("#d89424"));
    }
    const s = proj(at(f, 9.6, 46, 3));
    twinkle(t, 2, s[0] + 2, s[1] - 2, ink("#ffc420"), 4);
    const s2 = proj(at(f, -8, 24, 3));
    twinkle(t, 26, s2[0], s2[1], ink("#ffc420"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_fukuwarai_fan_iso;
},
function(){
const play_game_token_star_iso = (() => {
  // ゲームセンターメダル　12fps・48コマ
  const N = 48, OX = 40, OY = 40;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // n を正面にした板の座標系（x=画面右、y=上、z=厚み）
  function toward(o, n, roll = 0) {
    const Z = unit(n), X = unit(cross(Z, UP)), Y = cross(X, Z), c = Math.cos(roll), s = Math.sin(roll);
    return frame(o, add(add([0, 0, 0], X, c), Y, s), add(add([0, 0, 0], Y, c), X, -s), Z);
  }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }

  const gold = tones("#70380e #a4620e #dc9a1a #f8c232 #fff0a0");
  const deepGold = tones("#5c2c10 #86480c #b47812 #d6961c #f4c84c");
  const hiGold = ink("#fff2a4"), loGold = ink("#a8640c"), midGold = ink("#ffd344"), flash = ink("#fffbe2");

  // 5角の星の中なら、左右どちらの斜面かを返す（外なら0）
  function star(u, v, R, r) {
    const step = Math.PI * 2 / 5;
    const a = Math.atan2(u, v), d = a - Math.round(a / step) * step;
    const s = Math.sin(Math.PI / 5), c = Math.cos(Math.PI / 5);
    const limit = R * r * s / (Math.cos(d) * r * s - Math.sin(Math.abs(d)) * (r * c - R));
    return Math.hypot(u, v) <= limit ? (d < 0 ? -1 : 1) : 0;
  }

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const a = Math.PI / 4 + 0.08 + 0.66 * Math.sin(w);
    const f = toward([0, 0, 0], [Math.cos(a), Math.sin(a), 0.3 + 0.16 * Math.cos(w)], 0.16 * Math.sin(w * 2));
    const sweep = ((t + 36) % 48) * 3.4 - 52;

    cyl(f, 25, 25, -3.6, 3.6, (x, y, z, nx, ny, nz) => {
      const u = x / 0.87, r = Math.hypot(u, y);
      const band = (u + y) * 0.707 - sweep;
      if (nz < 0.9) return Math.floor(Math.atan2(y, u) * 20) & 1 ? deepGold : gold;
      if (Math.abs(band) < 2.2) return flash;
      if (Math.abs(band + 5) < 0.9) return hiGold;
      if (r > 21.6) return (y - u) > 14 ? hiGold : gold;
      if (r > 19.8) return loGold;
      // 縁取りの点
      const step = Math.PI / 8, k = Math.round(Math.atan2(y, u) / step) * step;
      const dd = Math.hypot(u - Math.cos(k) * 17.2, y - Math.sin(k) * 17.2);
      if (dd < 1.5) return hiGold;
      if (Math.hypot(u - 0.9 - Math.cos(k) * 17.2, y + 0.9 - Math.sin(k) * 17.2) < 1.5) return loGold;
      const s = star(u, y, 14, 6);
      if (s) return s < 0 ? hiGold : midGold;
      if (star(u - 1.5, y + 1.7, 14, 6)) return loGold;
      return deepGold;
    }, { sx: 0.87 });

    const spots = [[-17, 16, 8, 4], [19, -11, 22, 3], [14, 19, 34, 3], [-19, -12, 44, 2]];
    for (const [x, y, start, big] of spots) {
      const p = proj(at(f, x, y, 3.6));
      twinkle(t, start, p[0], p[1], ink("#ffb414"), big);
    }
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_game_token_star_iso;
},
function(){
const play_joystick_red_iso = (() => {
  // 赤いジョイスティック　12fps・36コマ
  const N = 36, OX = 44, OY = 56;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // 基準色から影（紫寄り）と光（暖色寄り）の5段階を作る
  function ramp(h, k = 0.55) {
    const c = rgb(h);
    const m = (to, a) => pack(...c.map((v, i) => Math.round(v + (to[i] - v) * a)));
    return [m([48, 16, 66], k), m([48, 16, 66], k * 0.5), ink(h), m([255, 250, 230], 0.26), m([255, 250, 230], 0.64)];
  }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // 折れ線に沿った丸い管（円すい台と継ぎ目の球）
  function chain(pts, r0, r1, mat, o = {}) {
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2]));
    const total = seg.reduce((a, b) => a + b, 0), style = { id: o.id || ++nid, hard: o.hard };
    let run = 0;
    seg.forEach((len, i) => {
      const ra = r0 + (r1 - r0) * run / total, rb = r0 + (r1 - r0) * (run + len) / total;
      const Z = unit(add(pts[i + 1], pts[i], -1)), X = unit(cross(Z, Math.abs(Z[2]) > 0.9 ? [1, 0, 0] : UP));
      cyl(frame(pts[i], X, cross(Z, X), Z), ra, rb, 0, len, mat, style);
      ball(pts[i], ra, mat, style);
      run += len;
    });
    ball(pts[pts.length - 1], r1, mat, style);
  }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }
  function arc(x, y, r, a0, a1, c) {
    over.push(() => {
      for (let a = a0; a <= a1; a += 0.7 / r) pset(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), c);
    });
  }

  const panel = tones("#100b1a #1f1830 #30284a #4a4168 #8a82ac");
  const plate = tones("#222036 #3a3656 #565278 #726e96 #b2aed0");
  const red = tones("#580c28 #92122c #d42634 #f65048 #ffb8a8");
  const steel = tones("#3c3e60 #6c7098 #a6aecc #dce2f4 #ffffff");
  const blue = ramp("#2a68c8"), blueLit = tones("#1668b0 #24a4e4 #62dcff #b0f4ff #ffffff");
  const gold = ramp("#eeb22c");
  const keys = [[0, 0], [3, 0], [6, -0.6], [8, -0.5], [13, -0.5], [16, 0], [20, 0], [23, 0.6], [25, 0.5], [30, 0.5], [33, 0], [36, 0]];

  function scene(t) {
    let i = 0;
    while (t > keys[i + 1][0]) i++;
    const tilt = keys[i][1] + (keys[i + 1][1] - keys[i][1]) * (t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
    const left = t >= 5 && t < 15, right = t >= 22 && t < 32;

    box(frame([0, 0, 4.6]), 18.2, 13, 4.6, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9 && z > -2 && z < -0.4) return gold;
      return panel;
    }, { rim: 1 });
    box(frame([0, 0, 10]), 16.4, 11.2, 0.9, plate, { hard: 1, rim: 1 });
    for (const x of [-13.8, 13.8]) for (const y of [-8.6, 8.6]) ball([x, y, 10.6], 1.2, steel, { hard: 1 });

    const pivot = [-6, 1, 11];
    ell(frame(pivot), 7, 7, 3.4, panel, { hard: 1 });
    const tip = add(add(pivot, E1, Math.sin(tilt) * 20), UP, Math.cos(tilt) * 21);
    chain([pivot, tip], 2.2, 2.2, steel, { hard: 1 });
    ball(tip, 9.2, red, { hard: 1 });
    const glint = add(add(add(tip, [1, 1, 1], 7), E1, -2.8), UP, 4);
    stamp(glint, [".WW.", "WWp.", "Wp..", "...."], { W: WHITE, p: ink("#ffb8a8") }, 6);

    [[4.5, -6, left], [13, 1, right]].forEach(([x, y, on]) => {
      cyl(frame([x, y, 10.6]), 5.2, 5.2, 0, 1.4, panel, { hard: 1 });
      cyl(frame([x, y, 10.6]), 4, 3.8, 1, on ? 2.8 : 4.4, on ? blueLit : blue, { hard: 1, rim: 1 });
      if (on) {
        const p = proj([x, y, 14]);
        for (const [dx, dy] of [[-7, -3], [0, -6], [7, -3]]) streak(p[0] + dx * 0.75, p[1] + dy * 0.75, p[0] + dx, p[1] + dy, ink("#28b4f4"));
      }
    });

    // 倒れきった瞬間の手応え
    if ((t >= 6 && t < 10) || (t >= 23 && t < 27)) {
      const p = proj(tip), d = t < 18 ? -1 : 1;
      arc(p[0], p[1], 13, d < 0 ? Math.PI * 0.82 : -Math.PI * 0.18, d < 0 ? Math.PI * 1.18 : Math.PI * 0.18, ink("#e84444"));
      arc(p[0], p[1], 16, d < 0 ? Math.PI * 0.9 : -Math.PI * 0.1, d < 0 ? Math.PI * 1.1 : Math.PI * 0.1, ink("#e84444"));
    }
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_joystick_red_iso;
},
function(){
const med_red_cross_badge_iso = (() => {
  // 医療の赤十字バッジ　12fps・32コマ
  const N = 32, OX = 41, OY = 40;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // n を正面にした板の座標系（x=画面右、y=上、z=厚み）
  function toward(o, n, roll = 0) {
    const Z = unit(n), X = unit(cross(Z, UP)), Y = cross(X, Z), c = Math.cos(roll), s = Math.sin(roll);
    return frame(o, add(add([0, 0, 0], X, c), Y, s), add(add([0, 0, 0], Y, c), X, -s), Z);
  }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  // pts は反時計回りの凸多角形。z0〜z1 の厚みを持つ
  function prism(f, pts, z0, z1, mat, o = {}) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
    });
    push(hitPlanes, f, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), z0, z1], mat, o, { pl: Float64Array.from(pl) });
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }

  const white = tones("#6a6a9c #a8b0d2 #eef2fb #fdfeff #ffffff");
  const rim = tones("#505a8a #8c98c4 #c2cdea #dde5f8 #f4f8ff");
  const red = tones("#6c0a2a #a80e2c #de1e2c #ff4c48 #ffaca4");
  const steel = tones("#3c426c #737ba6 #a4aed0 #dfe6f8 #ffffff");
  const sheen = ink("#ffffff"), soft = ink("#d6ecff"), redSheen = ink("#ffb0a8"), redSoft = ink("#ff6a62");

  // 角の丸い正方形（反時計回り）
  const plate = [];
  [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([sx, sy], q) => {
    for (let i = 0; i <= 2; i++) {
      const a = -Math.PI / 2 + q * Math.PI / 2 + i * Math.PI / 4;
      plate.push([sx * 14 + Math.cos(a) * 8, sy * 14 + Math.sin(a) * 8]);
    }
  });

  function scene(t) {
    const z = 2 * Math.sin(t / 32 * Math.PI * 2);
    const f = toward([0, 0, z], [0.37, 0.93, 0]);
    const pos = ((t + 26) % 32) * 5 - 56;

    prism(f, plate, -3.6, 3.6, (x, y, zz, nx, ny, nz) => {
      if (nz < 0.9) return rim;
      const cx = Math.max(0, Math.abs(x) - 14), cy = Math.max(0, Math.abs(y) - 14);
      if (Math.max(Math.abs(x), Math.abs(y)) > 19.6 || Math.sqrt(cx * cx + cy * cy) > 5.6) return rim;
      const d = (x + y) * 0.707 - pos;
      if (Math.abs(d) < 2.4) return sheen;
      if (Math.abs(d) < 4.6 || Math.abs(d + 8) < 1) return soft;
      return white;
    }, { id: 901 });

    const cross = (ox, oy) => (x, y, zz, nx, ny, nz) => {
      if (nz < 0.9) return red;
      const d = (x + ox + y + oy) * 0.707 - pos;
      if (Math.abs(d) < 2.4) return redSheen;
      if (Math.abs(d) < 4.6) return redSoft;
      return red;
    };
    const c = frame(at(f, 0, 0, 4.8), f.X, f.Y, f.Z);
    box(c, 5, 15, 1.5, cross(0, 0), { id: 902, hard: 1, rim: 1 });
    box(c, 15, 5, 1.5, cross(0, 0), { id: 902, hard: 1, rim: 1 });

    for (const x of [-15.4, 15.4]) for (const y of [-15.4, 15.4]) {
      ball(at(f, x, y, 3.6), 1.7, steel, { hard: 1 });
    }
    const s = proj(at(f, 18, 20, 4));
    twinkle(t, 14, s[0] + 2, s[1] - 2, ink("#ffc420"), 4);
    const s2 = proj(at(f, -20, -14, 4));
    twinkle(t, 25, s2[0] - 1, s2[1] + 1, ink("#48b4f8"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_red_cross_badge_iso;
},
function(){
const med_ambulance_bag_iso = (() => {
  // 往診のドクターバッグ　12fps・48コマ
  const N = 48, OX = 42, OY = 56;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  // pts は反時計回りの凸多角形。z0〜z1 の厚みを持つ
  function prism(f, pts, z0, z1, mat, o = {}) {
    const pl = [0, 0, 1, z1, 0, 0, -1, -z0], xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      pl.push(ey / l, -ex / l, 0, (ey * p[0] - ex * p[1]) / l);
    });
    push(hitPlanes, f, [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys), z0, z1], mat, o, { pl: Float64Array.from(pl) });
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // 折れ線に沿った丸い管（円すい台と継ぎ目の球）
  function chain(pts, r0, r1, mat, o = {}) {
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2]));
    const total = seg.reduce((a, b) => a + b, 0), style = { id: o.id || ++nid, hard: o.hard };
    let run = 0;
    seg.forEach((len, i) => {
      const ra = r0 + (r1 - r0) * run / total, rb = r0 + (r1 - r0) * (run + len) / total;
      const Z = unit(add(pts[i + 1], pts[i], -1)), X = unit(cross(Z, Math.abs(Z[2]) > 0.9 ? [1, 0, 0] : UP));
      cyl(frame(pts[i], X, cross(Z, X), Z), ra, rb, 0, len, mat, style);
      ball(pts[i], ra, mat, style);
      run += len;
    });
    ball(pts[pts.length - 1], r1, mat, style);
  }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }

  const leather = tones("#260e14 #481a1a #6e301c #8e4428 #c47a48");
  const trim = tones("#200b12 #361416 #50201a #6c3020 #9a5a38");
  const brass = tones("#643610 #9e6412 #dca222 #ffd04a #fff2a8");
  const white = tones("#8c88b0 #c6c6de #f4f4fc #ffffff #ffffff");
  const red = tones("#6c0a2a #a80e2c #dc2030 #ff4c48 #ffaca4");
  const stitch = ink("#eaa868");

  function scene(t) {
    const p = t % 24;
    const hop = p < 12 ? 4.5 * Math.sin(Math.PI * p / 12) : 0, sq = p >= 12 && p < 16 ? 0.93 : 1;
    const a = -0.27, X = [Math.cos(a), Math.sin(a), 0], Y = [-Math.sin(a), Math.cos(a), 0];
    const o = [0, 0, hop];
    const at3 = (x, y, z) => add(add(add(o, X, x), Y, y), UP, z * sq);
    const body = frame(o, Y, UP, X); // 局所座標：x=前後、y=高さ、z=左右
    const section = [[-10, 0], [10, 0], [11.6, 8], [10, 18], [7, 23.5], [3, 26], [-3, 26], [-7, 23.5], [-10, 18], [-11.6, 8]];

    prism(body, section.map(([x, y]) => [x, y * sq]), -17, 17, (d, h, w, nd, nh, nw) => {
      const y = h / sq;
      if (Math.abs(nw) > 0.9) {
        if (Math.abs(d) < 2 && y < 22) return trim;
        if (Math.abs(Math.abs(d) - 3.4) < 0.7 && y < 22 && (y % 4) < 2.2) return stitch;
        return leather;
      }
      if (y < 2.6) return trim;
      if (nd > 0.2) {
        const r = Math.sqrt(w * w + (y - 11.6) * (y - 11.6));
        if (r < 8.6) {
          const u = Math.abs(w), v = Math.abs(y - 11.6);
          return (u < 2.1 && v < 6.2) || (v < 2.1 && u < 6.2) ? red : white;
        }
        if (r < 10) return trim;
        if (Math.abs(Math.abs(w) - 13.6) < 0.8 && (y % 4) < 2.4) return stitch;
        if (Math.abs(y - 22) < 0.8) return trim;
      }
      return leather;
    }, { id: 901 });

    // 口金と留め金
    box(frame(at3(0, 0, 26.4), X, Y, UP), 15.4, 4, 1.4, brass, { hard: 1, rim: 1 });
    box(frame(at3(0, 9.4, 22.6), X, Y, UP), 3.6, 1.7, 3.4 * sq, brass, { hard: 1, rim: 1 });
    stamp(at3(0, 11.4, 22.4), ["K", "K"], { K: ink("#4a2408") }, 5);
    // 持ち手
    const grip = [[-9, 27], [-8, 32.5], [-4.5, 35.6], [4.5, 35.6], [8, 32.5], [9, 27]].map(([x, z]) => at3(x, 0, z));
    chain(grip, 2.3, 2.3, trim, { hard: 1 });
    for (const x of [-9, 9]) ball(at3(x, 0, 28), 2.5, brass, { hard: 1 });
    // 底の鋲
    for (const x of [-14, 14]) ball(at3(x, 10.4, 1.2), 1.8, brass, { hard: 1 });

    const s = proj(at3(3, 12, 25));
    twinkle(t, 13, s[0], s[1], ink("#ffb414"), 4);
    twinkle(t, 37, s[0] - 7, s[1] - 3, ink("#ffb414"), 3);

    if (p >= 12 && p < 16) {
      const l = proj(at3(-19, 8, 0)), r = proj(at3(19, 4, 0));
      streak(l[0] - 2, l[1], l[0] - 5, l[1] + 2, ink("#a87850"));
      streak(r[0] + 2, r[1] - 2, r[0] + 5, r[1] - 1, ink("#a87850"));
    }
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ambulance_bag_iso;
},
function(){
const med_throat_lozenge_iso = (() => {
  // のど飴と包み紙　12fps・48コマ
  const N = 48, OX = 38, OY = 41;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  function yaw(o, a) { return frame(o, [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0]); }
  // 画面の横位置・高さ・奥行きから空間座標へ
  function sp(x, h, d = 0) { return [d + x / 2, d - x / 2, h]; }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }

  const mint = tones("#0c546e #12869a #2cbcc0 #6ce0d8 #d8fff6");
  const core = tones("#167e8e #30acb4 #66d6d2 #a0f0e6 #c4faec");
  const wrap = tones("#24508c #3c7cbc #70b8e8 #acdcfa #ffffff");
  const band = tones("#4c76a8 #84acd4 #c8e6fa #f4fbff #ffffff");
  const leaf = tones("#0c4230 #18663a #309848 #62c454 #bcee8c");
  const vein = ink("#c8f49c"), pale = ink("#dafff8");

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    // のど飴
    const pos = ((t + 40) % 48) * 3.2 - 46;
    const drop = frame(sp(-9.6, 6, 8), E1, E2, UP);
    ell(drop, 15.4, 16.6, 8.2, (x, y, z, nx, ny, nz) => {
      const r = Math.sqrt(x * x / 237 + y * y / 276), a = Math.atan2(y, x);
      if (Math.abs((x + y) * 0.707 - pos) < 1.6 && r < 0.94) return pale;
      if (nz > 0.35) {
        if (r > 0.6 && r < 0.76 && a > -3.0 && a < -1.75) return WHITE;
        for (const [bx, by] of [[5, 4], [-6, 3], [2, -6], [8, -3], [-3, 9]]) {
          if ((x - bx) * (x - bx) + (y - by) * (y - by) < 1.6) return pale;
        }
        if (r < 0.62) return Math.sin(a * 3 + r * 7) > 0.55 && r > 0.2 ? mint : core;
        if (r < 0.69) return core;
      }
      return mint;
    }, { id: 901 });

    // 包み紙の飴
    const bob = 1.6 * Math.sin(w);
    const A = unit(add(add([0, 0, 0], E1, 0.9), UP, 0.4)), X = unit(cross(E2, A)), Y = E2;
    const c = sp(9.4, 17 + bob, -2);
    ell(frame(c, X, Y, A), 8, 7.4, 10.4, (x, y, z) => (Math.floor((z + x * 0.5 + 40) / 3.4) & 1) ? band : wrap, { id: 902, hard: 1 });
    for (const s of [-1, 1]) {
      const dir = A.map(v => v * s);
      cyl(frame(add(c, A, 9.2 * s), X, Y, dir), 1.8, 7.4, 0, 8.4, (x, y) => (Math.floor(Math.atan2(y * 2.4, x) * 2.6 + 20) & 1) ? band : wrap, { sy: 0.46, hard: 1 });
      ball(add(c, A, 10 * s), 2.2, wrap, { id: 903, hard: 1 });
    }

    // ミントの葉
    [[sp(12.4, -12, 9), -0.15], [sp(18.4, -2, 2), -1.25]].forEach(([p, a], k) => {
      ell(yaw(p, a), 9.6, 5.4, 1.5, (x, y) => {
        if (Math.abs(y) < 0.6 && x < 7) return vein;
        return ((x - Math.abs(y) * 1.1 + 40) % 3.8) < 0.9 && Math.abs(y) < 3.8 ? vein : leaf;
      }, { id: 905 + k, hard: 1 });
    });

    // ミントの粒と清涼な星光
    const crystal = { K: OUT, W: WHITE, a: core[3], b: mint[2] };
    [[sp(-26, -8, 8), 0], [sp(-2, -16, 14), 2], [sp(26, -16, 6), 4]].forEach(([p, k]) => {
      stamp(add(p, UP, Math.round(Math.sin(w * 2 + k))), ["..K..", ".KWK.", "KWabK", ".KbK.", "..K.."], crystal, 6);
    });
    twinkle(t, 2, 20, 18, ink("#28b4e8"), 4);
    twinkle(t, 14, 66, 38, ink("#28b4e8"), 3);
    twinkle(t, 26, 39, 24, ink("#30c8b0"), 3);
    twinkle(t, 36, 9, 36, ink("#30c8b0"), 3);
    const g = proj(add(drop.o, UP, 8));
    twinkle(t, 20, g[0] - 7, g[1] - 2, ink("#ffd23c"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_throat_lozenge_iso;
},
function(){
const med_ear_thermometer_iso = (() => {
  // 耳式体温計　12fps・48コマ
  const N = 48, OX = 49, OY = 41;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }
  function arc(x, y, r, a0, a1, c) {
    over.push(() => {
      for (let a = a0; a <= a1; a += 0.7 / r) pset(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), c);
    });
  }

  const shell = tones("#5c5c90 #9aa0ca #dde3f5 #f9fbff #ffffff");
  const grey = tones("#3c3e68 #666a96 #989fc2 #c6cde6 #eef2ff");
  const blue = tones("#102e6c #1a58ae #2a8ae2 #66c2ff #d8f4ff");
  const ledOff = tones("#0c3828 #125434 #1c7444 #2c9458 #7cc898");
  const ledOn = tones("#1c9444 #2cc454 #58f06c #b0ffac #ffffff");
  const glass = ink("#5c7a78"), glassOn = ink("#c8ffd8"), digit = ink("#233a40"), lens = ink("#88a6a0");

  function scene(t) {
    const bob = 1.5 * Math.sin(t / 48 * Math.PI * 2);
    const on = t >= 18 && t < 43;
    const A = unit([-0.4, 0.4, 0.82]), X = unit(cross(E2, A));
    const o = [0, 0, bob];
    const grip = add(o, A, -6);

    // 握り（前面に画面）
    ell(frame(grip, X, E2, A), 9.6, 8.4, 22.5, (x, y, z, nx, ny, nz) => {
      if (y > 2 && Math.abs(x) < 6.4 && z > -12 && z < 8) {
        if (Math.abs(x) > 5 || z < -10.4 || z > 6.4) return grey;
        const row = Math.floor((z + 9.4) / 4.6);
        if (row >= 0 && row < 3 && (z + 9.4) % 4.6 < 2.2 && x > -3.8 && x < -3.8 + (row + 1) * 2.6) return on ? digit : lens;
        return on ? glassOn : glass;
      }
      if (z < -15.5) return z < -16.8 ? grey : blue;
      return shell;
    }, { id: 901 });

    // 頭部
    const head = add(o, A, 15);
    ell(frame(head, E1, E2, UP), 9.8, 11.4, 11.2, shell, { id: 901 });

    // 耳に当てる青いプローブ
    const P = unit(add(add([0, 0, 0], E1, -0.88), UP, 0.36)), PX = unit(cross(E2, P));
    const probe = frame(head, PX, E2, P);
    cyl(probe, 6.6, 6.2, 7.4, 11, grey, { hard: 1, rim: 1 });
    cyl(probe, 4.8, 2.8, 10.6, 17, blue, { hard: 1 });
    ball(add(head, P, 17), 3, blue, { hard: 1 });

    // 測定ボタンと完了ランプ
    ell(frame(add(add(grip, A, -15.4), E2, 6.4), X, E2, A), 3.2, 1.8, 3, blue, { hard: 1 });
    const lamp = add(add(grip, A, 13.4), E2, 8.4);
    ball(lamp, 3, on ? ledOn : ledOff, { hard: 1 });
    stamp(add(lamp, [1, 1, 1], 3), ["W.", ".."], { W: on ? WHITE : ink("#a8e8c0") }, 4);

    if (on) {
      const p = proj(lamp), k = Math.floor((t - 18) / 3) % 2;
      for (const [dx, dy] of [[1, 0], [1, -1], [0, -1], [1, 1]]) {
        const d = dx && dy ? 5 + k : 6 + k;
        streak(p[0] + dx * d, p[1] + dy * d, p[0] + dx * (d + 2), p[1] + dy * (d + 2), ink("#22c850"));
      }
    }
    // 測定中の信号
    if (t >= 4 && t < 20) {
      const p = proj(add(head, P, 19)), k = (t - 4) % 8;
      arc(p[0], p[1], 3 + k * 0.7, Math.PI * 0.72, Math.PI * 1.34, ink("#2894f0"));
      if (k > 3) arc(p[0], p[1], 1 + k * 0.4, Math.PI * 0.72, Math.PI * 1.34, ink("#66c8ff"));
    }
    const s = proj(add(head, E1, 10));
    twinkle(t, 22, s[0] + 4, s[1] - 6, ink("#ffc420"), 4);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_ear_thermometer_iso;
},
function(){
const med_bandaid_roll_iso = (() => {
  // サージカルテープ　12fps・48コマ
  const N = 48, OX = 35, OY = 59;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // n を正面にした板の座標系（x=画面右、y=上、z=厚み）
  function toward(o, n, roll = 0) {
    const Z = unit(n), X = unit(cross(Z, UP)), Y = cross(X, Z), c = Math.cos(roll), s = Math.sin(roll);
    return frame(o, add(add([0, 0, 0], X, c), Y, s), add(add([0, 0, 0], Y, c), X, -s), Z);
  }
  function hitPlanes(p, ox, oy, oz, dx, dy, dz) {
    const q = p.pl;
    let lo = -1e9, hi = 1e9, best = 0;
    for (let i = 0; i < q.length; i += 4) {
      const den = q[i] * dx + q[i + 1] * dy + q[i + 2] * dz, num = q[i + 3] - q[i] * ox - q[i + 1] * oy - q[i + 2] * oz;
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; best = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    R[0] = lo; R[1] = hi; R[2] = q[best]; R[3] = q[best + 1]; R[4] = q[best + 2];
    return true;
  }
  function box(f, a, b, c, mat, o = {}) {
    const pl = Float64Array.of(1, 0, 0, a, -1, 0, 0, a, 0, 1, 0, b, 0, -1, 0, b, 0, 0, 1, c, 0, 0, -1, c);
    push(hitPlanes, f, [-a, a, -b, b, -c, c], mat, o, { pl });
  }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }

  const cloth = tones("#5c5c90 #98a0c6 #e2e8f6 #fbfcff #ffffff");
  const weave = tones("#4c4c80 #8088b2 #c4cde8 #e4eaf8 #ffffff");
  const card = tones("#502c16 #805026 #b47c40 #dca866 #f6d8a2");

  function scene(t) {
    const f = toward([0, 0, 19.6], [0.42, 0.9, 0]);
    // 不織布のロール
    cyl(f, 18.9, 18.9, -8.2, 8.2, (x, y, z, nx, ny, nz) => {
      const r = Math.sqrt(x * x + y * y);
      if (nz > 0.9) return (r > 12 && r % 3.4 < 0.9) ? weave : cloth;
      const a = Math.atan2(y, x);
      if (Math.abs(a + 2.2) < 0.06) return weave;
      return (Math.floor(a * 18 + 60) % 3 === 0 && Math.floor(z + 20) % 4 < 2) ? weave : cloth;
    }, { ri: 10, id: 901 });
    // 紙の芯
    cyl(f, 10.6, 10.6, -9.4, 9, card, { ri: 7.4, hard: 1, rim: 1 });

    // 剥がれたテープの端（先のほうほど風で揺れる）
    const w = t / 24 * Math.PI * 2;
    const pts = [[-1, -18.4], [7.5, -18.4], [14, -18.2], [18.6, -16.6], [22.4, -13.2], [24.8, -8.6], [26, -3.8]]
      .map(([x, y], i) => i < 3 ? [x, y] : [x + Math.cos(w - i * 0.8) * (i - 2) * 0.35, y + Math.sin(w - i * 0.8) * (i - 2) * 0.75]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len;
      const u = add(add([0, 0, 0], f.X, dx), f.Y, dy), v = add(add([0, 0, 0], f.X, -dy), f.Y, dx);
      const last = i === pts.length - 2;
      box(frame(at(f, (ax + bx) / 2, (ay + by) / 2, 0), u, v, f.Z), len / 2 + 0.6, 1, 8.2, (x, y, z) => {
        if (last && x > len / 2 - 2.6 * Math.abs(((z + 20) % 4) / 2 - 1)) return 0;
        return Math.abs(z) > 7.2 ? weave : cloth;
      }, { id: 902, hard: 1 });
    }

    // そよ風
    const blue = ink("#5cb0ee");
    [[54, 20, 0], [59, 28, 12], [50, 13, 26]].forEach(([x, y, start]) => {
      const a = (t - start + 48) % 48;
      if (a >= 22) return;
      const head = x + a * 0.8, tail = Math.max(x, head - 9);
      for (let px = Math.round(tail); px <= Math.min(76, head); px++) {
        pixel(px, Math.round(y + Math.sin((px - x) * 0.45) * 1.6), blue);
      }
    });
    twinkle(t, 30, 17, 20, ink("#48b4f8"), 4);
    twinkle(t, 8, 40, 61, ink("#48b4f8"), 2);
  }

  function pixel(x, y, c) { streak(x, y, x, y, c); }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_bandaid_roll_iso;
},
function(){
const med_stethoscope_pink_iso = (() => {
  // ピンクの聴診器　12fps・32コマ
  const N = 32, OX = 35, OY = 41;
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(S, S);
  const screen = new Uint32Array(image.data.buffer);
  const col = new Uint32Array(S * S), deep = new Uint32Array(S * S), shine = new Uint32Array(S * S);
  const depth = new Float32Array(S * S), ids = new Int16Array(S * S);
  const hard = new Uint8Array(S * S), face = new Uint8Array(S * S);
  const cache = [];
  let prims = [], over = [], nid = 0;
  // 交点の受け渡し：[区間の始点, 終点, 法線x, y, z]
  const R = new Float64Array(5);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function ink(h) { const c = rgb(h); return pack(c[0], c[1], c[2]); }
  // 影から光へ並べた5段階の色
  function tones(list) { return list.split(" ").map(ink); }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  // 2:1アイソメ投影（sx = OX + x - y、sy = OY + (x + y) / 2 - z）。視線は (1,1,1) 方向
  const UP = [0, 0, 1], E1 = [Math.SQRT1_2, -Math.SQRT1_2, 0], E2 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  function add(a, b, k = 1) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  const LIGHT = unit([0.28, 0.52, 0.81]);
  function frame(o, X = [1, 0, 0], Y = [0, 1, 0], Z = UP) { return { o, X, Y, Z }; }
  function at(f, x, y, z) { return add(add(add(f.o, f.X, x), f.Y, y), f.Z, z); }

  // bb は局所座標の範囲 [x0, x1, y0, y1, z0, z1]
  function push(hit, f, bb, mat, o, extra) {
    prims.push({ hit, f, bb, mat, id: o.id || ++nid, hard: o.hard ? 1 : 0, rim: o.rim ? 1 : 0, clip: o.clip, q: extra });
  }
  // 半空間 n・p <= d で視線の区間を削る
  function clip(a, b, c, d, ox, oy, oz, dx, dy, dz) {
    const den = a * dx + b * dy + c * dz, num = d - (a * ox + b * oy + c * oz);
    if (den > 1e-9) { const v = num / den; if (v < R[1]) { R[1] = v; R[2] = a; R[3] = b; R[4] = c; } }
    else if (den < -1e-9) { const v = num / den; if (v > R[0]) R[0] = v; }
    else if (num < 0) return false;
    return R[1] >= R[0];
  }

  const NEAR = [-1, 1, -S, S];
  function render(t) {
    prims = []; over = []; nid = 0;
    scene(t);
    col.fill(0); depth.fill(-1e9); ids.fill(0); hard.fill(0); face.fill(0);
    for (const p of prims) {
      const f = p.f, X = f.X, Y = f.Y, Z = f.Z, o = f.o;
      let x0 = S - 3, y0 = S - 3, x1 = 2, y1 = 2, front = -1e9;
      for (let k = 0; k < 8; k++) {
        const q = at(f, p.bb[k & 1], p.bb[2 + (k >> 1 & 1)], p.bb[4 + (k >> 2)]);
        const sx = OX + q[0] - q[1], sy = OY + (q[0] + q[1]) / 2 - q[2];
        x0 = Math.max(2, Math.min(x0, Math.floor(sx))); x1 = Math.min(S - 3, Math.max(x1, Math.ceil(sx)));
        y0 = Math.max(2, Math.min(y0, Math.floor(sy))); y1 = Math.min(S - 3, Math.max(y1, Math.ceil(sy)));
        front = Math.max(front, q[0] + q[1] + q[2]);
      }
      const dx = X[0] + X[1] + X[2], dy = Y[0] + Y[1] + Y[2], dz = Z[0] + Z[1] + Z[2];
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const i = py * S + px;
          if (depth[i] >= front) continue;
          const u = px + 0.5 - OX, v = py + 0.5 - OY;
          const wx = v + u / 2 - o[0], wy = v - u / 2 - o[1], wz = -o[2];
          const lx = wx * X[0] + wy * X[1] + wz * X[2];
          const ly = wx * Y[0] + wy * Y[1] + wz * Y[2];
          const lz = wx * Z[0] + wy * Z[1] + wz * Z[2];
          R[0] = -1e9; R[1] = 1e9;
          if (!p.hit(p.q, lx, ly, lz, dx, dy, dz)) continue;
          if (p.clip && !p.clip.every(q => clip(q[0], q[1], q[2], q[3], lx, ly, lz, dx, dy, dz))) continue;
          const near = 2 * v + 3 * R[1];
          if (near <= depth[i]) continue;
          const len = Math.sqrt(R[2] * R[2] + R[3] * R[3] + R[4] * R[4]) || 1, a = R[2] / len, b = R[3] / len, c = R[4] / len;
          let m = p.mat;
          if (typeof m === "function") m = m(lx + R[1] * dx, ly + R[1] * dy, lz + R[1] * dz, a, b, c);
          if (!m) continue;
          const up = X[2] * a + Y[2] * b + Z[2] * c;
          if (typeof m === "number") { col[i] = deep[i] = shine[i] = m; }
          else {
            const l = (X[0] * a + Y[0] * b + Z[0] * c) * LIGHT[0] + (X[1] * a + Y[1] * b + Z[1] * c) * LIGHT[1] + up * LIGHT[2];
            col[i] = m[l > 0.94 ? 4 : l > 0.66 ? 3 : l > 0.36 ? 2 : l > -0.06 ? 1 : 0];
            deep[i] = m[0]; shine[i] = m[4];
          }
          depth[i] = near; ids[i] = p.id; hard[i] = p.hard; face[i] = p.rim ? (up > 0.9 ? 2 : 1) : 0;
        }
      }
    }
    screen.fill(0);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) {
          let c = col[i];
          if (face[i] === 2 && face[i + S] === 1 && ids[i + S] === ids[i]) c = shine[i];
          for (let k = 0; k < 4; k++) {
            const j = i + NEAR[k];
            if (col[j] && ids[j] !== ids[i] && depth[j] - depth[i] > (hard[j] ? 0.4 : 6)) { c = deep[i]; break; }
          }
          screen[i] = c;
        } else if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) screen[i] = OUT;
      }
    }
    for (const draw of over) draw();
  }
  // n を正面にした板の座標系（x=画面右、y=上、z=厚み）
  function toward(o, n, roll = 0) {
    const Z = unit(n), X = unit(cross(Z, UP)), Y = cross(X, Z), c = Math.cos(roll), s = Math.sin(roll);
    return frame(o, add(add([0, 0, 0], X, c), Y, s), add(add([0, 0, 0], Y, c), X, -s), Z);
  }
  // 画面の横位置・高さ・奥行きから空間座標へ
  function sp(x, h, d = 0) { return [d + x / 2, d - x / 2, h]; }
  function hitEll(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.rx, y = oy / p.ry, z = oz / p.rz, a = dx / p.rx, b = dy / p.ry, c = dz / p.rz;
    const A = a * a + b * b + c * c, B = x * a + y * b + z * c, D = B * B - A * (x * x + y * y + z * z - 1);
    if (D < 0) return false;
    const q = Math.sqrt(D);
    R[0] = (-B - q) / A; R[1] = (-B + q) / A;
    R[2] = (x + R[1] * a) / p.rx; R[3] = (y + R[1] * b) / p.ry; R[4] = (z + R[1] * c) / p.rz;
    return true;
  }
  function ell(f, rx, ry, rz, mat, o = {}) { push(hitEll, f, [-rx, rx, -ry, ry, -rz, rz], mat, o, { rx, ry, rz }); }
  function ball(p, r, mat, o) { ell(frame(p), r, r, r, mat, o); }
  // 折れ線に沿った丸い管（円すい台と継ぎ目の球）
  function chain(pts, r0, r1, mat, o = {}) {
    const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1], q[2] - pts[i][2]));
    const total = seg.reduce((a, b) => a + b, 0), style = { id: o.id || ++nid, hard: o.hard };
    let run = 0;
    seg.forEach((len, i) => {
      const ra = r0 + (r1 - r0) * run / total, rb = r0 + (r1 - r0) * (run + len) / total;
      const Z = unit(add(pts[i + 1], pts[i], -1)), X = unit(cross(Z, Math.abs(Z[2]) > 0.9 ? [1, 0, 0] : UP));
      cyl(frame(pts[i], X, cross(Z, X), Z), ra, rb, 0, len, mat, style);
      ball(pts[i], ra, mat, style);
      run += len;
    });
    ball(pts[pts.length - 1], r1, mat, style);
  }
  // z軸まわりの円柱・円すい台。ex/ey で断面をつぶし、ri で穴を開ける
  function hitCyl(p, ox, oy, oz, dx, dy, dz) {
    const x = ox / p.ex, y = oy / p.ey, a = dx / p.ex, b = dy / p.ey;
    const w = p.r0 + p.k * (oz - p.z0), v = p.k * dz;
    const A = a * a + b * b - v * v, B = x * a + y * b - w * v, D = B * B - A * (x * x + y * y - w * w);
    if (D < 0 || Math.abs(A) < 1e-9) return false;
    let za = -1e9, zb = 1e9;
    if (Math.abs(dz) > 1e-9) {
      za = (p.z0 - oz) / dz; zb = (p.z1 - oz) / dz;
      if (za > zb) { const s = za; za = zb; zb = s; }
    } else if (oz < p.z0 || oz > p.z1) return false;
    const q = Math.sqrt(D);
    let s0 = (-B - q) / A, s1 = (-B + q) / A;
    if (s0 > s1) { const s = s0; s0 = s1; s1 = s; }
    if (A > 0) { R[0] = Math.max(s0, za); R[1] = Math.min(s1, zb); }
    else if (zb >= s1) { R[0] = Math.max(s1, za); R[1] = zb; }
    else { R[0] = za; R[1] = Math.min(s0, zb); }
    if (R[1] < R[0]) return false;
    if (R[1] === zb) { R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1; }
    else {
      const hx = x + R[1] * a, hy = y + R[1] * b;
      R[2] = hx / p.ex; R[3] = hy / p.ey; R[4] = -p.k * Math.sqrt(hx * hx + hy * hy);
    }
    if (p.ri) {
      const A2 = a * a + b * b, B2 = x * a + y * b, D2 = B2 * B2 - A2 * (x * x + y * y - p.ri * p.ri);
      if (D2 > 0 && A2 > 1e-9) {
        const c0 = (-B2 - Math.sqrt(D2)) / A2, c1 = (-B2 + Math.sqrt(D2)) / A2;
        if (R[1] > c0 && R[1] < c1) {
          R[1] = c0;
          if (R[1] < R[0]) return false;
          R[2] = -(x + R[1] * a) / p.ex; R[3] = -(y + R[1] * b) / p.ey; R[4] = 0;
        }
      }
    }
    return true;
  }
  function cyl(f, r0, r1, z0, z1, mat, o = {}) {
    const ex = o.sx || 1, ey = o.sy || 1;
    const rx = Math.max(r0, r1) * ex, ry = Math.max(r0, r1) * ey;
    push(hitCyl, f, [-rx, rx, -ry, ry, z0, z1], mat, o, { r0, k: (r1 - r0) / (z1 - z0), z0, z1, ex, ey, ri: o.ri || 0 });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に貼る小さなドット絵
  function stamp(p, rows, pal, tol = 4) {
    over.push(() => {
      const a = proj(p), w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const x = a[0] - (w >> 1) + i, y = a[1] - (h >> 1) + j;
          if (rows[j][i] !== "." && depth[y * S + x] <= a[2] + tol) pset(x, y, pal[rows[j][i]]);
        }
      }
    });
  }
  function spark(x, y, r, c) {
    over.push(() => {
      pset(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : WHITE;
        pset(x - k, y, q); pset(x + k, y, q); pset(x, y - k, q); pset(x, y + k, q);
      }
    });
  }
  function twinkle(t, start, x, y, c, big = 3) {
    const a = (t - start + N) % N;
    if (a < 8) spark(x, y, Math.max(1, Math.min(big, Math.min(a + 1, 8 - a))), c);
  }
  function arc(x, y, r, a0, a1, c) {
    over.push(() => {
      for (let a = a0; a <= a1; a += 0.7 / r) pset(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), c);
    });
  }

  const pink = tones("#8c2458 #c84a80 #f680a8 #ffacc6 #ffe4ee");
  const steel = tones("#34385c #646c96 #9ca6c8 #d6def2 #ffffff");
  const dark = tones("#140d20 #261c38 #3e3254 #5a4c74 #a498c4");
  const skin = tones("#a84876 #e486aa #ffc4d8 #ffe4ee #ffffff");
  const heart = ink("#f0386c"), heartHot = ink("#ff7098"), pulseColor = ink("#f45890");

  function scene(t) {
    const thump = Math.max(0, 1 - Math.abs(t - 5) / 3) + 0.6 * Math.max(0, 1 - Math.abs(t - 11) / 3);
    const grow = 1 + 0.13 * thump;

    // 耳管（銀色）
    chain([sp(-23, 27, 0), sp(-26, 20, 0), sp(-25, 11, 1), sp(-20, 4, 2), sp(-14, 0, 2)], 1.7, 1.7, steel, { id: 901, hard: 1 });
    chain([sp(-2, 30, -2), sp(-1, 22, -2), sp(-3, 13, -1), sp(-8, 5, 1), sp(-14, 0, 2)], 1.7, 1.7, steel, { id: 902, hard: 1 });
    // 耳あて
    ball(sp(-21.5, 28.6, 1), 3.9, dark, { hard: 1 });
    ball(sp(-4, 30.6, -1), 3.9, dark, { hard: 1 });
    // ピンクのチューブ
    chain([sp(-14, 0, 2), sp(-14, -9, 3), sp(-11, -18, 5), sp(-3, -23.5, 7), sp(7, -22.5, 8), sp(14, -17, 7), sp(17, -9, 4), sp(16, -2, 2)], 2.8, 2.8, pink, { id: 903, hard: 1 });
    ball(sp(-14, -1, 3), 4, pink, { id: 903 });

    // チェストピース
    const f = toward(sp(16, 9, 2), [0.52, 0.82, 0.34]);
    cyl(frame(sp(15.6, 0, 3), E1, E2, UP), 3, 3, -3, 3, steel, { hard: 1 });
    cyl(f, 12.6 * grow, 12.6 * grow, -3.8, 0.6, steel, { hard: 1, rim: 1 });
    cyl(f, 11.2 * grow, 10.6 * grow, 0.6, 2.6, pink, { hard: 1 });
    cyl(f, 8.6 * grow, 8.6 * grow, 2.6, 3.4, (x, y, z, nx, ny, nz) => {
      const u = x / grow / 5.2, v = (y / grow + 0.6) / 5.2;
      const q = u * u + v * v - 1;
      if (nz > 0.5 && q * q * q - u * u * v * v * v < 0) return thump > 0.3 ? heartHot : heart;
      return skin;
    }, { hard: 1 });
    stamp(at(f, -6 * grow, 5 * grow, 3.6), [".WW", "W..", "W.."], { W: WHITE }, 5);

    // 鼓動の波紋
    const c = proj(at(f, 0, 0, 0));
    if (t >= 5 && t < 17) {
      const r = 17 + (t - 5) * 0.55;
      arc(c[0], c[1], r, -Math.PI * 0.42, -Math.PI * 0.08, pulseColor);
      arc(c[0], c[1], r, Math.PI * 0.06, Math.PI * 0.3, pulseColor);
      if (t >= 9) arc(c[0], c[1], r - 3.5, -Math.PI * 0.36, -Math.PI * 0.16, ink("#ff9cbc"));
    }
    twinkle(t, 18, c[0] - 5, c[1] - 7, ink("#ffc420"), 3);
    const e = proj(sp(-23, 27, 0));
    twinkle(t, 24, e[0] + 2, e[1] - 3, ink("#ffc420"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_stethoscope_pink_iso;
}
]);
