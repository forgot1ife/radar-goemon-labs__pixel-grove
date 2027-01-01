window.pixelBatch("8991-iso",[
function(){
const daily_umbrella_red_iso = (() => {
  // 赤いビニール傘　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 49, K = 0.94;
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
  const ramp = (h, dk = 0.50) => {
    const b = hex(h), D = [48, 12, 34], L = [255, 240, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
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
  const setRot = (M, p) => {
    curM = M;
    curT = [
      p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
      p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
      p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
    ];
  };
  const endRot = () => { curM = null; curT = null; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  const dome = (cx, cy, cz, rx, ry, rz, rimZ, mat, pat) => add(3, { c: [cx, cy, cz], e: [rx, ry, rz], rz: rimZ, r: Math.max(rx, ry, rz), mat, pat });
  const chain = (pts, r, mat, step = 1.1) => {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hback = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hback = false;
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Hollow scalloped umbrella dome (outer top + inner underside)
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sOut = (-B + sq) / A, sIn = (-B - sq) / A;
      const zOut = oz + sOut * dz;
      const aOut = Math.atan2(oy + sOut * dy - c[1], ox + sOut * dx - c[0]);
      const limOut = p.rz + Math.abs(Math.sin(aOut * 4)) * 2.2;
      if (zOut >= limOut) {
        s = sOut; hback = false;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      } else {
        const zIn = oz + sIn * dz;
        const aIn = Math.atan2(oy + sIn * dy - c[1], ox + sIn * dx - c[0]);
        const limIn = p.rz + Math.abs(Math.sin(aIn * 4)) * 2.2;
        if (zIn < limIn) return false;
        s = sIn; hback = true;
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = -nx / l; hny = -ny / l; hnz = -nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const red = ramp("#e03038", 0.50), rib = ramp("#7a1426", 0.54), under = ramp("#741828", 0.56);
  const shaft = ramp("#5f5a72", 0.54), handle = ramp("#b46e36", 0.48), drop = ramp("#7cd0ff", 0.36);
  const shine = flat("#ffbcb2"), glint = flat("#fff4f0");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const tiltX = Math.sin(ph) * 0.08 - 0.14;
    const tiltY = Math.cos(ph) * 0.04 + 0.10;

    setRot(mul(Ry(tiltY), Rx(tiltX)), [0, 0, 8]);

    // Central steel shaft + top pointed ferrule
    cyl(0, 0, -14, 18, 1.4, 1.4, shaft);
    cyl(0, 0, 21.5, 29.0, 1.7, 0.8, shaft);

    // Warm wooden curved J-hook handle
    const hpts = [[0, 0, -13.5], [0, 0, -17.5]];
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      hpts.push([Math.cos(Math.PI - a) * 4.5 + 4.5, 0, -17.5 - Math.sin(a) * 4.8]);
    }
    chain(hpts, 2.0, handle, 1.1);

    // Hollow 8-panel scalloped crimson vinyl canopy
    grp(() => {
      dome(0, 0, 6.2, 24.5, 24.5, 16.5, 6.0, red, (x, y, z, back) => {
        if (back) return under;
        const r = Math.hypot(x, y), a = Math.atan2(y, x);
        // 8 radial rib seams
        const sec = ((a + Math.PI) / (Math.PI * 2)) * 8;
        const frac = sec - Math.floor(sec);
        if ((frac < 0.06 || frac > 0.94) && r > 2.0) return rib;
        // Sleek curved vinyl reflection streak along upper-left panel
        if (a > 1.66 && a < 2.18 && z > 11.2 && z < 20.6) {
          const band = Math.abs(a - 1.92);
          if (band < 0.08 && z > 13.8 && z < 19.6) return glint;
          if (band < 0.16 && z > 12.0 && z < 20.2) return shine;
        }
        return red;
      });
    }, true);

    // 3 sparkling raindrops rolling down canopy surface
    const drops = [
      { ang: 1.95, ph0: 0.0 },
      { ang: 0.45, ph0: 0.35 },
      { ang: 1.25, ph0: 0.68 }
    ];
    for (const d of drops) {
      const life = ((f / N) + d.ph0) % 1;
      if (life < 0.68) {
        const s = life / 0.68;
        const r = 6.0 + s * 18.8;
        const z = 6.2 + Math.sqrt(Math.max(0.05, 1 - (r / 24.5) * (r / 24.5))) * 16.5 + 1.6;
        ell(Math.cos(d.ang) * r, Math.sin(d.ang) * r, z, 1.8, 1.8, 2.0, drop);
      } else {
        const s = (life - 0.68) / 0.32;
        const r = 25.0;
        const z = 7.2 - s * 22;
        if (z > -20) ell(Math.cos(d.ang) * r, Math.sin(d.ang) * r, z, 1.4, 1.4, 2.2, drop);
      }
    }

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
          const r = p.pat ? p.pat(hlx, hly, hlz, hback) : p.mat;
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
return daily_umbrella_red_iso;
},
function(){
const daily_lint_roller_iso = (() => {
  // コロコロクリーナー　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 42, K = 0.94;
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
    const b = hex(h), D = [36, 26, 56], L = [255, 252, 244];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), GOLD = pack(hex("#ffe466"));

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
  const ell = (cx, cy, cz, rx, ry, rz, mat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  const chain = (pts, r0, r1, mat, step = 1.1) => {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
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

  const white = ramp("#dce6f2", 0.44), chrome = ramp("#9fb2c9", 0.48), blue = ramp("#3a7ce0", 0.48);
  const seam = ramp("#1d4696", 0.50), core = ramp("#c89866", 0.48), hole = flat("#251728");
  const grip = ramp("#bccbe0", 0.46), collar = ramp("#56a2ea", 0.44);

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const rock = Math.sin(ph) * 0.08;
    const spin = ph * 2.0;

    setRot(mul(Rz(rock * 0.6), Ry(rock)), [0, 0, 0]);

    // Ergonomic white handle angling toward lower-left
    chain([[-17, 17, -14], [-8, 8, -5], [-1, 1, 1.5]], 4.0, 3.6, t => {
      if (t > 0.85) return collar;
      if (t > 0.2 && t < 0.7 && Math.sin(t * 28) > 0.7) return grip;
      return white;
    }, 1.2);
    ell(-17.8, 17.8, -14.6, 1.6, 1.6, 1.6, hole);

    // Chrome L-shaped wire axle connecting handle to right side of blue roller
    chain([[0, 0, 2.5], [10.5, 4.5, 7.5], [14.5, -2.5, 11.2], [11.2, -5.8, 11.8]], 1.8, 1.8, chrome, 1.2);

    // Wide royal-blue adhesive tape cylinder spinning smoothly around its axis
    setRot(mul(Rz(rock * 0.6), Ry(Math.PI * 0.5)), [0, 0, 11.8]);
    grp(() => {
      cyl(0, -5.8, -1.0, 23.0, 9.8, 9.8, blue, (x, y, z) => {
        if (z > 22.6 || z < -0.6) {
          const r = Math.hypot(x, y + 5.8);
          if (r < 2.3) return hole;
          if (r < 5.0) return core;
          return blue;
        }
        const a = Math.atan2(y + 5.8, x) + spin;
        const stripe = Math.abs(Math.sin(a + z * 0.08));
        if (stripe < 0.13) return seam;
        if (stripe < 0.19 && Math.sin(a + z * 0.08) > 0) return collar;
        if (Math.abs(Math.sin(a - 1.2)) > 0.94 && z > 1.5 && z < 20.5) return grip;
        return blue;
      });
      ell(0, -5.8, 23.5, 2.4, 2.4, 1.6, chrome);
    }, true);
    endRot();

    // Twinkling gold & white sparkles around sticky tape roller
    const seq = [
      { off: 3, p: scr(16, -12, 22), mx: 3 },
      { off: 20, p: scr(-16, -6, 16), mx: 2 },
      { off: 11, p: scr(16, 4, 4), mx: 2 }
    ];
    for (const st of seq) {
      const t = (f + st.off) % N;
      if (t < 10) {
        const r = [0, 1, 2, st.mx, st.mx, 2, 1, 1, 0, 0][t];
        if (r > 0) sparks.push([st.p[0], st.p[1], r]);
      }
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
    for (const [cx, cy, r] of sparks) {
      if (cx < 4 || cy < 4 || cx > S - 5 || cy > S - 5) continue;
      for (let k = -r; k <= r; k++) {
        buf[cy * S + cx + k] = Math.abs(k) === r ? GOLD : WHT;
        buf[(cy + k) * S + cx] = Math.abs(k) === r ? GOLD : WHT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_lint_roller_iso;
},
function(){
const daily_dish_soap_iso = (() => {
  // 食器用洗剤　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 59, K = 1.04;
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
    const b = hex(h), D = [22, 46, 44], L = [242, 255, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));
  const bubE = pack(hex("#4e8ca8")), bubP = pack(hex("#ffafe0")), bubC = pack(hex("#82ecff"));
  const bubY = pack(hex("#fff29e")), bubF = pack(hex("#eafaff")), WHT = pack(hex("#ffffff"));

  let prims = [], bubs = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  const chain = (pts, r0, r1, mat, step = 1.0) => {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
        for (let j = 0; j <= n; j++) {
          const u = j / n, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    }, true);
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

  const soap = ramp("#38b85a", 0.46), glass = ramp("#a8ebbc", 0.34), white = ramp("#dce6f2", 0.42);
  const dropM = flat("#f4fff6"), bubDot = flat("#d8ffbe"), spec = flat("#ffffff"), collar = ramp("#c0d0e4", 0.46);

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const press = (f >= 20 && f <= 25) ? Math.sin(((f - 20) / 5) * Math.PI) * 2.2 : 0;

    // Sculpted transparent emerald dish soap bottle
    const bodyPat = (x, y, z) => {
      const a = Math.atan2(y, x);
      const men = 25.0 + Math.sin(x * 0.25 + ph * 2) * 0.9;
      // Glossy vertical glass specular
      if (a > 1.72 && a < 2.08 && z > 3 && z < 28) return spec;
      if (z > men) return glass;
      if (Math.abs(z - men) < 0.85) return bubDot;
      // Clean white droplet icon facing left-front (+Y)
      if (a > 0.65 && a < 1.45 && z > 8.2 && z < 19.2) {
        const u = (a - 1.05) * 10.6, v = z - 13.4;
        const hw = v > 0 ? Math.max(0.2, 4.1 * (1 - v / 5.4)) : 4.1 * Math.sqrt(Math.max(0, 1 - (v / 4.8) * (v / 4.8)));
        if (Math.abs(u) < hw) return dropM;
      }
      // Subtle rising tiny bubbles inside liquid
      for (let i = 0; i < 4; i++) {
        const bz = 4 + ((f * 0.55 + i * 5.2) % 19);
        const ba = 0.2 + ((i * 0.63 + Math.sin(ph + i) * 0.12) % 2.1);
        if (Math.abs(z - bz) < 0.9 && Math.abs(a - ba) < 0.10) return bubDot;
      }
      return soap;
    };

    grp(() => {
      cyl(0, 0, -2, 2.5, 11.6, 12.8, soap);
      cyl(0, 0, 2.0, 15.0, 12.8, 11.6, soap, bodyPat);
      cyl(0, 0, 14.5, 25.5, 11.6, 12.6, soap, bodyPat);
      ell(0, 0, 25.5, 12.6, 12.6, 8.6, glass, bodyPat);
    }, true);

    // White ribbed screw collar & pumping dispenser nozzle
    grp(() => {
      cyl(0, 0, 32.5, 39.0, 5.4, 5.2, white, (x, y, z) => (Math.floor(Math.atan2(y, x) * 6) % 2 === 0) ? white : collar);
      cyl(0, 0, 38.8, 45.2 - press, 2.3, 2.3, white);
      chain([[-3, 0, 45.6 - press], [10.5, 2.0, 44.2 - press], [14.0, 2.6, 41.2 - press]], 2.2, 1.4, white, 1.1);
    }, true);

    // 4 floating iridescent soap bubbles drifting upward & popping
    const specs = [
      { x: -16, y: 8, z0: 14, ph0: 0.0, r: 4 },
      { x: 16, y: -6, z0: 20, ph0: 0.25, r: 4 },
      { x: -13, y: -6, z0: 32, ph0: 0.52, r: 3 },
      { x: 15, y: 8, z0: 6, ph0: 0.72, r: 3 }
    ];
    for (const b of specs) {
      const life = ((f / N) + b.ph0) % 1;
      const s = scr(b.x + Math.sin(life * Math.PI * 2 + b.ph0 * 6) * 2.0, b.y, b.z0 + life * 16);
      bubs.push([s[0], s[1], b.r, life]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; bubs = []; nid = 0; gid = 0; strong = false;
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
    for (const [bx, by, rMax, life] of bubs) {
      if (bx < 7 || by < 7 || bx > S - 8 || by > S - 8) continue;
      if (life < 0.82) {
        const r = Math.max(2, Math.round(rMax * (0.55 + Math.sin(life / 0.82 * Math.PI) * 0.45)));
        for (let dy = -r - 1; dy <= r + 1; dy++) {
          for (let dx = -r - 1; dx <= r + 1; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r + 0.8) continue;
            const j = (by + dy) * S + (bx + dx);
            if (d > r - 0.1) buf[j] = bubE;
            else if (d > r - 1.1) buf[j] = (dx > 0 && dy > 0) ? bubP : (dx < 0 ? bubC : bubY);
            else buf[j] = bubF;
          }
        }
        buf[(by - Math.floor(r * 0.4)) * S + (bx - Math.floor(r * 0.4))] = WHT;
      } else {
        const d = Math.round(rMax + (life - 0.82) * 8);
        if (bx - d >= 2 && bx + d < S - 2 && by - d >= 2 && by + d < S - 2) {
          buf[by * S + bx - d] = bubC; buf[by * S + bx + d] = bubP;
          buf[(by - d) * S + bx] = WHT; buf[(by + d) * S + bx] = bubY;
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_dish_soap_iso;
},
function(){
const daily_trash_can_iso = (() => {
  // ペダル式ゴミ箱　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 55, K = 0.94;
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
  const ramp = (h, dk = 0.50) => {
    const b = hex(h), D = [36, 36, 56], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.64)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), GL = pack(hex("#ffe896"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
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
  const box = (cx, cy, cz, a, b, c, mat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  };
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat, zmin = -999) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zmin, r: Math.max(rx, ry, rz), mat, pat });

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    hin = false;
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
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci;
            const wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9;
            const sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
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

  const steel = ramp("#96a6be", 0.50), steelHi = flat("#eaf3fc"), dark = ramp("#383f52", 0.58);
  const bag = ramp("#a8d0ea", 0.34), binIn = flat("#1b1d2e"), rimHi = ramp("#cddae9", 0.42);

  function build(f) {
    let open;
    if (f < 8) open = 0;
    else if (f < 14) open = Math.sin(((f - 8) / 6) * Math.PI * 0.5);
    else if (f < 20) open = 1 + Math.sin(((f - 14) / 6) * Math.PI) * 0.08;
    else if (f < 30) open = 1;
    else if (f < 37) open = 1 - Math.pow((f - 30) / 7, 2);
    else open = 0;

    // Dark recessed base collar
    cyl(0, 0, -2, 2.2, 16.0, 15.8, dark);

    // Hollow brushed stainless-steel cylindrical drum with pale blue bag liner peeking over rim
    grp(() => {
      tube(0, 0, 1.8, 30.8, 15.5, 16.2, 2.0, 22.0, steel, (x, y, z, inside) => {
        if (inside) return z > 28.0 ? bag : binIn;
        if (z > 28.2 && z <= 30.8) {
          const a = Math.atan2(y, x);
          if (Math.sin(a * 5 + 0.4) > 0.2 || z > 29.2) return bag;
          return rimHi;
        }
        const a = Math.atan2(y, x);
        // Strong vertical metallic sheen streaks
        if (a > 1.78 && a < 2.15) return steelHi;
        if (a > 0.35 && a < 0.55) return rimHi;
        return steel;
      });
    }, true);

    // Foot pedal protruding from front-left (+Y), depressing cleanly when lid opens
    const pDrop = open * 2.2;
    grp(() => {
      box(0, 18.2, 1.5 - pDrop, 6.2, 3.2, 1.2, dark);
      box(0, 19.6, 2.0 - pDrop, 5.4, 1.8, 0.8, rimHi);
    }, true);

    // Rear metal hinge joint
    box(0, -16.6, 29.8, 3.6, 1.8, 2.0, dark);

    // Hinged domed stainless steel lid rotating open in true 3D around back edge [0, -15.8, 30.6]
    const lidAng = open * 1.18;
    setRot(Rx(lidAng), [0, -15.8, 30.6]);
    grp(() => {
      cyl(0, 0, 30.6, 32.8, 16.8, 16.5, steel);
      ell(0, 0, 32.4, 16.5, 16.5, 7.2, steel, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (a > 1.68 && a < 2.22 && z > 33.8) return steelHi;
        return steel;
      }, 32.4);
    }, true);
    endRot();

    if (f >= 13 && f <= 17) {
      const p = scr(14, -12, 46);
      sparks.push([p[0], p[1], f === 14 || f === 15 ? 2 : 1]);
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
    for (const [x, y, r] of sparks) {
      if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
      buf[y * S + x] = WHT;
      for (let k = 1; k <= r; k++) {
        const v = k === r ? GL : WHT;
        buf[y * S + x - k] = v; buf[y * S + x + k] = v;
        buf[(y - k) * S + x] = v; buf[(y + k) * S + x] = v;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_trash_can_iso;
},
function(){
const daily_tissue_pack_iso = (() => {
  // ポケットティッシュ　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 52, K = 0.90;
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
    const b = hex(h), D = [34, 48, 76], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));

  let prims = [], sheets = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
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

  const vinyl = ramp("#72b9e8", 0.44), crimp = ramp("#4a8ec2", 0.48), slit = flat("#1e4672");
  const dotW = flat("#ffffff"), dotY = flat("#ffe688"), dotM = flat("#c8f8eb"), sheen = flat("#edfaff");
  const paperA = ramp("#eef4fc", 0.24), paperB = ramp("#d0dcef", 0.26);

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const sw1 = Math.sin(ph) * 4.5, sw2 = Math.sin(ph - 0.7) * 2.5;
    const shPos = Math.sin(ph) * 4.0;

    // Puffy sky-blue vinyl pocket pack with crimped ends & polka dots
    grp(() => {
      // Crimped flat heat-sealed ends along -X and +X
      box(-20.5, 0, 5.8, 2.2, 12.2, 1.4, crimp, (x, y) => Math.floor((y + 16) / 2.2) % 2 === 0 ? vinyl : crimp);
      box(20.5, 0, 5.8, 2.2, 12.2, 1.4, crimp, (x, y) => Math.floor((y + 16) / 2.2) % 2 === 0 ? vinyl : crimp);
      // Soft pillow body
      ell(0, 0, 6.2, 20.6, 13.8, 8.2, vinyl, (x, y, z) => {
        if (z > 12.6 && Math.abs(x) < 10.5 && Math.abs(y) < 2.1) return slit;
        // Cute polka dots across top & front-left vinyl
        if (Math.hypot(x + 9.5, y - 5.2) < 2.3) return dotW;
        if (Math.hypot(x - 10.0, y - 4.8) < 2.1) return dotY;
        if (Math.hypot(x + 3.5, y + 6.5) < 2.0) return dotM;
        if (Math.hypot(x - 6.5, y + 5.8) < 1.9) return dotW;
        if (Math.hypot(x + 2.5, y - 8.2) < 2.0) return dotY;
        // Diagonal glossy vinyl reflection
        const d = (x + y * 0.7) - shPos;
        if (z > 9.0 && d > -1.0 && d < 2.0) return sheen;
        return vinyl;
      });
    }, true);

    // Two airy white tissue paper wings swaying in breeze from top center slit
    // Back tissue wing
    sheets.push([
      [scr(-8, -1, 13), scr(-12 + sw2 * 0.6, -4, 24), scr(-4 + sw1, -3, 33), scr(6 + sw1, 0, 26), scr(6, 0, 13)],
      paperB[2], paperB[0]
    ]);
    // Front tissue wing
    sheets.push([
      [scr(-7, 1, 13), scr(-6 + sw2, 3, 24), scr(3 + sw1, 2, 31), scr(13 + sw1, 3, 24), scr(8 + sw2, 2, 18), scr(7, 1, 13)],
      paperA[4], paperA[1]
    ]);
  }

  function polyFill(pts, fillCol, edgeCol) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    const mask = [];
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      if (y < 2 || y >= S - 2) continue;
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(2, Math.round(xs[i])); x <= Math.min(S - 3, Math.round(xs[i + 1])); x++) {
          mask.push([x, y]);
        }
      }
    }
    const local = new Uint8Array(S * S);
    for (const [x, y] of mask) local[y * S + x] = 1;
    for (const [x, y] of mask) {
      const i = y * S + x;
      const edge = !local[i - 1] || !local[i + 1] || !local[i - S] || !local[i + S];
      buf[i] = edge ? OUT : (x % 9 === 3 && y < 38 ? edgeCol : fillCol);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; sheets = []; nid = 0; gid = 0; strong = false;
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
    // Paint airy tissue wings emerging from the oval top slot
    for (const [pts, fc, ec] of sheets) polyFill(pts, fc, ec);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_tissue_pack_iso;
},
function(){
const daily_keychain_house_iso = (() => {
  // 家のキーホルダー　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 43, K = 1.06;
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
    const b = hex(h), D = [44, 24, 48], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.26), mix(b, L, 0.60)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), GL = pack(hex("#ffe466")), BL = pack(hex("#a4d8ff"));

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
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
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  };
  const gable = (cx, cy, z0, z1, hw, hd, mat, pat) => {
    const h = z1 - z0, l = Math.hypot(h, hw), nx = h / l, nz = hw / l;
    const pl = [
      0, 1, 0, cy + hd, 0, -1, 0, -(cy - hd), 0, 0, -1, -z0,
      -nx, 0, nz, -nx * cx + nz * z1,
      nx, 0, nz, nx * cx + nz * z1
    ];
    add(0, { pl, c: [cx, cy, (z0 + z1) * 0.5], r: Math.hypot(hw, hd, h * 0.5), mat, pat });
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

  const silver = ramp("#aec0d5", 0.48), brass = ramp("#e2ad38", 0.46), roof = ramp("#db4044", 0.50);
  const roofSh = ramp("#9a1e2e", 0.52), wall = ramp("#f0e1c6", 0.36), door = ramp("#8d4d28", 0.50);
  const chim = ramp("#b45040", 0.48), lit = flat("#ffe064"), litHi = flat("#fff8c8"), knob = flat("#ffe27a");

  function drawKey(px0, py0, pz0, ang, mat, side) {
    setRot(Ry(ang), [px0, py0, pz0]);
    grp(() => {
      // Oval bow ring
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ell(px0 + Math.cos(a) * 4.2, py0, pz0 - 5.2 + Math.sin(a) * 4.2, 1.8, 1.4, 1.8, mat);
      }
      // Grooved key blade
      box(px0, py0, pz0 - 19.5, 1.9, 1.1, 10.6, mat);
      // Notched teeth
      box(px0 + side * 2.8, py0, pz0 - 19.0, 1.5, 1.0, 1.6, mat);
      box(px0 + side * 3.2, py0, pz0 - 23.0, 1.9, 1.0, 1.6, mat);
      box(px0 + side * 2.6, py0, pz0 - 27.0, 1.3, 1.0, 1.5, mat);
    }, true);
    endRot();
  }

  function build(f) {
    const ph = (f / N) * Math.PI * 2;

    // Silver split keyring clearly framed at top facing viewer (+Y/+X diagonal)
    grp(() => {
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        const rx = Math.cos(a) * 6.8;
        ell(rx * 0.72, -rx * 0.70, 23.0 + Math.sin(a) * 6.8, 1.8, 1.8, 1.8, silver);
      }
    }, true);

    // Left hanging silver house key & right hanging brass house key clearly flanking the house charm
    drawKey(-11.0, 3.8, 14.2, 0.42 + Math.sin(ph - 0.5) * 0.08, silver, -1);
    drawKey(10.5, -2.0, 14.2, -0.44 + Math.sin(ph + 1.0) * 0.09, brass, 1);

    // Center tiny 3D house charm with crimson gable roof, chimney, door & glowing pane
    setRot(Ry(Math.sin(ph + 0.1) * 0.07), [0, 5.5, 15.0]);
    grp(() => {
      // Brass hanging eyelet
      ell(0, 5.5, 14.2, 2.0, 1.8, 2.0, brass);
      // Cream box walls
      box(0, 5.5, -4.5, 8.2, 7.6, 7.4, wall, (x, y, z) => {
        if (y > 12.7) {
          if (x > -4.6 && x < 0.2 && z > -11.9 && z < -3.0) {
            return (x > -1.4 && x < -0.2 && z > -8.2 && z < -6.8) ? knob : door;
          }
          if (x > 2.0 && x < 6.0 && z > -6.5 && z < -1.8) {
            if (Math.abs(x - 4.0) < 0.5 || Math.abs(z + 4.2) < 0.5) return door;
            return (x < 3.6 && z > -3.8) ? litHi : lit;
          }
        }
        if (x > 7.8 && Math.abs(y - 5.5) < 2.2 && z > -6.2 && z < -1.8) {
          if (Math.abs(y - 5.5) < 0.5 || Math.abs(z + 4.0) < 0.5) return door;
          return lit;
        }
        return wall;
      });
      // Crimson pitched gable roof + subtle shingle stripes
      gable(0, 5.5, 2.2, 12.2, 10.6, 9.2, roof, (x, y, z) => {
        return Math.floor(z * 0.9) % 2 === 0 ? roofSh : roof;
      });
      // Brick chimney on roof slope
      box(4.8, 3.0, 9.6, 2.0, 2.0, 4.0, chim);
    }, true);
    endRot();

    // Small clinking metallic sparkles
    const t1 = (f + 4) % N;
    if (t1 < 9) {
      const p = scr(18, -8, -8);
      sparks.push([p[0], p[1], [0, 1, 2, 3, 2, 2, 1, 0, 0][t1], GL]);
    }
    const t2 = (f + 26) % N;
    if (t2 < 8) {
      const p = scr(-19, -4, -6);
      sparks.push([p[0], p[1], [0, 1, 2, 2, 2, 1, 0, 0][t2], BL]);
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
    for (const [cx, cy, r, c] of sparks) {
      if (r <= 0 || cx < 4 || cy < 4 || cx > S - 5 || cy > S - 5) continue;
      for (let k = -r; k <= r; k++) {
        buf[cy * S + cx + k] = Math.abs(k) === r ? c : WHT;
        buf[(cy + k) * S + cx] = Math.abs(k) === r ? c : WHT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_keychain_house_iso;
},
function(){
const daily_slippers_pair_iso = (() => {
  // ルームスリッパ　12fps・36コマ（アイソメトリック立体）
  const S = 80, N = 36, OX = 40, OY = 46, K = 1.16;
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
    const b = hex(h), D = [48, 28, 34], L = [255, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#fff8dc")), YEL = pack(hex("#ffe084"));

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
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
  const cyl = (cx, cy, z0, z1, r0, r1, mat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat, xmin = -999, zmin = -999) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], xmin, zmin, r: Math.max(rx, ry, rz), mat, pat });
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
      const B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-7) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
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
      if (ox + s * dx < p.xmin || oz + s * dz < p.zmin) return false;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sole = ramp("#5c3627", 0.54), insole = ramp("#d8b892", 0.36), insoleHi = ramp("#ebd2b2", 0.30);
  const plaid = ramp("#e0be96", 0.36), checkD = ramp("#6e432a", 0.48), checkR = ramp("#cc483c", 0.44);
  const fleece = ramp("#f4eadb", 0.28);

  function drawSlipper(cy, toePitch) {
    setRot(Ry(-toePitch), [-12, cy, 0]);
    grp(() => {
      // Dark brown rubber sole & warm quilted insole
      ell(0, cy, -1.2, 16.5, 7.6, 2.5, sole, null, -999, -2.6);
      ell(0, cy, 1.0, 15.6, 6.8, 1.4, insole, (x, y) => {
        const q = (Math.floor((x + y + 30) / 3.5) % 2 === 0);
        return q ? insoleHi : insole;
      });
      // Rounded tartan plaid vamp dome covering front half of slipper
      ell(2.6, cy, 1.4, 13.6, 7.2, 7.4, plaid, (x, y) => {
        const gu = ((Math.round(x) % 5) + 5) % 5;
        const gv = ((Math.round(y - cy) % 5) + 5) % 5;
        if (gu === 2 || gv === 2) return checkR;
        if (gu === 0 || gv === 0) return checkD;
        return plaid;
      }, -0.5, 1.0);
      // Fluffy cream fleece cuff ring framing the foot opening
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        ell(-0.4, cy + Math.cos(a) * 6.8, 1.4 + Math.sin(a) * 7.2, 2.0, 1.8, 1.8, fleece);
      }
    }, true);
    endRot();
  }

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const lLift = Math.max(0, Math.sin(ph)) * 0.16;
    const rLift = Math.max(0, Math.sin(ph + Math.PI)) * 0.16;

    // Pair of cozy plaid slippers sitting side by side
    drawSlipper(-9.2, rLift);
    drawSlipper(9.2, lLift);

    if (lLift > 0.12) {
      const p = scr(18, 9.2, 7.5);
      sparks.push([p[0], p[1]]);
    } else if (rLift > 0.12) {
      const p = scr(18, -9.2, 7.5);
      sparks.push([p[0], p[1]]);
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
    for (const [cx, cy] of sparks) {
      if (cx < 4 || cy < 4 || cx > S - 5 || cy > S - 5) continue;
      buf[cy * S + cx] = WHT;
      buf[cy * S + cx - 1] = YEL; buf[cy * S + cx + 1] = YEL;
      buf[(cy - 1) * S + cx] = YEL; buf[(cy + 1) * S + cx] = YEL;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_slippers_pair_iso;
},
function(){
const daily_water_bottle_iso = (() => {
  // マイボトル水筒　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 58, K = 0.94;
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
    const b = hex(h), D = [30, 42, 66], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), GL = pack(hex("#9be4ff")), GLE = pack(hex("#3b7aa6"));

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const grp = (fn, ln = false) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });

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

  const sky = ramp("#72b6d8", 0.46), base = ramp("#3b485c", 0.56), silver = ramp("#aec0d5", 0.46);
  const dropM = flat("#b8f2ff"), dropHi = flat("#ffffff"), sheenA = flat("#b8e6fa"), sheenB = flat("#f2fbff");
  const knurl = ramp("#7c8ea8", 0.50);

  function build(f) {
    const sw = (f / N) * 84 - 24;

    // Curved silver carry loop arching from the side of the cap
    grp(() => {
      for (let i = 0; i <= 12; i++) {
        const a = -Math.PI * 0.45 + (i / 12) * Math.PI * 0.95;
        ell(7.2 + Math.cos(a) * 6.0, -1.5, 48.2 + Math.sin(a) * 4.8, 1.8, 1.8, 1.8, silver);
      }
    }, true);

    // Tall slim matte sky-blue stainless bottle with dark bumper base & water droplet emblem
    grp(() => {
      cyl(0, 0, -3.0, 2.5, 11.4, 12.2, base);
      cyl(0, 0, 2.2, 36.5, 12.2, 12.2, sky, (x, y, z) => {
        const a = Math.atan2(y, x);
        // Glossy moving diagonal reflection sweep
        const d = (x + z * 0.6) - sw;
        if (d > 0 && d < 5.0 && z > 4.0 && z < 35.0) return (d > 1.3 && d < 3.2) ? sheenB : sheenA;
        // Cute water droplet emblem facing left-front (+Y)
        if (a > 0.62 && a < 1.35 && z > 12.5 && z < 25.0) {
          const u = (a - 0.98) * 11.0, v = z - 18.0;
          const hw = v > 0 ? Math.max(0.2, 4.0 * (1 - v / 6.2)) : 4.0 * Math.sqrt(Math.max(0, 1 - (v / 5.4) * (v / 5.4)));
          if (Math.abs(u) < hw) return (u < -0.6 && v < -0.8) ? dropHi : dropM;
        }
        return sky;
      });
      // Smooth curved shoulder tapering up to silver neck collar
      ell(0, 0, 36.5, 12.2, 12.2, 7.6, sky, (x, y, z) => {
        const d = (x + z * 0.6) - sw;
        if (d > 0 && d < 4.5 && z < 41.5) return sheenA;
        return sky;
      });
      cyl(0, 0, 41.5, 43.2, 9.2, 9.0, silver);
    }, true);

    // Knurled brushed silver twist cap
    grp(() => {
      cyl(0, 0, 43.0, 54.0, 8.8, 8.4, silver, (x, y, z) => {
        const d = (x + z * 0.6) - sw;
        if (d > 0 && d < 4.0) return sheenB;
        if (z > 45.2 && z < 51.6 && Math.floor(Math.atan2(y, x) * 9) % 2 === 0) return knurl;
        return silver;
      });
    }, true);

    // Crisp icy-blue glint sparkles
    const seq = [
      { off: 6, p: scr(-16, 6, 36) },
      { off: 28, p: scr(16, -6, 22) }
    ];
    for (const st of seq) {
      const t = (f + st.off) % N;
      if (t < 10) {
        const r = [0, 1, 2, 3, 3, 2, 2, 1, 0, 0][t];
        if (r > 0) sparks.push([st.p[0], st.p[1], r]);
      }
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
    for (const [cx, cy, r] of sparks) {
      if (cx < 5 || cy < 5 || cx > S - 6 || cy > S - 6) continue;
      for (let k = -r; k <= r; k++) {
        buf[cy * S + cx + k] = Math.abs(k) === r ? GL : WHT;
        buf[(cy + k) * S + cx] = Math.abs(k) === r ? GL : WHT;
      }
      if (r >= 2) buf[(cy - 1) * S + cx - 1] = GLE;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_water_bottle_iso;
},
function(){
const daily_alarm_clock_blue_iso = (() => {
  // 青い目覚まし時計　12fps・24コマ（アイソメトリック立体）
  const S = 80, N = 24, OX = 40, OY = 53, K = 1.00;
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
    const b = hex(h), D = [30, 32, 62], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728")), WHT = pack(hex("#ffffff")), YEL = pack(hex("#ffe868"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], rays = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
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
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat, zmin = -999) => add(2, { c: [cx, cy, cz], e: [rx, ry, rz], zmin, r: Math.max(rx, ry, rz), mat, pat });
  const chain = (pts, r, mat, step = 1.1) => {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step));
        for (let j = 0; j <= n; j++) {
          const u = j / n;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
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
      if (oz + s * dz < p.zmin) return false;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const blue = ramp("#3e78cc", 0.48), silver = ramp("#a8bad4", 0.48), face = ramp("#f4f7fc", 0.24);
  const darkHand = flat("#251728"), tickM = flat("#5c6882"), redHand = flat("#e03e44"), brass = ramp("#e8b84a", 0.40);
  const bellHi = flat("#ffffff");

  function drawBell(bx, by, bz, tilt) {
    setRot(Ry(tilt), [bx, by, bz]);
    grp(() => {
      ell(bx, by, bz, 8.6, 8.6, 6.8, silver, (x, y, z) => {
        if (x < bx - 1.5 && y > by + 1.5 && z > bz + 2.5) return bellHi;
        return silver;
      }, bz - 2.0);
    }, true);
    endRot();
  }

  function build(f) {
    const ring = f < 16;
    const jit = ring ? (f % 2 === 0 ? -1.1 : 1.1) : 0;
    const hop = ring ? (f % 4 === 0 ? 1.4 : 0) : 0;
    const hamX = ring ? (f % 2 === 0 ? -3.0 : 3.0) : 0;

    // Two splayed silver feet
    chain([[-9.5, 0, 5 + hop], [-14.2, 1.5, -2.5]], 2.6, silver, 1.2);
    chain([[9.5, 0, 5 + hop], [14.2, 1.5, -2.5]], 2.6, silver, 1.2);

    // Arched silver carry handle behind twin bells
    const hpts = [];
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (i / 10);
      hpts.push([Math.cos(a) * 14.0, -1.5, 36.8 + hop + Math.sin(a) * 11.8]);
    }
    chain(hpts, 1.5, silver, 1.2);

    // Bell posts + twin vibrating silver dome bells
    chain([[-9, 0, 31 + hop], [-13.5, 0, 38 + hop]], 1.5, silver, 1.2);
    chain([[9, 0, 31 + hop], [13.5, 0, 38 + hop]], 1.5, silver, 1.2);
    drawBell(-14.2 + jit, 0, 39.2 + hop, -0.45);
    drawBell(14.2 - jit, 0, 39.2 + hop, 0.45);

    // Central striker hammer swinging rapidly between bells
    chain([[0, 0, 33 + hop], [hamX, 0, 41.2 + hop]], 1.2, silver, 1.2);
    ell(hamX, 0, 42.2 + hop, 2.3, 2.3, 2.1, silver);

    // Round chunky blue cylindrical casing facing left-front (+Y)
    const mAng = -Math.PI * 0.5 + (f / N) * Math.PI * 2 * 0.08 + 0.35;
    const hAng = -Math.PI * 0.5 - Math.PI / 6;
    const sAng = 2.35;
    setRot(Rx(-Math.PI * 0.5), [0, 0, 18.0 + hop]);
    grp(() => {
      cyl(0, 0, 9.2 + hop, 25.0 + hop, 18.6, 18.6, blue, (x, y, z) => {
        if (z < 24.5 + hop) return blue;
        const r = Math.hypot(x, y);
        if (r > 15.8) return blue;
        if (r > 13.0) return silver;
        if (r < 1.8) return brass;
        // 12 hour tick marks (no numbers/text)
        const a = Math.atan2(y, x);
        for (let i = 0; i < 12; i++) {
          const ta = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
          const tx = Math.cos(ta) * 10.6, ty = Math.sin(ta) * 10.6;
          if (Math.hypot(x - tx, y - ty) < (i % 3 === 0 ? 1.15 : 0.72)) return i % 3 === 0 ? darkHand : tickM;
        }
        // Hour, minute & red alarm hands
        const distSeg = (ang, L) => {
          const ex = Math.cos(ang) * L, ey = Math.sin(ang) * L;
          const t = Math.max(0, Math.min(1, (x * ex + y * ey) / (L * L)));
          return Math.hypot(x - ex * t, y - ey * t);
        };
        if (distSeg(hAng, 6.8) < 1.25) return darkHand;
        if (distSeg(mAng, 9.8) < 1.00) return darkHand;
        if (distSeg(sAng, 8.6) < 0.55) return redHand;
        return face;
      });
    }, true);
    endRot();

    // Golden ringing shock lines flanking twin bells
    if (ring && (f % 4 < 2)) {
      const p1 = scr(-25, 0, 44 + hop);
      const p2 = scr(25, 0, 44 + hop);
      rays.push([p1[0], p1[1], -1]);
      rays.push([p2[0], p2[1], 1]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (const [rx, ry, dir] of rays) {
      if (rx < 4 || ry < 4 || rx > S - 5 || ry > S - 5) continue;
      buf[(ry - 3) * S + rx] = YEL;
      buf[ry * S + rx + dir] = WHT;
      buf[(ry + 3) * S + rx] = YEL;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_alarm_clock_blue_iso;
},
function(){
const daily_bath_duck_iso = (() => {
  // お風呂のアヒル　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48, OX = 40, OY = 52, K = 1.04;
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
    const b = hex(h), D = [62, 34, 48], L = [255, 255, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  };
  const flat = h => { const c = pack(hex(h)); return [c, c, c, c, c]; };
  const OUT = pack(hex("#251728"));
  const bubE = pack(hex("#4d82a8")), bubP = pack(hex("#ffc0e8")), bubC = pack(hex("#8cecff")), bubF = pack(hex("#edfaff")), WHT = pack(hex("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };

  let prims = [], bubs = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  };
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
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

  const duck = ramp("#ffd834", 0.44), wing = ramp("#f0b624", 0.46), bill = ramp("#f27e1c", 0.48);
  const billDark = flat("#96300e"), water = ramp("#52b2e0", 0.38), waterHi = flat("#ccf4ff");
  const foam = ramp("#edf6fc", 0.22), eyeK = flat("#251728"), eyeW = flat("#ffffff"), cheek = flat("#ff9a7e");
  const headHi = flat("#ffffba");

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const rock = Math.sin(ph - 0.5) * 0.08;
    const blink = f >= 28 && f <= 30;

    // Sky-blue rippling bath water pool base
    grp(() => {
      cyl(0, 0, -5.0, 0.5, 22.8, 22.8, water, (x, y, z) => {
        if (z > 0.1) {
          const r = Math.hypot(x, y);
          const ring = Math.sin(r * 0.65 - ph * 2);
          if (ring > 0.72) return waterHi;
        }
        return water;
      });
    }, true);

    // Fluffy white soap foam bubble clusters ringing waterline
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.25;
      const r = 15.8 + (i % 2) * 3.4;
      const fz = 1.6 + Math.sin(ph + i * 1.4) * 1.0;
      const sr = 3.8 + (i % 3) * 0.9;
      ell(Math.cos(a) * r, Math.sin(a) * r, fz, sr, sr, sr * 0.72, foam);
    }

    // Adorable plump yellow rubber duck bobbing & rocking gently
    setRot(mul(Ry(rock), Rx(rock * 0.5)), [0, 0, 8], [0, 0, bob]);
    grp(() => {
      // Plump ovoid body + cute upturned tail + rounded flank wings
      ell(0, 0, 8.5, 11.2, 14.5, 9.6, duck);
      ell(0, -13.0, 14.2, 5.2, 5.8, 5.2, duck);
      ell(9.8, -0.5, 9.4, 3.6, 8.4, 5.0, wing);
      ell(-9.8, -0.5, 9.4, 3.6, 8.4, 5.0, wing);
      // Plump head + tiny head-tuft curl + glossy eyes + rosy cheeks
      ell(0, 7.2, 23.0, 9.8, 9.8, 9.2, duck, (x, y, z) => {
        if (x < -1.5 && y > 6.5 && z > 28.0) return headHi;
        // Rosy blush cheeks
        if (Math.hypot(x - 6.8, z - 20.5) < 1.9 && y > 10.2) return cheek;
        if (Math.hypot(x + 6.8, z - 20.5) < 1.9 && y > 10.2) return cheek;
        // Glossy eyes (blink animation frames 28..30)
        for (const sx of [-5.2, 5.2]) {
          if (y > 12.2) {
            if (blink) {
              if (Math.abs(x - sx) < 2.0 && Math.abs(z - 24.2) < 0.7) return eyeK;
            } else {
              if (Math.hypot(x - sx, z - 24.2) < 1.9) {
                return (x < sx - 0.1 && z > 24.6) ? eyeW : eyeK;
              }
            }
          }
        }
        return duck;
      });
      ell(0, 5.5, 32.5, 2.8, 3.2, 2.8, duck);
      // Bright orange rounded flat bill with dark smile line
      ell(0, 16.5, 20.2, 4.6, 4.4, 2.4, bill, (x, y, z) => {
        if (Math.abs(z - 19.9) < 0.5 && y > 18.0 && Math.abs(x) < 3.4) return billDark;
        return bill;
      });
    }, true);
    endRot();

    // Floating iridescent soap bubbles above the tub
    const specs = [
      { x: -16, y: 12, z0: 14, ph0: 0.0, r: 3 },
      { x: 16, y: -12, z0: 18, ph0: 0.42, r: 3 }
    ];
    for (const b of specs) {
      const life = ((f / N) + b.ph0) % 1;
      const s = scr(b.x + Math.sin(life * Math.PI * 2) * 2.0, b.y, b.z0 + life * 18);
      if (life < 0.84) bubs.push([s[0], s[1], b.r]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    prims = []; bubs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (const [bx, by, r] of bubs) {
      if (bx < 6 || by < 6 || bx > S - 7 || by > S - 7) continue;
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 0.6) continue;
          const j = (by + dy) * S + (bx + dx);
          if (d > r - 0.1) buf[j] = bubE;
          else if (d > r - 1.0) buf[j] = dx > 0 ? bubP : bubC;
          else buf[j] = bubF;
        }
      }
      buf[(by - 1) * S + (bx - 1)] = WHT;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return daily_bath_duck_iso;
}
]);
