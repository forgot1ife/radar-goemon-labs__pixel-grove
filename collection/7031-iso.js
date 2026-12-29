window.pixelBatch("7031-iso",[
function(){
const woven_burlap_roll_iso = (() => {
  // 素朴な茶色の麻布ロール素材　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 22, 34], L = [255, 244, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.56, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-6) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
        else {
          if (sb < lo) return false;
          s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const burlap = ramp("#c8985a", 0.50), burlapDk = ramp("#9a6d38", 0.55), burlapLt = ramp("#ddb57a", 0.42);
  const coreDark = ramp("#4a2f1a", 0.62), twine = ramp("#6e4b2a", 0.55), fringe = ramp("#b88a50", 0.48);

  // Coarse basket-weave crosshatch texture for 3D burlap fabric
  function weavePat(u, v) {
    const cu = Math.floor(u * 0.65 + 40) % 2;
    const cv = Math.floor(v * 0.65 + 40) % 2;
    const line = ((u * 0.65 + 40) % 1) < 0.22 || ((v * 0.65 + 40) % 1) < 0.22;
    if (line) return burlapDk;
    return ((cu ^ cv) === 0) ? burlapLt : burlap;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph) * 0.08;
    const rollAxis = Rx(-Math.PI * 0.5);

    // Main horizontal rolled jute burlap cylinder (axis along y, cut spiral face facing +y camera-left!)
    S.grp(() => {
      S.rot(rollAxis, [0, 0, 8]);
      S.cyl(0, 0, -10.5, 23.5, 13.4, 13.4, burlap, (x, y, z, nz) => {
        if (nz > 0.5) {
          // Concentric Archimedean spiral layers on the cut rolled end face
          const d = Math.hypot(x, y);
          const ang = Math.atan2(y, x);
          if (d < 3.4) return coreDark;
          const sp = ((d + ang * 0.52) % 2.8 + 2.8) % 2.8;
          if (sp < 0.78) return burlapDk;
          return d > 11.2 ? burlapLt : burlap;
        }
        // Subtle twine tie bands wrapped around roll
        if (Math.abs(z - 12.2) < 1.2 || Math.abs(z + 2.5) < 1.2) return twine;
        const th = Math.atan2(y, x) * 13.4;
        return weavePat(th, z * 1.15);
      });
      // Slight raised twine binding rings
      S.cyl(0, 0, 11.1, 13.3, 13.85, 13.85, twine);
      S.cyl(0, 0, -3.6, -1.4, 13.85, 13.85, twine);
      S.end();
    });

    // Unrolled woven burlap flap draped forward along +x ground with frayed fringe
    S.line_(() => {
      S.rot(Rx(flutter * 0.35), [8, -2, -4]);
      S.box(10.5, -1.2, -3.8, 7.6, 17.0, 1.05, burlap, (x, y) => weavePat(x * 1.1, y * 1.1));
      // Individual frayed jute fringe strands along leading front-right edge
      for (let i = -14; i <= 12; i += 2.6) {
        const lenF = 2.6 + (Math.abs(i * 3) % 3) * 0.7;
        const wave = Math.sin(ph + i * 0.4) * 0.35;
        S.box(18.6 + lenF * 0.45, i + wave, -4.1, lenF * 0.55, 0.75, 0.65, i % 2 ? fringe : burlapDk);
      }
      S.end();
    });

    // Small twine tie knot resting on top-left of roll
    S.ell(3.5, 4.5, 21.8, 2.2, 1.5, 1.4, twine);
    S.ell(1.5, 6.2, 21.0, 1.8, 1.1, 1.2, twine);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return woven_burlap_roll_iso;
},
function(){
const frost_feather_quiver_iso = (() => {
  // 雪羽根の矢が収まる青い矢筒　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 22, 58], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FROST = hx("#9ceeff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c, r, mat, pat });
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
    vpr,
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || FROST]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE]); }
  };

  const LX = -0.25, LY = 0.56, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-6) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) {
          if (zb < lo) return false;
          s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
          if (p.k === 3 && dz > 0) {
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
          s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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

  const iceBlue = ramp("#3c84d8", 0.50), deepBlue = ramp("#244c99", 0.58), silver = ramp("#dce8f8", 0.34);
  const snowHi = flat("#f2f9ff"), shaft = ramp("#c69a62", 0.45), feather = ramp("#eef6ff", 0.28);
  const featherTip = ramp("#b4d8f8", 0.35), inside = ramp("#1e2d52", 0.62);

  // 4 arrow positions nestled inside the quiver opening
  const arrows = [
    [-3.2, -2.5, 0.0],
    [3.0, -2.2, 0.5],
    [-2.5, 3.2, 1.1],
    [2.8, 2.8, 1.7]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = mul(Rz(-0.22), Ry(0.52 + Math.sin(ph) * 0.04));

    S.rot(tilt, [0, 0, 0], [-2, 0, 0]);

    // Tapered cylindrical ice-blue leather quiver with recessed mouth cavity
    S.grp(() => {
      S.tube(0, 0, -18.5, 11.5, 6.2, 8.8, 1.6, 5.0, iceBlue, (x, y, z, hin) => {
        if (hin) return inside;
        if (z < -13.0 || z > 7.8) return silver;
        if (z > -2.5 && z < -0.8) return deepBlue;
        // Crisp 6-pointed frost snowflake boss on camera-facing front side
        if (x > 2.5 && y > -5.5 && y < 5.5 && z > -10.5 && z < 4.5) {
          const dz = z + 3.0;
          const dy = y - 1.2;
          const r = Math.hypot(dy, dz);
          if (r < 4.8 && (Math.abs(dy) < 0.8 || Math.abs(dz) < 0.8 || Math.abs(Math.abs(dy) - Math.abs(dz)) < 0.9)) return snowHi;
        }
        return iceBlue;
      });
      // Rounded bottom silver end cap
      S.ell(0, 0, -18.8, 6.2, 6.2, 2.4, silver);
      // Decorative side leather carrying strap ring
      S.cyl(6.8, 3.2, 4.0, 6.5, 1.8, 1.8, silver);
    });

    // 4 arrows protruding upward with crisp sculpted white snow-feather fletching
    S.line_(() => {
      for (let i = 0; i < arrows.length; i++) {
        const [ax, ay, rot0] = arrows[i];
        const aM = mul(tilt, Rz(rot0 + Math.sin(ph + i) * 0.04));
        S.rot(aM, [0, 0, 0], [-2, 0, 0]);
        S.cyl(ax, ay, 7.0, 26.5 + (i % 2) * 2.5, 1.0, 0.9, shaft);
        // Sculpted layered snow-feather vanes radiating from shaft
        const fz0 = 15.5 + (i % 2) * 2.0, fz1 = 25.8 + (i % 2) * 2.0;
        S.vpr(fz0, fz1, [[ax, ay - 0.8], [ax + 4.4, ay], [ax, ay + 0.8]], feather, (x, y, z) => z > fz1 - 2.6 ? featherTip : feather);
        S.vpr(fz0, fz1, [[ax, ay + 0.8], [ax - 4.4, ay], [ax, ay - 0.8]], featherTip);
        S.ell(ax, ay, fz1 + 1.2, 1.15, 1.15, 1.3, snowHi);
      }
    });

    S.end();
    // Drifting opaque cyan & white frost crystal motes around the feather tips
    for (let m = 0; m < 5; m++) {
      const u = ((t + m * 10) % N) / N;
      const mx = 10 + Math.cos(m * 1.4 + ph) * 8.5 + u * 4;
      const my = -6 + Math.sin(m * 2.0 - ph) * 9.0;
      const mz = 14 + u * 16;
      if (m % 2 === 0) S.star([mx, my, mz], (u > 0.2 && u < 0.8) ? 2 : 1, FROST);
      else S.glint([mx, my, mz], WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frost_feather_quiver_iso;
},
function(){
const origami_jumping_frog_iso = (() => {
  // ぴょんと跳ねる折り紙カエル　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 52, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 52, 32], L = [240, 255, 198];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 5), rows, pal]); }
  };

  const LX = -0.25, LY = 0.56, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
    hs = hi; hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const lime = ramp("#6dd13c", 0.48), limeLt = ramp("#96eb5a", 0.36), limeDk = ramp("#3c8c26", 0.56);
  const eyePal = { K: OUT };
  const eyeDot = ["KK", "KK"];

  // Sculpted sharp arched triangular paper hull for origami frog back (higher dorsal ridge!)
  const backBody = [
    [0, 0.85, 0.52, 12.8],
    [0, -0.85, 0.52, 12.8],
    [0.26, 0, 0.96, 14.5],
    [-0.65, 0, 0.76, 15.0],
    [0, 0, -1, -2.5],
    [1, 0, 0, 19.5],
    [-1, 0, 0, 14.5]
  ];

  function build(t) {
    // 0..10: crouch anticipation, 11..28: energetic leap arc, 29..35: landing squash & settle
    let zOff = 0, pitch = -0.18, legStretch = 0, squash = 0;
    if (t < 11) {
      const u = t / 10;
      squash = Math.sin(u * Math.PI) * 1.4;
      pitch = -0.05 + u * 0.14;
      legStretch = -u * 0.25;
      zOff = -squash * 0.5;
    } else if (t < 29) {
      const u = (t - 11) / 17;
      zOff = Math.sin(u * Math.PI) * 11.5;
      pitch = -0.36 + u * 0.65;
      legStretch = Math.sin(u * Math.PI) * 0.55;
    } else {
      const u = (t - 29) / 6;
      squash = Math.sin(u * Math.PI) * 1.6;
      pitch = -0.18 + Math.sin(u * Math.PI) * 0.12;
      zOff = -squash * 0.4;
    }

    const baseM = mul(Rz(-0.18), Ry(pitch));
    S.rot(baseM, [0, 0, 7], [1, 0, zOff]);

    // Iconic folded diamond origami frog back/body hull
    S.grp(() => {
      S.pl(backBody, [2.0, 0, 9.8], 21.5, lime, (x, y, z, nz) => {
        if (Math.abs(y) < 0.75 && nz > 0.3) return limeLt;
        if (x > 8.5 && nz > 0.25) return limeLt;
        if (z < 5.0) return limeDk;
        return lime;
      });
    });

    // Crisp folded side wing front legs
    S.line_(() => {
      for (const s of [-1, 1]) {
        const y0 = s * 9.5, y1 = s * 16.5;
        S.vpr(2.5, 4.4, s > 0 ? [[7, y0], [16, y1], [20.5, y1 - 2.8], [13, y0]] : [[7, y0], [13, y0], [20.5, y1 + 2.8], [16, y1]], limeLt);
      }
    });

    // Compact accordion Z-fold rear jumping spring legs tucked underneath & behind
    S.line_(() => {
      for (const s of [-1, 1]) {
        const ext = legStretch * 5.8;
        const thigh = s > 0 ? [[-13, 8.5], [-2, 15.0], [-9, 17.8], [-18, 10.5]] : [[-13, -8.5], [-18, -10.5], [-9, -17.8], [-2, -15.0]];
        S.vpr(4.2, 8.2, thigh, lime);
        const shin = s > 0 ? [[-17 - ext, 9.2], [-9 - ext * 0.5, 16.8], [-14 - ext * 0.8, 19.5], [-21 - ext, 12.2]] : [[-17 - ext, -9.2], [-21 - ext, -12.2], [-14 - ext * 0.8, -19.5], [-9 - ext * 0.5, -16.8]];
        S.vpr(1.6 - ext * 0.15, 4.6 - ext * 0.15, shin, limeDk);
      }
    });

    // Crisp inked triangular origami eye marks stamped on forward cheeks
    S.stamp([12.8, 5.8, 10.8], eyeDot, eyePal, 14);
    S.stamp([12.8, -5.8, 10.8], eyeDot, eyePal, 14);
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return origami_jumping_frog_iso;
},
function(){
const parry_timing_spark_ui_iso = (() => {
  // ジャスト防御の交差盾剣UI　12fps・24コマ（アイソメトリック立体）
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 18, 56], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_HI = hx("#ffe259"), AMBER = hx("#ff9924");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], rays = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD_HI]); },
    ray(a, b, c) { rays.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }
  };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; rays = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const ln of rays) {
      const a = ln[0], b = ln[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), ln[2]);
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

  const blueShield = ramp("#3a7ee6", 0.48), silverRim = ramp("#e0ebf8", 0.34), gold = ramp("#ebb942", 0.40);
  const steel = ramp("#d8e6f5", 0.36), steelDk = ramp("#7a8da8", 0.50), grip = ramp("#b83034", 0.50);
  const sparkCore = flat("#fff8d6");

  // Bold kite shield cross-section in COUNTER-CLOCKWISE (y, z) order so normals point outward!
  const shieldPoly = [
    [-15.5, 16.5],
    [-14.2, -3.5],
    [0, -22.5],
    [14.2, -3.5],
    [15.5, 16.5],
    [0, 20.5]
  ];

  // Camera-plane basis vectors for dramatic unobstructed spark burst spikes
  const UX = 0.7071, UY = -0.7071, UZ = 0;
  const VX = -0.4082, VY = -0.4082, VZ = 0.8165;
  function camPt(u, v, w) {
    return [UX * u + VX * v + w * 0.577, UY * u + VY * v + w * 0.577, UZ * u + VZ * v + w * 0.577];
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const clash = Math.exp(-Math.pow((t % 12) - 2.0, 2) / 5.0);
    const recoil = clash * 2.0;

    // Thick 3D royal-blue kite shield turned BOLDLY toward the iso camera on the left!
    const shM = mul(Rz(0.76), Ry(-0.18 - clash * 0.14));
    S.grp(() => {
      S.rot(shM, [0, 0, 0], camPt(-10 - recoil * 0.8, 0, -2));
      S.xpr(-3.2, 3.2, shieldPoly, blueShield, (x, y, z) => {
        if (Math.abs(y) > 12.6 || z > 13.6 || (z < -2.0 && Math.abs(y) + (-z - 2.0) * 0.70 > 12.4)) return silverRim;
        if (Math.abs(y) * 0.78 + Math.abs(z) * 0.58 < 4.5) return gold;
        return blueShield;
      });
      S.ell(3.5, 0, 0, 1.8, 3.6, 5.0, gold);
      S.end();
    });

    // Gleaming angled 3D forged steel sword slicing diagonally down-left INTO the shield rim!
    const swM = mul(Rz(-0.78), mul(Rx(0.82 + clash * 0.14), Ry(-0.35)));
    S.line_(() => {
      S.rot(swM, [0, 0, 0], camPt(11 + recoil * 0.9, 1 + recoil * 0.4, 5));
      // Steel blade pointing toward shield (-x), hilt/grip/pommel on outer right (+x) (CCW order!)
      S.vpr(-1.8, 1.8, [[11, -3.2], [11, 3.2], [-18, 3.6], [-26, 0], [-18, -3.6]], steel, (x, y) => Math.abs(y) < 0.9 && x > -16 ? steelDk : steel);
      // Golden crossguard
      S.box(11.5, 0, 0, 2.1, 8.8, 2.6, gold);
      // Crimson wrapped grip + round golden pommel
      S.box(18.0, 0, 0, 5.2, 2.0, 2.0, grip);
      S.ell(24.2, 0, 0, 2.8, 2.8, 2.8, gold);
      S.end();
    });

    // Punchy golden parry star spark right at the crisp upper-middle clash point!
    const cPt = camPt(0.5, 2.5, 11);
    const spR = 3.5 + clash * 4.5;
    S.ell(cPt[0], cPt[1], cPt[2], 2.2 + clash * 1.8, 2.2 + clash * 1.8, 2.2 + clash * 1.8, sparkCore);
    const spikeLen = 11 + clash * 12;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.3 + Math.sin(ph) * 0.08;
      const tip = camPt(1.5 + Math.cos(a) * spikeLen, 3.5 + Math.sin(a) * spikeLen, 10);
      S.ray(cPt, tip, i % 2 ? WHITE : GOLD_HI);
    }
    S.star(cPt, Math.round(spR), AMBER);
    if (clash > 0.30) {
      S.star(camPt(12, 13, 10), 2, GOLD_HI);
      S.star(camPt(-9, -8, 10), 2, AMBER);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return parry_timing_spark_ui_iso;
},
function(){
const wax_seal_bead_jar_iso = (() => {
  // 色とりどりの封蝋ワックス粒瓶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 20, 50], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#dff2ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], glares = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function octPts(r) {
    const out = [];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return out;
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c, r, mat, pat });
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
    vpr,
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glare(a, b, c) { glares.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.25, LY = 0.56, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) < 1e-6) { if (oz < q[2] || oz > q[3]) return false; }
      else { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      if (Math.abs(A) < 1e-9) { if (C > 0) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
        else {
          if (sb < lo) return false;
          s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; glares = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * (p.rx !== undefined ? p.rx : p.r * 1.18) + 1.2, ry = K * (p.ry !== undefined ? p.ry : p.r * 1.08) + 1.2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Crisp opaque curved glass specular ribbons over the jar & wax beads (no alpha!)
    for (const ln of glares) {
      const a = ln[0], b = ln[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), ln[2]);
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

  const glass = ramp("#c6e2f8", 0.30), glassRim = ramp("#94bddf", 0.38), cork = ramp("#c48a50", 0.48), corkPore = ramp("#855228", 0.56);
  const twine = ramp("#d9c298", 0.42);
  const waxCols = [ramp("#d4323b", 0.48), ramp("#ebb93c", 0.42), ramp("#2c9e64", 0.48)];
  const OCT = octPts(4.0);

  // Carefully packed 3D pile of octagonal sealing-wax beads inside the rounded glass jar [x, y, z, colIdx, rx, ry]
    const beads = [
      [-7, -5, -12, 0], [2, -8, -12, 1], [9, -2, -12, 2],
      [-8, 4, -11, 2], [1, 3, -11, 0], [8, 7, -11, 1],
      [1, 10, -10, 2], [-3, -10, -10, 1],
      [-9, -1, -5, 1], [-1, -6, -5, 2], [8, -6, -5, 0],
      [-5, 8, -4, 0], [4, 5, -4, 1], [11, 1, -4, 2],
      [-8, -5, 2, 2], [0, -9, 2, 0], [7, -4, 2, 1],
      [-6, 4, 3, 1], [2, 6, 3, 2], [8, 4, 3, 0]
    ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.11;
    const jM = mul(Ry(tilt), Rx(Math.cos(ph) * 0.04));

    S.rot(jM, [0, 0, -4]);

    // Thick clear glass apothecary base foot & smooth solid back glass wall (zero side horn artifacts!)
    S.grp(() => {
      S.cyl(0, 0, -18.5, -13.5, 13.8, 16.0, glassRim);
      // Solid rounded rear bowl positioned cleanly behind the packed octagonal wax beads
      S.ell(-2.4, -2.4, -4.5, 14.8, 14.8, 13.6, glass);
    });

    // Packed chunky 3D octagonal wax seal beads in red, gold, and emerald green (skip redundant extra rotation matrix!)
    S.line_(() => {
      for (let i = 0; i < beads.length; i++) {
        const b = beads[i];
        S.rot(jM, [0, 0, -4]);
        S.vpr(b[2] - 2.0, b[2] + 2.0, OCT.map(p => [p[0] + b[0], p[1] + b[1]]), waxCols[b[3]]);
      }
    });

    // Restore jar orientation for neck rim, tied twine collar & cork stopper
    S.rot(jM, [0, 0, -4]);
    S.grp(() => {
      // Narrow clear glass shoulder + flared rim lip
      S.cyl(0, 0, 8.2, 13.5, 11.4, 9.6, glassRim);
      S.cyl(0, 0, 12.6, 15.0, 11.6, 11.6, glass);
      // Natural speckled cork stopper plugged into jar mouth
      S.cyl(0, 0, 14.0, 22.8, 7.6, 9.2, cork, (x, y, z) => {
        const h = Math.sin(x * 1.4 + z * 1.9) * Math.cos(y * 1.5 - z * 0.8);
        return h > 0.65 ? corkPore : cork;
      });
      // Tied twine string around glass neck + little side bow loop
      S.cyl(0, 0, 9.4, 11.2, 11.2, 10.8, twine);
      S.ell(9.0, 6.2, 10.2, 2.2, 1.5, 1.4, twine);
      S.ell(6.2, 9.4, 9.8, 1.8, 1.5, 1.3, twine);
    });

    // Crisp opaque curved white/cyan glass highlight ribbons over the front curve
    S.glare([-10.5, 14.0, 4.5], [-10.5, 14.0, -8.5], WHITE);
    S.glare([-9.0, 15.0, 2.5], [-9.0, 15.0, -4.5], ICE);
    S.glare([12.5, 11.0, 2.0], [11.5, 12.0, -6.5], ICE);

    // Sparkling wax bead facet glints shifting across the jar
    const bt = t % 24;
    if (bt >= 3 && bt <= 9) S.star([-2.5, 10.5, -4.0], [0, 1, 2, 3, 2, 1, 0][bt - 3], WHITE);
    if (bt >= 14 && bt <= 20) S.star([7.0, 6.5, 2.5], [0, 1, 2, 2, 1, 0, 0][bt - 14], hx("#fff3ba"));
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wax_seal_bead_jar_iso;
},
function(){
const baker_wire_rack_shelf_iso = (() => {
  // 鉄枠と木板のパン屋飾り棚　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SPARK = hx("#ffe98a");

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.25, Math.min(r0, r1) * 1.15), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || GOLD_SPARK]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c); } },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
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

  const staticCol = new Uint32Array(len), staticLin = new Uint32Array(len), staticBuf = new Uint32Array(len);
  const staticDep = new Float32Array(len);
  let baseReady = false;
  let crestPix = []; // [idx, x, z] cached pixels belonging to the top iron scrollwork crest for crisp sweeping sheen

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function renderStatic() {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    buildStatic(S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const crestMask = new Uint8Array(len);
    const cxArr = new Float32Array(len), czArr = new Float32Array(len);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
          if (p.isCrest) { crestMask[idx] = 1; cxArr[idx] = hlx; czArr[idx] = hlz; }
          else crestMask[idx] = 0;
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        let isSeam = false;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; isSeam = true; break; }
        }
        buf[i] = c;
        if (!isSeam && crestMask[i]) crestPix.push([i, cxArr[i], czArr[i]]);
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    staticCol.set(col); staticLin.set(lin); staticBuf.set(buf); staticDep.set(dep);
    baseReady = true;
  }
  function render(t) {
    if (!baseReady) renderStatic();
    buf.set(staticBuf);
    sparks = [];
    const sweepPos = ((t % 24) / 24) * 38 - 19;
    // Animate sweeping specular glint directly across cached 3D crest ironwork pixels
    for (let k = 0; k < crestPix.length; k++) {
      const cp = crestPix[k];
      const d = Math.abs(cp[1] - sweepPos) + Math.abs(cp[2] - 31) * 0.4;
      if (d < 1.35) buf[cp[0]] = ironGlint[0];
      else if (d < 2.9) buf[cp[0]] = ironHi[0];
    }
    S.tw(t, 4, [0, -5.6, 37.8], GOLD_SPARK);
    S.tw(t, 18, [-9.5, -5.6, 29.8], WHITE);
    S.tw(t, 31, [9.2, -5.6, 30.2], GOLD_SPARK);
    S.tw(t, 40, [-5.0, 5.0, 17.5], WHITE);
    if ((t % 24) < 6) S.glint([sweepPos * 0.45, -5.6, 34.2], WHITE);
    for (const q of sparks) {
      const r = q[2];
      if (q[4]) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const iron = ramp("#4a4862", 0.58), ironBright = ramp("#6d6d8e", 0.42);
  const ironGlint = flat("#eef2ff"), ironHi = flat("#c2cae6");
  const wood = ramp("#cc8846", 0.46), woodDark = ramp("#9c602e", 0.50), woodLip = ramp("#dfa05e", 0.36);

  // Subtle wood plank grain pattern
  const shelfPat = (x, y, z, nz) => {
    if (nz > 0.5) {
      const plank = Math.abs((y + 12) % 3.6);
      if (plank < 0.42) return woodDark;
      const w = Math.sin(x * 0.42 + y * 1.1) * 0.5 + 0.5;
      return w > 0.86 ? woodLip : (w < 0.14 ? woodDark : wood);
    }
    const stria = Math.sin(x * 0.5 + z * 1.8) * 0.5 + 0.5;
    return stria < 0.2 ? woodDark : wood;
  };

  function makeScrollSide(sx) {
    // 2 side iron legs slightly wider at bottom, curving into a decorative scroll arch
    const postF = [[sx, 7.6, -9], [sx, 7.3, -1], [sx, 5.8, 9], [sx, 4.5, 16], [sx, 3.8, 22]];
    const postB = [[sx, -7.8, -9], [sx, -7.6, 4], [sx, -7.0, 16], [sx, -5.6, 25], [sx, -2.5, 29.5]];
    S.chain(postF, 1.35, 1.05, iron, null, 1.3);
    S.chain(postB, 1.35, 1.1, iron, null, 1.3);
    // Outward curled feet at floor
    S.chain([[sx, 7.6, -9], [sx, 9.6, -10.5], [sx, 10.6, -9.2], [sx, 9.6, -8.2]], 1.25, 0.85, iron, null, 1.1);
    S.chain([[sx, -7.8, -9], [sx, -9.4, -10.2], [sx, -10.1, -8.9]], 1.2, 0.85, iron, null, 1.1);
    for (const [zf, zb, r] of [[-5.0, -3.0, 0.9], [4.5, 5.5, 0.9], [14.5, 14.5, 0.85]]) {
      S.box(sx, -0.3, (zf + zb) * 0.5 + 0.4, r, 6.4, r, iron);
    }
    // Side arch scroll curling from front top post back to rear top
    S.chain([[sx, 3.8, 22], [sx, 2.2, 26.2], [sx, -0.4, 29.0], [sx, -2.5, 29.5]], 1.1, 1.05, iron, null, 1.1);
    // Inner curly spiral on the top of each side frame
    S.chain([[sx, 2.2, 25.5], [sx, -0.6, 23.0], [sx, -3.0, 24.4], [sx, -2.4, 26.6]], 0.82, 0.65, ironBright, null, 1.0);
    // Finial ball on front top post
    S.ell(sx, 3.9, 23.0, 1.1, 1.1, 1.1, ironBright);
    // Lower scrollwork curlicue between bottom & middle shelves
    S.chain([[sx, 6.0, 1.5], [sx, 3.0, -1.2], [sx, -0.5, 0.4], [sx, -0.6, 2.4]], 0.74, 0.62, ironBright, null, 1.0);
  }

  function buildStatic(S) {
    const W = 16.5;

    // Three stepped warm wooden shelves (deeper on bottom, narrower higher up)
    const tiers = [
      { z: -4.2, cy: 0.4, hy: 7.4, hz: 1.55 },
      { z: 5.8, cy: -0.6, hy: 6.4, hz: 1.5 },
      { z: 15.8, cy: -1.6, hy: 5.2, hz: 1.45 }
    ];
    S.line_(() => {
      for (const s of tiers) {
        S.grp(() => {
          S.box(0, s.cy, s.z, W - 0.6, s.hy, s.hz, wood, shelfPat);
          S.box(0, s.cy + s.hy - 0.25, s.z + 0.1, W - 0.4, 0.45, s.hz + 0.2, woodLip);
        });
      }
    });

    // Dark wrought-iron rear horizontal support bars & X-bracing
    S.grp(() => {
      for (const s of tiers) {
        S.box(0, -7.2, s.z - 0.8, W + 0.2, 0.65, 0.7, iron);
        S.box(0, s.cy + s.hy - 0.6, s.z - s.hz - 0.35, W + 0.1, 0.5, 0.55, iron);
      }
      S.chain([[-W + 1, -7.4, -4], [0, -7.4, 5.5], [W - 1, -7.4, 15]], 0.65, 0.65, iron, null, 1.8);
      S.chain([[W - 1, -7.4, -4], [0, -7.4, 5.5], [-W + 1, -7.4, 15]], 0.65, 0.65, iron, null, 1.8);
    });

    // Left & right ornate curved wrought-iron side frames
    S.line_(() => {
      makeScrollSide(-W);
      makeScrollSide(W);
    });

    // Ornate arched back crest + twin scrollwork arabesques above top shelf
    const markStart = prims.length;
    S.line_(() => {
      const arch = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14;
        const x = -W + u * W * 2;
        const z = 25.5 + Math.sin(u * Math.PI) * 9.8;
        arch.push([x, -5.6, z]);
      }
      S.chain(arch, 1.25, 1.25, iron, null, 1.2);
      S.box(0, -5.9, 25.2, W - 1.2, 0.85, 0.85, iron);
      for (const sgn of [-1, 1]) {
        const curlA = [
          [sgn * 1.4, -5.6, 33.4],
          [sgn * 5.0, -5.6, 30.8],
          [sgn * 7.8, -5.6, 27.6],
          [sgn * 6.0, -5.6, 26.2],
          [sgn * 4.4, -5.6, 27.8]
        ];
        const curlB = [
          [sgn * 8.6, -5.6, 28.6],
          [sgn * 12.0, -5.6, 27.0],
          [sgn * 13.8, -5.6, 25.2],
          [sgn * 12.2, -5.6, 24.4]
        ];
        S.chain(curlA, 0.85, 0.65, ironBright, null, 1.0);
        S.chain(curlB, 0.78, 0.6, ironBright, null, 1.0);
      }
      S.cyl(0, -5.6, 34.4, 38.2, 1.5, 0.35, ironBright);
      S.ell(0, -5.6, 35.8, 1.8, 1.1, 1.6, ironBright);
      S.ell(0, -5.6, 38.5, 0.95, 0.95, 0.95, ironBright);
    });
    for (let i = markStart; i < prims.length; i++) prims[i].isCrest = true;

    for (const sx of [-W + 1.0, W - 1.0]) {
      for (const z of [-4.2, 5.8, 15.8]) {
        S.ell(sx, 2.0, z - 1.5, 0.75, 0.75, 0.75, ironBright);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return baker_wire_rack_shelf_iso;
},
function(){
const singapore_kaya_toast_iso = (() => {
  // 緑のジャムとバターのカヤトースト　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 22, 54], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f8fbff"), MISTL = hx("#a5a0c4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 7 + N) % 14 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed * 1.4) * 1.9);
        mist.push([x, s[1] - k]);
        if (k < h - 5) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.2;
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
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const staticBuf = new Uint32Array(len);
  let baseReady = false;
  const butterPix = []; // [idx, dVal] cached glossy butter surface pixels for animated sheen

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function renderStatic() {
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    buildStatic(S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const bMask = new Uint8Array(len), bVal = new Float32Array(len);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
          if (p.isButter) { bMask[idx] = 1; bVal[idx] = hlx + hlz * 0.55 + (p.bOff || 0); }
          else bMask[idx] = 0;
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i], seam = false;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; seam = true; break; }
        }
        buf[i] = c;
        if (!seam && bMask[i]) butterPix.push([i, bVal[i]]);
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) buf[i] = OUT;
      }
    }
    staticBuf.set(buf);
    baseReady = true;
  }
  function render(t) {
    if (!baseReady) renderStatic();
    buf.set(staticBuf);
    sparks = []; mist = []; curM = null; curT = null;
    const sheen = ((t % 24) / 24) * 28 - 10;
    for (let k = 0; k < butterPix.length; k++) {
      const d = butterPix[k][1] - sheen;
      if (d > -1.0 && d < 0.5) buf[butterPix[k][0]] = butterShine[0];
      else if (d >= 0.5 && d < 2.0) buf[butterPix[k][0]] = butterMid[0];
    }
    S.steam([-5, -3, 24], 12, t, 0);
    S.steam([3, 1, 26], 11, t, 1);
    S.steam([10, 5, 22], 9, t, 2);
    S.tw(t, 6, [6.2, 5.2, 8.8], butterShine[0]);
    S.tw(t, 28, [-3.0, -3.5, 11.2], WHITE);
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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

  const plate = ramp("#f4f6fc", 0.34), plateRim = ramp("#5ab4ae", 0.42), plateDot = flat("#7cd0c6");
  const crust = ramp("#9a5222", 0.48), toast = ramp("#f4daa0", 0.28), toastGold = ramp("#e0a250", 0.34);
  const kaya = ramp("#28b464", 0.44), kayaHi = ramp("#5ce088", 0.28);
  const butter = ramp("#f6d24c", 0.30), butterShine = flat("#fff8ca"), butterMid = flat("#ffe878");

  // Triangular toasted bread face pattern: dark brown crust around edges, golden toasted center
  function makeToastPat(tri) {
    return (x, z, ny) => {
      const b = Math.min(x - tri[0], tri[1] - x, z);
      if (ny < 0.5 && ny > -0.5) return crust;
      if (b < 2.2) return crust;
      if (b < 3.6) return toastGold;
      const speck = ((Math.round(x * 1.9) * 13 + Math.round(z * 1.9) * 7) % 11);
      return speck === 0 ? toastGold : toast;
    };
  }

  // Stand-up triangular kaya toast sandwich half constructed along XZ plane with Y thickness
  function drawSandwichHalf(M, pos, bOff) {
    const tri = [[-13.5, 0], [13.5, 0], [0, 21.5]];
    const bPat = (x, y, z, ny) => {
      if (z < 2.0 || (z > (21.5 - Math.abs(x) * 1.59) - 2.3)) return crust;
      if (Math.abs(ny) < 0.5) return crust;
      const s = ((Math.round(x * 2) * 5 + Math.round(z * 2) * 11) % 9);
      return s < 2 ? toastGold : toast;
    };
    const kPat = (x, y, z) => (Math.sin(x * 0.7 + z * 0.5) > 0.35 ? kayaHi : kaya);

    S.rot(M, [0, 0, 0], pos);
    S.line_(() => {
      S.grp(() => S.ypr(-5.4, -2.5, tri, toast, bPat));
      S.grp(() => S.ypr(-2.5, -0.3, [[-12.9, 0.3], [12.9, 0.3], [0, 20.6]], kaya, kPat));
      const b0 = prims.length;
      S.grp(() => S.box(0.5, 0.9, 6.2, 8.8, 1.55, 4.4, butter));
      S.grp(() => S.box(-2.8, 0.6, 12.2, 4.6, 1.35, 3.0, butter));
      for (let i = b0; i < prims.length; i++) { prims[i].isButter = true; prims[i].bOff = bOff; }
      S.grp(() => S.ypr(2.0, 5.0, tri, toast, bPat));
    });
    S.end();
  }

  function buildStatic(S) {
    const platePat = (x, y, z, nz) => {
      const r2 = x * x + y * y;
      if (nz > 0.5) {
        if (r2 > 432 && r2 < 540) {
          const ang = Math.atan2(y, x);
          return Math.abs(Math.sin(ang * 8)) > 0.72 ? plateDot : plateRim;
        }
        return plate;
      }
      return (z < 0.8 && r2 > 324) ? plateRim : plate;
    };
    const M2 = mul(Rz(0.46), mul(Rx(0.18), Ry(-0.06)));
    drawSandwichHalf(M2, [5.6, 4.2, 1.0], 4);
    const M1 = mul(Rz(-0.08), Rx(-0.10));
    drawSandwichHalf(M1, [-4.8, -5.0, 0.8], 0);
    S.line_(() => {
      S.tube(0, 0, -1.6, 2.2, 20.5, 24.4, 3.2, 0.2, plate, platePat);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return singapore_kaya_toast_iso;
},
function(){
const clockmaker_gable_shop_iso = (() => {
  // 大きな歯車看板の時計修理店　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [50, 20, 56], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6fc"), MISTL = hx("#9d97ba");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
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

  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len);
  const baseDep = new Float32Array(len), baseOid = new Int16Array(len), baseHard = new Uint8Array(len);
  let baseReady = false, staticNid = 0;

  function rasterPrims() {
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function renderStatic() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    buildStatic(S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
    rasterPrims();
    baseCol.set(col); baseLin.set(lin); baseDep.set(dep); baseOid.set(oid); baseHard.set(hard);
    staticNid = nid + 1;
    baseReady = true;
  }
  function render(t) {
    if (!baseReady) renderStatic();
    col.set(baseCol); lin.set(baseLin); dep.set(baseDep); oid.set(baseOid); hard.set(baseHard); buf.fill(0);
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = staticNid; gid = 0; strong = false;
    buildDynamic(t, S);
    rasterPrims();
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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

  function rampRoof(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [50, 16, 44], L = [248, 178, 146];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.42)].map(pack);
  }
  const plaster = ramp("#f4e2c2", 0.40), plasterShade = ramp("#ddc29c", 0.45);
  const stone = ramp("#9a929e", 0.50), stoneDk = ramp("#726a7a", 0.52);
  const timber = ramp("#824826", 0.54), doorWood = ramp("#9c582e", 0.50);
  const roof = rampRoof("#be2c2c", 0.54), roofDk = rampRoof("#861c24", 0.58), roofHi = rampRoof("#e24a3c", 0.40);
  const gold = ramp("#ebb438", 0.46), goldDark = ramp("#b2741e", 0.50), goldHi = flat("#fff09a");
  const iron = ramp("#4a4a5e", 0.55);
  const glowA = flat("#ffd256"), glowB = flat("#fff4b0");

  // Cobblestone foundation pattern
  const stonePat = (x, y, z) => {
    const row = Math.floor((z + 4) / 2.2);
    const off = (row % 2) * 2.5;
    const u = Math.abs(x) > Math.abs(y) ? y : x;
    if (((z + 4) % 2.2) < 0.38 || Math.abs((u + off + 40) % 4.6) < 0.4) return stoneDk;
    return ((row + Math.floor((u + 20) / 4.6)) % 3 === 0) ? stoneDk : stone;
  };

  // Scalloped red clay tile roof pattern
  const roofPat = (x, y, z) => {
    const rz = (z - 15) * 1.15;
    const row = Math.floor(rz / 3.0);
    const frac = (rz % 3.0 + 3.0) % 3.0;
    const off = (row % 2) * 1.9;
    const tx = ((x + off + 40) % 3.8);
    if (frac < 0.48) return roofDk;
    if (tx < 0.42) return roofDk;
    if (frac > 2.35) return roofHi;
    return roof;
  };

  const W = 12.0, D = 12.5;
  const gx = W + 2.2, gy = 0.0, gz = 21.8;

  function buildStatic(S) {
    S.box(W + 1.0, gy, gz, 1.9, 1.0, 1.0, iron);

    S.line_(() => {
      const slopeLen = Math.hypot(D + 2.6, 15.2);
      const halfY = slopeLen / 2;
      const ang = Math.atan2(15.0, D + 2.4);
      S.box(0, 0, 32.8, W + 2.8, 1.4, 1.4, roofDk);
      S.rot(Rx(-ang), [0, 0, 31.6], [0, 0, 0]);
      S.grp(() => S.box(0, halfY - 0.6, 31.6, W + 2.4, halfY + 0.1, 1.45, roof, roofPat));
      S.end();
      S.rot(Rx(ang), [0, 0, 31.6], [0, 0, 0]);
      S.grp(() => S.box(0, -(halfY - 0.6), 31.6, W + 2.4, halfY + 0.1, 1.45, roof, roofPat));
      S.end();
      S.rot(Rx(-ang), [W + 1.8, 0, 31.6], [0, 0, 0]);
      S.box(W + 1.8, halfY - 0.6, 31.2, 0.7, halfY + 0.1, 1.55, timber);
      S.end();
      S.rot(Rx(ang), [W + 1.8, 0, 31.6], [0, 0, 0]);
      S.box(W + 1.8, -(halfY - 0.6), 31.2, 0.7, halfY + 0.1, 1.55, timber);
      S.end();
    });

    S.line_(() => {
      S.grp(() => {
        S.ell(0.3, D + 1.25, 6.8, 0.7, 0.6, 0.7, gold);
        S.ell(-1.8, D + 1.25, 9.6, 0.9, 0.4, 1.1, glowA);
        S.box(-1.8, D + 0.45, 7.2, 3.8, 0.75, 5.2, doorWood, (x, y, z) => {
          if (Math.abs(x + 1.8) > 2.9 || z > 11.4) return timber;
          return ((Math.abs(x + 1.8) % 1.4) < 0.28) ? timber : doorWood;
        });
        S.cyl(-1.8, D + 0.45, 11.8, 12.6, 3.6, 3.6, timber);
        S.ell(-1.8, D + 0.65, 12.2, 3.6, 0.75, 2.2, timber);
        S.ell(-1.8, D + 0.85, 11.8, 2.8, 0.6, 1.8, doorWood);
      });
      S.box(-1.8, D + 1.8, 0.9, 4.6, 1.35, 1.1, stone);
    });

    S.line_(() => {
      S.grp(() => {
        S.box(W + 0.8, 0.8, 8.8, 0.4, 3.5, 3.0, glowA, (x, y, z) => {
          if (Math.abs(y - 0.8) < 0.55 || Math.abs(z - 8.8) < 0.55) return timber;
          return (z > 9.4 && y < 1.2) ? glowB : glowA;
        });
        S.box(W + 0.35, 0.8, 8.8, 0.7, 4.6, 4.0, timber);
        S.box(W + 1.0, 0.8, 4.7, 0.95, 5.1, 0.65, stone);
      });
    });

    S.line_(() => {
      S.grp(() => {
        S.box(-5.6, -5.8, 36.2, 3.1, 3.1, 1.0, roofDk);
        S.box(-5.6, -5.8, 29.8, 2.5, 2.5, 6.2, stone, stonePat);
      });
    });

    const wallPat = (x, y, z) => {
      if (z > 2.0 && z < 3.4) return timber;
      return ((Math.floor(x * 0.4 + y * 0.4 + z * 0.35) % 7) === 0) ? plasterShade : plaster;
    };
    S.grp(() => {
      S.box(0, 0, 9.2, W, D, 7.2, plaster, wallPat);
      S.xpr(-W, W, [[-D, 16.2], [D, 16.2], [0, 31.2]], plaster, wallPat);
    });
    S.grp(() => {
      S.box(W - 0.1, D - 0.1, 9.2, 1.0, 1.0, 7.4, timber);
      S.box(-W + 0.1, D - 0.1, 9.2, 1.0, 1.0, 7.4, timber);
      S.box(W - 0.1, -D + 0.1, 9.2, 1.0, 1.0, 7.4, timber);
      S.box(0, 0, 16.1, W + 0.3, D + 0.3, 0.85, timber);
    });
    S.grp(() => S.box(0, 0, -1.0, W + 0.8, D + 0.8, 3.2, stone, stonePat));
  }

  function buildDynamic(t, S) {
    const gearAngle = (t / N) * Math.PI * 2;
    S.line_(() => {
      S.grp(() => {
        S.rot(Rx(gearAngle), [gx, gy, gz], [0, 0, 0]);
        S.ell(gx + 1.45, gy, gz, 0.8, 1.05, 1.05, gold);
        S.ell(gx + 1.1, gy, gz, 1.2, 2.0, 2.0, goldDark);
        const rimPts = [];
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI / 5;
          rimPts.push([gy + Math.cos(a) * 6.5, gz + Math.sin(a) * 6.5]);
        }
        const gearPat = (x, y, z) => {
          const dy = y - gy, dz = z - gz, r2 = dy * dy + dz * dz;
          if (r2 < 4.0) return goldDark;
          if (r2 > 32.5) return goldHi;
          if (r2 < 16.8) {
            const ang = ((Math.atan2(dz, dy) + Math.PI * 2) % (Math.PI / 2));
            return (ang > 0.28 && ang < 1.28) ? iron : gold;
          }
          return gold;
        };
        S.xpr(gx - 0.85, gx + 1.0, rimPts, gold, gearPat);
        for (let i = 0; i < 4; i++) {
          S.end();
          S.rot(Rx(gearAngle + i * Math.PI / 4), [gx, gy, gz], [0, 0, 0]);
          S.box(gx + 0.05, gy, gz, 0.9, 8.6, 1.25, gold);
        }
        S.end();
      });
    });

    const chTop = scr(-5.6, -5.8, 38.2);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const sy = Math.round(chTop[1] - u * 11);
      const sx = Math.round(chTop[0] - Math.sin(u * Math.PI * 2 + k) * 2.0 + u * 2.4);
      const r = u < 0.25 ? 2 : u < 0.65 ? 2 : 1;
      if (sy > 5 && sy < 74) S.puff(sx, sy, r);
    }

    S.tw(t, 6, [gx + 1.5, gy - 3.5, gz + 8.0], goldHi[0]);
    S.tw(t, 30, [gx + 1.5, gy + 4.0, gz + 6.5], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return clockmaker_gable_shop_iso;
},
function(){
const pendulum_lissajous_sand_iso = (() => {
  // 八の字を描くリサージュ振り子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 18, 54], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.65, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.18;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const wood = ramp("#8b512c", 0.52), woodHi = ramp("#b4723e", 0.44);
  const sand = ramp("#3b2f48", 0.40);
  const brass = ramp("#e8b848", 0.42), cord = ramp("#d2c4a8", 0.36);
  const redBob = ramp("#de343f", 0.48), redHi = flat("#ff8e84");
  const trailHot = flat("#fff4a8"), trailGold = flat("#f6b842"), trailViolet = flat("#8e72d8");

  // Precompute Lissajous curve samples (figure-eight infinity in XY plane)
  const samples = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    samples.push([Math.sin(a) * 14.5, Math.sin(a * 2) * 8.2, a]);
  }

  function build(t, S) {
    const phase = (t / N) * Math.PI * 2;
    const bx = Math.sin(phase) * 14.5;
    const by = Math.sin(phase * 2) * 8.2;
    const bz = 11.4 + Math.cos(phase * 2) * 0.6;

    // 1. Round walnut wood tray filled with dark indigo sand & glowing figure-eight trail
    const sandPat = (x, y, z, hin, nz) => {
      if (!hin || nz < 0.6) return wood;
      if (Math.abs(x) > 16.6 || Math.abs(y) > 10.4) return sand;
      let minD2 = 99, bestDiff = 99;
      for (let i = 0; i < 36; i++) {
        const s = samples[i];
        const dx = x - s[0], dy = y - s[1];
        const d2 = dx * dx + dy * dy;
        if (d2 < minD2) {
          minD2 = d2;
          let diff = phase - s[2];
          if (diff < 0) diff += Math.PI * 2;
          bestDiff = diff;
        }
      }
      if (minD2 < 3.6) {
        if (bestDiff < 0.68 || minD2 < 0.65) return trailHot;
        if (bestDiff < 2.2) return trailGold;
        return trailViolet;
      }
      return sand;
    };
    S.line_(() => {
      S.tube(0, 0, -2.5, 4.2, 22.8, 23.6, 2.8, 1.4, wood, sandPat);
    });

    // 2. Twin sturdy vertical wooden pillars with brass collars & top caps
    const pxPos = 19.2;
    S.line_(() => {
      for (const sgn of [-1, 1]) {
        const px = sgn * pxPos, py = -sgn * 1.2;
        S.grp(() => {
          S.cyl(px, py, 2.6, 36.2, 2.35, 1.95, woodHi);
          S.cyl(px, py, 2.4, 5.2, 3.0, 2.5, brass);
          S.cyl(px, py, 33.4, 36.0, 2.55, 2.55, brass);
          S.ell(px, py, 37.8, 2.2, 2.2, 2.2, brass);
        });
      }
      // Horizontal wood/brass crossbar connecting both pillars
      S.chain([[-pxPos, 1.2, 34.8], [pxPos, -1.2, 34.8]], 1.65, 1.65, woodHi, null, 1.6);
      // Small brass mounting eyelets on crossbar
      S.ell(-9.5, 0.6, 34.8, 1.45, 1.45, 1.45, brass);
      S.ell(9.5, -0.6, 34.8, 1.45, 1.45, 1.45, brass);
    });

    // 3. Y-shaped suspension cord joining dynamically to knot bead and swinging red bob!
    const kx = bx * 0.42, ky = by * 0.42, kz = 24.4;
    S.chain([[-9.5, 0.6, 34.2], [kx, ky, kz]], 0.58, 0.58, cord, null, 2.0);
    S.chain([[9.5, -0.6, 34.2], [kx, ky, kz]], 0.58, 0.58, cord, null, 2.0);
    S.ell(kx, ky, kz, 1.55, 1.55, 1.55, brass);
    S.chain([[kx, ky, kz], [bx, by, bz + 2.4]], 0.55, 0.55, cord, null, 1.8);

    // 4. Glossy crimson-red weighted pendulum bob + fine brass drip tip
    S.line_(() => {
      S.grp(() => {
        S.ell(bx, by, bz, 3.6, 3.6, 3.4, redBob, (x, y, z) => (x < bx - 0.8 && y > by + 0.6 && z > bz + 1.2) ? redHi : redBob);
        S.cyl(bx, by, bz + 2.6, bz + 4.3, 1.25, 0.9, brass);
        S.cyl(bx, by, bz - 5.2, bz - 2.6, 0.35, 1.35, brass);
      });
    });

    // Sparkling glow dancing right below the swinging red bob on the sand trail
    S.tw(t, 0, [bx, by, 2.5], trailHot[0]);
    S.tw(t, 24, [bx, by, 2.5], trailHot[0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pendulum_lissajous_sand_iso;
},
function(){
const marionette_carver_elder_iso = (() => {
  // 木偶の顔を彫る優しい人形職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 56, K = 1.14;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [52, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe99a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || SPARK]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.mat;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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

  const hair = ramp("#eef2fc", 0.34), skin = ramp("#f4c8a6", 0.36);
  const shirt = ramp("#ece6da", 0.32), apron = ramp("#9a5a30", 0.50), apronDk = ramp("#6e3d20", 0.54);
  const pants = ramp("#4a3a42", 0.55), boots = ramp("#6e3a24", 0.55);
  const dollWood = ramp("#d8a066", 0.44), dollTunic = ramp("#c63838", 0.46);
  const steel = ramp("#c8d8ee", 0.36), gold = ramp("#e8b844", 0.40);
  const facePal = { K: hx("#2d1b28"), G: hx("#e8b43c"), C: hx("#ee948e"), W: hx("#f8f9ff") };

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.65;
    const nod = Math.sin(ph) * 0.08;
    const puppetArmRot = Math.sin(ph * 2) * 0.62;
    const chiselTilt = Math.sin(ph * 2 + 1.1) * 0.16;

    // 1. Chunky isometric boots & sturdy legs
    S.line_(() => {
      for (const sx of [-4.2, 4.2]) {
        S.grp(() => {
          S.cyl(sx, 0.2, -5.0, 2.5, 3.0, 2.8, pants);
          S.ell(sx, 1.4, -5.2, 3.4, 4.2, 2.3, boots);
        });
      }
    });

    // 2. Cozy stout torso + cream shirt + rich brown leather craftsman apron
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 2.2 + bob, 16.5 + bob, 8.2, 7.2, shirt);
        // Leather apron bib & skirt wrapping front (+y / +x)
        S.cyl(0.4, 0.9, 1.0 + bob, 14.2 + bob, 8.6, 7.8, apron);
        // Dark leather waist strap & pocket
        S.box(0.4, 8.3, 9.2 + bob, 4.6, 0.9, 1.0, apronDk);
        S.box(0.5, 8.4, 5.2 + bob, 4.2, 0.95, 2.8, apronDk);
        // Shoulder apron straps
        S.box(-3.6, 4.8, 13.8 + bob, 1.2, 3.0, 3.0, apronDk);
        S.box(4.2, 4.8, 13.8 + bob, 1.2, 3.0, 3.0, apronDk);
      });
    });

    // 3. Cute big chibi elder head with fluffy white hair dome, spectacles & mustache
    S.rot(Rx(nod), [0, 0, 17.5 + bob], [0, 0, 0]);
    S.line_(() => {
      S.grp(() => {
        S.ell(0, 0, 25.2 + bob, 9.8, 9.2, 9.0, skin);
        // Fluffy white side & back hair dome (classic kind craftsman look!)
        S.ell(0, -2.5, 28.4 + bob, 11.2, 9.4, 7.4, hair);
        S.ell(-9.6, -1.0, 25.4 + bob, 4.2, 5.8, 5.4, hair);
        S.ell(9.6, -1.0, 25.4 + bob, 4.2, 5.8, 5.4, hair);
        S.ell(0, -7.8, 22.8 + bob, 8.5, 4.4, 5.2, hair);
        // Cute round nose
        S.ell(0.6, 9.2, 23.6 + bob, 2.0, 1.8, 1.5, skin);
        // Bushy white mustache under nose
        S.ell(-2.4, 8.8, 20.4 + bob, 3.4, 2.1, 1.7, hair);
        S.ell(3.0, 8.8, 20.4 + bob, 3.4, 2.1, 1.7, hair);
      });
    });
    // Friendly gold-rimmed glasses & tiny warm smiling eyes stamped on face
    S.stamp([1.2, 9.0, 24.4 + bob], [
      "GGGG.GGGG",
      "GKWG.GKWG",
      "GGGG.GGGG",
      "C.......C"
    ], facePal, 11, 0, -2);
    S.end();

    // 4. Left arm (camera-left, +y/-x side) holding the adorable little wooden marionette doll!
    S.line_(() => {
      S.grp(() => {
        S.chain([[-7.2, 1.5, 13.8 + bob], [-11.8, 4.6, 12.2 + bob], [-13.2, 6.2, 14.0 + bob]], 2.6, 2.4, shirt, null, 1.6);
        S.ell(-13.4, 6.6, 14.5 + bob, 2.5, 2.5, 2.4, skin);
      });

      // Tiny articulated wooden puppet doll standing right beside his hand!
      const dx = -15.4, dy = 8.4, dz = 11.2 + bob;
      S.grp(() => {
        S.cyl(dx, dy, dz - 0.5, dz + 5.8, 3.2, 2.6, dollTunic);
        S.ell(dx, dy, dz + 8.6, 3.6, 3.5, 3.5, dollWood);
        S.cyl(dx - 1.3, dy, dz - 3.6, dz + 0.4, 1.1, 1.0, dollWood);
        S.cyl(dx + 1.3, dy, dz - 3.6, dz + 0.4, 1.1, 1.0, dollWood);
        // Right puppet arm stays down
        S.chain([[dx - 2.8, dy, dz + 4.2], [dx - 4.4, dy + 0.8, dz + 1.8]], 1.0, 0.9, dollWood, null, 1.0);
      });
      // Left puppet arm moves happily up & down!
      S.rot(Ry(puppetArmRot), [dx + 2.6, dy, dz + 4.5], [0, 0, 0]);
      S.grp(() => {
        S.chain([[dx + 2.6, dy, dz + 4.5], [dx + 5.2, dy + 1.2, dz + 6.0]], 1.05, 0.95, dollWood, null, 1.0);
      });
      S.end();
      // Cute button eyes on puppet face
      S.stamp([dx + 1.0, dy + 3.4, dz + 8.8], ["K.K", ".C."], facePal, 9, 0, 0);
    });

    // 5. Right arm (camera-right, +x side) reaching forward holding a gleaming steel chisel!
    S.line_(() => {
      S.grp(() => {
        S.chain([[7.0, 1.4, 13.8 + bob], [12.4, 1.8, 12.2 + bob], [15.4, -0.8, 14.0 + bob]], 2.6, 2.4, shirt, null, 1.8);
        S.ell(15.6, -1.0, 14.6 + bob, 2.5, 2.5, 2.4, skin);
      });
      // Chisel tilted prominently outward & upward so it reads unmistakably!
      S.rot(mul(Rx(chiselTilt), Ry(0.28)), [15.6, -1.0, 14.6 + bob], [0, 0, 0]);
      S.grp(() => {
        S.cyl(15.6, -1.0, 11.4 + bob, 17.5 + bob, 1.45, 1.65, apron);
        S.cyl(15.6, -1.0, 17.2 + bob, 18.8 + bob, 1.4, 1.4, gold);
        S.box(15.6, -1.0, 22.8 + bob, 1.5, 0.65, 4.4, steel);
      });
      S.end();
    });

    // Tiny gleaming sparkle on the steel chisel tip
    S.tw(t, 12, [17.8, -1.0, 26.8 + bob], WHITE);
    S.tw(t, 36, [-15.0, 10.2, 19.6 + bob], SPARK);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return marionette_carver_elder_iso;
}
]);
