window.pixelBatch("9991-iso",[
function(){
const body_smile_face_sun_iso = (() => {
  // にこにこ笑顔マーク　12fps・48コマ
  const N = 48, OX = 40, OY = 47;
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

  const yellow = tones("#a85410 #dc8c10 #fcc21e #ffde4a #fff5b0");
  const ray = tones("#984010 #c86a10 #f29a16 #ffbc2a #ffe488");
  const ink2 = ink("#4a1c14"), mouth = ink("#8c1c30"), tongue = ink("#ff6c7c"), cheek = ink("#ff8a6a");
  const tooth = ink("#fff8ee");

  function scene(t) {
    const w = (t % 24) / 24 * Math.PI * 2;
    const s = 1 + 0.085 * Math.sin(w), lift = 3 * Math.max(0, Math.sin(w));
    const center = [0, 0, lift];
    const r = 19.4, rx = r * 0.866 / Math.sqrt(s), ry = r / Math.sqrt(s), rz = r * s;
    const F = unit([0.58, 0.82, 0.5]), R = unit(cross(F, UP)), U = cross(R, F);

    ell(frame(center, E1, E2, UP), rx, ry, rz, (x, y, z) => {
      const a = x / rx, b = y / ry, c = z / rz;
      const d = add(add(add([0, 0, 0], E1, a), E2, b), UP, c);
      const front = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
      if (front < 0.4) return yellow;
      const u = (d[0] * R[0] + d[1] * R[1] + d[2] * R[2]) * 23, v = (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) * 23;
      // にっこり閉じた目
      const e = Math.abs(u) - 8.4;
      if (Math.abs(e) < 5 && Math.abs(v - (7.4 - e * e / 5)) < 1.35) return ink2;
      // 大きく開いた口
      const m = (u / 12) * (u / 12) + ((v + 1.2) / 11.6) * ((v + 1.2) / 11.6);
      if (v < -1.2 && m < 1) {
        if (m > 0.76 || v > -2.6) return ink2;
        if (v > -4.8) return tooth;
        return (u / 6.4) * (u / 6.4) + ((v + 11.4) / 4) * ((v + 11.4) / 4) < 1 ? tongue : mouth;
      }
      const k = Math.abs(u) - 14.6;
      if (k * k / 13 + (v + 0.6) * (v + 0.6) / 5 < 1) return cheek;
      return yellow;
    }, { id: 901 });

    // まわりの光の筋（ゆっくり回る）
    const spin = t / 48 * Math.PI / 2;
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + spin;
      const len = (k & 1 ? 5.4 : 7.6) + 1.1 * Math.sin(w * 2 + (k & 1) * Math.PI);
      const base = sp(Math.cos(a) * 25, Math.sin(a) * 25 + lift, -5);
      const tip = sp(Math.cos(a) * (25 + len), Math.sin(a) * (25 + len) + lift, -5);
      const Z = unit(add(tip, base, -1)), X = unit(cross(E2, Z));
      const L = Math.hypot(tip[0] - base[0], tip[1] - base[1], tip[2] - base[2]);
      cyl(frame(base, X, cross(Z, X), Z), 3.6, 0.5, 0, L, ray, { hard: 1 });
    }

    const p = proj(add(center, [1, 1, 1], 14));
    twinkle(t, 12, p[0] + 24, p[1] - 22, ink("#ffb414"), 4);
    twinkle(t, 34, p[0] - 26, p[1] + 18, ink("#ffb414"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_smile_face_sun_iso;
},
function(){
const body_raised_hand_iso = (() => {
  // 挙手する手のひら　12fps・24コマ
  const N = 24, OX = 40, OY = 52;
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に沿う線（手前の物に隠れる）
  function wire(pts, c, tol = 3) {
    over.push(() => {
      for (let k = 1; k < pts.length; k++) {
        const a = proj(pts[k - 1]), b = proj(pts[k]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let s = 0; s <= n; s++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * s / n), y = Math.round(a[1] + (b[1] - a[1]) * s / n);
          const i = y * S + x;
          if (!col[i] || depth[i] <= a[2] + (b[2] - a[2]) * s / n + tol) pset(x, y, c);
        }
      }
    });
  }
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

  const skin = tones("#8a3638 #bc685a #eca07e #ffc49c #ffe4c8");
  const cloth = tones("#102a66 #1a4a9c #2a70d0 #56a0f2 #b4dcff");
  const cuff = tones("#626090 #9c9cc4 #dcdef0 #fbfbff #ffffff");
  const gold = tones("#643610 #9e6412 #dca222 #ffd04a #fff2a8");
  const crease = ink("#c87862"), nail = ink("#ffd8d0");
  const palm = shape([[-10.6, -2], [9.6, -2], [12.4, 5], [11.8, 16], [9, 19.5], [-10.4, 19.5], [-12, 15], [-12.2, 5]]);

  function scene(t) {
    const hop = t < 10 ? 5 * Math.sin(Math.PI * t / 10) : t < 13 ? -1.2 : t < 19 ? 2.4 * Math.sin(Math.PI * (t - 13) / 6) : 0;
    const base = toward([0, 0, hop], [0.38, 0.92, 0.06]);
    const P = (x, y, z = 0) => at(base, x, y, z);

    puff(base, palm, 4.8, 5.5, skin, { id: 901 });
    ell(frame(P(6.2, 5.6, 1.2), base.X, base.Y, base.Z), 5.8, 7.4, 4.6, skin, { id: 901 });
    // 指（小指→人さし指）
    [[-9, -11, 27.6, 2.8], [-3.2, -4.1, 33, 3.1], [2.9, 2.8, 35.2, 3.2], [8.7, 9.9, 31.6, 3.1]].forEach(([x0, x1, top, r], k) => {
      chain([P(x0, 15), P(x1, top)], r + 0.15, r - 0.15, skin, { id: 910 + k, hard: 1 });
    });
    chain([P(8, 3, 1.5), P(14, 8, 2.2), P(17.4, 16.6, 2)], 3.9, 3, skin, { id: 920, hard: 1 });

    // 手首と袖
    const arm = frame(P(0, 0), base.X, base.Z, base.Y);
    cyl(arm, 8.4, 9.2, -7, 1, skin, { sy: 0.56, id: 901 });
    cyl(arm, 10.4, 10.4, -10, -6, cuff, { sy: 0.62, hard: 1, rim: 1 });
    cyl(arm, 11.4, 11, -15.4, -9.8, cloth, { sy: 0.64, hard: 1, rim: 1 });
    ball(P(-5, -12.4, 7.2), 1.7, gold, { hard: 1 });

    // 手のひらのしわ
    wire([P(-9.4, 13.4, 5.2), P(-3, 12, 5.4), P(3.4, 12.8, 5.4)], crease, 4);
    wire([P(-9.8, 9, 5.2), P(-2.6, 8.4, 5.6), P(1.6, 10.2, 5.6)], crease, 4);
    wire([P(6.4, 13, 5.2), P(3.4, 8, 5.8), P(2.2, 2, 5.4)], crease, 4);
    [[-11, 27.6], [-4.1, 33], [2.8, 35.2], [9.9, 31.6]].forEach(([x, y]) => {
      stamp(P(x - 0.5, y - 0.6, 3.6), ["NN", "NN"], { N: nail }, 5);
    });

    // 元気な合図の線
    if (t >= 3 && t < 10) {
      const gold2 = ink("#f4a818");
      const a = proj(P(-15, 32)), b = proj(P(16, 32));
      streak(a[0], a[1], a[0] - 5, a[1] - 4, gold2);
      streak(a[0] - 2, a[1] + 6, a[0] - 7, a[1] + 5, gold2);
      streak(b[0], b[1], b[0] + 5, b[1] - 4, gold2);
      streak(b[0] + 2, b[1] + 6, b[0] + 7, b[1] + 5, gold2);
    }
    const s = proj(P(-19, 20));
    twinkle(t, 14, s[0], s[1], ink("#ffb414"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_raised_hand_iso;
},
function(){
const body_wave_hand_iso = (() => {
  // バイバイ振る手　12fps・32コマ
  const N = 32, OX = 40, OY = 49;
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
  }
  function pset(x, y, c) { if (x > 0 && y > 0 && x < S - 1 && y < S - 1) screen[y * S + x] = c; }
  function proj(p) { return [Math.floor(OX + p[0] - p[1]), Math.floor(OY + (p[0] + p[1]) / 2 - p[2]), p[0] + p[1] + p[2]]; }
  // 立体の表面に沿う線（手前の物に隠れる）
  function wire(pts, c, tol = 3) {
    over.push(() => {
      for (let k = 1; k < pts.length; k++) {
        const a = proj(pts[k - 1]), b = proj(pts[k]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let s = 0; s <= n; s++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * s / n), y = Math.round(a[1] + (b[1] - a[1]) * s / n);
          const i = y * S + x;
          if (!col[i] || depth[i] <= a[2] + (b[2] - a[2]) * s / n + tol) pset(x, y, c);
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

  const skin = tones("#8a3638 #bc685a #eca07e #ffc49c #ffe4c8");
  const cloth = tones("#7c2410 #b44210 #ec6c16 #ff9a30 #ffd090");
  const cuff = tones("#626090 #9c9cc4 #dcdef0 #fbfbff #ffffff");
  const crease = ink("#c87862");
  const blue = ink("#2880e4"), sky = ink("#6cbcfc");
  const palm = shape([[-9, -2], [8.6, -2], [11, 5], [10.6, 16], [8, 19.5], [-9, 19.5], [-10.6, 15], [-10.6, 5]]);

  function scene(t) {
    const w = t / 16 * Math.PI * 2;
    const swing = 0.3 * Math.sin(w);
    const still = toward([0, 0, 0], [0.38, 0.92, 0.06]);
    // 袖口の下を支点にして左右へ振る
    const pivot = at(still, 0, -14, 0);
    const c = Math.cos(swing), s = Math.sin(swing);
    const X = add(add([0, 0, 0], still.X, c), still.Y, -s), Y = add(add([0, 0, 0], still.X, s), still.Y, c);
    const base = frame(add(pivot, Y, 14), X, Y, still.Z);
    const P = (x, y, z = 0) => at(base, x, y, z);

    puff(base, palm, 4.6, 5.5, skin, { id: 901 });
    ell(frame(P(5.4, 5.4, 1), X, Y, still.Z), 5.4, 7.4, 4.4, skin, { id: 901 });
    [[-7.8, -8, 28.4, 2.65], [-2.6, -2.7, 32.4, 2.8], [2.7, 2.8, 33.8, 2.85], [7.9, 8.1, 30.8, 2.75]].forEach(([x0, x1, top, r], k) => {
      chain([P(x0, 15), P(x1, top)], r + 0.15, r - 0.1, skin, { id: 910 + k, hard: 1 });
    });
    chain([P(7.4, 4, 2), P(12.6, 9, 3), P(14.2, 18.4, 3)], 3.6, 2.8, skin, { id: 920, hard: 1 });

    const arm = frame(P(0, 0), X, still.Z, Y);
    cyl(arm, 8, 8.8, -7, 1, skin, { sy: 0.56, id: 901 });
    cyl(arm, 10, 10, -10, -6, cuff, { sy: 0.62, hard: 1, rim: 1 });
    cyl(arm, 11, 10.6, -15.4, -9.8, cloth, { sy: 0.64, hard: 1, rim: 1 });

    wire([P(-8, 13, 5), P(-2, 11.6, 5.4), P(3, 12.6, 5.2)], crease, 4);
    wire([P(5.4, 13, 5), P(2.8, 8, 5.6), P(1.8, 2, 5.2)], crease, 4);

    // 左右の動きを表す弧（動いていく側と反対に残る）
    const o = proj(pivot), speed = Math.cos(w);
    const lean = swing * 0.9;
    const right = -Math.PI / 2 + 0.5 + lean, left = -Math.PI / 2 - 0.5 + lean;
    const strong = Math.abs(speed) > 0.5;
    arc(o[0], o[1], 34.5, right, right + (speed < 0 ? 0.34 : 0.2), speed < 0 ? blue : sky);
    arc(o[0], o[1], 34.5, left - (speed > 0 ? 0.34 : 0.2), left, speed > 0 ? blue : sky);
    if (speed < 0 || !strong) arc(o[0], o[1], 37.8, right + 0.03, right + 0.24, sky);
    if (speed > 0 || !strong) arc(o[0], o[1], 37.8, left - 0.24, left - 0.03, sky);

    const p = proj(P(-18, 6));
    twinkle(t, 18, p[0] - 2, p[1] + 2, ink("#ffb414"), 3);
    twinkle(t, 2, o[0] + 22, o[1] - 16, ink("#ffb414"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_wave_hand_iso;
},
function(){
const body_heart_beat_line_iso = (() => {
  // 心拍と赤いハート　12fps・24コマ
  const N = 24, OX = 40, OY = 44;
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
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

  const red = tones("#5c0828 #96102c #da1e34 #fa4450 #ffa4a4");
  const white = ink("#ffffff"), hot = ink("#fff2a0"), faint = ink("#ffd4da"), rimLine = ink("#7c0826");
  const heart = shape(Array.from({ length: 48 }, (_, i) => {
    const a = i / 48 * Math.PI * 2, s = Math.sin(a);
    return [21.6 * s * s * s, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.6) * 1.32];
  }));
  const ecg = [[-24, -1], [-12, -1], [-8.7, 2.8], [-5.9, -1], [-3.1, -1], [0, 10.6], [4, -10], [7, 1], [9.8, -1], [12.4, 2.8], [15, -1], [24, -1]];

  function near(x, y) {
    let best = 1e9;
    for (let i = 1; i < ecg.length; i++) {
      const [ax, ay] = ecg[i - 1], ex = ecg[i][0] - ax, ey = ecg[i][1] - ay;
      const k = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)));
      best = Math.min(best, (x - ax - ex * k) ** 2 + (y - ay - ey * k) ** 2);
    }
    return Math.sqrt(best);
  }

  function scene(t) {
    const lead = -27 + t * 2.7;
    const beat = Math.max(0, 1 - Math.abs(t - 11) / 3) + 0.55 * Math.max(0, 1 - Math.abs(t - 16) / 3);
    const grow = 1 + 0.085 * beat;
    const f = toward([0, 0, 0], [0.4, 0.9, 0.16]);

    puff(f, heart, 8.6, 11, (x, y, z, nx, ny, nz) => {
      const u = x / grow, v = y / grow;
      if (z > 0) {
        const d = near(u, v), head = u > lead - 5 && u <= lead + 0.5, done = u <= lead;
        if (d < (head ? 1.9 : 1.15)) return head ? (d < 1 ? white : hot) : done ? white : faint;
        if (d < (head ? 2.7 : 1.9)) return rimLine;
      }
      return red;
    }, { s: grow, id: 901 });

    // つや
    const gl = add(at(f, -10 * grow, 8.4 * grow, 9), [1, 1, 1], 4);
    stamp(gl, ["..WWWp.", ".WWp...", "WWp....", "Wp.....", "......."], { W: WHITE, p: red[4] }, 8);

    // 拍動の波
    if (t >= 11 && t < 18) {
      // 鼓動を示す放射状の短い線
      const o = proj([0, 0, 0]), r = 31 + (t - 11) * 0.5;
      for (const a of [-2.75, -2.36, -0.79, -0.4]) {
        streak(o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r, o[0] + Math.cos(a) * (r + 4), o[1] + Math.sin(a) * (r + 4), red[3]);
      }
    }
    twinkle(t, 12, 66, 14, ink("#ff6c88"), 4);
    twinkle(t, 20, 13, 58, ink("#ff6c88"), 3);
    twinkle(t, 4, 68, 55, ink("#ffb414"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_heart_beat_line_iso;
},
function(){
const body_strong_tooth_iso = (() => {
  // 歯ブラシと白い歯　12fps・24コマ
  const N = 24, OX = 36, OY = 50;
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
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

  const enamel = tones("#7880b0 #b4c0e2 #e2eaf8 #fbfdff #ffffff");
  const handle = tones("#10306e #1858b0 #2a88e6 #60bcff #ccecff");
  const plastic = tones("#4464a0 #80a8d8 #c4e2f8 #f2fbff #ffffff");
  const foam = tones("#5c80bc #9cc0ea #d6ecff #f8fdff #ffffff");
  const ink2 = ink("#3a2a58"), cheek = ink("#ff9cae");
  const molar = shape([[-16.4, 6], [-15.2, 14.6], [-9.6, 19], [-3.6, 17], [0, 15.2], [3.6, 17], [9.6, 19], [15.2, 14.6], [16.4, 6], [13, -5], [11.2, -14], [7.2, -19], [3.8, -15.6], [2.4, -8.6], [0, -7], [-2.4, -8.6], [-3.8, -15.6], [-7.2, -19], [-11.2, -14], [-13, -5]]);

  function scene(t) {
    const f = toward([0, 0, 0], [0.34, 0.92, 0.1]);
    puff(f, molar, 8.4, 9, (x, y, z) => {
      if (z > 0) {
        const e = Math.abs(x) - 6.4;
        if (Math.abs(e) < 3.4 && Math.abs(y - (5.8 - e * e / 5)) < 1.1) return ink2;
        if (Math.abs(x) < 3.6 && Math.abs(y - (-3.8 + x * x / 5.4)) < 1.05) return ink2;
        const k = Math.abs(x) - 10.4;
        if (k * k / 7 + (y + 0.6) * (y + 0.6) / 3.2 < 1) return cheek;
      }
      return enamel;
    }, { id: 901 });

    // 歯ブラシ（シャカシャカ往復）
    const slide = 4.6 * Math.sin(t / 8 * Math.PI * 2);
    const X = unit([0.16, -1, 0.02]), Y = unit(cross(UP, X)), Z = cross(X, Y);
    const head = add(at(f, -2, 21.4, 5), X, slide);
    const H = (x, y, z) => at(frame(head, X, Y, Z), x, y, z);
    box(frame(H(0, 0, -1.4), X, Y, Z), 9, 3.4, 2.8, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return foam;
      return Math.floor((x + y + 40) / 2.2) & 1 ? foam : handle[3];
    }, { hard: 1 });
    box(frame(H(0, 0, 3), X, Y, Z), 9.8, 3.8, 1.8, handle, { id: 902, hard: 1, rim: 1 });
    chain([H(8.5, 0, 3), H(15, 0, 3.4), H(20, 0, 3.6)], 2, 2, plastic, { id: 902, hard: 1 });
    chain([H(20, 0, 3.6), H(29, 0, 4.2)], 3.1, 3.3, handle, { id: 903, hard: 1 });

    // 泡
    const w = t / 12 * Math.PI * 2;
    [[-16.4, 18.6, 6, 3.6], [-11.6, 21.6, 9, 2.9], [-17, 13, 8.4, 2.3], [-4, 17.4, 10.4, 2.7], [4.6, 18.4, 10, 2.2], [13.4, 20.6, 8, 3.1], [17, 15.6, 7, 2]].forEach(([x, y, z, r], k) => {
      const phase = w + k * 2.1;
      ball(at(f, x + Math.sin(phase) * 1.2, y + Math.cos(phase) * 0.9, z), r * (1 + 0.16 * Math.sin(phase * 2)), foam, { hard: 1 });
    });
    // 飛ぶ小さな泡
    [[-20, 24, 0], [6, 31, 8], [-9, 30, 16]].forEach(([x, y, start]) => {
      const a = (t - start + 24) % 24;
      if (a < 14) ball(at(f, x - a * 0.1, y + a * 0.45, 4), a < 10 ? 1.9 : 1.2, foam, { hard: 1 });
    });

    stamp(at(f, -10.6, 10.6, 10), [".WW", "WW.", "W.."], { W: WHITE }, 7);
    const a = proj(at(f, -19, -6, 4)), b = proj(at(f, 18, -12, 4)), c = proj(at(f, -17, 31, 4));
    twinkle(t, 2, a[0], a[1], ink("#ffb414"), 4);
    twinkle(t, 10, b[0], b[1], ink("#ffb414"), 4);
    twinkle(t, 17, c[0], c[1], ink("#38a8f8"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_strong_tooth_iso;
},
function(){
const body_foot_steps_iso = (() => {
  // 歩く左右の足　12fps・32コマ
  const N = 32, OX = 40, OY = 42;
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
  // 画面の横位置・高さ・奥行きから空間座標へ
  function sp(x, h, d = 0) { return [d + x / 2, d - x / 2, h]; }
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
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
  // 画面上の効果線
  function streak(x0, y0, x1, y1, c) {
    over.push(() => {
      const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) pset(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), c);
    });
  }

  const blue = tones("#0c2058 #14388c #2058c0 #3884e4 #a0d0ff");
  const lit = tones("#0c6cb4 #189ce0 #38ccfc #8cecff #ffffff");
  const white = tones("#5c5c90 #9ca4cc #dce4f6 #f8faff #ffffff");
  const gold = tones("#784010 #b87010 #f0a81c #ffd040 #fff0a0");
  const grey = tones("#4c5078 #767ca6 #a2a8cc #c4cae6 #eef0ff");

  // 土踏まずがくびれたスニーカー底（y が進行方向、右足は左右反転）
  const sole = shape([[0, 16.4], [4.2, 15.4], [7, 12], [7.8, 7], [6.6, 1.6], [4.4, -3], [5.2, -7.6], [6, -12], [4, -15.8], [0, -17], [-4, -15.8], [-6, -12], [-5.6, -7.6], [-3.6, -3.4], [-5, 0.6], [-7.2, 5.4], [-7, 10.6], [-4.2, 14.8]]);

  function foot(o, mirror, on, hop) {
    const f = frame(add(o, UP, hop), [mirror, 0, 0], [0, -1, 0], UP);
    const body = on ? lit : blue, groove = on ? lit[1] : blue[1], logo = on ? lit[4] : blue[4];
    puff(f, sole, 2.4, 1.6, (px, py, z, nx, ny, nz) => {
      const x = px / 0.9, y = py / 0.9;
      if (nz < 0.55) return z < 0 ? white : body;
      if (sole.sd(x, y) > -1.5) return white;
      if (y > -6 && y < -0.6) return Math.abs(x - 0.4 + (y + 3) * 0.5) < 0.9 ? logo : groove;
      const stripe = y > -6 ? (y + Math.abs(x) * 0.7 + 40) % 4.6 : (y - Math.abs(x) * 0.7 + 40) % 4.6;
      if (stripe < 1.3 && Math.abs(x) < 4.6) return groove;
      return body;
    }, { s: 0.9, id: mirror > 0 ? 901 : 902, hard: 1 });
  }

  function scene(t) {
    const stepL = t < 16, k = t % 16;
    const hop = k < 10 ? 6 * Math.sin(Math.PI * k / 10) : 0;
    const on = k < 13;
    const L = [-9.2, 4.6, 0], R = [9.2, -4.6, 0];
    foot(L, 1, stepL && on, stepL ? hop : 0);
    foot(R, -1, !stepL && on, stepL ? 0 : hop);

    // 歩数の点
    [[-23, 11], [-15, 16], [-7, 21]].forEach(([x, d], i) => {
      const active = Math.floor(t / 8) % 4 > i;
      cyl(frame(sp(x, -3, d)), 2.5, 2.5, 0, active ? 3.4 : 2, active ? gold : grey, { hard: 1, rim: 1 });
    });

    // 着地の衝撃と光
    const o = stepL ? L : R, side = stepL ? -1 : 1;
    const p = proj(o);
    if (k >= 10 && k < 14) {
      const s = k - 10, c = ink("#f0a418");
      streak(p[0] + side * (15 + s), p[1] - 5 + side * 2, p[0] + side * (18 + s), p[1] - 7 + side * 2, c);
      streak(p[0] + side * (16 + s), p[1] + 1 + side * 2, p[0] + side * (19 + s), p[1] + 1 + side * 2, c);
    }
    if (k >= 2 && k < 10) {
      const q = proj(add(o, UP, hop + 6));
      spark(q[0] + side * 12, q[1] - 8, k < 6 ? 3 : 2, ink("#28b4f8"));
      spark(q[0] - side * 3, q[1] - 13, k < 6 ? 2 : 1, ink("#28b4f8"));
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
return body_foot_steps_iso;
},
function(){
const sci_volcano_model_iso = (() => {
  // 火山断面の模型　12fps・32コマ
  const N = 32, OX = 34, OY = 61;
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

  const wood = tones("#3c1c10 #62321a #8e5428 #b87a3c #e4b070");
  const land = tones("#54502c #7c7a3c #a8a654 #ccc872 #eae8a4");
  const grass = tones("#10402c #1c6434 #2c8c3c #4cb448 #9ce07c");
  const forest = tones("#0a2c24 #10442c #1a5c30 #2c7c38 #5cac54");
  const rock = tones("#34222c #54383a #7a5446 #9c7256 #cca27c");
  const soil = [tones("#4a2418 #6c361e #8e4c28 #a86034 #cc8c58"), tones("#6a3a1c #96582a #bc7a36 #d89648 #f0c07c")];
  const smoke = tones("#5c5878 #8c88a6 #bcbad0 #e4e4f0 #ffffff");
  const lavaBall = tones("#a81c10 #e0400c #ff7c14 #ffb428 #fff08c");
  const red = ink("#d82a14"), orange = ink("#ff6c10"), amber = ink("#ffa41c"), yellow = ink("#ffe44c"), hot = ink("#fff6b0"), crust = ink("#521a16");

  function hash(a, b) { const s = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return s - Math.floor(s); }

  function scene(t) {
    const a = -0.05, X = [Math.cos(a), Math.sin(a), 0], Y = [-Math.sin(a), Math.cos(a), 0];
    const model = frame([0, 0, 0], X, Y, UP);
    const flow = t * 12 / 32;
    const glow = Math.sin(t / 16 * Math.PI * 2);

    // 台座
    box(frame(at(model, 0, -7, 2.6), X, Y, UP), 20, 12.4, 2.6, (x, y, z, nx, ny, nz) => nz > 0.9 ? land : wood, { rim: 1 });

    // 半分に切った山（手前が断面）
    cyl(model, 19, 6, 5, 33, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.hypot(x, y) < 3.4 + glow * 0.5 ? yellow : orange;
      if (ny > 0.95 && y > -0.3) {
        const half = 19 - (z - 5) * 13 / 28;
        if (Math.abs(x) > half - 1.9) return z > 26 ? rock : grass;
        const q = (x / (10.8 + glow * 0.5)) ** 2 + ((z - 11) / (5 + glow * 0.35)) ** 2;
        const pipe = Math.abs(x - 1.2 * Math.sin(z * 0.34));
        const pulse = (((z - flow) % 6) + 6) % 6 < 2.2;
        if (q < 0.3) return glow > 0 ? hot : yellow;
        if (pipe < 2.7 && z > 11) return pipe < 1.2 ? (pulse ? hot : amber) : (pulse ? yellow : orange);
        if (q < 0.65) return amber;
        if (q < 1) return red;
        if (q < 1.4 || (pipe < 3.9 && z > 11)) return crust;
        // 横へ伸びる岩脈
        const k = Math.max(0, Math.min(1, (x - 1) / 8.4)), d = Math.hypot(x - 1 - k * 8.4, z - 19.5 - k * 5);
        if (d < 1.3) return ((k * 12 - flow) % 4 + 4) % 4 < 1.6 ? amber : red;
        if (d < 2.3) return crust;
        return soil[Math.floor((z + 1.6 * Math.sin(x * 0.24) + 1) / 4.2) & 1];
      }
      const ang = Math.atan2(y, x);
      if (z > 13 && Math.abs(ang + 0.62 + 0.11 * Math.sin(z * 0.55)) < 0.1 + (z - 13) * 0.003) return ((z + flow) % 6) < 2.4 ? yellow : orange;
      if (z > 25 + 2.2 * Math.sin(ang * 11)) return rock;
      return hash(Math.floor(ang * 6.5), Math.floor(z / 3.6)) > 0.62 ? forest : grass;
    }, { clip: [[0, 1, 0, 0]], id: 901 });
    cyl(model, 6.8, 5.8, 32, 35, rock, { ri: 4.2, clip: [[0, 1, 0, 0]], hard: 1, rim: 1 });

    // 噴煙
    for (let k = 0; k < 3; k++) {
      const p = ((t + k * 32 / 3) % 32) / 32;
      const r = (2.6 + 3.4 * p) * (p > 0.78 ? 1 - (p - 0.78) * 3.4 : 1);
      const c = at(model, Math.sin(p * 5 + k * 2) * 2 + p * 7, -2.5, 36.5 + p * 15);
      ball(c, r, smoke, { id: 910 + k, hard: 1 });
      ball(add(add(c, X, -r * 0.75), UP, -r * 0.3), r * 0.68, smoke, { id: 910 + k, hard: 1 });
    }
    // 火山弾
    [[-1, 0], [1, 16]].forEach(([side, start]) => {
      const p = ((t - start + 32) % 32) / 20;
      if (p < 1) ball(at(model, side * (3 + 11 * p), -0.5, 34 + 20 * p - 24 * p * p), 1.8, lavaBall, { hard: 1 });
    });

    // 台の木ねじ
    for (const x of [-16.5, 16.5]) stamp(at(model, x, 5.5, 2.6), ["WK", "KK"], { W: ink("#ffd878"), K: ink("#8a5410") }, 5);
    const c = proj(at(model, 0, 0, 11));
    twinkle(t, 6, c[0] - 5, c[1] - 1, ink("#ffc420"), 3);
    twinkle(t, 22, c[0] + 7, c[1] + 2, ink("#ffc420"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_volcano_model_iso;
},
function(){
const sci_weather_vane_iso = (() => {
  // 屋根の風見鶏　12fps・48コマ
  const N = 48, OX = 41, OY = 62;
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
  // 輪郭の多角形から距離の格子を作る（内側が負）
  function shape(pts) {
    let R = 0;
    for (const p of pts) R = Math.max(R, Math.hypot(p[0], p[1]));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const bb = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const M = Math.ceil(R) + 2, n = M * 4 + 1, g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = i / 2 - M, y = j / 2 - M;
        let best = 1e9, inside = false;
        for (let k = 0, m = pts.length - 1; k < pts.length; m = k++) {
          const a = pts[m], b = pts[k], ex = b[0] - a[0], ey = b[1] - a[1];
          const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey || 1)));
          const qx = x - a[0] - ex * t, qy = y - a[1] - ey * t;
          best = Math.min(best, qx * qx + qy * qy);
          if ((a[1] > y) !== (b[1] > y) && x < a[0] + (y - a[1]) * ex / ey) inside = !inside;
        }
        g[j * n + i] = inside ? -Math.sqrt(best) : Math.sqrt(best);
      }
    }
    const sd = (x, y) => {
      const i = Math.round((x + M) * 2), j = Math.round((y + M) * 2);
      return i < 0 || j < 0 || i >= n || j >= n ? 2 : g[j * n + i];
    };
    return { bb, sd };
  }
  // ふちを丸めた立体。手前側の面を視線に沿って探す
  function thick(p, x, y) {
    const d = p.shape.sd(x / p.s, y / p.s) * p.s;
    if (d >= 0) return -1;
    const q = 1 - Math.min(1, -d / p.bevel);
    return p.T * (0.4 + 0.6 * Math.sqrt(1 - q * q));
  }
  function hitPuff(p, ox, oy, oz, dx, dy, dz) {
    let a = -40, b = 40;
    if (Math.abs(dz) > 1e-6) {
      a = (-p.T - oz) / dz; b = (p.T - oz) / dz;
      if (a > b) { const s = a; a = b; b = s; }
    }
    const rate = Math.sqrt(dx * dx + dy * dy) || 1e-6;
    for (let s = b; s >= a;) {
      // 輪郭から遠い間は距離のぶんだけ大きく進む
      const d = p.shape.sd((ox + s * dx) / p.s, (oy + s * dy) / p.s) * p.s;
      if (d >= 0) { s -= Math.max(0.45, (d - 0.5) / rate); continue; }
      let h = thick(p, ox + s * dx, oy + s * dy);
      if (Math.abs(oz + s * dz) > h) { s -= 0.45; continue; }
      let lo = s, hi = Math.min(b, s + 0.45);
      for (let k = 0; k < 4; k++) {
        const m = (lo + hi) / 2;
        h = thick(p, ox + m * dx, oy + m * dy);
        if (h >= 0 && Math.abs(oz + m * dz) <= h) lo = m; else hi = m;
      }
      const x = ox + lo * dx, y = oy + lo * dy, side = thick(p, ox + hi * dx, oy + hi * dy) < 0;
      if (side) {
        R[2] = p.shape.sd(x / p.s + 1, y / p.s) - p.shape.sd(x / p.s - 1, y / p.s);
        R[3] = p.shape.sd(x / p.s, y / p.s + 1) - p.shape.sd(x / p.s, y / p.s - 1);
        R[4] = 0.7;
      } else {
        const g = (u, v) => Math.max(p.T * 0.4, thick(p, u, v));
        const face = oz + lo * dz >= 0 ? 1 : -1;
        R[2] = (g(x - 1.2, y) - g(x + 1.2, y)) / 2.4;
        R[3] = (g(x, y - 1.2) - g(x, y + 1.2)) / 2.4;
        R[4] = face;
      }
      R[0] = a; R[1] = lo;
      return true;
    }
    return false;
  }
  function puff(f, sh, T, bevel, mat, o = {}) {
    const s = o.s || 1;
    push(hitPuff, f, [...sh.bb.map(v => v * s), -T, T], mat, o, { shape: sh, T, bevel, s });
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

  const tile = tones("#561412 #86261a #b43e22 #d25a2e #e87a42");
  const wall = tones("#7c5c48 #a8866a #d4b490 #f0d8b4 #fff0d8");
  const iron = tones("#120c1c #221a32 #382e4e #564a74 #b0a8d4");
  const gold = tones("#643610 #a46a14 #e0a826 #ffd450 #fff4b0");
  const red = tones("#5c0c24 #981428 #d42a30 #f65248 #ffb0a0");
  const rooster = shape([[-4, 4], [3, 4], [7, 7], [8.6, 12], [7.6, 15], [8.2, 17.6], [7.2, 19.8], [5, 21], [2.6, 19.6], [1.4, 16], [0, 12.4], [-4, 12], [-6, 14.4], [-7.2, 19], [-10.4, 21.4], [-14.4, 19.4], [-15.6, 14.6], [-13.4, 17], [-10.8, 16.6], [-12.4, 13], [-14.6, 9.6], [-11, 11.4], [-9, 8.4], [-7, 5.8]]);
  const comb = shape([[2.8, 19.4], [3.2, 23.8], [5, 22], [6.4, 24.6], [7.2, 22], [9.4, 22.8], [8.2, 19.6], [5, 20.4]]);

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const angle = -Math.PI / 4 + 0.74 * Math.sin(w);

    // 瓦屋根
    const roof = frame([0, 0, 0], [0, 1, 0], UP, [1, 0, 0]); // 局所座標：x=奥行き、y=高さ、z=棟の向き
    prism(roof, [[-11, 0], [11, 0], [0, 9.4]], -14, 14, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.9) return y < 1.4 || Math.abs(x) > 9.4 - y * 1.1 ? tile : wall;
      const row = Math.floor((y + 0.4) / 2.8);
      if ((y + 0.4) % 2.8 < 0.8) return tile[0];
      return (z + (row & 1) * 2.4 + 40) % 4.8 < 0.9 ? tile[1] : tile;
    }, { id: 901 });
    box(frame([0, 0, 9.4]), 14.8, 1.8, 1.2, iron, { hard: 1, rim: 1 });

    // 支柱と方角の十字バー
    cyl(frame([0, 0, 0]), 1.6, 1.4, 9, 30, iron, { hard: 1 });
    ball([0, 0, 12.4], 3.2, gold, { hard: 1 });
    chain([[-12.4, 0, 18.4], [12.4, 0, 18.4]], 1.05, 1.05, iron, { id: 902, hard: 1 });
    chain([[0, -12.4, 18.4], [0, 12.4, 18.4]], 1.05, 1.05, iron, { id: 902, hard: 1 });
    for (const p of [[-13.4, 0, 18.4], [13.4, 0, 18.4], [0, -13.4, 18.4], [0, 13.4, 18.4]]) ball(p, 2.3, gold, { hard: 1 });
    ball([0, 0, 22.6], 2.4, gold, { hard: 1 });

    // 回る矢印と鶏
    const dir = [Math.cos(angle), Math.sin(angle), 0], side = [-dir[1], dir[0], 0];
    const f = frame([0, 0, 28.6], dir, UP, side); // 局所座標：x=矢の向き、y=高さ、z=厚み
    box(f, 18, 1.15, 1.15, iron, { id: 903, hard: 1, rim: 1 });
    prism(f, [[13.4, -5.4], [23, 0], [13.4, 5.4]], -1.3, 1.3, iron, { id: 903, hard: 1, rim: 1 });
    prism(f, [[-23, -6], [-14, -1], [-18, 0]], -1.1, 1.1, iron, { id: 903, hard: 1 });
    prism(f, [[-18, 0], [-14, 1], [-23, 6]], -1.1, 1.1, iron, { id: 903, hard: 1 });
    prism(f, [[-18, 0], [-14, -1], [-14, 1]], -1.1, 1.1, iron, { id: 903, hard: 1 });
    const body = frame(at(f, 0, 0.4, 0), dir, UP, side);
    for (const x of [-2.4, 2]) box(frame(at(body, x, 2.2, 0), dir, UP, side), 0.9, 2.4, 0.9, gold, { hard: 1 });
    puff(body, rooster, 2.2, 2, (x, y) => {
      const u = x / 0.94, v = y / 0.94;
      if (u < -7 && ((v - u * 0.55 + 40) % 3.6) < 0.9) return iron[3];
      if (u > -4 && u < 3.6 && Math.abs(v - 7.6 - (u + 1) * (u + 1) / 9) < 0.7) return iron[3];
      return iron;
    }, { s: 0.94, id: 904, hard: 1 });
    puff(body, comb, 1.6, 1, red, { s: 0.94, id: 905, hard: 1 });
    prism(body, [[7.4, 14.6], [12.6, 15.8], [7.4, 17.4]], -1.1, 1.1, gold, { hard: 1 });
    ball(at(body, 7.6, 12.6, 1.4), 1.5, red, { hard: 1 });
    stamp(at(body, 5.4, 17.6, 4), ["WW", "WK"], { W: WHITE, K: ink("#140c1c") }, 6);

    // 風の流れ
    const blue = ink("#4ca8f0"), sky = ink("#90d0ff");
    [[6, 15, 0], [7, 31, 16], [54, 44, 32]].forEach(([x, y, start]) => {
      const a = (t - start + 48) % 48;
      if (a >= 24) return;
      const head = x + a * 0.9, tail = Math.max(x, head - 10);
      for (let px = Math.round(tail); px <= Math.min(x + 18, head); px++) {
        const yy = Math.round(y + Math.sin((px - x) * 0.34) * 2);
        streak(px, yy, px, yy, px > head - 4 ? blue : sky);
      }
    });
    const s = proj(at(f, 22, 3, 2));
    twinkle(t, 12, s[0], s[1] - 2, ink("#ffb414"), 3);
    twinkle(t, 36, 40, 52, ink("#ffb414"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_weather_vane_iso;
},
function(){
const sci_rain_gauge_iso = (() => {
  // 雨量計のガラス筒　12fps・24コマ
  const N = 24, OX = 44, OY = 61;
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
  // 立体の表面に沿う線（手前の物に隠れる）
  function wire(pts, c, tol = 3) {
    over.push(() => {
      for (let k = 1; k < pts.length; k++) {
        const a = proj(pts[k - 1]), b = proj(pts[k]), n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let s = 0; s <= n; s++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * s / n), y = Math.round(a[1] + (b[1] - a[1]) * s / n);
          const i = y * S + x;
          if (!col[i] || depth[i] <= a[2] + (b[2] - a[2]) * s / n + tol) pset(x, y, c);
        }
      }
    });
  }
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

  const plastic = tones("#5a5a8a #8e94bc #c6cce4 #eef2fc #ffffff");
  const foot = tones("#30345c #50588a #7c86b4 #a8b2d6 #e0e8ff");
  const glass = tones("#3c6898 #6492bc #8cb6d8 #aed0ea #e8f8ff");
  const lip = tones("#4878a8 #84b0d4 #c0e0f4 #ecfaff #ffffff");
  const water = tones("#0c3a8c #1458b8 #1e7ce0 #44a8f8 #b8ecff");
  const surf = ink("#6cc8ff"), ripple = ink("#d8f6ff"), deepBlue = ink("#1458b8");

  function scene(t) {
    const p = t / 24;
    const level = 23 + 0.7 * Math.sin(p * Math.PI * 4);
    const land = 0.54, after = (p - land) / (1 - land);

    // 台
    cyl(frame([0, 0, 0]), 19.4, 19.4, 0, 3.8, plastic, { rim: 1 });
    cyl(frame([0, 0, 0]), 16.4, 15.4, 3.8, 6.8, foot, { hard: 1, rim: 1 });
    // ガラス筒の奥側の内壁
    cyl(frame([0, 0, 0]), 13.6, 13.6, 6.8, 42, glass, { ri: 12.8, clip: [[Math.SQRT1_2, Math.SQRT1_2, 0, 0]], id: 901 });
    // 雨水
    cyl(frame([0, 0, 0]), 12.8, 12.8, 6.8, level, (x, y, z, nx, ny, nz) => {
      const r = Math.sqrt(x * x + y * y);
      if (nz > 0.9) {
        const ring = p >= land ? after * 13 : (p + 1 - land) * 13;
        if (Math.abs(r - ring) < 0.9 || (r > 12 && (x + y) > 0)) return ripple;
        return surf;
      }
      if (z > level - 1.6) return water[3];
      for (const [bx, bz, off] of [[-6, 0, 0], [5, 0, 0.5], [1, 0, 0.25]]) {
        const up = 9 + ((p + off) % 1) * 11;
        const side = (x - y) * 0.707 - bx;
        if (side * side + (z - up - bz) * (z - up - bz) < 1.5) return water[4];
      }
      return z < 11.5 ? deepBlue : water;
    }, { id: 902, hard: 1 });
    // 口の縁
    cyl(frame([0, 0, 0]), 14.8, 14.8, 41.4, 44.6, lip, { ri: 12.6, hard: 1, rim: 1 });

    // 前面の目盛り（白）と反射
    const on = (a, z, r = 13.6) => [Math.cos(a) * r, Math.sin(a) * r, z];
    const front = Math.PI / 4;
    for (let k = 0; k < 7; k++) {
      const z = 11 + k * 4.4, long = k % 2 === 0;
      const pts = [], from = front + 0.08, to = front + (long ? 0.56 : 0.36);
      for (let i = 0; i <= 5; i++) pts.push(on(from + (to - from) * i / 5, z));
      wire(pts.map(q => add(q, UP, -1)), ink("#2c5c9c"), 4);
      wire(pts, WHITE, 4);
    }
    wire([on(front + 0.08, 11), on(front + 0.08, 37.4)], WHITE, 4);
    wire([on(front + 1.2, 10), on(front + 1.2, 38)], WHITE, 4);
    wire([on(front + 1.08, 31), on(front + 1.08, 38)], ink("#e4f6ff"), 4);
    wire([on(front - 1.14, 10), on(front - 1.14, 39)], ink("#d0ecfc"), 4);

    // 落ちる雫
    const drop = (x, y, z, s) => {
      cyl(frame([x, y, z + 0.8 * s]), 2.5 * s, 0.3, 0, 6 * s, water, { id: 903, hard: 1 });
      ball([x, y, z], 2.9 * s, water, { id: 903, hard: 1 });
      stamp(add([x, y, z], [1, 1, 1], 4), ["W.", ".."], { W: WHITE }, 4);
    };
    if (p < land) {
      const k = p / land;
      drop(0, 0, 47 - (47 - level - 2) * k * k, 1);
    } else {
      // 跳ね返るしぶき
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + 0.5, r = 2 + 7.4 * after;
        ball([Math.cos(a) * r, Math.sin(a) * r, level + 1 + 12 * after * (1 - after)], after < 0.6 ? 1.5 : 1.1, lip, { hard: 1 });
      }
      if (after < 0.4) ball([0, 0, level + 2 + after * 8], 1.9, water, { hard: 1 });
    }

    // まわりに降る雨
    const rain = ink("#3894ec"), pale = ink("#8cccfc");
    [[9, 10, 0], [15, 34, 13], [67, 14, 7], [71, 40, 19], [63, 9, 16]].forEach(([x, y, start]) => {
      const a = (t + start) % 24;
      if (a >= 16) return;
      const yy = y + a * 1.3;
      streak(x - a * 0.25, yy, x - a * 0.25 - 1, yy + 4, rain);
      streak(x - a * 0.25 + 1, yy - 3, x - a * 0.25, yy - 1, pale);
    });
    const s = proj([-5, 4, level]);
    twinkle(t, 14, s[0], s[1], ink("#ffd23c"), 2);
    const q = proj(on(front + 0.9, 42, 14.8));
    twinkle(t, 2, q[0], q[1] - 1, ink("#48b4f8"), 3);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_rain_gauge_iso;
},
function(){
const sci_planet_saturn_iso = (() => {
  // 環のある土星　12fps・48コマ
  const N = 48, OX = 40, OY = 44;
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
  function hitDisc(p, ox, oy, oz, dx, dy, dz) {
    if (Math.abs(dz) < 1e-6) return false;
    const s = -oz / dz, x = ox + s * dx, y = oy + s * dy, r = Math.sqrt(x * x + y * y);
    if (r < p.r0 || r > p.r1) return false;
    R[0] = R[1] = s; R[2] = 0; R[3] = 0; R[4] = dz > 0 ? 1 : -1;
    return true;
  }
  function disc(f, r0, r1, mat, o = {}) { push(hitDisc, f, [-r1, r1, -r1, r1, 0, 0], mat, o, { r0, r1 }); }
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

  const gold = tones("#6c3a28 #a86c30 #dca444 #f4c860 #fff0b4");
  const cream = tones("#7c5438 #bc905c #ecd08c #fdeab0 #fffbe4");
  const tan = tones("#522820 #84482c #b4743c #d29450 #f0c888");
  const moonTone = tones("#3c3a5c #66648a #9896b4 #c6c6da #ffffff");
  // 環の帯 [内側, 外側, 明るい色, 影の色]
  const bands = [[17, 19.4, ink("#b48c60"), ink("#6c4c48")], [19.4, 22.2, ink("#fff0c0"), ink("#a88860")], [22.2, 23.2, ink("#9c6c40"), ink("#5c3c34")], [23.2, 25.8, ink("#e4c484"), ink("#8c6c54")]];
  const planetR = 14.4;

  function scene(t) {
    const w = t / 48 * Math.PI * 2;
    const n = unit(add(add(UP, E1, -0.33 - 0.07 * Math.sin(w)), E2, 0.14 + 0.07 * Math.cos(w)));
    const a = unit(cross(n, E2)), b = cross(n, a);
    const dot3 = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const bob = 1.2 * Math.sin(w);
    const center = [0, 0, bob];

    // 縞模様の本体
    ell(frame(center, E1, E2, UP), planetR * 0.866, planetR, planetR, (x, y, z) => {
      const q = add(add(add([0, 0, 0], E1, x), E2, y), UP, z);
      const lat = dot3(q, n) / planetR, lon = Math.atan2(dot3(q, b), dot3(q, a));
      const v = lat + 0.035 * Math.sin(lon * 4 + w * 2);
      let tone = v < -0.72 ? tan : v < -0.5 ? gold : v < -0.26 ? cream : v < -0.12 ? tan : v < 0.14 ? cream : v < 0.34 ? gold : v < 0.54 ? cream : v < 0.74 ? tan : gold;
      // 自転で横切る白い嵐
      const d = Math.atan2(Math.sin(lon - w), Math.cos(lon - w));
      if (d * d * 9 + (v - 0.24) * (v - 0.24) * 130 < 1) tone = cream;
      // 本体に落ちる環の影
      const k = -dot3(q, n) / dot3(LIGHT, n);
      if (k > 0) {
        const r = Math.hypot(q[0] + LIGHT[0] * k, q[1] + LIGHT[1] * k, q[2] + LIGHT[2] * k);
        if (r > 17 && r < 25.8) return tone[1];
      }
      return tone;
    }, { id: 901 });

    // 傾いた大きな環
    disc(frame(center, a, b, n), 17, 25.8, (x, y) => {
      const r = Math.sqrt(x * x + y * y);
      const band = bands.find(q => r >= q[0] && r < q[1]);
      if (!band || !band[2]) return 0;
      const p = add(add([0, 0, 0], a, x), b, y);
      const along = dot3(p, LIGHT), c = dot3(p, p) - planetR * planetR * 0.86;
      if (along < 0 && along * along - c > 0) return band[3];
      const sweep = Math.atan2(Math.sin(Math.atan2(y, x) - w * 2), Math.cos(Math.atan2(y, x) - w * 2));
      if (Math.abs(sweep) < 0.16) return WHITE;
      return (r - band[0]) < 0.8 && band[0] > 19 ? cream[4] : band[2];
    }, { id: 902, hard: 1 });

    // 衛星
    ball(sp(25, 19 + 1.6 * Math.sin(w + 2), -6), 3.4, moonTone, { hard: 1 });

    // 環のきらめき
    for (const [ang, start] of [[0.5, 6], [2.5, 22], [4.3, 38]]) {
      const p = proj(add(add(center, a, Math.cos(ang) * 21), b, Math.sin(ang) * 21));
      twinkle(t, start, p[0], p[1], ink("#ffb414"), 3);
    }
    twinkle(t, 0, 13, 18, ink("#ffb414"), 3);
    twinkle(t, 16, 66, 60, ink("#6cb4ff"), 3);
    twinkle(t, 32, 22, 64, ink("#6cb4ff"), 2);
  }

  return function(frameNo = 0) {
    const t = ((Math.floor(frameNo) % N) + N) % N;
    if (cache[t]) screen.set(cache[t]);
    else { render(t); cache[t] = screen.slice(); }
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_planet_saturn_iso;
}
]);
