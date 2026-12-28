window.pixelBatch("6821-iso",[
function(){
const iced_matcha_float_cup_iso = (() => {
  // 白アイス乗せの冷たい抹茶フロート 12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pxOut = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  let prims = [], sparks = [], lines = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const G = {
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { G.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    ngon(cx, cy, z0, z1, r, n, mat, pat, rot = 0) {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      G.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const n = Math.max(1, Math.ceil(l / Math.max(0.9, Math.min(r0, r1) * 0.65)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, t = (i + k) / (pts.length - 1), rr = r0 + (r1 - r0) * t;
            G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rr, rr, rr, mat, pat);
          }
        }
      });
    },
    line(p, q, c, tol = 4) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), hx(c), tol]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, hx(c || "#ffe66d")]); },
    spark2(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, hx(c || "#ffe66d")]); },
    steam(p, h, f, seed, per) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        const ph = ((k - f * 12 / (per / 2) + seed * 5) % 10 + 10) % 10;
        if (ph >= 6.8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI * 2 / per * 2 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c; }
  function render(t, build) {
    prims = []; sparks = []; lines = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, G);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(S - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * S + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * S + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x; if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x; if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c, tol] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && (!col[y * S + x] || dep[y * S + x] <= a[2] + (b[2] - a[2]) * k / n + tol)) buf[y * S + x] = c;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r < 1) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    pxOut.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _build = (t, G) => {
        OY = 60; K = 1.18;
        const MTC = ramp("#4d9e38", 0.48), VAN = ramp("#fffdf5", 0.25), GLS = ramp("#cbe6f7", 0.32), CHR = ramp("#e0343a", 0.45);
        const bob = Math.sin(t * Math.PI * 2 / 48 * 2) * 1.4;
        G.cyl(0, 0, 0, 3, 12, 11, GLS);
        G.cyl(0, 0, 3, 28, 10, 13.5, MTC);
        G.tube(0, 0, 27, 29.5, 14, 14, 1.4, 27, GLS);
        G.ball([0, 0, 31 + bob], 9.2, VAN);
        G.ball([4, 2, 41 + bob], 3.5, CHR);
        G.chain([[5, 2, 44 + bob], [10, 2, 48 + bob]], 0.9, 0.9, ramp("#4a2e1c", 0.4));
        G.steam([-13, 0, 18], 11, t, 0, 48);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    render(f, _build);
    return canvas;
  };
})();
return iced_matcha_float_cup_iso;
},
function(){
const wooden_clack_crocodile_iso = (() => {
  // 口をパクパク開く木製ワニ玩具 12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pxOut = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  let prims = [], sparks = [], lines = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const G = {
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { G.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    ngon(cx, cy, z0, z1, r, n, mat, pat, rot = 0) {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      G.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const n = Math.max(1, Math.ceil(l / Math.max(0.9, Math.min(r0, r1) * 0.65)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, t = (i + k) / (pts.length - 1), rr = r0 + (r1 - r0) * t;
            G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rr, rr, rr, mat, pat);
          }
        }
      });
    },
    line(p, q, c, tol = 4) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), hx(c), tol]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, hx(c || "#ffe66d")]); },
    spark2(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, hx(c || "#ffe66d")]); },
    steam(p, h, f, seed, per) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        const ph = ((k - f * 12 / (per / 2) + seed * 5) % 10 + 10) % 10;
        if (ph >= 6.8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI * 2 / per * 2 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c; }
  function render(t, build) {
    prims = []; sparks = []; lines = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, G);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(S - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * S + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * S + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x; if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x; if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c, tol] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && (!col[y * S + x] || dep[y * S + x] <= a[2] + (b[2] - a[2]) * k / n + tol)) buf[y * S + x] = c;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r < 1) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    pxOut.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _build = (t, G) => {
        OY = 52; K = 1.18;
        const GRN = ramp("#4ca84c", 0.48), WOD = ramp("#c4844b", 0.48), WHT = flat("#fffdf5"), BLK = flat("#1a1524");
        const snap = Math.max(0, Math.sin(t * Math.PI * 2 / 48 * 4)) * 0.36;
        const hop = Math.abs(Math.sin(t * Math.PI * 2 / 48 * 2)) * 1.4;
        for (const [wx, wy] of [[-5,-8],[-5,8],[10,-8],[10,8]]) G.ell(wx, wy, 3, 3.2, 1.8, 3.2, WOD);
        G.rot([1,0,0,0,1,0,0,0,1], [0,0,0], [0,0,hop]);
        G.box(0, 0, 8, 8, 6.2, 4.2, GRN);
        G.chain([[8, 0, 7], [22, 0, 5]], 3.8, 1.4, GRN);
        // Lower wooden jaw
        G.box(-14, 0, 5.5, 8.5, 5.2, 1.5, GRN);
        // Snapping upper crocodile snout hinged at (-6, 0, 8)!
        G.rot(Ry(snap), [-6, 0, 8]);
        G.box(-14, 0, 9.5, 8.5, 5.2, 2.0, GRN);
        G.ball([-9, -3.5, 13], 2.2, WHT); G.ball([-9, 3.5, 13], 2.2, WHT);
        G.ball([-10.5, 3.5, 13], 1.1, BLK);
        G.end();
        G.end();
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    render(f, _build);
    return canvas;
  };
})();
return wooden_clack_crocodile_iso;
},
function(){
const porcelain_blue_vase_iso = (() => {
  // 白地に青い唐草の丸い磁器花瓶 12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pxOut = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  let prims = [], sparks = [], lines = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const G = {
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { G.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    ngon(cx, cy, z0, z1, r, n, mat, pat, rot = 0) {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      G.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const n = Math.max(1, Math.ceil(l / Math.max(0.9, Math.min(r0, r1) * 0.65)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, t = (i + k) / (pts.length - 1), rr = r0 + (r1 - r0) * t;
            G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rr, rr, rr, mat, pat);
          }
        }
      });
    },
    line(p, q, c, tol = 4) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), hx(c), tol]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, hx(c || "#ffe66d")]); },
    spark2(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, hx(c || "#ffe66d")]); },
    steam(p, h, f, seed, per) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        const ph = ((k - f * 12 / (per / 2) + seed * 5) % 10 + 10) % 10;
        if (ph >= 6.8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI * 2 / per * 2 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c; }
  function render(t, build) {
    prims = []; sparks = []; lines = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, G);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(S - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * S + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * S + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x; if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x; if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c, tol] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && (!col[y * S + x] || dep[y * S + x] <= a[2] + (b[2] - a[2]) * k / n + tol)) buf[y * S + x] = c;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r < 1) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    pxOut.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _build = (t, G) => {
        OY = 59; K = 1.18;
        const PRC = ramp("#eef4fc", 0.32), BLU = ramp("#234a9e", 0.45);
        const rotA = t * Math.PI * 2 / 48;
        const pat = (x, y, z) => {
          const a = Math.atan2(y, x) + rotA;
          if (Math.abs(z - 5) < 1.3 || Math.abs(z - 31) < 1.3) return BLU;
          return (Math.sin(a * 4 + z * 0.45) > 0.72) ? BLU : PRC;
        };
        G.cyl(0, 0, 0, 6, 9.5, 8.5, PRC, pat);
        G.ell(0, 0, 17, 15.5, 15.5, 13.5, PRC, pat);
        G.tube(0, 0, 27, 38, 7.2, 8.2, 1.6, 28, PRC, pat);
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    render(f, _build);
    return canvas;
  };
})();
return porcelain_blue_vase_iso;
},
function(){
const wooden_croquet_mallet_iso = (() => {
  // 縞模様の木製クロッケー木槌と球 12fps・48コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pxOut = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  let prims = [], sparks = [], lines = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const G = {
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { G.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    ngon(cx, cy, z0, z1, r, n, mat, pat, rot = 0) {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      G.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const n = Math.max(1, Math.ceil(l / Math.max(0.9, Math.min(r0, r1) * 0.65)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, t = (i + k) / (pts.length - 1), rr = r0 + (r1 - r0) * t;
            G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rr, rr, rr, mat, pat);
          }
        }
      });
    },
    line(p, q, c, tol = 4) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), hx(c), tol]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, hx(c || "#ffe66d")]); },
    spark2(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, hx(c || "#ffe66d")]); },
    steam(p, h, f, seed, per) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        const ph = ((k - f * 12 / (per / 2) + seed * 5) % 10 + 10) % 10;
        if (ph >= 6.8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI * 2 / per * 2 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c; }
  function render(t, build) {
    prims = []; sparks = []; lines = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, G);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(S - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * S + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * S + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x; if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x; if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c, tol] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && (!col[y * S + x] || dep[y * S + x] <= a[2] + (b[2] - a[2]) * k / n + tol)) buf[y * S + x] = c;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r < 1) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    pxOut.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const _per = 48;
  
  const _build = (t, G) => {
        OY = 54;
        const WOD = ramp("#d99d62", 0.48), RED = ramp("#e63b3e", 0.45), BLU = ramp("#2d67c4", 0.45);
        const u = t / 48;
        const sw = u < 0.3 ? Math.sin(u / 0.3 * Math.PI) * -0.4 : u < 0.45 ? Math.sin((u - 0.3) / 0.15 * Math.PI) * 0.16 : 0;
        const roll = u >= 0.36 ? Math.sin(Math.min(1, (u - 0.36) / 0.64) * Math.PI) * 11 : 0;
        G.ball([11 + roll, 2, 5.5], 5.5, BLU);
        G.rot(Ry(sw), [-8, 0, 38]);
        G.cyl(-8, 0, 8, 38, 1.6, 1.6, WOD);
        G.cyl(-8, 0, 31, 38, 1.9, 1.9, RED);
        G.chain([[-8, -9, 5], [-8, 9, 5]], 4.8, 4.8, WOD);
        G.ell(-8, -5, 5, 5.1, 1.4, 5.1, RED);
        G.ell(-8, 5, 5, 5.1, 1.4, 5.1, RED);
        G.end();
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    render(f, _build);
    return canvas;
  };
})();
return wooden_croquet_mallet_iso;
},
function(){
const wooden_castanet_pair_iso = (() => {
  // 赤い紐で結んだ木製カスタネット 12fps・36コマ
  const S = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const pxOut = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, K = 1;
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [46, 18, 56], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.26), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf6"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  let prims = [], sparks = [], lines = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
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
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  const G = {
    rot(M, pivot, move) {
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0 || 1), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { G.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    ngon(cx, cy, z0, z1, r, n, mat, pat, rot = 0) {
      const pts = [];
      for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      prism(0, z0, z1, pts, mat, pat);
    },
    chain(pts, r0, r1, mat, pat) {
      G.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          const n = Math.max(1, Math.ceil(l / Math.max(0.9, Math.min(r0, r1) * 0.65)));
          for (let j = 0; j <= n; j++) {
            const k = j / n, t = (i + k) / (pts.length - 1), rr = r0 + (r1 - r0) * t;
            G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rr, rr, rr, mat, pat);
          }
        }
      });
    },
    line(p, q, c, tol = 4) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), hx(c), tol]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, hx(c || "#ffe66d")]); },
    spark2(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, hx(c || "#ffe66d")]); },
    steam(p, h, f, seed, per) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        const ph = ((k - f * 12 / (per / 2) + seed * 5) % 10 + 10) % 10;
        if (ph >= 6.8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI * 2 / per * 2 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 3) mist.push([x + 1, s[1] - k]);
      }
    },
    scr
  };
  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1; const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C; if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C; if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3) buf[y * S + x] = c; }
  function render(t, build) {
    prims = []; sparks = []; lines = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, G);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.415 + 1, ry = K * p.r * 1.225 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(S - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(S - 5, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * S + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * S + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz, hnx, hny); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x; if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x; if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [a, b, c, tol] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && (!col[y * S + x] || dep[y * S + x] <= a[2] + (b[2] - a[2]) * k / n + tol)) buf[y * S + x] = c;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && !buf[y * S + x]) buf[y * S + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) put(mx, my, MIST);
    for (const [sx, sy, r, c] of sparks) {
      if (r < 1) continue;
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(sx - k, sy, cc); put(sx + k, sy, cc); put(sx, sy - k, cc); put(sx, sy + k, cc);
      }
    }
    pxOut.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const _per = 36;
  
  const _build = (t, G) => {
        OY = 48; K = 1.32;
        const WOD = ramp("#994e22", 0.52), RED = ramp("#e63b3e", 0.45);
        const sf = t % 18;
        const open = sf < 10 ? Math.sin(sf / 10 * Math.PI) * 0.48 : 0;
        G.ell(0, 0, 0, 15, 13, 5.2, WOD);
        G.rot(Ry(-open), [-13, 0, 4]);
        G.ell(0, 0, 7.5, 15, 13, 5.5, WOD);
        G.end();
        G.chain([[-14, -4, 6], [-21, 0, 12], [-14, 4, 6]], 1.8, 1.8, RED);
        if (sf >= 9 && sf < 17) G.spark([16, 4, 16], 3, "#ff5c6b");
      };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % _per) + _per) % _per;
    render(f, _build);
    return canvas;
  };
})();
return wooden_castanet_pair_iso;
},
function(){
const pressed_autumn_leaf_sheet_iso = (() => {
  // 押し花にした紅葉の和紙シート 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CREAM = hx("#fffdf6");
  const paper = [hx("#b89c78"), hx("#dac4a3"), hx("#ebd9bd"), hx("#f5e8d1"), hx("#fcf4e4")];
  const paperEdge = hx("#9d8164");
  const fibA = hx("#c7ab86"), fibB = hx("#fff9ed"), goldF = hx("#ebb92d"), goldD = hx("#c4841c");
  const redLeaf = [hx("#4a121f"), hx("#7f1928"), hx("#b4282b"), hx("#da4732"), hx("#f27441")];
  const redVein = hx("#4a121f"), redHi = hx("#ffa360");
  const ginkLeaf = [hx("#633c0f"), hx("#9e6214"), hx("#ce8e1a"), hx("#ebb92d"), hx("#fae062")];
  const ginkVein = hx("#9e6214"), ginkHi = hx("#fff4a8");
  const rusLeaf = [hx("#592218"), hx("#8c3b20"), hx("#c44e2b"), hx("#e36e3b"), hx("#fa9a5a")];
  const castCol = hx("#755a4e");

  const LX = -0.32, LY = 0.44, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.22 ? 2 : l > -0.25 ? 1 : 0; }
  function deckle(u, s) { return Math.sin(u * 13 + s) * 0.45 + Math.cos(u * 27 + s * 1.7) * 0.24; }

  // Compact true 3D iso sheet (35×32 → ~81% occ!) with gently curling corners
  let spSin = 0, spCos = 1;
  function warp3(u, v, ph) {
    const x = (u - 0.5) * 35;
    const y = (v - 0.5) * 32;
    const tr = u > 0.55 && v < 0.42 ? (u - 0.55) * (0.42 - v) : 0;
    const br = u > 0.52 && v > 0.52 ? (u - 0.52) * (v - 0.52) : 0;
    const bl = u < 0.35 && v > 0.58 ? (0.35 - u) * (v - 0.58) : 0;
    const wave = Math.sin(ph + u * 2.5 - v * 1.6) * 0.85 * (0.25 + u * 0.75);
    const z = tr * (26 + spSin * 6) + br * (13 + spCos * 3.5) + bl * 5 + wave + 2.4;
    return [x - tr * 4.5 - br * 1.8, y + tr * 3.2, z];
  }

  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y));
    const sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  function pip(px3, py3, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > py3) !== (yj > py3) && px3 < (xj - xi) * (py3 - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const fibers = [
    [0.14, 0.14, 0.28, 0.21, fibA], [0.68, 0.14, 0.83, 0.20, fibA],
    [0.13, 0.78, 0.30, 0.85, fibA], [0.76, 0.72, 0.90, 0.81, fibA],
    [0.52, 0.10, 0.62, 0.17, fibB], [0.16, 0.50, 0.25, 0.61, fibB]
  ];
  const goldFlecks = [[0.18, 0.22], [0.77, 0.25], [0.22, 0.72], [0.69, 0.79], [0.83, 0.56]];

  const maplePoly = [
    [0, -0.34], [0.065, -0.14], [0.22, -0.26], [0.13, -0.07],
    [0.31, -0.05], [0.14, 0.04], [0.23, 0.17], [0.075, 0.11],
    [0.02, 0.19], [-0.02, 0.19], [-0.075, 0.11], [-0.23, 0.17],
    [-0.14, 0.04], [-0.31, -0.05], [-0.13, -0.07], [-0.22, -0.26], [-0.065, -0.14]
  ];
  const ginkgoPoly = [[0, 0.15]];
  for (let i = 0; i <= 14; i++) {
    const a = -Math.PI * 0.88 + (i / 14) * Math.PI * 0.76;
    const notch = i === 7 ? -0.08 : (i === 6 || i === 8) ? -0.02 : 0;
    const r = 0.28 + notch;
    ginkgoPoly.push([Math.cos(a) * r, Math.sin(a) * r + 0.10]);
  }
  const smallPoly = [[0, -0.13], [0.08, -0.04], [0.065, 0.05], [0, 0.11], [-0.065, 0.05], [-0.08, -0.04]];

  // Precompute local masks for all 3 leaves ONCE at init for super-fast per-frame rendering!
  function bakeLeaf(poly, step, rays) {
    const pts = [];
    for (let ly = -0.35; ly <= 0.35; ly += step) {
      for (let lx = -0.33; lx <= 0.33; lx += step) {
        if (!pip(lx, ly, poly)) continue;
        let vein = false;
        for (const [vx, vy] of rays) {
          const ll = Math.hypot(vx, vy) || 1;
          const proj = (lx * vx + ly * vy) / (ll * ll);
          if (proj >= 0.06 && proj <= 0.90 && Math.abs(lx * vy - ly * vx) / ll < 0.015) { vein = true; break; }
        }
        const hi = lx < -0.05 && ly < -0.09 && Math.abs(lx + 0.09) < 0.035 && Math.abs(ly + 0.13) < 0.04;
        pts.push([lx, ly, vein ? 1 : hi ? 2 : 0]);
      }
    }
    return pts;
  }
  const maplePts = bakeLeaf(maplePoly, 0.014, [[0, -0.29], [0.18, -0.21], [0.25, -0.05], [0.18, 0.12], [-0.18, -0.21], [-0.25, -0.05], [-0.18, 0.12]]);
  const ginkgoPts = bakeLeaf(ginkgoPoly, 0.014, [[0, -0.20], [-0.13, -0.16], [-0.20, -0.06], [0.13, -0.16], [0.20, -0.06]]);
  const smallPts = bakeLeaf(smallPoly, 0.018, [[0, -0.10], [0, 0.08]]);

  function drawBakedLeaf(pts, cu, cv, sc, ang, rmp, veinC, hiC, id, ph, stemEnd) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < pts.length; i++) {
      const [lx, ly, kind] = pts[i];
      const u = cu + (lx * ca - ly * sa) * sc;
      const v = cv + (lx * sa + ly * ca) * sc;
      if (u < 0.03 || u > 0.97 || v < 0.03 || v > 0.97) continue;
      const p = warp3(u, v, ph);
      const l = 0.56 + (lx * -0.5 + ly * -0.6) * 0.95 + (u > 0.55 ? 0.12 : 0);
      const c = kind === 1 ? veinC : kind === 2 ? hiC : rmp[shade(l)];
      putPt(p[0], p[1], p[2] + 0.3, id, veinC, veinC, false);
      putPt(p[0], p[1], p[2] + 1.15, id, c, veinC, true);
    }
    for (let t = 0; t <= 1; t += 0.06) {
      const lx = stemEnd[0] * t, ly = stemEnd[1] * t + 0.09 * (1 - t);
      const p = warp3(cu + (lx * ca - ly * sa) * sc, cv + (lx * sa + ly * ca) * sc, ph);
      putPt(p[0], p[1], p[2] + 1.0, id, veinC, veinC, true);
    }
  }

  function render(f) {
    const ph = (f / N) * Math.PI * 2;
    spSin = Math.sin(ph); spCos = Math.cos(ph);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Pre-grid 3D curling handmade washi sheet (super fast ~0.4ms!)
    const NU = 60, NV = 56;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      const edgeV = j <= 1 || j >= NV - 1;
      for (let i = 0; i <= NU; i++) {
        const u = i / NU;
        const edgeU = i <= 1 || i >= NU - 1;
        const u2 = edgeU ? u + deckle(v, i < 2 ? 5.7 : 2.1) * 0.012 : u;
        const v2 = edgeV ? v + deckle(u, j < 2 ? 0.4 : 4.3) * 0.012 : v;
        const p = warp3(u2, v2, ph);
        if (edgeU || edgeV) {
          putPt(p[0], p[1], p[2] - 1.1, 1, paperEdge, OUT, false);
          putPt(p[0], p[1], p[2] - 2.3, 1, paperEdge, OUT, false);
        }
        if ((i & 1) === 0 && (j & 1) === 0) putPt(p[0] + 0.8, p[1] + 0.8, 0.2, 2, castCol, OUT, false);

        const slope = (u > 0.55 && v < 0.42 ? 0.22 : 0) - (u > 0.72 && v > 0.72 ? 0.35 : 0);
        const nl = 0.68 + slope + Math.sin(ph + u * 2.5 - v * 1.6) * 0.12 - (u * 0.16 + v * 0.18);
        let c = paper[shade(nl)];
        if (i <= 2 || j <= 2) c = CREAM;
        else if (u > 0.78 && v > 0.78 && u + v > 1.72) c = paper[0];
        else if (u > 0.78 && v > 0.78 && Math.abs(u + v - 1.72) < 0.03) c = paperEdge;
        for (let g = 0; g < goldFlecks.length; g++) {
          const [gu, gv] = goldFlecks[g];
          if (Math.abs(u - gu) < 0.018 && Math.abs(v - gv) < 0.018) { c = u > gu ? goldD : goldF; break; }
        }
        for (let k = 0; k < fibers.length; k++) {
          const [u0, v0, u1, v1, fc] = fibers[k];
          const dx = u1 - u0, dy = v1 - v0, ll = dx * dx + dy * dy;
          const tt = ((u - u0) * dx + (v - v0) * dy) / ll;
          if (tt >= 0 && tt <= 1 && Math.abs((u - u0) * dy - (v - v0) * dx) < 0.0018) { c = fc; break; }
        }
        putPt(p[0], p[1], p[2], 3, c, paperEdge, false);
      }
    }

    // 2. Raised pressed autumn leaves conforming cleanly to curled sheet
    drawBakedLeaf(smallPts, 0.76, 0.28, 1.0, 0.55, rusLeaf, hx("#592218"), hx("#ffc090"), 4, ph, [0.02, 0.19]);
    drawBakedLeaf(ginkgoPts, 0.61, 0.64, 1.04, 0.42, ginkLeaf, ginkVein, ginkHi, 5, ph, [0.02, 0.25]);
    drawBakedLeaf(maplePts, 0.32, 0.40, 1.08, -0.35, redLeaf, redVein, redHi, 6, ph, [-0.02, 0.29]);

    // Thin washi fiber wisps draped over leaf stems
    for (const [u0, v0, u1, v1] of [[0.20, 0.52, 0.42, 0.56], [0.54, 0.72, 0.72, 0.68]]) {
      for (let t = 0; t <= 1; t += 0.05) {
        const p = warp3(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, ph);
        putPt(p[0], p[1], p[2] + 1.35, 7, paper[4], paper[3], false);
      }
    }

    // 3. Crease lines & crisp exterior outline
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 4.5)) { c = lin[j]; break; }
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

    // Breeze glint near lifting corner
    const sk = (f + 4) % N;
    if (sk < 10) {
      const sp = warp3(0.92, 0.14, ph);
      const sx = Math.round(OX + (sp[0] - sp[1]) + 1);
      const sy = Math.round(OY + (sp[0] + sp[1]) * 0.5 - sp[2] - 2);
      const r = [0, 1, 2, 2, 1, 1, 2, 1, 0, 0][sk];
      const set = (a, b, v) => { if (a >= 2 && b >= 2 && a <= size - 3 && b <= size - 3) buf[b * size + a] = v; };
      if (r > 0) {
        set(sx, sy, WHITE);
        for (let k = 1; k <= r; k++) {
          const v = k === r ? goldF : WHITE;
          set(sx - k, sy, v); set(sx + k, sy, v); set(sx, sy - k, v); set(sx, sy + k, v);
        }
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
return pressed_autumn_leaf_sheet_iso;
},
function(){
const wooden_garlic_press_iso = (() => {
  // 木製すりこぎと小さな薬味鉢 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1;
    const zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0;
    if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], motes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    seg3(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const l = Math.hypot(dx, dy, dz) || 1;
      const pm = curM, pt = curT;
      curM = rotFromZ(dx, dy, dz);
      curT = [a[0], a[1], a[2]];
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat });
      curM = pm; curT = pt;
    },
    scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.18 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9);
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / (dz || 1e-9);
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.25;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const clay = ramp("#b8643c", 0.55);
  const clayRib = ramp("#91482c", 0.55);
  const clayFoot = ramp("#6b3222", 0.5);
  const inner = ramp("#c9925a", 0.5);
  const innerGrv = ramp("#7f5434", 0.55);
  const sesame = ramp("#e0aa4f", 0.45);
  const seedHi = ramp("#fff1bd", 0.2);
  const herb = ramp("#6cb342", 0.4);
  const wood = ramp("#cc8c4b", 0.48);
  const woodRing = ramp("#a36732", 0.52);

  function build(t) {
    const a = (t / N) * Math.PI * 2;
    // Glazed foot ring base
    S.cyl(0, 0, -2, 2.2, 12.2, 12.8, clayFoot);
    // Main terracotta ribbed suribachi mortar bowl with thick lip & radial inner grooves (kushi-me)
    S.tube(0, 0, 1.5, 20.5, 11.8, 22.8, 3.0, 7.5, clay, (x, y, z, i, nz) => {
      if (i) {
        const ang = Math.atan2(y, x);
        const gr = Math.sin(ang * 20);
        if (nz > 0.7) return sesame;
        return gr > 0.25 ? innerGrv : inner;
      }
      if (nz > 0.6) {
        // Small clay pouring spout notch on front-right lip
        if (x > 16 && Math.abs(y - 2) < 3.5) return clayFoot;
        return clay;
      }
      if (z < 4.5) return clayFoot;
      return Math.sin(z * 1.45) > 0.45 ? clayRib : clay;
    });
    // Fragrant golden ground sesame mound inside the bowl
    S.ell(0, 0, 8.8, 12.6, 12.6, 4.2, sesame, (x, y, z) => {
      const s = ((Math.round(x * 3.1 + y * 5.7) % 13) + 13) % 13;
      if (s === 0) return herb;
      if (s === 2 || s === 5) return seedHi;
      return sesame;
    });
    // Orbiting 3D wooden surikogi pestle
    const tip = [Math.cos(a) * 6.5, Math.sin(a) * 6.5, 10.5];
    const top = [Math.cos(a + 0.22) * 14.5 + 3, Math.sin(a + 0.22) * 14.5 - 3, 39.5];
    S.line_(() => {
      S.grp(() => {
        S.seg3(tip, top, 4.6, 2.8, wood, (x, y, z, i, nz) => {
          if (z < 4.5) return sesame;
          if (z > 24 && z < 26.8) return woodRing;
          if (nz > 0.75) return seedHi;
          return wood;
        });
        S.ell(tip[0], tip[1], tip[2], 4.2, 4.2, 3.6, sesame);
      });
    });

    // Subtle tiny sesame / spice motes floating above bowl
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 9) % N;
      const u = k / N;
      if (u < 0.75) {
        const p = S.scr(Math.cos(i * 2.1 + u * 4) * 9, Math.sin(i * 2.1 + u * 4) * 9, 18 + u * 21);
        motes.push([p[0], p[1], i === 2 ? hx("#8dc252") : hx("#fff1bd")]);
      }
    }
  }

  function render(t) {
    prims = []; motes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
    for (const [mx, my, mc] of motes) {
      if (mx >= 3 && my >= 3 && mx <= size - 4 && my <= size - 4) {
        buf[my * size + mx] = mc;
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
return wooden_garlic_press_iso;
},
function(){
const starlight_ribbon_trail_iso = (() => {
  // 星屑を纏う蒼いリボン軌跡 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  const OUT = hx("#1b1c3a"), WHITE = hx("#ffffff");
  const frontR = [hx("#1f54ab"), hx("#2884de"), hx("#48baff"), hx("#8ce2ff"), hx("#d1f5ff")];
  const backR = [hx("#172052"), hx("#2e2e78"), hx("#3a3fa1"), hx("#5050bd"), hx("#6d77d9")];
  const edgeCol = hx("#173170");
  const trailA = hx("#48baff"), trailB = hx("#8ce2ff"), trailL = hx("#173170");
  const g0 = hx("#9c6218"), g1 = hx("#e3a62b"), g2 = hx("#ffdc5c"), g3 = hx("#fff3a8");
  const s0 = hx("#2869a8"), s1 = hx("#78cfff"), s2 = hx("#c7f0ff");

  const LX = -0.35, LY = 0.45, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  // Graceful compact S-helix twisting diagonally bottom-left to top-right (~82% occ!)
  function spine(t, ph) {
    const env = Math.sin(t * Math.PI);
    const s = Math.sin(t * Math.PI * 2.0 + 0.15);
    const bx = (t - 0.5) * 32;
    const by = (0.5 - t) * 18;
    const bz = (t - 0.5) * 36 + s * 6.5 * env;
    const wave = s * 10.5 + Math.sin(ph - t * 6.283) * 1.4 * env;
    const x = bx - wave * 0.45;
    const y = by + wave * 0.72;
    const taper = Math.pow(Math.max(0.01, env), 0.76);
    const twist = t * Math.PI * 2.2 - 0.4 + Math.sin(ph) * 0.16;
    const w = 0.55 + 3.9 * taper;
    return [x, y, bz, w, twist];
  }

  function frameVec(t, ph) {
    const e = 0.01;
    const a = spine(Math.max(0, t - e), ph), b = spine(Math.min(1, t + e), ph);
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;
    let rx = -ty, ry = tx, rz = 0;
    const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl;
    let ux = ty * rz - tz * ry, uy = tz * rx - tx * rz, uz = tx * ry - ty * rx;
    const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    const tw = spine(t, ph)[4], c = Math.cos(tw), s = Math.sin(tw);
    return [rx * c + ux * s, ry * c + uy * s, rz * c + uz * s, -rx * s + ux * c, -ry * s + uy * c, -rz * s + uz * c];
  }

  function putPt(x, y, z, id, c, ln, isHard) {
    const sx = Math.round(OX + (x - y)), sy = Math.round(OY + (x + y) * 0.5 - z);
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = isHard ? 1 : 0; }
  }

  function drawStar(cx, cy, cz, r, rimC, bodyC, hiC, id) {
    if (r <= 0) return;
    const sx = Math.round(OX + (cx - cy)), sy = Math.round(OY + (cx + cy) * 0.5 - cz);
    const d = cx + cy + cz + 14;
    const set = (pxX, pxY, c, ln) => {
      if (pxX < 5 || pxY < 5 || pxX > size - 6 || pxY > size - 6) return;
      const i = pxY * size + pxX;
      if (d >= dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = 1; }
    };
    set(sx, sy, WHITE, rimC);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? bodyC : k === r - 1 ? hiC : WHITE;
      set(sx - k, sy, c, rimC); set(sx + k, sy, c, rimC); set(sx, sy - k, c, rimC); set(sx, sy + k, c, rimC);
    }
    if (r >= 3) {
      set(sx - 1, sy - 1, hiC, rimC); set(sx + 1, sy - 1, hiC, rimC);
      set(sx - 1, sy + 1, bodyC, rimC); set(sx + 1, sy + 1, bodyC, rimC);
    }
  }

  const dust = [
    [0.16, -3, -4, -3, 0, true], [0.26, 4, 5, 4, 6, false], [0.36, -5, -2, 5, 12, true],
    [0.46, 5, 4, -5, 18, false], [0.56, -4, 6, 4, 24, true], [0.66, 5, -5, 4, 30, false],
    [0.76, -5, -4, -4, 36, true], [0.84, 3, 5, 3, 42, false], [0.32, 3, 5, -4, 9, false],
    [0.60, -3, -5, 5, 21, true]
  ];

  function render(f) {
    const ph = (f / N) * Math.PI * 2;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Companion sky-blue ribbonlet trailing gracefully along S-curve
    for (let i = 0; i <= 100; i++) {
      const t = 0.08 + (i / 100) * 0.84;
      const p = spine(t, ph - 0.6);
      putPt(p[0] + 3.5, p[1] + 4.0, p[2] - 4.0, 1, i % 3 === 0 ? trailB : trailA, trailL, false);
      putPt(p[0] + 3.5, p[1] + 4.0, p[2] - 4.9, 1, trailL, trailL, false);
    }

    // 2. Main true 3D twisting silk ribbon band (slender S-curve with distinct front/back twists!)
    for (let i = 0; i <= 150; i++) {
      const t = i / 150;
      const sp = spine(t, ph), fv = frameVec(t, ph), w = sp[3];
      const isFront = -(fv[3] + fv[4] + fv[5]) >= 0;
      const sgn = isFront ? 1 : -1;
      const nl = ((fv[3] * LX + fv[4] * LY + fv[5] * LZ) * sgn) / LL;
      const pulse = Math.pow(Math.max(0, Math.sin(t * 9 - ph * 2)), 4) * 0.35;
      const vSteps = Math.max(4, Math.ceil(w * 2.8));
      for (let j = 0; j <= vSteps; j++) {
        const u = (j / vSteps) * 2 - 1, off = u * w;
        const px3 = sp[0] + fv[0] * off, py3 = sp[1] + fv[1] * off, pz3 = sp[2] + fv[2] * off;
        const edgeShade = 1 - Math.abs(u) * 0.42;
        const sheen = isFront ? Math.exp(-Math.pow((u + 0.25) * 3.0, 2)) * 0.38 : 0;
        const lv = Math.max(0, Math.min(1, (nl * 0.55 + 0.45) * edgeShade + sheen + pulse));
        const rmp = isFront ? frontR : backR;
        const idx = lv > 0.85 ? 4 : lv > 0.62 ? 3 : lv > 0.38 ? 2 : lv > 0.18 ? 1 : 0;
        putPt(px3, py3, pz3, isFront ? 2 : 3, (isFront && lv > 0.94) ? WHITE : rmp[idx], edgeCol, false);
        if (Math.abs(u) > 0.8) putPt(px3 - fv[3] * 0.65, py3 - fv[4] * 0.65, pz3 - fv[5] * 0.65, 4, edgeCol, OUT, false);
      }
    }

    // 3. Stardust sparks framed compactly around the twisting ribbon
    for (let i = 0; i < dust.length; i++) {
      const [bt, ox, oy, oz, delay, isGold] = dust[i];
      const u = ((f - delay + N) % N) / N;
      const sp = spine(bt, ph);
      const r = u < 0.15 ? 1 : u < 0.34 ? 2 : u < 0.58 ? 2 : u < 0.76 ? 1 : 0;
      if (r > 0) drawStar(sp[0] + ox * (0.4 + u * 0.65), sp[1] + oy * (0.4 + u * 0.65), sp[2] + oz * 0.5 + Math.sin(u * Math.PI) * 2.8, r, isGold ? g0 : s0, isGold ? g2 : s1, isGold ? g3 : s2, 10 + i);
    }
    const pulseA = [2, 3, 3, 2, 2, 1, 1, 2, 2, 3, 2, 1][Math.floor(f / 4) % 12];
    const pulseB = [3, 2, 1, 1, 2, 3, 3, 2, 2, 1, 2, 3][Math.floor(f / 4) % 12];
    const p1 = spine(0.24, ph), p2 = spine(0.76, ph);
    drawStar(p1[0] + 5, p1[1] + 5, p1[2] - 3, pulseA, g0, g2, g3, 30);
    drawStar(p2[0] - 5, p2[1] - 5, p2[2] + 3, pulseB, s0, trailA, s2, 31);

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
return starlight_ribbon_trail_iso;
},
function(){
const level_up_chevron_badge_iso = (() => {
  // 三連矢印が昇るレベルアップUI 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function goldRamp(glow) {
    const base = [hx("#592814"), hx("#944914"), hx("#c97914"), hx("#e8a81e"), hx("#f9d238"), hx("#fff078")];
    if (glow <= 0.15) return [base[0], base[1], base[2], base[3], base[4]];
    if (glow <= 0.48) return [base[1], base[2], base[3], base[4], base[5]];
    if (glow <= 0.78) return [base[2], base[3], base[4], base[5], hx("#fff8bd")];
    return [base[3], base[4], base[5], hx("#fff8bd"), hx("#ffffff")];
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), Y0 = hx("#fff8bd"), R0 = hx("#f08c2b"), G4 = hx("#f9d238"), G3 = hx("#e8a81e"), G1 = hx("#944914");

  // Rotate local XZ plane by -45° around Z so chevron V-shape spans horizontally left-right on iso screen, pointing straight UP!
  const CA = 0.70710678, SA = -0.70710678;
  const M45 = [CA, -SA, 0, SA, CA, 0, 0, 0, 1];

  let prims = [], sparks = [], motes = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push([ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function ypr(y0, y1, pts, mat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    const bc = [M45[0] * c[0] + M45[1] * c[1], M45[3] * c[0] + M45[4] * c[1], c[2]];
    prims.push({ pl: polyPlanes(pts).concat(cap).flat(), bc, r, mat, id: gid || ++nid, s: strong });
  }
  function scr(x, y, z) {
    const wx = M45[0] * x + M45[1] * y, wy = M45[3] * x + M45[4] * y;
    return [Math.round(OX + (wx - wy)), Math.round(OY + (wx + wy) * 0.5 - z)];
  }

  const LX = -0.30, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.54 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const ox = M45[0] * X0 + M45[3] * Y0, oy = M45[1] * X0 + M45[4] * Y0;
    const dx = M45[0] + M45[3], dy = M45[1] + M45[4];
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    return true;
  }

  function addChevron(zBase, halfW, rise, thick, hy, glow) {
    const rmp = goldRamp(glow);
    gid = ++nid; strong = true;
    ypr(-hy, hy, [[0, zBase + rise + thick], [-halfW, zBase + thick], [-halfW + 1.0, zBase], [0, zBase + rise]], rmp);
    ypr(-hy, hy, [[halfW, zBase + thick], [0, zBase + rise + thick], [0, zBase + rise], [halfW - 1.0, zBase]], rmp);
    // Crisp bright chamfer top bevel cap
    gid = ++nid; strong = false;
    const capR = glow > 0.4 ? [rmp[3], rmp[4], rmp[4], Y0, WHITE] : rmp;
    ypr(-hy + 1.0, hy - 1.0, [[0, zBase + rise + thick + 1.2], [-halfW + 1.8, zBase + thick + 0.8], [-halfW + 1.3, zBase + thick - 0.1], [0, zBase + rise + thick - 0.2]], capR);
    ypr(-hy + 1.0, hy - 1.0, [[halfW - 1.8, zBase + thick + 0.8], [0, zBase + rise + thick + 1.2], [0, zBase + rise + thick - 0.2], [halfW - 1.3, zBase + thick - 0.1]], capR);
    gid = 0; strong = false;
  }

  function build(t) {
    const sweep = t / 26;
    const glowAt = (c) => Math.max(0, 1 - Math.abs(sweep - c) / 0.28);
    const lift = Math.sin((t / N) * Math.PI * 2) * 1.1;

    // 3 solid thick beveled golden upward arrows cleanly facing the viewer!
    addChevron(-10 + lift, 15.5, 10.5, 6.2, 4.2, glowAt(0.18));
    addChevron(3.5 + lift, 16.8, 11.2, 6.5, 4.4, glowAt(0.45));
    addChevron(17.5 + lift, 18.0, 11.8, 6.8, 4.6, glowAt(0.72));

    for (let i = 0; i < 4; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const u = ((t + i * 9) % N) / N;
      if (u > 0.08 && u < 0.88) {
        const p = scr(side * (20 + (i >= 2 ? 2 : 0)), 0, -8 + u * 40);
        motes.push([p[0], p[1], u > 0.45 ? G4 : R0]);
        motes.push([p[0], p[1] + 1, G3]);
      }
    }

    const apex = scr(0, 0, 39.5 + lift);
    const burst = t >= 18 && t <= 33 ? t - 18 : -1;
    if (burst >= 0) {
      const sizes = [1, 3, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0, 0];
      if (sizes[burst] > 0) sparks.push([apex[0], apex[1], sizes[burst], burst < 6 ? G4 : R0]);
      if (burst >= 2 && burst <= 10) {
        const d = Math.round((burst - 1) * 0.65);
        motes.push([apex[0] - 8 - d, apex[1] + 2, burst < 6 ? WHITE : G4]);
        motes.push([apex[0] + 8 + d, apex[1] + 2, burst < 6 ? WHITE : G4]);
      }
    } else {
      const id = [1, 2, 1, 0, 0, 1][Math.floor(t / 3) % 6];
      if (id > 0) sparks.push([apex[0], apex[1] + 1, id, G4]);
    }
  }

  function render(t) {
    prims = []; sparks = []; motes = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = M45[0] * hnx + M45[1] * hny, ny = M45[3] * hnx + M45[4] * hny;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [mx, my, mc] of motes) put(mx, my, mc);
    for (const [sx, sy, r, rc] of sparks) {
      put(sx, sy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? rc : WHITE;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
      }
      if (r >= 3) {
        const d = Math.floor(r * 0.56);
        for (let k = 1; k <= d; k++) {
          const c = k === d ? rc : Y0;
          put(sx - k, sy - k, c); put(sx + k, sy - k, c); put(sx - k, sy + k, c); put(sx + k, sy + k, c);
        }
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
return level_up_chevron_badge_iso;
},
function(){
const wooden_ice_sailboat_iso = (() => {
  // 氷上を滑る赤い帆のアイスボート 12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, SC = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE1 = hx("#b8e0f5"), ICE2 = hx("#e3f5ff"), ICE0 = hx("#85b9db");
  const wood = ramp("#984d2a", 0.55), woodDark = ramp("#5c2817", 0.55), seat = ramp("#e8d6b8", 0.35);
  const steel = ramp("#9cb6d4", 0.52), brass = ramp("#e6b34a", 0.45), sail = ramp("#cf3538", 0.52), cream = ramp("#f5ead4", 0.25);

  function rotFromZ(vx, vy, vz) {
    const l = Math.hypot(vx, vy, vz) || 1, zx = vx / l, zy = vy / l, zz = vz / l;
    let ax = 0, ay = 1, az = 0; if (Math.abs(zy) > 0.9) { ax = 1; ay = 0; az = 0; }
    let xx = ay * zz - az * zy, xy = az * zx - ax * zz, xz = ax * zy - ay * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, xy, yy, zy, xz, yz, zz];
  }

  let prims = [], lines = [], sprays = [], streaks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      out.push(ax === 0 ? [ey, -ex, 0, ey * p[0] - ex * p[1]] : [ey, 0, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function add(k, o, M, t) {
    o.k = k; o.M = M || null; o.t = t || null; o.id = gid || ++nid; o.s = strong;
    const c = o.c;
    o.bc = M ? [M[0] * c[0] + M[1] * c[1] + M[2] * c[2] + t[0], M[3] * c[0] + M[4] * c[1] + M[5] * c[2] + t[1], M[6] * c[0] + M[7] * c[1] + M[8] * c[2] + t[2]] : c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat) {
    add(0, { pl: [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function vpr(z0, z1, pts, mat, pat) {
    const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts, 0).concat(cap).flat(), c, r, mat, pat });
  }
  function ypr(y0, y1, pts, mat) {
    const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl: polyPlanes(pts, 1).concat(cap).flat(), c, r, mat });
  }
  function seg3(a, b, r0, r1, mat) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat }, rotFromZ(dx, dy, dz), a);
  }
  function scr(x, y, z) { return [Math.round(OX + SC * (x - y)), Math.round(OY + SC * ((x + y) * 0.5 - z)), x + y + z]; }
  function putSurf(x, y, z, id, c, ln) {
    const sx = Math.round(OX + SC * (x - y)), sy = Math.round(OY + SC * ((x + y) * 0.5 - z));
    if (sx < 3 || sy < 3 || sx > size - 4 || sy > size - 4) return;
    const i = sy * size + sx, d = x + y + z;
    if (d > dep[i]) { dep[i] = d; col[i] = c; lin[i] = ln; oid[i] = id; hard[i] = 0; }
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.55 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A; if (sa > sb) { const w = sa; sa = sb; sb = w; }
      let za = (q[2] - oz) / (dz || 1e-9), zb = (q[3] - oz) / (dz || 1e-9); if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]); const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function renderSail(t, billow, bob) {
    const mTop = [2, 0, 44 + bob], mFoot = [5, 0, 12 + bob], clew = [-19, 0, 13 + bob];
    for (let v = 0; v <= 1; v += 0.015) {
      const lx = mFoot[0] + (mTop[0] - mFoot[0]) * v, lz = mFoot[2] + (mTop[2] - mFoot[2]) * v;
      const rx = clew[0] + (mTop[0] - clew[0]) * v, rz = clew[2] + (mTop[2] - clew[2]) * v;
      for (let u = 0; u <= 1; u += 0.018) {
        const px3 = lx + (rx - lx) * u, pz3 = lz + (rz - lz) * u;
        const env = Math.sin(u * Math.PI) * (1 - v * 0.65);
        const py3 = env * (6.2 + billow * 1.4);
        const stripe = Math.abs(v - 0.30) < 0.05 || Math.abs(v - 0.62) < 0.035;
        const rmp = (stripe || u < 0.07) ? cream : sail;
        const nl = ((-0.35 + u * 0.7) * LX + 0.85 * LY + 0.25 * LZ) / LL + env * 0.18;
        putSurf(px3, py3, pz3, 40, rmp[shade(nl)], sail[0]);
      }
    }
    const jt = [3, 0, 39 + bob], jf = [24, 0, 9.5 + bob], jb = [6, 0, 12 + bob];
    for (let v = 0; v <= 1; v += 0.02) {
      const lx = jb[0] + (jt[0] - jb[0]) * v, lz = jb[2] + (jt[2] - jb[2]) * v;
      const rx = jf[0] + (jt[0] - jf[0]) * v, rz = jf[2] + (jt[2] - jf[2]) * v;
      for (let u = 0; u <= 1; u += 0.02) {
        const px3 = lx + (rx - lx) * u, pz3 = lz + (rz - lz) * u;
        const env = Math.sin(u * Math.PI) * (1 - v * 0.55);
        const py3 = env * (3.8 + billow * 0.9);
        const rmp = (v < 0.16 || u > 0.91) ? cream : sail;
        const nl = (0.3 * LX + 0.8 * LY + 0.35 * LZ) / LL + env * 0.16;
        putSurf(px3, py3, pz3, 41, rmp[shade(nl)], sail[0]);
      }
    }
    const f1 = Math.sin((t / N) * Math.PI * 6) * 1.8;
    for (let u = 0; u <= 1; u += 0.035) {
      const h = (1 - u) * 2.4;
      for (let w = -h; w <= h; w += 0.45) {
        putSurf(2 - u * 11, Math.sin(u * 4.5 - (t / N) * Math.PI * 6) * 1.6 * u, 45.2 + bob + w + f1 * u * 0.35, 42, sail[w > 0 ? 3 : 1], sail[0]);
      }
    }
  }

  function render(t) {
    const a = (t / N) * Math.PI * 2;
    const bob = Math.sin(a * 2) * 0.65, billow = Math.sin(a * 2);
    prims = []; lines = []; sprays = []; streaks = []; nid = 0; gid = 0; strong = false;

    strong = true;
    vpr(5 + bob, 9.8 + bob, [[-22, -3.2], [-10, -5.2], [10, -4.6], [23, -1.2], [23, 1.2], [10, 4.6], [-10, 5.2], [-22, 3.2]], wood, (x, y, z, i, nz) => {
      if (nz > 0.5 && x > -15 && x < -4 && Math.abs(y) < 3.0) return woodDark;
      if (x > 20) return brass;
      return wood;
    });
    box(-14, 0, 10.3 + bob, 1.4, 2.7, 0.8, seat);
    box(7, 0, 5.8 + bob, 2.4, 15.0, 1.1, wood);
    strong = false;

    for (const ry of [-13.8, 13.8]) {
      gid = ++nid; strong = true;
      box(7, ry, 3.2 + bob, 1.0, 1.0, 2.2, steel);
      ypr(ry - 0.7, ry + 0.7, [[-6, 0], [18, 0], [22, 3.0], [20, 3.6], [17, 1.6], [-6, 1.6]], steel);
      gid = 0; strong = false;
    }
    gid = ++nid; strong = true;
    ypr(-0.7, 0.7, [[-22, 0], [-14, 0], [-14, 5.5 + bob], [-20, 5.5 + bob], [-23, 2.5]], steel);
    gid = 0; strong = false;

    strong = true;
    seg3([5, 0, 9.5 + bob], [2, 0, 46.5 + bob], 1.25, 0.85, wood);
    seg3([5, 0, 12.2 + bob], [-19.5, 1.0, 13.0 + bob], 1.05, 0.8, woodDark);
    strong = false;

    lines.push([scr(2, 0, 44.5 + bob), scr(23, 0, 9.5 + bob), hx("#728aa8")]);
    lines.push([scr(2, 0, 44.5 + bob), scr(7, 14.0, 6.2 + bob), hx("#728aa8")]);
    lines.push([scr(2, 0, 44.5 + bob), scr(7, -14.0, 6.2 + bob), hx("#728aa8")]);

    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 12) % N) / N;
      const p = scr(-13 - u * 9, (i % 2 === 0 ? 1 : -1) * 9, 1.5 + Math.sin(u * Math.PI) * 3.0);
      sprays.push([p[0], p[1], u < 0.35 ? 2 : 1, i % 2 === 0 ? WHITE : ICE2]);
    }
    for (let i = 0; i < 3; i++) {
      const ln = [8, 6, 9][i];
      const ux = 14 - ((t * 2.1 + i * 12) % 30);
      const uy = [-11, 12, 2][i];
      streaks.push([scr(ux - ln, uy, 0), scr(ux, uy, 0), i === 1 ? WHITE : ICE1]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + SC * (p.bc[0] - p.bc[1]), by = OY + SC * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = SC * p.r * 1.42 + 1, ry = SC * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / SC, sy = (y + 0.5 - OY) / SC;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat; if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    renderSail(t, billow, bob);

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
    const put = (x, y, c) => { if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) buf[y * size + x] = c; };
    for (const [a0, b0, lc] of lines) {
      const n = Math.max(Math.abs(b0[0] - a0[0]), Math.abs(b0[1] - a0[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a0[0] + (b0[0] - a0[0]) * k / n), y = Math.round(a0[1] + (b0[1] - a0[1]) * k / n);
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3) {
          const i = y * size + x;
          if (!col[i] || dep[i] < a0[2] + (b0[2] - a0[2]) * k / n + 2) put(x, y, lc);
        }
      }
    }
    for (const [a0, b0, lc] of streaks) {
      const n = Math.max(Math.abs(b0[0] - a0[0]), Math.abs(b0[1] - a0[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a0[0] + (b0[0] - a0[0]) * k / n), y = Math.round(a0[1] + (b0[1] - a0[1]) * k / n);
        if (x >= 2 && y >= 2 && x <= size - 3 && y <= size - 3 && !buf[y * size + x]) put(x, y, lc);
      }
    }
    for (const [sx, sy, r, sc] of sprays) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) put(sx + dx, sy + dy, dx * dx + dy * dy > r * r - 1 && !buf[(sy + dy) * size + sx + dx] ? ICE0 : sc);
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
return wooden_ice_sailboat_iso;
}
]);
