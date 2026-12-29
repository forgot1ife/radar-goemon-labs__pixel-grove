window.pixelBatch("7381-iso",[
function(){
const resonance_twin_pendulum_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 52], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#231526"), WHITE = hx("#ffffff"), ROPE = hx("#d8cbb8"), ROPED = hx("#8f7e6c");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylX(cy, cz, x0, x1, r, mat, pat) {
      add(4, { c: [(x0 + x1) / 2, cy, cz], q: [cy, cz, x0, x1, r, 0], r: Math.hypot(r, (x1 - x0) / 2), mat, pat });
    },
    cylZ(cx, cy, z0, z1, r, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r, 0], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
    },
    ball(x, y, z, r, mat, pat) { add(2, { c: [x, y, z], e: [r, r, r], r, mat, pat }); },
    line(p, q, c, tol) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c || WHITE]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1 || p.k === 4) {
      const q = p.q, r = q[4];
      const u = p.k === 1 ? ox - q[0] : oy - q[0];
      const v = p.k === 1 ? oy - q[1] : oz - q[1];
      const du = p.k === 1 ? dx : dy, dv = p.k === 1 ? dy : dz;
      const a0 = p.k === 1 ? oz : ox, da = p.k === 1 ? dz : dx;
      const A = du * du + dv * dv, B = u * du + v * dv, C = u * u + v * v - r * r, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - a0) / da, zb = (q[3] - a0) / da;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb;
        if (p.k === 1) { hnx = 0; hny = 0; hnz = da > 0 ? 1 : -1; }
        else { hnx = da > 0 ? 1 : -1; hny = 0; hnz = 0; }
      } else {
        if (sb < lo) return false;
        s = sb;
        const xu = (u + s * du) / r, xv = (v + s * dv) / r;
        if (p.k === 1) { hnx = xu; hny = xv; hnz = 0; }
        else { hnx = 0; hny = xu; hnz = xv; }
      }
    } else {
      const c = p.c, r = p.e[0];
      const x = ox - c[0], y = oy - c[1], z = oz - c[2];
      const A = dx * dx + dy * dy + dz * dz, B = x * dx + y * dy + z * dz, C = x * x + y * y + z * z - r * r, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * dx) / r; hny = (y + s * dy) / r; hnz = (z + s * dz) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) {
          put(x, y, s[2]);
          if (x > 2 && !buf[i - 1]) put(x - 1, y, OUT);
          if (x < size - 3 && !buf[i + 1]) put(x + 1, y, OUT);
        }
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9a6236", 0.52), woodDk = ramp("#6d4224", 0.55), woodLt = ramp("#c08852", 0.44);
  const brass = ramp("#dfb04a", 0.45), redB = ramp("#e04545", 0.5), blueB = ramp("#3c8cf0", 0.5);
  const spec = ramp("#fff3ec", 0.25), plaque = ramp("#f0c864", 0.35), stringW = ramp("#e8dfd2", 0.4);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const basePat = (x, y, z, nz) => {
      if (nz < 0.5 && y > 7.6 && Math.abs(x) < 6 && z > 1.2 && z < 3.4) return plaque;
      return (Math.abs((x * 0.7 + y * 0.4) % 4) < 0.45 && nz > 0.5) ? woodDk : wood;
    };
    S.box(0, 0, 1.5, 17, 9.2, 1.5, woodDk, basePat);
    S.box(0, 0, 3.6, 15.6, 8, 0.8, wood, (x, y, z, nz) => nz > 0.5 && Math.abs(x) < 13 && Math.abs(y) < 6 ? woodLt : wood);

    // A-frame wooden uprights at x = -12.5 and x = +12.5
    for (const sx of [-12.5, 12.5]) {
      S.grp(() => {
        S.box(sx, 0, 29.5, 1.8, 2.2, 1.5, woodLt);
        S.rot(Rx(0.18), [sx, -4.6, 4.4]);
        S.box(sx, -4.6, 16.8, 1.35, 1.35, 13.0, wood);
        S.end();
        S.rot(Rx(-0.18), [sx, 4.6, 4.4]);
        S.box(sx, 4.6, 16.8, 1.35, 1.35, 13.0, wood);
        S.end();
        // Brass peg cap on side
        S.cylX(0, 28.5, sx - 2.1, sx + 2.1, 1.0, brass);
      }, true);
    }
    // Horizontal main crossbar + resonance coupling bar
    S.grp(() => {
      S.cylX(0, 28.5, -14.2, 14.2, 1.4, woodLt);
      S.cylX(0, 28.5, -15.0, -13.6, 1.7, brass);
      S.cylX(0, 28.5, 13.6, 15.0, 1.7, brass);
      // Center coupling rings
      for (const px0 of [-5.8, 5.8]) {
        S.cylX(0, 28.5, px0 - 1.1, px0 + 1.1, 1.85, brass);
      }
    }, true);

    // Coupled resonance transfer: red <-> blue energy beats
    const env = Math.cos(wt);
    const ampR = 0.20 + 0.56 * (0.5 + 0.5 * env);
    const ampB = 0.20 + 0.56 * (0.5 - 0.5 * env);
    const phase = Math.sin(wt * 3);
    const phaseB = Math.sin(wt * 3 - 0.9);
    const angR = ampR * phase;
    const angB = ampB * phaseB;

    const L = 17.5;
    const pends = [[-5.8, angR, redB], [5.8, angB, blueB]];
    for (const [px0, ang, mat] of pends) {
      const by = Math.sin(ang) * L;
      const bz = 28.5 - Math.cos(ang) * L;
      S.line([px0, -0.9, 27.6], [px0, by - 0.9, bz + 3.2], ROPED, 4);
      S.line([px0, 0.9, 27.6], [px0, by + 0.9, bz + 3.2], ROPE, 4);
      S.grp(() => {
        S.ball(px0, by, bz, 4.4, mat, (x, y, z) => {
          const dx = x - (px0 - 1.4), dy = y - (by + 2.0), dz = z - (bz + 2.2);
          return dx * dx + dy * dy + dz * dz < 2.2 ? spec : mat;
        });
        S.cylZ(px0, by, bz + 3.6, bz + 4.9, 1.2, brass);
      }, true);
      S.glint([px0 - 1.8, by + 2.2, bz + 2.8], WHITE);
    }
    // Small brass tie-rods showing base stability
    S.cylZ(-12.5, -5.2, 4.2, 5.2, 1.4, brass);
    S.cylZ(-12.5, 5.2, 4.2, 5.2, 1.4, brass);
    S.cylZ(12.5, -5.2, 4.2, 5.2, 1.4, brass);
    S.cylZ(12.5, 5.2, 4.2, 5.2, 1.4, brass);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return resonance_twin_pendulum_iso;
},
function(){
const lava_rope_pahoehoe_pad_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 48, K = 1.09;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [22, 10, 32], L = [195, 160, 225];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.2), mix(b, L, 0.42)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#170a1f"), WHITE = hx("#fff4c4");

  let prims = [], sparks = [], nid = 0, gid = 0;
  function add(k, o) { o.k = k; o.id = gid || ++nid; prims.push(o); }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    vpr(z0, z1, pts, mat, pat) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      const pl = polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat();
      add(0, { pl, c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, z, c) {
      const sx = Math.round(OX + K * (x - y)), sy = Math.round(OY + K * ((x + y) * 0.5 - z));
      sparks.push([sx, sy, c]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function segDistSq(px0, py0, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay, apx = px0 - ax, apy = py0 - ay;
    const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / (abx * abx + aby * aby)));
    const dx = px0 - (ax + abx * t), dy = py0 - (ay + aby * t);
    return dx * dx + dy * dy;
  }

  const basalt = ramp("#3b2847", 0.6), basaltHi = ramp("#5d4272", 0.42), basaltDk = ramp("#241430", 0.6);
  const redHot = flat("#b81f24"), orangeHot = flat("#ff6d18"), amberHot = flat("#ffb627"), coreHot = flat("#fff28c");

  function crackDist(x, y) {
    const wx = x + Math.sin(y * 0.25) * 1.4;
    const wy = y + Math.sin(x * 0.23) * 1.3;
    const d1 = segDistSq(wx, wy, 0, 0, 12, 10.5);
    const d2 = segDistSq(wx, wy, 0, 0, -11.5, 9.5);
    const d3 = segDistSq(wx, wy, 0, 0, -2, -13);
    const d4 = segDistSq(wx, wy, -5, 4.5, -13, 0.5);
    return Math.sqrt(Math.min(d1, d2, d3, d4 + 0.5));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    const pulse = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / N * 2);
    const cw = 0.42 + pulse * 0.45;
    const glowMat = (d) => {
      if (d < 0.72 + pulse * 0.3) return coreHot;
      if (d < 1.38 + cw * 0.5) return amberHot;
      if (d < 2.25 + cw * 0.6) return orangeHot;
      return redHot;
    };

    const topPat = (x, y, z, nz) => {
      if (nz > 0.35) {
        const cd = crackDist(x, y);
        if (cd < 2.8 + cw * 0.55) return glowMat(cd);
        const rope = Math.sin(Math.sqrt((x - 1) * (x - 1) + (y - 2) * (y - 2)) * 0.78 + Math.sin(x * 0.25) * 1.4 + Math.cos(y * 0.28) * 1.2);
        return rope > 0.52 ? basaltHi : rope < -0.58 ? basaltDk : basalt;
      }
      if (x > 10 && Math.abs(y - 10 + Math.sin(z * 0.5) * 1.2) < 1.8 && z > 2.5) {
        const sd = Math.abs(y - 10 + Math.sin(z * 0.5) * 1.2) + (12 - z) * 0.14;
        if (sd < 2.1) return glowMat(sd + 0.4);
      }
      if (y > 8 && Math.abs(x + 11 - Math.sin(z * 0.55) * 1.3) < 1.7 && z > 3.2) {
        const sd = Math.abs(x + 11 - Math.sin(z * 0.55) * 1.3) + (12 - z) * 0.15;
        if (sd < 2.0) return glowMat(sd + 0.45);
      }
      if (z < 3.6 + Math.sin((x + y) * 0.35) * 0.9) return basaltDk;
      return (Math.abs((z + Math.sin(x * 0.4 - y * 0.3) * 1.1) % 3.2) < 0.7) ? basaltHi : basalt;
    };

    const oct = [
      [-16.5, -13], [0, -19.5], [16.5, -12.5], [20.5, 1.5],
      [15, 14.5], [-1.5, 19.5], [-16.5, 13.5], [-20.2, -1]
    ];
    const octBot = oct.map(p => [p[0] * 0.92, p[1] * 0.92]);
    S.grp(() => {
      S.ell(-8.5, -6, 11.8, 7.6, 5.2, 2.3, basalt, topPat);
      S.ell(8.2, -4.5, 11.9, 7.4, 5.6, 2.4, basalt, topPat);
      S.ell(0.5, 8.8, 11.6, 8.5, 5.0, 2.2, basalt, topPat);
      S.ell(-11.2, 4.2, 11.4, 5.4, 6.0, 2.1, basalt, topPat);
      S.ell(10.8, 5.8, 11.5, 5.2, 4.8, 2.0, basalt, topPat);
      S.vpr(4.8, 11.8, oct, basalt, topPat);
      S.vpr(0, 5.0, octBot, basaltDk, topPat);
    });

    // Subtle rising magma ember sparks
    const s1 = (t % 24) / 24, s2 = ((t + 12) % 24) / 24;
    S.spark(0 + Math.sin(t * 0.3) * 2, 0, 14 + s1 * 9, s1 < 0.5 ? hx("#ffdf5a") : hx("#ff6d18"));
    S.spark(7 - Math.cos(t * 0.25) * 1.5, 6, 13 + s2 * 8, s2 < 0.4 ? WHITE : hx("#ffb627"));
    S.spark(-6, 5 + Math.sin(t * 0.4) * 1.2, 13 + ((t + 6) % 24) * 0.3, hx("#ff6d18"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of sparks) {
      if (s[0] >= 2 && s[0] < size - 2 && s[1] >= 2 && s[1] < size - 2) buf[s[1] * size + s[0]] = s[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lava_rope_pahoehoe_pad_iso;
},
function(){
const capsule_chute_drop_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54, K = 1.13;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 54], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#221528"), WHITE = hx("#ffffff"), GOLD = hx("#ffe36e");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanesXZ(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, 0, b, d]);
    }
    return out;
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      let a = 1e9, c0 = 1e9, d = -1e9, c1 = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < c0) c0 = p[1]; if (p[1] > c1) c1 = p[1]; }
      const pl = polyPlanesXZ(pts).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat();
      add(0, { pl, c: [(a + d) / 2, (y0 + y1) / 2, (c0 + c1) / 2], r: Math.hypot(d - a, y1 - y0, c1 - c0) / 2, mat, pat });
    },
    ball(x, y, z, r, mat, pat) { add(2, { c: [x, y, z], e: [r, r, r], r, mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, r = p.e[0];
      const x = ox - c[0], y = oy - c[1], z = oz - c[2];
      const A = dx * dx + dy * dy + dz * dz, B = x * dx + y * dy + z * dz, C = x * x + y * y + z * z - r * r, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * dx) / r; hny = (y + s * dy) / r; hnz = (z + s * dz) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const teal = ramp("#3ca0a8", 0.5), tealLt = ramp("#88dcd8", 0.35), cream = ramp("#ece3cf", 0.36);
  const darkSlot = ramp("#28303c", 0.55), capRed = ramp("#e83d45", 0.45), capWhite = ramp("#eef7ff", 0.28);
  const capSeam = ramp("#d8a69a", 0.42), padRed = ramp("#e03c3c", 0.48), padBlk = ramp("#303846", 0.52);

  function build(t, S) {
    // Dispenser back tower
    S.grp(() => {
      S.box(-10.5, 0, 14.5, 6.2, 8.2, 14.5, teal, (x, y, z, nz) => {
        if (x > -4.6 && z > 13.5 && z < 23.5 && Math.abs(y) < 5.5) return darkSlot;
        return z > 26.8 ? tealLt : cream;
      });
      S.box(-10.5, 0, 29.0, 6.5, 8.5, 1.5, tealLt);
    }, true);
    // Support pillar under upper chute
    S.box(-2.5, 0, 6.0, 3.8, 6.4, 6.0, cream);
    // Wide base deck
    S.box(2.5, 0, 1.3, 18.0, 9.2, 1.3, padBlk, (x, y, z, nz) => {
      if (nz > 0.5 && x > 12 && Math.abs(y) < 6.8) return padRed;
      return padBlk;
    });

    // Sloped chute ramp running downward toward +x
    const rampPts = [[-5.5, 2.5], [16.5, 2.5], [16.5, 4.3], [-5.5, 17.5]];
    S.grp(() => {
      S.ypr(-6.5, 6.5, rampPts, teal, (x, y, z, nz) => {
        if (nz > 0.2) return ((Math.floor(x + 20) % 4) === 0 && Math.abs(y) < 4.5) ? tealLt : teal;
        return cream;
      });
      // Raised left (+y) and right (-y) guide walls
      const wallPts = [[-5.5, 17.5], [-5.5, 20.6], [16.5, 7.2], [16.5, 4.3]];
      S.ypr(5.8, 7.8, wallPts, cream, (x, y, z, nz) => nz > 0.2 ? tealLt : cream);
      S.ypr(-7.8, -5.8, wallPts, cream, (x, y, z, nz) => nz > 0.2 ? tealLt : cream);
      // Front bumper lip at chute end
      S.box(17.8, 0, 3.6, 1.4, 7.8, 2.2, padRed, (x, y, z, nz) => z > 4.2 ? capWhite : padRed);
    }, true);

    // Rolling gacha capsule animation (0..26 roll down, 26..34 bounce & sparkle, 34..48 loop settle)
    let cx = -4.2, cz = 22.0, rotA = 0, burst = 0;
    if (t < 24) {
      const u = t / 24;
      const e = u * u * 0.65 + u * 0.35;
      cx = -4.2 + e * 16.5;
      cz = 19.6 - e * 11.4;
      rotA = e * Math.PI * 3.0;
    } else if (t < 34) {
      const u = (t - 24) / 10;
      cx = 12.3 + u * 1.4;
      cz = 8.2 + Math.sin(u * Math.PI) * 2.6;
      rotA = Math.PI * 3.0 + u * 0.8;
      burst = t - 24;
    } else {
      const u = (t - 34) / 14;
      cx = 13.7;
      cz = 8.2;
      rotA = Math.PI * 3.8;
      if (u > 0.68) {
        const w = (u - 0.68) / 0.32;
        cx = -7.0 + w * 2.8;
        cz = 21.0 - w * 1.4;
      }
    }
    const cy = 0;
    S.grp(() => {
      S.rot(Ry(rotA), [cx, cy, cz]);
      S.ball(cx, cy, cz, 4.3, capWhite, (x, y, z) => {
        const dz = z - cz;
        if (Math.abs(dz) < 0.65) return capSeam;
        if (dz > 0) return (x - cx < -1.2 && y - cy > 0.8 && dz > 1.8) ? capWhite : capRed;
        return capWhite;
      });
      S.end();
    }, true);

    if (burst > 0 && burst < 9) {
      const r1 = [1, 2, 3, 3, 2, 2, 1, 1][burst - 1] || 1;
      S.star([cx + 2.5, cy + 4.5, cz + 5.0 + burst * 0.4], r1, GOLD);
      S.star([cx - 3.5, cy - 3.0, cz + 4.5 + burst * 0.35], Math.max(0, r1 - 1), WHITE);
      S.star([cx + 4.0, cy - 1.5, cz + 2.0], Math.max(0, r1 - 1), GOLD);
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return capsule_chute_drop_iso;
},
function(){
const wooden_sorting_bus_toy_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.28;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#231526");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylY(cx, cz, y0, y1, r, mat, pat) {
      add(5, { c: [cx, (y0 + y1) / 2, cz], q: [cx, cz, y0, y1, r, 0], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      const out = [], n = pts.length;
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        let ex = q[0] - p[0], ey = q[1] - p[1];
        const l = Math.hypot(ex, ey); ex /= l; ey /= l;
        out.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
      }
      out.push(0, 0, 1, z1, 0, 0, -1, -z0);
      add(0, { pl: out, c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      // k === 5 cylinder along Y
      const q = p.q, r = q[4], u = ox - q[0], v = oz - q[1];
      const A = dx * dx + dz * dz, B = u * dx + v * dz, C = u * u + v * v - r * r, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[2] - oy) / dy, yb = (q[3] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (u + s * dx) / r; hny = 0; hnz = (v + s * dz) / r;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const yellow = ramp("#f5c23b", 0.48), yellowLt = ramp("#ffe070", 0.36);
  const blue = ramp("#3b82d6", 0.5), blueLt = ramp("#72b2f5", 0.34);
  const holeDk = ramp("#23182b", 0.55), holeRim = ramp("#a87828", 0.48);
  const tire = ramp("#3d4659", 0.52), hub = ramp("#f2be38", 0.42), hubDot = ramp("#c07d18", 0.48);
  const starR = ramp("#ef4b5b", 0.46), headL = ramp("#fff2a8", 0.28), glass = ramp("#a8e4ff", 0.32);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const bounce = Math.abs(Math.sin(wt * 2)) * 0.8;

    // Main bus body with real carved circle, triangle, and square sorter holes on +y side
    S.grp(() => {
      S.box(0, 0, 11.4 + bounce, 16.5, 8.6, 7.6, yellow, (x, y, z, nz) => {
        const zr = z - bounce;
        if (zr < 7.2) return blue;
        // Front cab face (+x): windshield + headlights
        if (x > 16.2) {
          if (zr > 11.5 && zr < 17.2 && Math.abs(y) < 6.4) return glass;
          if (zr > 7.8 && zr < 10.6 && Math.abs(Math.abs(y) - 4.8) < 1.8) return headL;
          if (zr > 7.8 && zr < 10.2 && Math.abs(y) < 2.2) return blueLt;
          return yellow;
        }
        // Long side face (+y): Circle, Triangle, Square sorting holes
        if (y > 8.3 && zr > 8.4 && zr < 17.4) {
          // Circle hole at x = -9.5
          const dc = Math.hypot(x + 9.5, zr - 13.0);
          if (dc < 2.95) return holeDk;
          if (dc < 3.65) return holeRim;
          // Triangle hole at x = -0.2
          const tx = x + 0.2, tz = zr - 10.0;
          if (tz > 0 && tz < 5.7 && Math.abs(tx) < (5.8 - tz) * 0.62) return holeDk;
          if (tz > -0.6 && tz < 6.3 && Math.abs(tx) < (6.5 - tz) * 0.65) return holeRim;
          // Square hole at x = 9.0
          const sx0 = Math.abs(x - 9.0), sz0 = Math.abs(zr - 13.0);
          if (sx0 < 2.65 && sz0 < 2.65) return holeDk;
          if (sx0 < 3.35 && sz0 < 3.35) return holeRim;
        }
        // Side roof trim
        if (zr > 17.8 && nz < 0.5) return yellowLt;
        // Dark roof slot where star pops out
        if (nz > 0.5 && Math.hypot(x, y) < 4.8) return holeDk;
        return yellow;
      });
      // Rounded blue roof cap
      S.box(0, 0, 19.6 + bounce, 15.6, 7.6, 1.0, blueLt, (x, y, z, nz) => nz > 0.5 && Math.hypot(x, y) < 4.4 ? holeDk : blueLt);
      // Front bumper
      S.box(16.8, 0, 5.2 + bounce, 1.2, 8.2, 1.2, blueLt);
    }, true);

    // 4 spinning cylindrical wooden wheels along Y axis
    const spin = wt * 4;
    const wheelPat = (cx, cz) => (x, y, z) => {
      const r = Math.hypot(x - cx, z - cz);
      if (r < 2.4) {
        const a = Math.atan2(z - cz, x - cx) + spin;
        return (r > 0.9 && Math.cos(a * 3) > 0.65) ? hubDot : hub;
      }
      return tire;
    };
    for (const wx of [-9.5, 9.5]) {
      for (const wy of [-8.8, 8.8]) {
        S.grp(() => {
          const y0 = wy < 0 ? -10.5 : 7.8, y1 = wy < 0 ? -7.8 : 10.5;
          S.cylY(wx, 4.2, y0, y1, 4.2, tire, wheelPat(wx, 4.2));
        }, true);
      }
    }

    // Chunky coral-red 5-point star block popping out of roof slot and turning
    const popZ = 22.8 + bounce + Math.sin(wt * 2) * 3.0;
    const starPts1 = [], starPts2 = [];
    for (let i = 0; i < 3; i++) {
      const a1 = i * 2 * Math.PI / 3, a2 = a1 + Math.PI / 3;
      starPts1.push([Math.cos(a1) * 5.8, Math.sin(a1) * 5.8]);
      starPts2.push([Math.cos(a2) * 5.8, Math.sin(a2) * 5.8]);
    }
    S.grp(() => {
      S.rot(Rz(wt * 2), [0, 0, popZ]);
      S.vpr(popZ - 3.6, popZ + 3.6, starPts1, starR);
      S.vpr(popZ - 3.6, popZ + 3.6, starPts2, starR);
      S.end();
    }, true);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_sorting_bus_toy_iso;
},
function(){
const mirror_prism_wand_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 42, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [36, 22, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#211630"), WHITE = hx("#ffffff");
  const rainbow = ["#ff78b4", "#ffbe55", "#fff06a", "#7af29a", "#66e2ff", "#9b9cff", "#e884ff"].map(hx);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ball(x, y, z, r, mat) { add(2, { c: [x, y, z], e: [r, r, r], r, mat }); },
    octa(cx, cy, cz, rad, h, mat, pat) {
      const k = rad / Math.hypot(rad, rad, h), kh = h / Math.hypot(rad, rad, h);
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const l = Math.hypot(1 / rad, 1 / rad, 1 / h);
        pl.push(sx / (rad * l), sy / (rad * l), sz / (h * l), 1 / l + (sx * cx / (rad * l) + sy * cy / (rad * l) + sz * cz / (h * l)));
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(rad, h) + k * 0 + kh * 0, mat, pat });
    },
    star(x, y, z, r, c) { const s = scr(x, y, z); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
      const c = p.c, r = p.e[0];
      const x = ox - c[0], y = oy - c[1], z = oz - c[2];
      const A = dx * dx + dy * dy + dz * dz, B = x * dx + y * dy + z * dz, C = x * x + y * y + z * z - r * r, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      hnx = (x + s * dx) / r; hny = (y + s * dy) / r; hnz = (z + s * dz) / r;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const silver = ramp("#b8c8de", 0.45), gripB = ramp("#5060b8", 0.5), gold = ramp("#f0be4a", 0.45);
  const prismC = ramp("#8be8ff", 0.35), prismP = ramp("#d8f6ff", 0.2);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const tilt = mul(Ry(0.58), Rx(0.78));
    // Wand shaft, collar, floating prism, & gold ring aligned along one broadside diagonal
    S.rot(tilt, [0, 0, 0]);
    S.grp(() => {
      S.ball(0, 0, -22.5, 2.6, silver);
      S.cylZ(0, 0, -21.2, -18.8, 2.2, 2.9, gold);
      S.cylZ(0, 0, -18.8, 4.0, 2.3, 1.75, silver, (x, y, z) => {
        if (z < -3.5 && z > -17.5) return ((Math.floor(z * 0.85) & 1) === 0) ? gripB : silver;
        return silver;
      });
      S.cylZ(0, 0, 4.0, 7.2, 2.2, 3.8, gold);
      S.cylZ(0, 0, 7.2, 8.6, 3.4, 2.0, silver);
    }, true);
    S.end();

    // Compute world center of floating prism at local (0, 0, 16.5)
    const cx = tilt[2] * 16.5, cy = tilt[5] * 16.5, cz = tilt[8] * 16.5 + Math.sin(wt * 2) * 0.9;
    // Floating spinning octahedron crystal
    S.grp(() => {
      S.rot(mul(Ry(0.28), Rz(wt)), [cx, cy, cz]);
      S.octa(cx, cy, cz, 6.2, 8.6, prismC, (x, y, z) => (x + y + z > cx + cy + cz + 2.0) ? prismP : prismC);
      S.end();
    }, true);

    // Continuous thin golden halo ring circling the octahedron
    S.grp(() => {
      const M = mul(Rx(0.72), Ry(-0.34));
      S.rot(M, [cx, cy, cz]);
      for (let i = 0; i < 20; i++) {
        const a = i * 2 * Math.PI / 20 + wt * 0.5;
        S.ball(cx + Math.cos(a) * 9.8, cy + Math.sin(a) * 9.8, cz, 1.15, gold);
      }
      S.end();
    }, false);

    // Seven-color orbiting prism dust sparkles
    for (let i = 0; i < 7; i++) {
      const a = wt + i * (2 * Math.PI / 7);
      const r = 11.4 + Math.sin(wt * 2 + i) * 1.4;
      const pulse = (t + i * 7) % 16;
      const sz = pulse < 2 ? 2 : pulse < 5 ? 1 : 0;
      S.star(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, cz + Math.sin(a * 1.5) * 5.8, sz, rainbow[i]);
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mirror_prism_wand_iso;
},
function(){
const wooden_mitre_box_guide_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1.17;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#231526"), DUST = hx("#f5dfc0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], dust = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    speck(p) { dust.push(scr(p[0], p[1], p[2])); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const maple = ramp("#d6ad7a", 0.45), mapleDk = ramp("#a87b48", 0.5), mapleLt = ramp("#ecc99c", 0.35);
  const workpiece = ramp("#c08b55", 0.48), kerf = ramp("#3b2824", 0.6);
  const steel = ramp("#c0ccd8", 0.44), steelHi = ramp("#eef6ff", 0.25), handleW = ramp("#a35532", 0.5), rivet = ramp("#f0c954", 0.38);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const wallPat = (x, y, z, nz) => {
      // 90° vertical guide kerf at x = -8, and 45° kerf center x = 0, and -45° kerf at x = 8.5
      if (z > 3.2) {
        if (Math.abs(x + 8.5) < 0.72) return kerf;
        const d45 = Math.abs((x - 0.5) - (y * 0.52));
        if (d45 < 0.85 && nz > 0.5) return kerf;
        if (nz < 0.5 && Math.abs(x - (y > 0 ? 4.4 : -3.4)) < 0.78) return kerf;
        if (nz < 0.5 && Math.abs(x + 1.0 - (y > 0 ? -4.2 : 4.2)) < 0.72) return kerf;
      }
      const grain = Math.sin((x * 0.4 + z * 0.7 + y * 0.2) * 1.1);
      if (grain > 0.72) return mapleLt;
      if (grain < -0.72) return mapleDk;
      return maple;
    };

    // U-channel wooden mitre box floor + two raised guide walls
    S.grp(() => {
      S.box(0, 0, 1.8, 16.5, 9.2, 1.8, mapleDk, (x, y, z, nz) => {
        if (nz > 0.5) return Math.abs(x) < 15.5 ? maple : mapleDk;
        return z < 1.0 ? mapleDk : maple;
      });
      // Back wall (-y) and Front wall (+y)
      S.box(0, -7.6, 8.6, 16.5, 1.6, 5.2, maple, wallPat);
      S.box(0, 7.6, 8.6, 16.5, 1.6, 5.2, maple, wallPat);
    }, true);

    // Timber workpiece resting inside the U-channel trough
    S.box(-1.5, 0, 6.2, 13.8, 4.4, 2.8, workpiece, (x, y, z, nz) => {
      if (Math.abs(x - 0.4 * y) < 0.75) return kerf;
      if (nz > 0.5 && Math.abs(Math.sin(y * 1.3)) > 0.78) return mapleLt;
      return workpiece;
    });

    // Sliding steel hand saw blade inside the 45° diagonal kerf slot
    const slide = Math.sin(wt * 2) * 4.8;
    const sheenPos = ((t % 24) / 24) * 26 - 13;
    S.grp(() => {
      S.rot(Rz(0.46), [0.5, 0, 12]);
      // Blade plate
      S.box(0.5, slide - 1.2, 15.2 + Math.abs(slide) * 0.14, 0.55, 11.8, 5.4, steel, (x, y, z) => {
        if (Math.abs(y - sheenPos) < 1.8) return steelHi;
        if (z < 10.6 && ((Math.floor(y * 1.4 + 20) & 1) === 0)) return kerf;
        return steel;
      });
      // Warm wooden pistol-grip saw handle
      S.box(0.5, slide - 15.4, 17.8 + Math.abs(slide) * 0.14, 1.15, 3.6, 5.2, handleW, (x, y, z) => {
        if (Math.abs(y - (slide - 13.0)) < 0.9 && (Math.abs(z - 16.2) < 0.8 || Math.abs(z - 20.0) < 0.8)) return rivet;
        return handleW;
      });
      S.box(0.5, slide - 12.2, 19.6 + Math.abs(slide) * 0.14, 1.1, 2.2, 1.4, handleW);
      S.end();
    }, true);

    // Sawdust flecks fluttering out of the kerf
    for (let i = 0; i < 4; i++) {
      const ph = ((t + i * 12) % 24) / 24;
      S.speck([0.5 + (i % 2 ? 2.5 : -2.2) * ph, 8.8 + ph * 3.5, 8.5 - ph * 5.0]);
    }
  }

  function render(t) {
    prims = []; dust = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    for (const d of dust) {
      if (d[0] >= 2 && d[0] < size - 2 && d[1] >= 2 && d[1] < size - 2) buf[d[1] * size + d[0]] = DUST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_mitre_box_guide_iso;
},
function(){
const hand_call_me_gesture_iso = (() => {
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [68, 22, 42], L = [255, 244, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#2f1622");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cylZ(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let j = 0; j < pts.length - 1; j++) {
          const a = pts[j], b = pts[j + 1];
          for (let s = 0; s < 3; s++) {
            const k = s / 3, r = r0 + (r1 - r0) * (j + k) / (pts.length - 1);
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
        const e = pts[pts.length - 1];
        S.ell(e[0], e[1], e[2], r1, r1, r1, mat);
      }, true);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const skin = ramp("#f0aa8e", 0.44), blush = ramp("#e08870", 0.46), nail = ramp("#ffe8dc", 0.25);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const sway = Math.sin(wt * 2) * 0.22;
    const M = mul(Rx(-0.18 + sway * 0.65), Ry(0.18 + sway * 0.85));

    S.rot(M, [0, 0, 2]);
    // Wrist base
    S.grp(() => {
      S.cylZ(0, 0, -2.5, 6.2, 4.4, 5.4, skin);
      // Broad sculpted palm facing (+x, +y) toward camera
      S.ell(0, 0.8, 12.2, 7.6, 5.2, 7.2, skin, (x, y, z) => z < 10.5 && x + y > 3 ? blush : skin);
      // Heel of thumb pad
      S.ell(5.2, -1.0, 9.8, 4.8, 4.4, 4.6, blush);
    }, true);

    // Three curled middle fingers resting snugly across front of palm
    const curls = [
      [-4.6, 4.2, 16.2, 3.0],
      [-0.5, 5.2, 17.5, 3.2],
      [3.6, 4.4, 17.0, 3.0]
    ];
    for (const [fx, fy, fz, r] of curls) {
      S.grp(() => {
        S.ell(fx, fy - 0.8, fz + 2.6, r * 0.92, r * 1.15, r * 0.95, skin);
        S.ell(fx, fy + 1.0, fz - 0.4, r * 0.95, r * 1.05, r * 1.02, blush);
      }, true);
    }

    // Extended pinky finger sweeping up-left (-x, +y, +z)
    S.chain([
      [-5.6, 1.8, 17.0],
      [-8.6, 3.8, 20.6],
      [-11.2, 5.2, 24.0]
    ], 3.1, 2.2, skin);
    S.ell(-11.8, 5.5, 24.8, 1.4, 1.4, 1.2, nail);

    // Extended thumb sweeping out-right (+x, -y, +z)
    S.chain([
      [6.4, -1.6, 10.8],
      [10.0, -4.2, 13.8],
      [13.0, -6.2, 17.0]
    ], 3.6, 2.7, skin);
    S.ell(13.6, -6.6, 17.6, 1.6, 1.5, 1.3, nail);
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hand_call_me_gesture_iso;
},
function(){
const skate_spinner_board_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 46, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [20, 32, 68], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#182038"), SWOOSH = hx("#8ee8ff"), WHITE = hx("#eefcff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], dots = [], curM = null, curT = null, gid = 0, nid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) {
    o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rotAt(M, tx, ty, tz) {
      curM = M;
      curT = [tx, ty, tz];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    dot(x, y, z, c) {
      dots.push([Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), c]);
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const aqua = ramp("#2eb2f2", 0.45), aquaHi = ramp("#a4f0ff", 0.25), navy = ramp("#1e3d78", 0.52);
  const padDk = ramp("#22589c", 0.46), centerDisc = ramp("#d8f6ff", 0.22);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const spin = wt;
    const Rspin = Rz(spin);

    const cs = Math.cos(spin), sn = Math.sin(spin);
    // 7 smoothly joined curved rocker deck segments rotating horizontally around center
    S.grp(() => {
      for (let i = -3; i <= 3; i++) {
        const sx = i * 4.5;
        const sz = (i * i) * 0.65;
        const slope = -Math.atan(0.064 * sx);
        const segLen = 2.95;
        const halfW = 6.2 - Math.abs(i) * 0.32;
        const pat = (x, y, z, nz) => {
          if (nz < -0.25) return navy;
          if (nz < 0.35) return z > 0.4 ? aquaHi : navy;
          const gx = sx + x;
          if (Math.abs(i) <= 1 && Math.hypot(gx * 0.45, y) < 4.5) {
            if (Math.hypot(gx, y) < 1.9) return centerDisc;
            return (((Math.round(gx) + Math.round(y)) & 1) === 0) ? padDk : aqua;
          }
          if (Math.abs(y) > halfW - 1.15 || Math.abs(i) === 3) return aquaHi;
          return aqua;
        };
        S.rotAt(mul(Rspin, Ry(slope)), cs * sx, sn * sx, 2 + sz);
        S.box(0, 0, 0, segLen, halfW, 1.45, aqua, pat);
        S.end();
      }
    });

    // Subtle floating spin trail dots orbiting beneath the curved tips
    for (let k = 0; k < 2; k++) {
      const baseA = spin + k * Math.PI;
      for (let s = 1; s <= 5; s++) {
        const a = baseA - s * 0.16;
        S.dot(Math.cos(a) * 19.5, Math.sin(a) * 19.5, 4.5 - s * 0.4, s < 3 ? WHITE : SWOOSH);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      if (d[0] >= 2 && d[0] < size - 2 && d[1] >= 2 && d[1] < size - 2) {
        const i = d[1] * size + d[0];
        if (!buf[i]) buf[i] = d[2];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return skate_spinner_board_iso;
},
function(){
const eraser_dust_broom_mini_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 24, 54], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#231526"), CRUMB = hx("#fff4ea"), CRUMBD = hx("#c9bab0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const panY = ramp("#f5d665", 0.44), panDk = ramp("#d9a932", 0.5), rubber = ramp("#667285", 0.52);
  const blue = ramp("#5aa8f0", 0.46), blueLt = ramp("#96d2ff", 0.34), bristle = ramp("#e8dcc4", 0.38), bristDk = ramp("#bca88c", 0.48);
  const hole = ramp("#4a3a30", 0.5);

  function build(t, S) {
    // Mini pastel-yellow dustpan facing +x (open mouth toward front-right)
    S.grp(() => {
      // Scoop floor with rubber front lip along +x
      S.box(-4, 2, 1.2, 11.2, 9.5, 1.2, panY, (x, y, z, nz) => {
        if (x > 5.8) return rubber;
        if (nz > 0.5 && x < -1.5) return panDk;
        return panY;
      });
      // Left (+y), right (-y), back (-x) raised scoop walls
      S.box(-5.2, 10.6, 3.8, 10.0, 1.1, 3.2, panY);
      S.box(-5.2, -6.6, 3.8, 10.0, 1.1, 3.2, panY);
      S.box(-14.6, 2, 4.4, 1.2, 9.6, 3.8, panDk);
      // Stubby handle sticking back toward -x
      S.box(-20.2, 2, 5.2, 5.6, 2.5, 1.5, panY, (x, y, z, nz) => nz > 0.5 && Math.hypot(x + 23.0, y - 2) < 1.3 ? hole : panY);
    }, true);

    // Double sweep motion across the dustpan lip (frames 4-16 & 20-32, rest 32-48)
    let sw = 0, lift = 0;
    if (t >= 4 && t < 16) {
      const u = (t - 4) / 12;
      sw = Math.sin(u * Math.PI);
      lift = Math.sin(u * Math.PI) * 0.4;
    } else if (t >= 20 && t < 32) {
      const u = (t - 20) / 12;
      sw = Math.sin(u * Math.PI);
      lift = Math.sin(u * Math.PI) * 0.5;
    }
    const bx = 9.8 - sw * 7.8;
    const by = -4.2 + sw * 4.5;
    const bz = 5.5 + lift;

    // Blue-handled mini broom sweeping at an angle
    S.grp(() => {
      S.rot(mul(Rz(-0.35 + sw * 0.35), Rx(-0.22 - sw * 0.14)), [bx, by, bz]);
      // Thick flared bristle block
      S.box(bx, by, bz + 0.5, 3.4, 6.2, 3.8, bristle, (x, y, z) => {
        if (z < bz - 2.0) return ((Math.floor(y * 1.4 + 20) & 1) === 0) ? bristDk : bristle;
        return ((Math.floor(y * 1.4 + 20) & 1) === 0) ? bristDk : bristle;
      });
      // Wood/blue shoulder cap
      S.box(bx, by, bz + 5.2, 3.2, 6.0, 1.8, blueLt);
      // Short blue handle grip
      S.box(bx - 0.5, by, bz + 10.6, 2.2, 2.8, 4.4, blue);
      S.ell(bx - 0.5, by, bz + 14.8, 2.2, 2.8, 2.1, blueLt);
      S.end();
    }, true);

    // Tiny eraser crumb specks gathered inside the dustpan
    const crumbs = [
      [-6.5 - sw * 1.5, 0.2, 2.8], [-3.2 - sw * 2.0, 3.8, 2.8], [-8.8, 4.6, 2.8], [0.5 - sw * 2.5, 1.4, 2.8]
    ];
    for (const c of crumbs) S.ell(c[0], c[1], c[2], 0.9, 0.75, 0.65, ramp("#fff4ea", 0.35));
    void CRUMB; void CRUMBD;
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return eraser_dust_broom_mini_iso;
},
function(){
const charred_cedar_plank_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 42, OY = 63, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [14, 12, 22], L = [228, 232, 245];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#0e0a14");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const charDk = ramp("#24222f", 0.6), charMid = ramp("#383446", 0.52), grainS = ramp("#76788e", 0.36);
  const grainHi = ramp("#aeb2c8", 0.28), ashTop = ramp("#524f63", 0.45), sheenA = flat("#d8e2f8"), sheenB = flat("#ffffff");

  function render(t) {
    const sheenZ = -6 + (t / N) * 58;
    const pl = [1, 0, 0, 4.4, -1, 0, 0, 4.4, 0, 1, 0, 11.4, 0, -1, 0, 11.4, 0, 0, 1, 41.5, 0, 0, -1, 0];
    col.fill(0); dep.fill(-1e9); buf.fill(0);

    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let i = 0; i < pl.length; i += 4) {
          const den = pl[i] + pl[i + 1] + pl[i + 2], num = pl[i + 3] - (pl[i] * X0 + pl[i + 1] * Y0);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const hx0 = X0 + hi, hy0 = Y0 + hi, hz0 = hi;
        const nx = pl[bi], ny = pl[bi + 1], nz = pl[bi + 2];
        const i = y * size + x;
        dep[i] = X0 + Y0 + 3 * hi;

        let r = charMid;
        if (nz > 0.5) {
          // Top crosscut end-grain annual growth rings
          const ring = Math.sin(Math.hypot(hx0 + 2.5, hy0 - 1.2) * 1.45);
          r = ring > 0.45 ? grainS : ring < -0.5 ? charDk : ashTop;
        } else if (ny > 0.5) {
          // Wide front-left face (+y): concentric yakisugi cathedral wood-grain rings
          const wave = Math.sin(hy0 * 0.35) * 2.2;
          const kx = Math.hypot((hy0 - 0.5) * 1.4, (hz0 - 18.5 + wave) * 0.24);
          const ring = Math.sin(kx * 2.0 + Math.sin(hz0 * 0.14) * 1.2);
          const crack = Math.abs(Math.sin(hx0 * 2 + hy0 * 0.85));
          const isRidge = ring > 0.42;
          const shDist = Math.abs((hz0 - hy0 * 0.45) - sheenZ);
          if (isRidge && shDist < 1.2) r = sheenB;
          else if (isRidge && shDist < 3.0) r = sheenA;
          else if (isRidge && ring > 0.75) r = grainHi;
          else if (isRidge) r = grainS;
          else if (ring < -0.68 || crack < 0.08) r = charDk;
          else r = charMid;
        } else {
          // Dark charred side thickness edge (+x) with fine vertical cracks
          const vert = Math.sin(hy0 * 1.35 + Math.sin(hz0 * 0.22) * 0.8);
          r = vert > 0.65 ? grainS : vert < -0.45 ? charDk : charMid;
        }
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return charred_cedar_plank_iso;
}
]);
