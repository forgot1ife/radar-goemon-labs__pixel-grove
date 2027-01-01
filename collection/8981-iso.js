window.pixelBatch("8981-iso",[
function(){
const furn_round_stool_iso = (() => {
  // 丸い木製スツール　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 46, K = 0.84;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.5) => {
    const b = hex(h), D = [52, 20, 48], L = [255, 246, 214];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#fff8dc")), YEL = pack(hex("#ffe074"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const setRot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const rod = (a, b, r0, r1, mat, pat, step = 1.1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const n = Math.max(2, Math.ceil(Math.hypot(dx, dy, dz) / step));
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, typeof mat === "function" ? mat(u) : mat, pat);
      }
    }, true);
  };
  const spark = (x, y, r, c = YEL) => sparks.push([Math.round(x), Math.round(y), r, c]);

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      if (Math.abs(A) < 1e-6) return false;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const oakTop = ramp("#d99c58", 0.44), oakRing = ramp("#b46e37", 0.46), oakRim = ramp("#c68042", 0.50);
  const legWood = ramp("#a56232", 0.52), apronWood = ramp("#723c22", 0.55), footCap = ramp("#4a291f", 0.58);
  const brass = ramp("#e8be4a", 0.42), knotWood = flat("#6b361e"), glossTop = flat("#ffebb5");

  const legDirs = [
    [-1, -1], [1, -1], [-1, 1], [1, 1]
  ];

  function build(f) {
    const u = f / N;
    const bounce = Math.pow(Math.abs(Math.sin(u * Math.PI * 2)), 2);
    const lift = bounce * 2.8;
    const tilt = Math.sin(u * Math.PI * 2) * 0.055;
    const spread = bounce * 1.1;

    const topPts = legDirs.map(([dx, dy]) => [dx * 10.5, dy * 10.5, 19.5 + lift]);
    const botPts = legDirs.map(([dx, dy]) => [dx * (16.5 + spread), dy * (16.5 + spread), -13.5]);

    const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

    // Cross stretchers joining splayed legs
    const rungK = 0.62;
    const m0 = mid(topPts[0], botPts[0], rungK);
    const m1 = mid(topPts[1], botPts[1], rungK);
    const m2 = mid(topPts[2], botPts[2], rungK);
    const m3 = mid(topPts[3], botPts[3], rungK);
    rod(m0, m3, 1.8, 1.8, legWood, null, 2.3);
    rod(m1, m2, 1.8, 1.8, legWood, null, 2.3);
    rod(m0, m1, 1.5, 1.5, apronWood, null, 2.3);
    rod(m2, m3, 1.5, 1.5, legWood, null, 2.3);
    rod(m0, m2, 1.5, 1.5, apronWood, null, 2.3);
    rod(m1, m3, 1.5, 1.5, legWood, null, 2.3);

    // 4 splayed legs with dark wood foot tips
    for (let i = 0; i < 4; i++) {
      rod(topPts[i], botPts[i], 2.9, 2.2, v => v > 0.87 ? footCap : legWood, null, 2.2);
    }

    // Seat + under-apron tilted playfully on bounce
    setRot(mul(Ry(tilt * 0.7), Rx(tilt)), [0, 0, 22 + lift], [0, 0, 0]);
    grp(() => {
      cyl(0, 0, 17.5 + lift, 22.0 + lift, 13.8, 15.2, apronWood);
    }, true);
    grp(() => {
      cyl(0, 0, 21.8 + lift, 27.6 + lift, 20.6, 20.8, oakRim, (x, y, z) => {
        if (z > 27.2 + lift) {
          const r = Math.hypot(x - 1.5, y + 1.0);
          const knot = Math.hypot((x + 6.5) * 1.1, (y - 3.5) * 1.4);
          if (knot < 2.2) return knotWood;
          if (x < -7 && y > 6 && r > 9 && r < 15 && Math.abs(x + y * 0.3) < 4.5) return glossTop;
          const ring = Math.sin(r * 1.45 + Math.sin(x * 0.25) * 0.8);
          return ring > 0.42 ? oakRing : oakTop;
        }
        // Brass nail rivets around visible front sides
        const a = Math.atan2(y, x);
        if (Math.abs(z - (24.4 + lift)) < 0.9) {
          if (Math.abs(a - 0.78) < 0.08 || Math.abs(a - 2.35) < 0.08 || Math.abs(a - 1.57) < 0.08) return brass;
        }
        const grain = Math.sin(a * 14 + z * 0.22);
        return grain > 0.55 ? oakRing : oakRim;
      });
    }, true);
    endRot();

    // Small playful tap sparks when bouncing down/up
    if (bounce > 0.75) {
      const side = Math.sin(u * Math.PI * 2) >= 0 ? 1 : -1;
      const p = scr(side * 19, -side * 19, -11);
      spark(p[0], p[1], bounce > 0.92 ? 2 : 1, YEL);
    }
    const tw = (f + 4) % 18;
    if (tw < 5) {
      const p = scr(-14, -14, 30);
      spark(p[0], p[1], [0, 1, 2, 1, 0][tw], WHT);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [x, y, r, c] of sparks) {
      if (r <= 0 || x < 2 || y < 2 || x > S - 3 || y > S - 3) continue;
      buf[y * S + x] = WHT;
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c : WHT;
        if (x - k >= 1) buf[y * S + x - k] = v;
        if (x + k < S - 1) buf[y * S + x + k] = v;
        if (y - k >= 1) buf[(y - k) * S + x] = v;
        if (y + k < S - 1) buf[(y + k) * S + x] = v;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return furn_round_stool_iso;
},
function(){
const furn_coat_rack_iso = (() => {
  // コートハンガー　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 59, K = 0.84;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.5) => {
    const b = hex(h), D = [44, 18, 46], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  };
  const OUT = pack(hex("#251728"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const setRot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const chain = (pts, r0, r1, mat, step = 1.2) => {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const n = Math.max(1, Math.ceil(d / step));
        for (let j = 0; j <= n; j++) {
          const u = j / n, t = (i + u) / (pts.length - 1), r = r0 + (r1 - r0) * t;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, typeof mat === "function" ? mat(t) : mat);
        }
      }
    }, true);
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      if (Math.abs(A) < 1e-6) return false;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const wood = ramp("#9a522e", 0.56), woodDark = ramp("#6b331d", 0.58), brass = ramp("#e8be4a", 0.44);
  const hatRed = ramp("#cf3038", 0.54), hatBand = ramp("#681424", 0.52);
  const scarfBlue = ramp("#3b76c8", 0.52), stripeCream = ramp("#e8f1fb", 0.30);

  function build(f) {
    const ph = (f / N) * Math.PI * 2;

    // Crossed wooden tripod-style 4 base feet
    const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dy] of legs) {
      chain([[dx * 2.2, dy * 2.2, 11], [dx * 10, dy * 10, 4.5], [dx * 16.5, dy * 16.5, -1.5]], 3.0, 2.3, v => v > 0.9 ? woodDark : wood, 1.3);
    }

    // Main turned wooden pole + decorative rings + brass finial
    grp(() => {
      cyl(0, 0, -2, 12, 5.4, 3.6, woodDark);
      cyl(0, 0, 11, 56, 3.0, 2.5, wood, (x, y, z) => (Math.floor(z / 8) % 2 === 0 && Math.abs((z % 8) - 4) < 0.7) ? woodDark : wood);
      ell(0, 0, 26, 3.7, 3.7, 2.4, wood);
      ell(0, 0, 43, 3.8, 3.8, 2.4, wood);
      ell(0, 0, 57.5, 3.1, 3.1, 2.8, brass);
    }, true);

    // 4 upper angled wooden pegs with brass tips
    const pegs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    for (const [dx, dy] of pegs) {
      grp(() => {
        chain([[dx * 2, dy * 2, 41], [dx * 12, dy * 12, 48.5]], 2.0, 1.4, wood, 1.2);
        ell(dx * 13, dy * 13, 49.3, 2.2, 2.2, 2.2, brass);
      }, true);
    }

    // Scarf draped around pole neck + 2 swaying striped tails with fringe
    grp(() => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ell(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 39.2 + Math.sin(a * 2) * 0.7, 2.5, 2.5, 2.2, (i % 3 === 0) ? stripeCream : scarfBlue);
      }
      // Tail 1 (longer, toward right-front)
      const pts1 = [];
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const sway = Math.sin(ph - t * 2.1) * (0.9 + t * 4.4);
        pts1.push([4.5 + t * 9.5 + sway * 0.75, 1.8 - sway * 0.55, 38.5 - t * 24.5]);
      }
      chain(pts1, 2.5, 3.1, t => (Math.abs(t - 0.30) < 0.08 || Math.abs(t - 0.68) < 0.08) ? stripeCream : scarfBlue, 1.0);
      const e1 = pts1[pts1.length - 1];
      for (let k = -1; k <= 1; k++) {
        const fs = Math.sin(ph - 2.6 + k * 0.4) * 1.1;
        chain([[e1[0] + k * 1.8, e1[1] - k * 1.0, e1[2] - 1.2], [e1[0] + k * 2.1 + fs, e1[1] - k * 1.1, e1[2] - 5.2]], 0.75, 0.55, k === 0 ? stripeCream : scarfBlue, 1.0);
      }
      // Tail 2 (shorter, front-center)
      const pts2 = [];
      for (let s = 0; s <= 8; s++) {
        const t = s / 8;
        const sway = Math.sin(ph - t * 2.3 + 0.9) * (0.7 + t * 3.5);
        pts2.push([2.5 + t * 4.2 + sway * 0.85, 5.2 - sway * 0.45, 38 - t * 18.5]);
      }
      chain(pts2, 2.2, 2.6, t => (Math.abs(t - 0.36) < 0.09 || Math.abs(t - 0.76) < 0.09) ? stripeCream : scarfBlue, 1.0);
      const e2 = pts2[pts2.length - 1];
      for (let k = -1; k <= 1; k++) {
        const fs = Math.sin(ph - 2.8 + k * 0.4) * 0.9;
        chain([[e2[0] + k * 1.5, e2[1], e2[2] - 1.0], [e2[0] + k * 1.7 + fs, e2[1], e2[2] - 4.4]], 0.7, 0.5, stripeCream, 1.0);
      }
    }, true);

    // Classic red fedora hat perched on the upper-left peg (+Y side)
    const hatBob = Math.sin(ph) * 0.04;
    setRot(mul(Ry(-0.34 + hatBob), Rx(0.28)), [-1, 11.5, 49.5]);
    grp(() => {
      cyl(-1, 11.5, 47.0, 49.4, 11.4, 11.0, hatRed);
      cyl(-1, 11.5, 48.6, 56.0, 7.6, 6.4, hatRed, (x, y, z) => {
        if (z < 51.4) return (y > 16.5 && Math.abs(x + 1) < 2.2) ? brass : hatBand;
        return hatRed;
      });
      ell(-1, 11.5, 55.6, 6.4, 6.4, 2.5, hatRed);
    }, true);
    endRot();
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return furn_coat_rack_iso;
},
function(){
const app_electric_steamer_iso = (() => {
  // 電気蒸し器　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 54, K = 0.86;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.48) => {
    const b = hex(h), D = [46, 30, 56], L = [255, 252, 244];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), MIST = pack(hex("#f4f9ff")), MISTL = pack(hex("#8ea8c6"));

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat, zmin = -999) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zmin, r: Math.max(rx, ry, rz), mat, pat });
  const puff = (x, y, r) => {
    x = Math.round(x); y = Math.round(y);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r + 0.5) mist.push([x + i, y + j]);
    }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      if (oz + s * dz < p.zmin) return false;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const body = ramp("#e0e8f2", 0.42), teal = ramp("#3cb0a8", 0.48), glass = ramp("#a8d6ed", 0.36);
  const foot = ramp("#3f495c", 0.56), ledOn = flat("#ff9a42"), ledOff = flat("#d94c24");
  const broc = ramp("#5ab858", 0.46), bun = ramp("#f0dcb8", 0.30), carrot = ramp("#ed8438", 0.44);
  const haze = flat("#f2faff"), spec = flat("#ffffff"), dialRim = ramp("#8b9ab2", 0.48);

  function drawTier(z0, h, tierIdx, f, ph) {
    // Side ear handles firmly attached to outer rim at diagonal silhouette edges
    grp(() => {
      ell(-14.2, 14.2, z0 + h * 0.55, 2.8, 2.8, 2.0, body);
      ell(14.2, -14.2, z0 + h * 0.55, 2.8, 2.8, 2.0, body);
      // Translucent glass tray with veggies/buns + rising steam visible inside
      cyl(0, 0, z0, z0 + h, 18.6, 18.8, glass, (x, y, z) => {
        if (z > z0 + h - 2.0 || z < z0 + 1.5) return body;
        const a = Math.atan2(y, x);
        // Glossy vertical reflections
        if (a > 1.85 && a < 2.28) return spec;
        if (a > 0.25 && a < 0.45) return haze;
        // Swelling steam cloud inside tray
        const stShift = Math.sin(ph * 2 + a * 3 + tierIdx * 2.1 + z * 0.4);
        if (stShift > 0.55 && z > z0 + 2.5) return haze;
        // Hints of colorful steamed food inside each tier
        if (z < z0 + h - 3.6 && z > z0 + 2.0) {
          if (tierIdx === 0) {
            if (a > 0.7 && a < 1.55) return bun;
            if (a > 1.55 && a < 2.15) return broc;
            if (a > 0.1 && a < 0.65) return broc;
          } else {
            if (a > 0.85 && a < 1.7) return carrot;
            if (a > 0.15 && a < 0.8) return bun;
            if (a > 1.7 && a < 2.3) return bun;
          }
        }
        return glass;
      });
    }, true);
  }

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const rattle = (f % 12 === 0 || f % 12 === 6) ? 1.1 : 0;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 4 rubber feet
    for (const [dx, dy] of [[-12, 12], [12, -12], [12, 12], [-12, -12]]) {
      cyl(dx, dy, -2, 2.5, 3.0, 2.8, foot);
    }

    // White rounded base with teal trim collar
    grp(() => {
      cyl(0, 0, 1, 14.5, 20.6, 18.8, body, (x, y, z) => {
        if (z > 12.6) return teal;
        if (z < 2.4) return foot;
        return body;
      });
      // Rotary timer dial on left-front (+Y) face
      ell(-2, 19.6, 7.2, 3.6, 1.8, 3.6, dialRim, (x, y, z) => Math.abs(x + 2) < 0.8 && z > 6.8 ? foot : dialRim);
      // Glowing power LED on right-front (+X) face
      ell(19.6, -2, 7.2, 1.6, 2.0, 2.0, pulse > 0.5 ? ledOn : ledOff);
    }, true);

    // Two stacked transparent steam trays
    drawTier(14.5, 11.5, 0, f, ph);
    drawTier(26.0, 11.5, 1, f, ph);

    // Domed translucent lid + white knob handle (gentle rattle)
    grp(() => {
      cyl(0, 0, 37.3 + rattle, 39.2 + rattle, 19.2, 18.6, body);
      ell(0, 0, 38.5 + rattle, 18.5, 18.5, 7.5, glass, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (a > 1.7 && a < 2.45 && z > 40.5) return spec;
        if (z > 42.5 + rattle && Math.hypot(x, y) < 8) return haze;
        return glass;
      }, 38.5 + rattle);
      ell(0, 0, 45.8 + rattle, 5.2, 5.2, 2.8, body);
    }, true);

    // Rising billowing white steam plumes from top vents
    for (let i = 0; i < 3; i++) {
      const baseX = (i - 1) * 7.2;
      for (let k = 0; k < 5; k++) {
        const life = ((f / N) * 2 + i * 0.31 + k * 0.19) % 1;
        const z = 44 + life * 16.5;
        const drift = Math.sin(life * Math.PI * 2.5 - ph + i * 1.9) * (1.4 + life * 2.5);
        const s = scr(baseX + drift, -baseX * 0.4 + drift * 0.5, z);
        const r = life < 0.35 ? 2 : (life < 0.72 ? 3 : 1);
        puff(s[0], s[1], r);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [mx, my] of mist) {
      if (mx < 3 || my < 3 || mx > S - 4 || my > S - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (my + dy) * S + (mx + dx);
        if (!buf[j]) buf[j] = MISTL;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 2 && my >= 2 && mx < S - 2 && my < S - 2) buf[my * S + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_electric_steamer_iso;
},
function(){
const app_panel_heater_iso = (() => {
  // パネルヒーター　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 42, OY = 56, K = 1.00;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.44) => {
    const b = hex(h), D = [48, 36, 58], L = [255, 250, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));
  const heatCols = ["#f07420", "#ffaa38", "#ffdf78", "#fff3bd"].map(h => pack(hex(h)));
  const heatEdge = pack(hex("#dc8c4e"));

  let prims = [], heatPx = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const white = ramp("#dce4f0", 0.42), dark = ramp("#3c4658", 0.54), warmTint = ramp("#f5dbc0", 0.25);
  const slotHot = flat("#ff9a32"), slotMid = flat("#e05a1c"), slotDeep = flat("#7a2612"), slotTip = flat("#ffe48a");
  const ledOn = flat("#ffaa38"), ledOff = flat("#e05022");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // Two wide arched feet supporting the panel at x = -13 and x = +13
    for (const fx of [-12, 12]) {
      grp(() => {
        box(fx, 0, 2.2, 2.4, 9.2, 1.5, white);
        ell(fx, 9.2, 1.6, 2.4, 2.2, 1.6, dark);
        ell(fx, -9.2, 1.6, 2.4, 2.2, 1.6, dark);
      }, true);
    }

    // Thin sleek heater main panel body
    grp(() => {
      box(0, 0, 19.5, 20.5, 4.2, 16.0, white, (x, y, z) => {
        // Top exhaust vent slits
        if (z > 35.1) {
          if (Math.abs(x) < 17 && Math.abs(y) < 2.2) {
            const band = Math.floor((x + 20) / 3.0);
            if (band % 2 === 0) return glow > 0.5 ? slotHot : slotMid;
            return slotDeep;
          }
          return white;
        }
        // Left-front (+Y) face: warm upper glow & glowing horizontal heat slits
        if (y > 3.9) {
          if (Math.abs(x) < 16.5 && z > 20.2 && z < 32.2) {
            const rz = z - 20.2;
            const row = Math.floor(rz / 3.0);
            const loc = rz - row * 3.0;
            if (Math.abs(x) < 1.2 || Math.abs(x - 6.0) < 0.7 || Math.abs(x + 6.0) < 0.7) return white;
            if (loc > 0.8 && loc < 2.0) return row >= 2 && glow > 0.4 ? slotTip : (glow > 0.5 ? slotHot : slotMid);
            if (loc >= 2.0 && loc < 2.6) return slotDeep;
          }
          if (z > 14 && z < 20.2 && Math.abs(x) < 15.5) return warmTint;
          if (z > 7.0 && z < 8.4 && Math.abs(x) < 16) return dark;
          if (z > 9.6 && z < 11.4 && x > 11 && x < 14) return glow > 0.5 ? ledOn : ledOff;
          return white;
        }
        // Right-front (+X) thin control side panel
        if (x > 20.1) {
          if (Math.abs(y) < 1.6 && z > 13 && z < 15.5) return glow > 0.5 ? ledOn : ledOff;
          if (Math.hypot(y, z - 23.5) < 2.2) return dark;
          return white;
        }
        return white;
      });
      // Control knob protruding cleanly from right-front side
      ell(21.2, 0, 23.5, 1.4, 2.2, 2.2, dark);
    }, true);

    // 4 smooth rising orange-gold warm air waves from top exhaust vents
    for (let i = 0; i < 4; i++) {
      const bx = -13 + i * 8.6;
      for (let k = 0; k < 14; k++) {
        const life = k / 13;
        const z = 36.8 + life * 19.5;
        const wave = Math.sin(life * Math.PI * 2.6 - ph * 2 + i * 1.5) * (1.1 + life * 1.5);
        const s = scr(bx + wave, wave * 0.35, z);
        const ci = Math.min(3, Math.floor((1 - life * 0.65) * 3.6 + glow * 0.25));
        heatPx.push([s[0], s[1], heatCols[ci]]);
        if (life < 0.75) heatPx.push([s[0] + 1, s[1], heatCols[Math.min(3, ci)]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; heatPx = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [hx, hy] of heatPx) {
      if (hx < 3 || hy < 3 || hx > S - 4 || hy > S - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (hy + dy) * S + (hx + dx);
        if (!buf[j]) buf[j] = heatEdge;
      }
    }
    for (const [hx, hy, hc] of heatPx) {
      if (hx >= 2 && hy >= 2 && hx < S - 2 && hy < S - 2) buf[hy * S + hx] = hc;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_panel_heater_iso;
},
function(){
const app_fridge_two_door_iso = (() => {
  // 二ドア冷蔵庫　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 57, K = 0.92;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.45) => {
    const b = hex(h), D = [44, 52, 76], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), ICE = pack(hex("#9be0ff")), ICE_E = pack(hex("#4e92bf"));

  let prims = [], stars = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const body = ramp("#c8d9ea", 0.44), gap = ramp("#415268", 0.56), trim = ramp("#8fa4bd", 0.50);
  const foot = ramp("#333d4f", 0.55), sheenA = flat("#e6f4ff"), sheenB = flat("#ffffff");
  const heart = ramp("#e84852", 0.48), starM = ramp("#ffd244", 0.42);

  function build(f) {
    const sw = (f / N) * 86 - 38;

    // 4 dark leveling feet
    for (const [fx, fy] of [[-10, 10], [10, -10], [10, 10], [-10, -10]]) {
      cyl(fx, fy, -2.5, 1.5, 2.4, 2.2, foot);
    }

    // Main fridge cabinet + 2 distinct doors facing +Y (left-front)
    grp(() => {
      box(0, -1.0, 26.0, 13.5, 12.2, 24.5, body, (x, y, z) => {
        if (z > 19.6 && z < 21.8) return gap;
        return body;
      });
    }, true);

    // Lower door (+Y front)
    grp(() => {
      box(0, 12.0, 10.6, 13.4, 1.6, 9.0, body, (x, y, z) => {
        const d = (x + z * 0.55) - sw;
        if (y > 13.2 && d > 0 && d < 5.0) return d > 1.3 && d < 3.4 ? sheenB : sheenA;
        return body;
      });
      box(8.8, 14.3, 12.8, 1.1, 0.9, 5.2, trim);
    }, true);

    // Upper door (+Y front) with heart & star magnets
    grp(() => {
      box(0, 12.0, 36.2, 13.4, 1.6, 14.2, body, (x, y, z) => {
        if (y > 13.2) {
          // Heart magnet around (-5.2, z=39.5)
          const hx = (x + 5.2) / 3.2, hz = (z - 39.2) / 3.0;
          const hval = hx * hx + Math.pow(hz - Math.sqrt(Math.abs(hx)) * 0.65, 2);
          if (hval < 0.72) return heart;
          // Star magnet around (2.0, z=31.0)
          const sx = x - 1.8, sz = z - 31.2;
          const sr = Math.hypot(sx, sz), sa = Math.atan2(sz, sx);
          if (sr < 2.2 + Math.cos(sa * 5 + Math.PI * 0.5) * 1.15) return starM;
          // Diagonal cold sheen sweep
          const d = (x + z * 0.55) - sw;
          if (d > 0 && d < 5.5) return d > 1.4 && d < 3.6 ? sheenB : sheenA;
        }
        return body;
      });
      box(8.8, 14.3, 33.0, 1.1, 0.9, 6.2, trim);
    }, true);

    // Twinkling cold frost stars around fridge
    const seq = [
      { off: 4, p: scr(-17, 13, 42), mx: 3 },
      { off: 26, p: scr(17, -10, 26), mx: 3 },
      { off: 16, p: scr(-10, 18, 16), mx: 2 }
    ];
    for (const st of seq) {
      const t = (f + st.off) % N;
      if (t < 10) {
        const r = [0, 1, 2, st.mx, st.mx, 2, 2, 1, 0, 0][t];
        if (r > 0) stars.push([st.p[0], st.p[1], r]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; stars = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [cx, cy, r] of stars) {
      if (cx < 5 || cy < 5 || cx > S - 6 || cy > S - 6) continue;
      for (let k = -r; k <= r; k++) {
        buf[cy * S + cx + k] = Math.abs(k) === r ? ICE : WHT;
        buf[(cy + k) * S + cx] = Math.abs(k) === r ? ICE : WHT;
      }
      if (r >= 2) {
        buf[(cy - 1) * S + cx - 1] = ICE_E;
        buf[(cy + 1) * S + cx + 1] = ICE_E;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_fridge_two_door_iso;
},
function(){
const app_washing_machine_iso = (() => {
  // ドラム式洗濯機　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 55, K = 0.94;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.46) => {
    const b = hex(h), D = [44, 34, 58], L = [255, 252, 246];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const setRot = (M, p, v = [0, 0, 0]) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      if (Math.abs(A) < 1e-6) return false;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const white = ramp("#dce5f2", 0.44), bezel = ramp("#8a9cb4", 0.50), foot = ramp("#333c4f", 0.56);
  const gap = ramp("#56667c", 0.52), deepWater = ramp("#245280", 0.44), water = ramp("#4a9ed4", 0.36);
  const foam = flat("#f2faff"), glassArc = flat("#ffffff");
  const coral = ramp("#e8524a", 0.42), yellow = ramp("#f5c838", 0.36), mint = ramp("#40c49a", 0.42);
  const ledG = flat("#56e4be"), ledD = flat("#2c8e7a"), ledB = flat("#6db8ff");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const jx = (f % 12 === 2) ? 0.55 : (f % 12 === 8 ? -0.55 : 0);
    const jz = (f % 6 === 0 || f % 6 === 3) ? 0.45 : 0;

    // 4 leveling feet stay firmly planted
    for (const [fx, fy] of [[-12, 12], [12, -12], [12, 12], [-12, -12]]) {
      cyl(fx, fy, -2.5, 1.5, 2.8, 2.5, foot);
    }

    // Main cabinet with subtle spin-cycle jiggle
    grp(() => {
      box(jx, 0, 21.0 + jz, 15.8, 15.0, 19.6, white, (x, y, z) => {
        if (y > 14.6) {
          // Control panel dividing groove
          if (z > 30.8 + jz && z < 32.0 + jz) return gap;
          // Detergent drawer slot on left
          if (x < -6.2 + jx && x > -13.0 + jx && z > 33.8 + jz && z < 37.8 + jz) {
            return Math.abs(z - (35.8 + jz)) < 0.7 ? gap : white;
          }
          // Status LEDs on right
          if (Math.hypot(x - (8.4 + jx), z - (35.8 + jz)) < 1.3) return (f % 18) < 9 ? ledG : ledD;
          if (Math.hypot(x - (11.8 + jx), z - (35.8 + jz)) < 1.3) return ledB;
          // Bottom kick-panel seam
          if (z > 4.2 + jz && z < 5.2 + jz && Math.abs(x - jx) < 13.5) return gap;
        }
        if (z > 40.1 + jz && Math.max(Math.abs(x - jx), Math.abs(y)) > 14.0) return gap;
        return white;
      });
      // Center program dial on upper control bar
      ell(jx, 15.6, 35.6 + jz, 2.9, 1.6, 2.9, bezel, (x, y, z) => Math.abs(x - jx) < 0.6 && z > 35.8 + jz ? foot : bezel);
    }, true);

    // Protruding round chrome porthole door facing +Y (left-front)
    setRot(Rx(-Math.PI * 0.5), [jx, 15.0, 18.0 + jz]);
    grp(() => {
      cyl(jx, 15.0, 15.2 + jz, 19.8 + jz, 11.4, 11.2, bezel, (x, y, z) => {
        // Inside circular glass face at top cap
        const u = x - jx, v = y - 15.0, r = Math.hypot(u, v);
        if (z > 19.4 + jz && r < 8.4) {
          // Curved glass reflection arcs
          if (r > 5.8 && r < 7.2 && u < -1.2 && v > 1.0) return glassArc;
          // Tumbling white bubbles
          for (let i = 0; i < 6; i++) {
            const ba = ph * 1.0 + i * 1.05;
            const br = 2.6 + (i % 3) * 1.8;
            if (Math.hypot(u - Math.cos(ba) * br, v - Math.sin(ba) * br) < (i % 2 === 0 ? 1.8 : 1.3)) return foam;
          }
          // 3 colorful rotating garments inside drum
          const clothes = [
            { ang: ph, rr: 4.1, rad: 3.1, m: coral },
            { ang: ph + 2.09, rr: 4.2, rad: 2.9, m: yellow },
            { ang: ph + 4.18, rr: 4.0, rad: 2.9, m: mint }
          ];
          for (const cl of clothes) {
            if (Math.hypot(u - Math.cos(cl.ang) * cl.rr, v - Math.sin(cl.ang) * cl.rr) < cl.rad) return cl.m;
          }
          // Swirling blue water level
          const swirl = Math.sin(Math.atan2(v, u) * 3 - ph * 2 + r * 0.35) * 0.9;
          return (v - Math.sin(u * 0.3 + ph * 2) * 0.8 + swirl > 1.8) ? deepWater : water;
        }
        return bezel;
      });
    }, true);
    endRot();

    // Door hinge & chrome latch handle on +Y rim
    ell(jx - 11.0, 17.4, 18.0 + jz, 1.6, 1.2, 2.8, foot);
    ell(jx + 10.6, 17.6, 18.0 + jz, 1.6, 1.2, 2.8, bezel);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_washing_machine_iso;
},
function(){
const app_humidifier_mist_iso = (() => {
  // 超音波加湿器　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 56, K = 1.06;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.44) => {
    const b = hex(h), D = [46, 40, 68], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), MIST = pack(hex("#f4faff")), MISTL = pack(hex("#8ea8c9"));

  let prims = [], puffs = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const puff = (x, y, r) => {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r + 0.6) puffs.push([x + i, y + j]);
    }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const white = ramp("#dce6f2", 0.42), ledHi = flat("#7ce4ff"), ledMid = flat("#3a9aff"), ledLo = flat("#2468d8");
  const water = ramp("#4ca8df", 0.40), gaugeBg = flat("#d2e6f6"), nozzle = ramp("#889bb8", 0.48), vent = flat("#34445c");
  const spec = flat("#ffffff");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Bulbous teardrop body + lower base foot + glowing blue LED band + water level gauge
    grp(() => {
      cyl(0, 0, -2, 3.2, 16.5, 18.2, white);
      ell(0, 0, 12.2, 19.6, 19.6, 15.6, white, (x, y, z) => {
        // Glowing blue LED waist band
        if (z > 10.6 && z < 13.0) {
          return pulse > 0.62 ? ledHi : (pulse > 0.25 ? ledMid : ledLo);
        }
        // Water level indicator strip on left-front (+Y) lower curve
        const a = Math.atan2(y, x);
        if (a > 0.58 && a < 1.00 && z > 3.2 && z < 9.2) {
          const wave = Math.sin((a - 0.79) * 14 + ph * 2) * 0.5;
          return z > 6.8 + wave ? gaugeBg : water;
        }
        // Glossy curved left highlight
        if (a > 1.75 && a < 2.25 && z > 13.6 && z < 23.0) return spec;
        return white;
      });
      // Tapered chimney nozzle
      cyl(0, 0, 23.0, 32.8, 9.2, 4.8, white, (x, y, z) => {
        if (z > 32.3) return Math.hypot(x, y) < 2.9 ? vent : nozzle;
        if (z > 31.0) return nozzle;
        return white;
      });
      // Small glowing blue touch power button on front-left (+Y/+X seam)
      ell(12.2, 12.2, 8.2, 2.0, 2.0, 2.0, pulse > 0.5 ? ledHi : ledMid);
    }, true);

    // Billowing white ultrasonic mist puffs rising gracefully from top nozzle
    for (let i = 0; i < 6; i++) {
      const life = ((f / N) + i / 6) % 1;
      const z = 34 + life * 21;
      const sway = (i % 2 === 0 ? -1 : 1) * life * 4.4 + Math.sin(life * Math.PI * 2.6 + i) * 1.8;
      const s = scr(sway * 0.8, -sway * 0.5, z);
      const r = life < 0.3 ? 2.5 + life * 5.0 : (life < 0.72 ? 4 : Math.max(1.5, 4 * (1 - (life - 0.72) / 0.3)));
      puff(s[0], s[1], r);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; puffs = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [mx, my] of puffs) {
      if (mx < 3 || my < 3 || mx > S - 4 || my > S - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (my + dy) * S + (mx + dx);
        if (!buf[j]) buf[j] = MISTL;
      }
    }
    for (const [mx, my] of puffs) {
      if (mx >= 2 && my >= 2 && mx < S - 2 && my < S - 2) buf[my * S + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_humidifier_mist_iso;
},
function(){
const app_toaster_pop_iso = (() => {
  // ポップアップトースター　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 55, K = 0.98;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.46) => {
    const b = hex(h), D = [52, 26, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#fff8c8")), POP = pack(hex("#ffcf48"));

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const cream = ramp("#ead8b2", 0.44), chrome = ramp("#a8b8ce", 0.48), foot = ramp("#333a4c", 0.56);
  const slotDark = flat("#301d19"), crust = ramp("#8a4620", 0.48), crumb = ramp("#f0b85a", 0.36);
  const crumbDot = ramp("#d28b30", 0.40), butter = ramp("#ffdf58", 0.30);
  const knobRed = ramp("#e04e42", 0.46), ledHot = flat("#ff7a44"), ledDim = flat("#b24834");

  function drawToast(cy, topZ, withButter) {
    grp(() => {
      box(0, cy, topZ - 9.0, 9.6, 2.0, 8.8, crumb, (x, y, z) => {
        if (Math.abs(x) > 8.1 || z > topZ - 1.6) return crust;
        const pore = ((Math.round(x * 3 + z * 5) % 13) === 0);
        return pore ? crumbDot : crumb;
      });
      // Rounded puffy bread crown across top
      ell(-4.5, cy, topZ - 1.6, 5.4, 2.1, 3.0, crust, (x, y, z) => Math.abs(y - cy) < 1.5 && z < topZ + 0.1 && x > -8.3 ? crumb : crust);
      ell(4.5, cy, topZ - 1.6, 5.4, 2.1, 3.0, crust, (x, y, z) => Math.abs(y - cy) < 1.5 && z < topZ + 0.1 && x < 8.3 ? crumb : crust);
      if (withButter) {
        box(-1.0, cy + 2.2, topZ - 3.5, 3.0, 1.0, 2.0, butter);
      }
    }, true);
  }

  function build(f) {
    let lift;
    if (f < 8) lift = -f * 0.7;
    else if (f < 12) lift = -5.6;
    else if (f < 16) lift = -5.6 + ((f - 12) / 4) * 18.2;
    else if (f < 21) lift = 12.6 - Math.sin(((f - 16) / 5) * Math.PI) * 3.2;
    else if (f < 30) lift = 9.0 + Math.sin(((f - 21) / 9) * Math.PI) * 1.4;
    else lift = 9.0 * (1 - (f - 30) / 6);

    const squash = (f >= 8 && f < 12) ? -0.9 : (f >= 13 && f < 16 ? 0.7 : 0);
    const bodyTop = 21.0 + squash;

    // 4 rubber feet
    for (const [fx, fy] of [[-12, 9], [12, -9], [12, 9], [-12, -9]]) {
      cyl(fx, fy, -2.5, 1.4, 2.6, 2.4, foot);
    }

    // Back toast slice & front toast slice (with butter pat visible on front) emerging from slots
    drawToast(-4.6, bodyTop + 14.5 + lift, false);
    drawToast(4.6, bodyTop + 12.2 + lift, true);

    // Cream rounded retro body + shiny chrome skirt + top dual slots
    grp(() => {
      box(0, 0, 2.2, 16.0, 12.2, 2.2, chrome);
      box(0, 0, 12.2 + squash * 0.5, 15.8, 12.0, 8.6 + squash * 0.5, cream, (x, y, z) => {
        if (z > bodyTop - 0.5) {
          if (Math.abs(x) < 12.6 && (Math.abs(y - 4.6) < 2.2 || Math.abs(y + 4.6) < 2.2)) return slotDark;
          if (Math.abs(x) < 13.8 && (Math.abs(y - 4.6) < 3.0 || Math.abs(y + 4.6) < 3.0)) return chrome;
        }
        // Right-front (+X) vertical lever guide slot
        if (x > 15.4 && Math.abs(y) < 1.2 && z > 6.5 && z < 17.5) return slotDark;
        // Left-front (+Y) indicator LED
        if (y > 11.6 && Math.hypot(x - 9.2, z - 8.2) < 1.4) return (f >= 6 && f <= 13) ? ledHot : ledDim;
        return cream;
      });
      // Rounded top edge fillet
      ell(-13.8, 0, bodyTop - 2.0, 2.6, 11.6, 2.8, cream);
      ell(13.8, 0, bodyTop - 2.0, 2.6, 11.6, 2.8, cream);
      // Browning dial on left-front (+Y) face
      ell(-7.8, 12.4, 8.4, 3.0, 1.4, 3.0, chrome, (x, y, z) => Math.abs(x + 7.8) < 0.7 && z > 8.6 ? foot : chrome);
    }, true);

    // Chrome sliding lever with red tip on right-front (+X) face
    const leverZ = 13.0 + Math.max(-5.5, Math.min(3.5, lift * 0.52));
    grp(() => {
      box(17.8, 0, leverZ, 2.2, 2.0, 0.9, chrome);
      ell(20.2, 0, leverZ, 1.5, 2.6, 1.4, knobRed);
    }, true);

    // Joyful golden pop sparkles when toast springs upward
    if (f >= 14 && f <= 20) {
      const p1 = scr(-14, -10, bodyTop + 26);
      const p2 = scr(14, -10, bodyTop + 25);
      sparks.push([p1[0], p1[1], f <= 17 ? 2 : 1]);
      sparks.push([p2[0], p2[1], f <= 17 ? 2 : 1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [x, y, r] of sparks) {
      if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
      buf[y * S + x] = WHT;
      for (let k = 1; k <= r; k++) {
        const v = k === r ? POP : WHT;
        buf[y * S + x - k] = v; buf[y * S + x + k] = v;
        buf[(y - k) * S + x] = v; buf[(y + k) * S + x] = v;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_toaster_pop_iso;
},
function(){
const app_hair_dryer_iso = (() => {
  // ヘアドライヤー　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 39, OY = 48, K = 1.02;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.46) => {
    const b = hex(h), D = [38, 36, 62], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));
  const windA = pack(hex("#e8f8ff")), windB = pack(hex("#fff3d6")), windE = pack(hex("#6fb4d8"));

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], gusts = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const setRot = (M, p) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const rod = (a, b, r0, r1, mat, step = 1.2) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const n = Math.max(2, Math.ceil(Math.hypot(dx, dy, dz) / step));
    grp(() => {
      for (let i = 0; i <= n; i++) {
        const u = i / n, r = r0 + (r1 - r0) * u;
        ell(a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, r, r, r, mat);
      }
    }, true);
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      if (Math.abs(A) < 1e-6) return false;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sky = ramp("#72b7e6", 0.48), slate = ramp("#526078", 0.54), redSw = ramp("#e04a52", 0.48);
  const coilHot = flat("#ffbd54"), coilWarm = flat("#e86c28"), spec = flat("#dff4ff");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const hum = (f % 4 === 0) ? 0.8 : 0;

    // Cord stub at handle bottom
    rod([-14, 0, -10 + hum], [-20, -2, -16 + hum], 1.7, 1.4, slate, 1.2);

    // Ergonomic angled sky-blue handle + red power toggle switch
    rod([-8.5, 0, 12 + hum], [-13.5, 0, -9.5 + hum], 5.4, 4.5, sky, 1.3);
    ell(-9.8, 4.8, 3.8 + hum, 1.9, 1.5, 3.0, redSw);

    // Tapered horizontal sky-blue barrel along +X (rear intake cap -> front concentrator nozzle)
    setRot(Ry(Math.PI * 0.5), [0, 0, 17 + hum]);
    grp(() => {
      // Rear dark slate intake dome cap
      ell(0, 0, 17 - 19.5 + hum, 8.8, 8.8, 4.2, slate);
      // Tapered barrel cylinder
      cyl(0, 0, 17 - 18.5 + hum, 17 + 5.0 + hum, 9.2, 6.2, sky, (x, y, z) => {
        if (y > 2.2 && x < -2.2) return spec;
        return sky;
      });
      // Concentrator dark slate nozzle + glowing warm heating coil inside opening
      cyl(0, 0, 17 + 5.0 + hum, 17 + 12.2 + hum, 6.6, 5.2, slate, (x, y, z) => {
        if (z > 17 + 11.7 + hum && Math.hypot(x, y) < 3.6) {
          return Math.sin(ph * 3 + x * 0.8) > 0 ? coilHot : coilWarm;
        }
        return slate;
      });
    }, true);
    endRot();

    // 3 sleek separated wind wave ribbons blowing out along +X
    for (let i = 0; i < 3; i++) {
      const life = ((f / N) * 2 + i * 0.33) % 1;
      const zBase = 17 + (i - 1) * 5.8 + hum;
      for (let k = 0; k < 12; k++) {
        const u = k / 11;
        const wx = 14.5 + life * 4.2 + u * 12.0;
        const wy = Math.sin(u * 3.2 - ph * 2 + i * 1.6) * (0.9 + u * 1.1);
        const s = scr(wx, wy, zBase);
        const c = i === 1 ? windB : windA;
        gusts.push([s[0], s[1], c]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; gusts = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [gx, gy] of gusts) {
      if (gx < 3 || gy < 3 || gx > S - 4 || gy > S - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (gy + dy) * S + (gx + dx);
        if (!buf[j]) buf[j] = windE;
      }
    }
    for (const [gx, gy, gc] of gusts) {
      if (gx >= 2 && gy >= 2 && gx < S - 2 && gy < S - 2) buf[gy * S + gx] = gc;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_hair_dryer_iso;
},
function(){
const app_desk_fan_iso = (() => {
  // 卓上扇風機　12fps・24コマ（アイソメトリック立体）
  const S = 80, N = 24, OX = 39, OY = 56, K = 1.02;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  const hex = h => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.48) => {
    const b = hex(h), D = [28, 52, 54], L = [235, 255, 248];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), breezeC = pack(hex("#eafcff")), breezeE = pack(hex("#5298a6"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };

  let prims = [], breezes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const setRot = (M, p) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      if (Math.abs(A) < 1e-6) return false;
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const mint = ramp("#54b69e", 0.48), blade = ramp("#7cd4c6", 0.42), wire = ramp("#c2dce0", 0.44);
  const cageDark = flat("#1e4444"), btnR = flat("#e85852"), btnY = flat("#f4dc76"), btnW = flat("#f4f8fc");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const spin = (f / 8) * (Math.PI * 2 / 3);

    // Circular stepped mint base + 3 retro push buttons + tilted neck
    grp(() => {
      cyl(0, -1, -2, 6.2, 16.0, 12.6, mint);
      ell(-5.5, 9.2, 4.8, 1.8, 1.8, 1.3, btnR);
      ell(0.0, 10.6, 4.8, 1.8, 1.8, 1.3, btnY);
      ell(5.5, 9.2, 4.8, 1.8, 1.8, 1.3, btnW);
      cyl(0, -3.5, 5.2, 16.5, 4.6, 3.8, mint);
    }, true);

    // Fan head tilted slightly upward facing left-front (+Y)
    setRot(Rx(-Math.PI * 0.5 + 0.16), [0, -1, 29]);
    grp(() => {
      // Rear motor housing bullet dome
      cyl(0, -1, 29 - 14.5, 29 - 2.0, 6.2, 8.8, mint);
      // Outer cylindrical mint guard drum housing spinning blades & wire cage on front cap
      cyl(0, -1, 29 - 2.5, 29 + 6.5, 19.2, 18.8, mint, (x, y, z) => {
        if (z < 29 + 6.0) return mint;
        const u = x, v = y + 1, r = Math.hypot(u, v);
        // Mint outer ring rim
        if (r > 16.0) return mint;
        // Central hub cap + chrome boss
        if (r < 2.2) return wire;
        if (r < 4.4) return mint;
        // Wire guard rings & 8 radial spokes sitting in front of blades
        const isRing = Math.abs(r - 11.4) < 0.72 || Math.abs(r - 6.6) < 0.62;
        const isSpoke = Math.abs(u) < 0.65 || Math.abs(v) < 0.65 || Math.abs(Math.abs(u) - Math.abs(v)) < 0.72;
        if (isRing || isSpoke) return wire;
        // 3 spinning curved mint/aqua blades
        const a = Math.atan2(v, u);
        for (let b = 0; b < 3; b++) {
          let da = a - (spin + b * 2.094 + r * 0.045);
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          const span = 0.64 * Math.sin(Math.min(1, r / 15.8) * Math.PI * 0.8);
          if (Math.abs(da) < span) return blade;
        }
        return cageDark;
      });
    }, true);
    endRot();

    // 3 smooth breezy wind ribbons blowing forward-left from fan face
    for (let i = 0; i < 3; i++) {
      const life = ((f / N) * 2 + i * 0.33) % 1;
      const z0 = 20 + i * 9;
      for (let k = 0; k < 10; k++) {
        const u = k / 9;
        const wy = 9.5 + life * 3.5 + u * 10.0;
        const wx = -8 + i * 8 + Math.sin(u * 3.4 - ph * 2 + i * 1.5) * 1.2;
        const s = scr(wx, wy, z0);
        breezes.push([s[0], s[1]]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; breezes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const [bx, by] of breezes) {
      if (bx < 3 || by < 3 || bx > S - 4 || by > S - 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (by + dy) * S + (bx + dx);
        if (!buf[j]) buf[j] = breezeE;
      }
    }
    for (const [bx, by] of breezes) {
      if (bx >= 2 && by >= 2 && bx < S - 2 && by < S - 2) buf[by * S + bx] = breezeC;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return app_desk_fan_iso;
}
]);
