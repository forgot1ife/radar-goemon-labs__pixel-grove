window.pixelBatch("8841-iso",[
function(){
const char_knight_hero_iso = (() => {
  // 見習い騎士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1.02;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#a85c54", "#e6a084", "#ffccb0", "#ffe0ca", "#fff2e4");
  const hair = rmp5("#422122", "#783c2a", "#ac5d38", "#cf804c", "#eba86e");
  const steel = rmp5("#3b4466", "#7282ac", "#adbde0", "#d8e4f8", "#f6faff");
  const blue = rmp5("#1c2b66", "#2b50ae", "#467ae2", "#7caaff", "#bcd8ff");
  const gold = rmp5("#6a3f1e", "#b57424", "#eab038", "#ffd86c", "#fff2aa");
  const wood = rmp5("#59321c", "#985e32", "#cf9150", "#e9b974", "#f8dfa8");
  const leather = rmp5("#3a2022", "#683b2a", "#965a38", "#bc7b50", "#d89e72");
  const pants = rmp5("#262238", "#3e3c5c", "#5e5d84", "#7e80a8", "#a0a2c6");

  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    const o = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat, pat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat, pat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function limb(a, b, r0, r1, mat) {
    grp(() => {
      for (let j = 0; j <= 2; j++) {
        const k = j / 2, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function eye2x3(p, colMain, colHi) {
    const s = scr(p[0], p[1], p[2]);
    const z = s[2] + 10;
    stamps.push([s[0], s[1] - 1, z, colMain], [s[0], s[1], z, colMain], [s[0], s[1] + 1, z, colMain]);
    stamps.push([s[0] - 1, s[1] - 1, z, colHi], [s[0] - 1, s[1], z, colMain], [s[0] - 1, s[1] + 1, z, colMain]);
  }
  function dot(p, c, dx = 0, dy = 0) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const wv = Math.sin(ph * 2 - 0.6);
    const swAng = -0.18 + 0.34 * Math.sin(ph * 2 - 0.2);
    const tz = 7.5 + bob;
    const hz = 29.8 + bob * 1.1;

    grp(() => {
      ell(0.6, 0, hz, 9.6, 10.2, 9.2, skin);
      ell(-3.0, 0, hz + 3.0, 9.4, 10.8, 8.2, hair);
      ell(-0.8, 3.4, hz + 7.2, 7.6, 7.8, 5.6, hair);
      ell(-0.6, -3.4, hz + 6.8, 7.4, 7.0, 5.4, hair);
      prm(1, -2.5, 5.5, [[-6.5, hz + 7], [-1.5, hz + 13.5], [4, hz + 7.5]], hair);
      ell(4.6, 8.0, hz + 2.8, 4.0, 3.2, 4.8, hair);
      ell(4.8, -8.0, hz + 2.6, 3.8, 3.0, 4.4, hair);
      ell(6.2, 0.8, hz + 6.2, 4.2, 8.0, 2.5, hair);
      cyl(0.2, 0, hz + 4.4, hz + 6.6, 10.5, 10.2, blue);
      box(9.8, 0.2, hz + 5.5, 1.2, 2.1, 1.7, gold);
      ell(0.2, 10.4, hz - 0.8, 2.1, 1.7, 2.4, skin);
    }, true);

    grp(() => {
      limb([0.5, 8.6, tz + 10.8], [5.8, 10.6, tz + 6.2], 2.7, 2.4, steel);
      ell(6.6, 10.2, tz + 5.5, 2.4, 2.4, 2.2, skin);
      xf(rotZ(-0.55), [7.5, 13.4, tz + 6.2]);
      ell(7.5, 13.4, tz + 6.2, 8.2, 2.1, 8.4, steel, (x, y, z) => {
        const dx = (x - 7.5) / 8.2, dz = (z - (tz + 6.2)) / 8.4;
        if (Math.hypot(dx, dz) > 0.72) return blue;
        if (Math.abs(dx) < 0.16 || Math.abs(dz) < 0.16) return gold;
        return steel;
      });
      ell(7.5, 15.1, tz + 6.2, 2.3, 1.1, 2.3, gold);
      endXf();
    }, true);

    grp(() => {
      const piv = [0.5, -9.2, tz + 11.2];
      xf(mm(rotY(swAng), rotX(0.16)), piv);
      limb(piv, [6.8, -13.6, tz + 10.2], 2.7, 2.4, steel);
      ell(7.4, -13.8, tz + 10.5, 2.5, 2.5, 2.5, skin);
      cyl(7.5, -14.2, tz + 7.4, tz + 13.2, 1.3, 1.2, leather);
      ell(7.5, -14.2, tz + 7.2, 1.8, 1.8, 1.5, gold);
      box(7.5, -14.2, tz + 13.5, 1.7, 4.2, 1.2, leather);
      prm(0, tz + 14.7, tz + 28.0, [
        [6.0, -16.2], [9.0, -16.2], [9.0, -12.2], [6.0, -12.2]
      ], wood, (x, y, z) => (Math.abs(y + 14.2) < 0.65 && z < tz + 25.5) ? leather : wood);
      prm(1, -16.2, -12.2, [
        [5.8, tz + 27.8], [9.2, tz + 27.8], [7.5, tz + 32.0]
      ], wood);
      endXf();
    }, true);

    grp(() => {
      cyl(0, 0, tz, tz + 3.4, 7.6, 6.8, blue);
      cyl(0, 0, tz + 3.2, tz + 5.6, 7.2, 7.0, leather);
      box(6.4, 0, tz + 4.4, 1.2, 2.2, 1.7, gold);
      cyl(0, 0, tz + 5.4, tz + 13.8, 6.9, 7.9, steel, (x, y, z) => {
        if (x > 5.0 && Math.abs(y) < 2.2 && z > tz + 8 && z < tz + 12) return gold;
        if (z > tz + 12.2) return blue;
        return steel;
      });
      ell(-0.5, 8.8, tz + 12.5, 4.2, 3.8, 3.6, steel);
      ell(-0.5, -8.8, tz + 12.5, 4.2, 3.8, 3.6, steel);
    }, true);

    grp(() => {
      cyl(-1.5, 4.6, 0, 7.5, 2.9, 2.7, pants);
      ell(0.6, 4.8, 2.1, 4.6, 3.0, 2.3, leather);
    }, true);
    grp(() => {
      cyl(1.8, -4.4, 0, 7.5, 2.9, 2.7, pants);
      ell(3.8, -4.4, 2.1, 4.6, 3.0, 2.3, leather);
    }, true);

    grp(() => {
      cyl(0, 0, 20.5 + bob, 24.0 + bob, 8.4, 7.6, blue);
      prm(1, -6.5, 6.5, [
        [-4, tz + 14.5], [-7.5, tz + 14.5],
        [-18.5 - wv * 2.5, tz + 4.0 + wv * 1.2], [-15.2 - wv * 2.2, tz + 1.5 + wv * 1.2]
      ], blue);
      prm(1, -7.2, 7.2, [
        [-13.5 - wv * 1.8, tz + 8.5], [-17.5 - wv * 2.5, tz + 4.5 + wv * 1.2],
        [-23.5 - wv * 3.8, tz + 1.2 + wv * 2.2], [-20.0 - wv * 3.4, tz - 1.2 + wv * 2.0]
      ], blue, (x, y, z) => (z < tz + 1.2) ? gold : blue);
    }, true);

    const fz = hz - 0.8;
    eye2x3([10.4, 3.7, fz], OUT, WHITE);
    dot([10.0, -2.2, fz], OUT, 0, -1);
    dot([10.0, -2.2, fz], OUT, 0, 0);
    dot([10.0, -2.2, fz], OUT, 0, 1);
    dot([10.0, -2.2, fz], WHITE, 0, -1);
    dot([10.1, 5.8, fz - 2.6], hx("#ff8c88"));
    dot([10.1, 5.8, fz - 2.6], hx("#ff8c88"), 1, 0);
    dot([9.4, -3.9, fz - 2.6], hx("#ff8c88"));
    dot([10.1, 0.9, fz - 3.6], hx("#8c3238"));
    dot([10.1, 0.9, fz - 3.6], hx("#8c3238"), 1, 0);
    dot([10.1, 0.9, fz - 3.6], hx("#8c3238"), 2, -1);

    const tp = t % 24;
    if (tp < 7) star([8.5, -16, tz + 30.5], [0, 1, 2, 2, 1, 0, 0][tp], hx("#fff3a0"));
    if (((t + 12) % 24) < 6) star([11, 14, tz + 12], [0, 1, 2, 1, 0, 0][(t + 12) % 24], hx("#d6eeff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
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
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_knight_hero_iso;
},
function(){
const char_white_mage_iso = (() => {
  // 白魔道士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const robe = rmp5("#4b4668", "#9094b8", "#c8cfe6", "#eef2ff", "#ffffff");
  const red = rmp5("#4f182c", "#982436", "#d63b48", "#f46c72", "#ffaaa6");
  const gold = rmp5("#6a3f1e", "#b57424", "#e8ad38", "#ffd468", "#fff0a8");
  const wood = rmp5("#3f221c", "#6c3c28", "#9b5d3a", "#be7e52", "#daa272");
  const crystal = rmp5("#1c4a82", "#3488d8", "#6ec8ff", "#b8eeff", "#f4ffff");
  const hair = rmp5("#482428", "#7c4230", "#ae633c", "#d18452", "#ebb07a");
  const shoe = rmp5("#3a1b24", "#6b2b2c", "#994238", "#c4624c", "#e48c6e");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function limb(a, b, r0, r1, mat) {
    grp(() => {
      for (let j = 0; j <= 2; j++) {
        const k = j / 2, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.9;
    const staffTilt = Math.sin(ph) * 0.09;
    const hz = 30.2 + bob;

    grp(() => {
      ell(-2.6, 0, hz + 1.4, 11.4, 11.8, 11.0, robe, (x, y, z) => {
        const d = Math.hypot(y, z - (hz - 0.5));
        if (x > 2.6 && d > 8.6) return red;
        return robe;
      });
      ell(-10.2, 0, hz + 2.2, 4.8, 5.4, 5.2, robe);
      ell(-13.8, 0, hz + 1.2, 2.8, 3.0, 2.8, robe);
      ell(2.4, 0, hz - 0.4, 8.4, 8.8, 8.4, skin);
      ell(5.2, 0.4, hz + 5.6, 4.0, 7.6, 2.2, hair);
      ell(4.6, 8.6, hz - 0.2, 2.6, 1.8, 7.2, red);
      ell(4.6, -8.6, hz - 0.2, 2.6, 1.8, 7.2, red);
    }, true);

    grp(() => {
      limb([1.0, 9.2, 20.0 + bob], [7.2, 4.4, 17.4 + bob], 3.4, 2.7, robe);
      ell(8.0, 3.4, 17.4 + bob, 2.2, 2.2, 2.1, skin);
    }, true);

    grp(() => {
      const piv = [1.0, -9.2, 20.2 + bob];
      xf(mm(rotY(staffTilt), rotX(0.08)), piv);
      limb(piv, [6.8, -13.2, 21.6 + bob], 3.3, 2.6, robe);
      ell(7.5, -13.6, 22.0 + bob, 2.2, 2.2, 2.1, skin);
      cyl(7.6, -14.2, 1.5, 36.2, 1.5, 1.3, wood);
      cyl(7.6, -14.2, 34.8, 37.5, 2.1, 3.6, gold);
      ell(7.6, -16.8, 38.6, 1.2, 1.2, 2.7, gold);
      ell(7.6, -11.6, 38.6, 1.2, 1.2, 2.7, gold);
      const hi = Math.sin(ph * 2) > 0.2;
      ell(7.6, -14.2, 41.2, 3.6, 3.6, 4.8, crystal, (x, y, z) => {
        if (z > 42.8 && x < 7.8) return [crystal[4], crystal[4], crystal[4], crystal[4], WHITE];
        if (hi && z > 39.2) return [crystal[2], crystal[3], crystal[3], crystal[4], WHITE];
        return crystal;
      });
      endXf();
    }, true);

    grp(() => {
      cyl(0, 0, 2.4 + bob * 0.3, 16.5 + bob * 0.6, 11.4, 7.6, robe, (x, y, z) => {
        if (z < 4.8 + bob * 0.3) return red;
        if (z < 6.6 + bob * 0.3 && ((Math.round(Math.atan2(y, x) * 4) & 1) === 0)) return red;
        if (x > 5.0 && Math.abs(y) < 1.2) return red;
        return robe;
      });
      cyl(0, 0, 13.5 + bob * 0.6, 15.2 + bob * 0.6, 8.6, 8.3, red);
      cyl(0, 0, 16.0 + bob * 0.7, 23.0 + bob * 0.8, 10.6, 7.4, robe, (x, y, z) => z < 17.5 + bob * 0.7 ? red : robe);
    }, true);

    grp(() => { ell(1.8, 4.4, 1.8, 3.4, 2.8, 2.0, shoe); }, true);
    grp(() => { ell(2.8, -4.2, 1.8, 3.4, 2.8, 2.0, shoe); }, true);

    const fz = hz - 0.6;
    dot([10.5, 3.4, fz], WHITE, -1, -1); dot([10.5, 3.4, fz], OUT, 0, -1);
    dot([10.5, 3.4, fz], hx("#2e7a5e"), -1, 0); dot([10.5, 3.4, fz], OUT, 0, 0);
    dot([10.5, 3.4, fz], OUT, -1, 1); dot([10.5, 3.4, fz], OUT, 0, 1);
    dot([10.0, -2.2, fz], OUT, 0, -1); dot([10.0, -2.2, fz], hx("#2e7a5e"), 0, 0);
    dot([10.0, -2.2, fz], OUT, 0, 1); dot([10.0, -2.2, fz], WHITE, -1, -1);
    dot([10.1, 5.4, fz - 2.6], hx("#ff9ea4")); dot([9.6, -3.9, fz - 2.6], hx("#ff9ea4"));
    dot([10.3, 0.7, fz - 3.6], hx("#963842")); dot([10.3, 0.7, fz - 3.6], hx("#963842"), 1, 0);

    const stBase = scr(7.6, -14.2, 42.5);
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % N) / N;
      const mx = stBase[0] + Math.sin(u * Math.PI * 2 + i * 2.1) * 7.5;
      const my = stBase[1] - u * 10;
      if (my >= 4 && mx >= 4 && mx <= S - 5) spark(mx, my, u < 0.7 ? 2 : 1, i === 1 ? hx("#d8ffd8") : hx("#9ceeff"));
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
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
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_white_mage_iso;
},
function(){
const char_thief_rogue_iso = (() => {
  // 街の盗賊　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 51, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const cloak = rmp5("#162c2b", "#205240", "#307a56", "#4ca46e", "#76cc8e");
  const tunic = rmp5("#1a1c2d", "#2c314a", "#434c6b", "#616e90", "#8492b4");
  const mask = rmp5("#141220", "#222033", "#34324c", "#4b4868", "#656282");
  const skin = rmp5("#a85c54", "#e39c82", "#ffc7a6", "#ffdcc2", "#fff0e2");
  const leather = rmp5("#361d1c", "#623526", "#8d5030", "#b37044", "#d49464");
  const gold = rmp5("#6a3f1e", "#b57424", "#e8ad38", "#ffd468", "#fff0a8");
  const blade = rmp5("#3c4460", "#7684a8", "#b4c4e0", "#e0ecff", "#ffffff");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    const o = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function limb(a, b, r0, r1, mat) {
    grp(() => {
      for (let j = 0; j <= 2; j++) {
        const k = j / 2, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.2;
    const flap = Math.sin(ph * 2 - 0.6) * 2.6;
    const spin = Math.sin(ph * 2) * 0.44;
    const tz = 6.6 + bounce;
    const hz = 27.6 + bounce * 1.1;

    grp(() => {
      ell(-1.6, 0, hz + 1.8, 12.0, 12.2, 10.6, cloak);
      ell(-10.2, 0, hz + 3.4, 5.8, 6.0, 5.2, cloak);
      ell(-14.6, 0, hz + 1.8, 3.4, 3.4, 3.0, cloak);
      ell(6.0, 0, hz + 6.4, 6.4, 9.6, 3.4, cloak);
      ell(3.6, 9.6, hz - 0.8, 4.4, 2.6, 7.8, cloak);
      ell(3.6, -9.6, hz - 0.8, 4.4, 2.6, 7.8, cloak);
      ell(2.4, 0, hz - 1.0, 8.4, 8.4, 7.8, mask);
      ell(4.6, 0, hz + 1.8, 7.2, 7.6, 2.6, skin);
    }, true);

    grp(() => {
      limb([1.5, 8.8, tz + 10.4], [6.4, 9.4, tz + 5.6], 2.6, 2.3, leather);
      ell(2.8, 9.6, tz + 3.4, 3.5, 3.1, 3.6, gold);
      cyl(2.8, 9.6, tz + 6.2, tz + 7.4, 1.5, 2.3, leather);
    }, true);

    grp(() => {
      const piv = [1.5, -9.0, tz + 10.8];
      xf(mm(rotY(spin), rotZ(-0.2)), piv);
      limb(piv, [9.2, -12.4, tz + 10.5], 2.6, 2.3, tunic);
      ell(9.8, -12.4, tz + 10.8, 2.5, 2.5, 2.4, leather);
      cyl(9.8, -12.4, tz + 7.6, tz + 13.0, 1.1, 1.1, leather);
      box(9.8, -12.4, tz + 13.4, 1.4, 3.6, 1.0, gold);
      prm(1, -14.2, -10.6, [
        [8.6, tz + 14.0], [11.0, tz + 14.0], [10.4, tz + 23.0], [9.0, tz + 25.5]
      ], blade);
      endXf();
    }, true);

    grp(() => {
      cyl(0, 0, tz, tz + 12.2, 7.2, 7.4, tunic);
      cyl(0, 0, tz + 2.6, tz + 4.8, 7.5, 7.3, leather);
      box(6.8, 0, tz + 3.7, 1.2, 2.0, 1.6, gold);
      cyl(0, 0, tz + 10.6, tz + 15.0, 9.6, 7.8, cloak);
    }, true);

    grp(() => {
      cyl(-2.2, 5.6, bounce * 0.2, 7.2 + bounce * 0.4, 2.8, 2.6, tunic);
      ell(0.8, 5.8, 2.0 + bounce * 0.2, 4.2, 3.0, 2.2, leather);
    }, true);
    grp(() => {
      cyl(2.8, -5.2, bounce * 0.35, 7.2 + bounce * 0.4, 2.8, 2.6, tunic);
      ell(5.8, -5.2, 2.0 + bounce * 0.35, 4.2, 3.0, 2.2, leather);
    }, true);

    grp(() => {
      prm(1, -7.0, 7.0, [
        [-4, tz + 14.2], [-7.5, tz + 14.0],
        [-18.8 - flap, tz + 5.2 + flap * 0.6], [-15.8 - flap, tz + 2.6 + flap * 0.6]
      ], cloak);
      prm(1, -7.6, 7.6, [
        [-14.5 - flap * 0.7, tz + 9.2], [-18.5 - flap, tz + 5.2 + flap * 0.6],
        [-24.5 - flap * 1.4, tz + 2.8 + flap * 0.9], [-21.0 - flap * 1.3, tz + 0.6 + flap * 0.8]
      ], cloak);
    }, true);

    const fz = hz + 1.8;
    dot([10.8, 3.4, fz], OUT, -1, 0); dot([10.8, 3.4, fz], hx("#ffe45c"), 0, 0);
    dot([10.8, 3.4, fz], WHITE, -1, -1); dot([10.8, 3.4, fz], OUT, 0, -1);
    dot([10.2, -2.0, fz], hx("#ffe45c"), 0, 0); dot([10.2, -2.0, fz], WHITE, 0, -1);

    const tp = t % 24;
    if (tp < 7) star([10.8, -12.8, tz + 23.5], [0, 1, 2, 2, 1, 0, 0][tp], hx("#fff6c0"));
    if (((t + 10) % 24) < 6) star([4.5, 11.4, tz + 4.5], [0, 1, 2, 1, 0, 0][(t + 10) % 24], hx("#ffe66a"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_thief_rogue_iso;
},
function(){
const char_martial_monk_iso = (() => {
  // 拳法家　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 53, K = 1.1;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const gi = rmp5("#4f4d70", "#9599bd", "#cbd2ea", "#eef2ff", "#ffffff");
  const belt = rmp5("#171526", "#27253d", "#3d3c5a", "#585678", "#747296");
  const band = rmp5("#591828", "#9e2434", "#dc3842", "#f5686a", "#ffaaa4");
  const skin = rmp5("#a65a50", "#e0987c", "#ffc4a2", "#ffdac0", "#ffefe0");
  const hair = rmp5("#1c1724", "#32283d", "#4b3b56", "#685478", "#88729a");

  let prims = [], stamps = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c;
    prims.push(o);
  }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function limb(a, b, r0, r1, mat) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(7, Math.ceil(len / Math.max(1.0, Math.min(r0, r1) * 0.85))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2], lz0 = c[2] - e[2];
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 1.8;
    const wave = Math.sin(ph * 2 - 0.8);
    const jab = Math.sin(ph * 2) * 2.0;
    const tz = 8.4 + bounce;
    const hz = 29.8 + bounce * 1.05;

    grp(() => {
      ell(0.6, 0, hz, 9.6, 10.0, 9.0, skin);
      ell(-2.4, 0, hz + 3.8, 9.6, 10.4, 7.6, hair);
      prm(1, -3, 6, [[-7, hz + 7.4], [-1.8, hz + 14.8], [4, hz + 8.4]], hair);
      prm(1, -7.2, 2, [[-4.8, hz + 6.8], [2.2, hz + 13.8], [6.4, hz + 7.6]], hair);
      ell(6.0, 0.8, hz + 6.4, 4.0, 8.4, 2.6, hair);
      cyl(0.2, 0, hz + 3.8, hz + 6.4, 10.4, 10.2, band);
      ell(0.2, 10.4, hz - 0.8, 2.1, 1.7, 2.4, skin);
      prm(1, 2.0, 5.2, [
        [-9.2, hz + 5.6], [-9.2, hz + 3.4],
        [-22.0, hz + 5.2 + wave * 3.2], [-21.5, hz + 7.6 + wave * 3.2]
      ], band);
      prm(1, -1.6, 1.4, [
        [-9.2, hz + 4.8], [-9.2, hz + 2.8],
        [-19.8, hz + 1.8 - wave * 2.5], [-19.2, hz + 4.2 - wave * 2.5]
      ], band);
    }, true);

    grp(() => {
      ell(0.4, 8.8, tz + 12.2, 3.8, 3.6, 3.4, gi);
      limb([2.0, 9.6, tz + 10.8], [10.4 + jab, 8.2, tz + 10.6], 2.5, 2.4, skin);
      ell(11.4 + jab, 8.0, tz + 10.6, 3.4, 3.3, 3.2, skin);
    }, true);
    grp(() => {
      ell(1.4, -8.8, tz + 12.2, 3.8, 3.6, 3.4, gi);
      limb([3.0, -9.4, tz + 11.0], [11.6 - jab, -7.0, tz + 11.6], 2.5, 2.4, skin);
      ell(12.6 - jab, -6.8, tz + 11.6, 3.4, 3.3, 3.2, skin);
    }, true);

    grp(() => {
      cyl(0, 0, tz, tz + 4.4, 8.8, 7.4, gi);
      cyl(0, 0, tz + 3.6, tz + 5.8, 7.9, 7.7, belt);
      box(7.2, 0, tz + 4.6, 1.2, 1.9, 1.3, belt);
      box(7.6, 1.8, tz + 1.8, 0.8, 0.9, 2.2, belt);
      box(7.6, -1.6, tz + 1.9, 0.8, 0.9, 2.0, belt);
      cyl(0, 0, tz + 5.6, tz + 14.0, 7.4, 8.2, gi, (x, y, z) => {
        if (x > 5.2 && Math.abs(y) < (z - tz - 5.5) * 0.44) return skin;
        if (x > 4.6 && Math.abs(Math.abs(y) - (z - tz - 5.5) * 0.46) < 1.0) return belt;
        return gi;
      });
    }, true);

    grp(() => {
      limb([-1.0, 4.4, 9.8 + bounce], [-2.8, 7.4, 2.0], 3.8, 3.2, gi);
      ell(-1.6, 8.4, 1.8, 3.8, 3.0, 2.0, belt);
    }, true);
    grp(() => {
      limb([1.2, -3.8, 9.8 + bounce], [3.8, -6.8, 2.0], 3.8, 3.2, gi);
      ell(5.2, -7.2, 1.8, 3.8, 3.0, 2.0, belt);
    }, true);

    const fz = hz - 0.5;
    dot([10.4, 3.7, fz + 2.0], OUT, -2, -1); dot([10.4, 3.7, fz + 2.0], OUT, -1, 0); dot([10.4, 3.7, fz + 2.0], OUT, 0, 0);
    dot([10.4, 3.7, fz - 0.5], OUT, -1, 0); dot([10.4, 3.7, fz - 0.5], OUT, 0, 0);
    dot([10.4, 3.7, fz - 0.5], OUT, -1, 1); dot([10.4, 3.7, fz - 0.5], OUT, 0, 1);
    dot([10.4, 3.7, fz - 0.5], WHITE, -1, -1);
    dot([9.8, -2.3, fz + 2.0], OUT, 0, 0); dot([9.8, -2.3, fz + 2.0], OUT, 1, -1);
    dot([9.8, -2.3, fz - 0.5], OUT, 0, 0); dot([9.8, -2.3, fz - 0.5], OUT, 0, 1);
    dot([9.8, -2.3, fz - 0.5], WHITE, 0, -1);
    dot([10.1, 0.8, fz - 3.6], hx("#7a222c")); dot([10.1, 0.8, fz - 3.6], hx("#7a222c"), 1, 0);
    dot([10.1, 0.8, fz - 3.6], WHITE, 0, -1); dot([10.1, 0.8, fz - 3.6], WHITE, 1, -1);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_martial_monk_iso;
},
function(){
const char_ranger_scout_iso = (() => {
  // 森の斥候　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.09;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const leaf = rmp5("#1c3824", "#2f6434", "#4d9444", "#7ac05a", "#aee07e");
  const hat = rmp5("#1b3422", "#2c5a30", "#46843c", "#6cb04e", "#9ad470");
  const feather = rmp5("#6a2220", "#b23e28", "#e86e38", "#ffa458", "#ffd48c");
  const leather = rmp5("#3a201d", "#663826", "#915532", "#b87648", "#d89c6c");
  const wood = rmp5("#46281c", "#744428", "#a46638", "#c88a54", "#e4b27a");
  const skin = rmp5("#a85c54", "#e39c82", "#ffc7a6", "#ffdcc2", "#fff0e2");
  const hair = rmp5("#48281d", "#744028", "#a36038", "#c68250", "#e2a874");
  const fletch = rmp5("#5c5a74", "#9aa0ba", "#d6dcf0", "#f4f6ff", "#ffffff");
  const gold = rmp5("#6a3f1e", "#b57424", "#e8ad38", "#ffd468", "#fff0a8");

  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], stamps = [], sparks = [], lines = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function bnd(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function polyPl(pts, ax) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const ps = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < n; i++) {
      const p = ps[i], q = ps[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(cap).flat(), c, r, mat });
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function limb(a, b, r0, r1, mat) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(7, Math.ceil(len / Math.max(1.0, Math.min(r0, r1) * 0.85))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }
  function ln(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.9;
    const breeze = Math.sin(ph * 2 - 0.6) * 2.2;
    const look = Math.sin(ph) * 0.15;
    const tz = 7.4 + bob;
    const hz = 28.8 + bob * 1.05;

    grp(() => {
      xf(rotZ(look), [0, 0, hz]);
      ell(0.6, 0, hz, 9.4, 9.8, 8.8, skin);
      ell(-2.8, 0, hz + 1.8, 8.8, 9.6, 7.6, hair);
      ell(5.2, 7.6, hz + 1.6, 3.4, 2.8, 4.0, hair);
      ell(5.2, -7.6, hz + 1.6, 3.4, 2.8, 4.0, hair);
      cyl(-0.8, 0, hz + 4.4, hz + 6.2, 14.2, 13.6, hat);
      ell(-1.8, 0, hz + 8.4, 9.8, 9.8, 5.6, hat);
      limb([-4.0, 0, hz + 11.4], [-13.2, 0.5, hz + 10.8], 4.2, 1.8, hat);
      prm(1, 6.2, 9.6, [
        [2.2, hz + 7.4], [-1.0, hz + 8.6],
        [-8.2, hz + 16.8], [-3.8, hz + 17.8]
      ], feather);
      dot([10.0, 3.5, hz - 0.6], WHITE, -1, -1);
      dot([10.0, 3.5, hz - 0.6], OUT, 0, -1); dot([10.0, 3.5, hz - 0.6], OUT, -1, 0);
      dot([10.0, 3.5, hz - 0.6], OUT, 0, 0); dot([10.0, 3.5, hz - 0.6], OUT, -1, 1); dot([10.0, 3.5, hz - 0.6], OUT, 0, 1);
      dot([9.4, -2.1, hz - 0.6], OUT, 0, -1); dot([9.4, -2.1, hz - 0.6], OUT, 0, 0);
      dot([9.4, -2.1, hz - 0.6], OUT, 0, 1); dot([9.4, -2.1, hz - 0.6], WHITE, -1, -1);
      dot([9.6, 5.4, hz - 2.9], hx("#ff9490"));
      dot([9.8, 0.8, hz - 3.9], hx("#8a3634")); dot([9.8, 0.8, hz - 3.9], hx("#8a3634"), 1, 0);
      endXf();
    }, true);

    grp(() => {
      limb([0.5, 8.8, tz + 10.5], [6.4, 10.4, tz + 8.5], 2.4, 2.2, leather);
      limb([5.2, 14.2, tz + 0.5], [8.8, 14.8, tz + 8.5], 1.15, 1.1, wood);
      limb([8.8, 14.8, tz + 8.5], [4.0, 13.8, tz + 17.0], 1.1, 1.1, wood);
      ln([5.2, 14.2, tz + 0.5], [4.0, 13.8, tz + 17.0], hx("#ece4d4"));
    }, true);

    grp(() => {
      limb([1.2, -9.0, tz + 10.8], [6.6, -10.2, tz + 6.4], 2.4, 2.1, leather);
    }, true);

    grp(() => {
      cyl(0, 0, tz, tz + 12.6, 7.4, 7.6, leather);
      cyl(0, 0, tz + 2.8, tz + 4.8, 7.8, 7.6, wood);
      box(7.0, 0, tz + 3.8, 1.2, 1.8, 1.4, gold);
      cyl(0, 0, tz + 9.2, tz + 14.8, 9.8, 7.6, leaf, (x, y, z) => z < tz + 10.6 && ((Math.round(Math.atan2(y, x) * 5) & 1) === 0) ? hat : leaf);
    }, true);

    grp(() => {
      cyl(-1.4, 4.5, 0, 7.2, 2.8, 2.6, leather);
      ell(1.4, 4.6, 1.8, 3.6, 2.8, 2.0, leather);
    }, true);
    grp(() => {
      cyl(1.8, -4.4, 0, 7.2, 2.8, 2.6, leather);
      ell(4.6, -4.4, 1.8, 3.6, 2.8, 2.0, leather);
    }, true);

    grp(() => {
      limb([-5.8, -7.2, 12.5], [-10.2, -10.6, 27.5], 2.6, 2.7, leather);
      limb([-9.8, -10.2, 27.5], [-12.0, -11.6, 33.8], 0.85, 0.85, wood);
      ell(-12.2, -11.8, 34.4, 1.8, 1.8, 2.2, fletch);
    }, true);
    grp(() => {
      prm(1, -6.5, 6.5, [
        [-4, tz + 14.0], [-7.5, tz + 13.8],
        [-19.2 - breeze, tz + 4.2 + breeze * 0.5], [-16.2 - breeze, tz + 1.8 + breeze * 0.5]
      ], leaf);
      prm(1, -7.2, 7.2, [
        [-14.5 - breeze * 0.7, tz + 8.5], [-19.2 - breeze, tz + 4.2 + breeze * 0.5],
        [-23.5 - breeze * 1.2, tz + 1.8 + breeze * 0.8], [-20.0 - breeze * 1.1, tz - 0.2 + breeze * 0.7]
      ], leaf);
    }, true);

    const u = (t % N) / N;
    const lx2 = 64 - u * 15 + Math.sin(u * Math.PI * 4) * 3;
    const ly2 = 15 + u * 26;
    if (lx2 > 6 && lx2 < S - 6 && ly2 > 6 && ly2 < S - 6) spark(lx2, ly2, 1, hx("#b8ee76"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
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
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const l of lines) {
      const a = l[0], b = l[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!buf[y * S + x]) put(x, y, l[2]);
      }
    }
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_ranger_scout_iso;
},
function(){
const char_alchemist_girl_iso = (() => {
  // 錬金術師　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 54, K = 1.09;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const hair = rmp5("#592b1c", "#984c26", "#d87c32", "#f6aa4c", "#ffd67c");
  const shirt = rmp5("#544c6c", "#9896b8", "#d2d2e8", "#f0f0fa", "#ffffff");
  const apron = rmp5("#361d1c", "#623526", "#8c5030", "#b37044", "#d49668");
  const brass = rmp5("#5e3a1c", "#a66c26", "#dba238", "#f6cc60", "#ffea9e");
  const glass = rmp5("#465d86", "#7aa0cc", "#b6d8f4", "#e4f4ff", "#ffffff");
  const potion = rmp5("#164688", "#2278d6", "#46b8ff", "#8ee2ff", "#dcfaff");
  const redV = rmp5("#661a2e", "#b82c42", "#ee5058", "#ff8484", "#ffc4c0");
  const grnV = rmp5("#18482e", "#2b8848", "#50c464", "#8ce88c", "#d0ffd0");
  const skirt = rmp5("#2a2444", "#463d6c", "#685c94", "#8d80b8", "#b4a8d8");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2], lz0 = c[2] - e[2];
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.9;
    const lift = Math.sin(ph * 2) * 1.4;
    const tz = 6.5 + bob;
    const hz = 29.0 + bob * 1.05;

    // 1. Head, bright amber hair, twin side puffs & brass goggles pushed up on forehead
    grp(() => {
      ell(0.6, 0, hz, 9.5, 10.0, 9.0, skin);
      ell(-2.4, 0, hz + 3.2, 9.6, 10.8, 8.2, hair);
      ell(-0.4, 0, hz + 7.6, 8.6, 9.4, 4.8, hair);
      // Cute bouncy side hair braids/pigtails
      ell(-2.2, 11.4, hz - 2.0, 4.2, 3.6, 5.4, hair);
      ell(-1.6, -11.4, hz - 2.0, 4.0, 3.4, 5.2, hair);
      ell(4.8, 7.8, hz + 1.8, 3.8, 3.0, 4.6, hair);
      ell(4.8, -7.8, hz + 1.8, 3.6, 2.8, 4.2, hair);
      ell(6.0, 0.8, hz + 5.8, 4.2, 7.8, 2.4, hair);
      // Brass goggle strap & twin cyan lenses on forehead!
      cyl(0.2, 0, hz + 5.2, hz + 7.2, 10.5, 10.2, apron);
      ell(8.6, 4.0, hz + 6.4, 2.2, 3.4, 3.0, brass);
      ell(9.6, 4.0, hz + 6.4, 1.3, 2.3, 2.0, potion);
      ell(7.8, -3.2, hz + 6.4, 2.2, 3.4, 3.0, brass);
      ell(8.8, -3.2, hz + 6.4, 1.3, 2.3, 2.0, potion);
    }, true);

    // 2. Near arm (+y)
    grp(() => {
      limb([0.8, 8.8, tz + 12.2], [5.8, 10.6, tz + 7.4], 2.8, 2.4, shirt);
      ell(6.4, 10.4, tz + 6.8, 2.4, 2.4, 2.2, apron);
    }, true);

    // 3. Far arm (-y) lifting bubbling glowing blue round flask!
    const fy = -14.8, fz = tz + 16.5 + lift;
    grp(() => {
      limb([1.2, -8.8, tz + 12.5], [6.4, -12.8, tz + 12.2 + lift * 0.6], 2.8, 2.4, shirt);
      ell(7.0, -13.2, tz + 12.5 + lift * 0.6, 2.4, 2.4, 2.2, skin);
      // Round alchemy flask: clear glass neck & glowing cyan liquid bulb!
      cyl(7.2, fy, fz + 4.8, fz + 10.8, 2.2, 2.4, glass);
      cyl(7.2, fy, fz + 10.4, fz + 12.0, 3.2, 3.4, glass);
      ell(7.2, fy, fz + 1.2, 6.2, 6.2, 5.8, glass, (x, y, z) => {
        const wave = Math.sin(ph * 4 + x * 0.4) * 0.6;
        if (z < fz + 2.2 + wave) return potion;
        if (x < 6.0 && z > fz + 2.8) return [glass[3], glass[4], glass[4], WHITE, WHITE];
        return glass;
      });
    }, true);

    // 4. Cream blouse, skirt & chunky brown leather apron with tiny potion vials
    grp(() => {
      cyl(0, 0, tz, tz + 6.8, 9.8, 7.6, skirt);
      cyl(0, 0, tz + 6.4, tz + 14.8, 7.4, 8.0, shirt);
      // Leather apron front & straps
      box(6.2, 0, tz + 6.5, 2.2, 6.2, 6.8, apron);
      cyl(0, 0, tz + 7.2, tz + 9.0, 8.0, 7.9, apron);
      // Tiny colorful reagent vials tucked into belt pouch
      cyl(7.6, 4.6, tz + 5.6, tz + 10.2, 1.5, 1.4, redV);
      cyl(7.6, -3.6, tz + 5.8, tz + 10.2, 1.5, 1.4, grnV);
      box(7.2, 0.5, tz + 8.1, 1.1, 1.8, 1.3, brass);
    }, true);

    // 5. Little brown shoes
    grp(() => { ell(1.5, 4.4, 1.8, 3.6, 2.8, 2.0, apron); }, true);
    grp(() => { ell(2.4, -4.2, 1.8, 3.6, 2.8, 2.0, apron); }, true);

    // Curious bright blue eyes & happy grin
    const ez = hz - 0.8;
    dot([10.3, 3.6, ez], WHITE, -1, -1); dot([10.3, 3.6, ez], OUT, 0, -1);
    dot([10.3, 3.6, ez], hx("#2c76cc"), -1, 0); dot([10.3, 3.6, ez], OUT, 0, 0);
    dot([10.3, 3.6, ez], OUT, -1, 1); dot([10.3, 3.6, ez], OUT, 0, 1);
    dot([9.7, -2.2, ez], OUT, 0, -1); dot([9.7, -2.2, ez], hx("#2c76cc"), 0, 0);
    dot([9.7, -2.2, ez], OUT, 0, 1); dot([9.7, -2.2, ez], WHITE, -1, -1);
    dot([9.9, 5.6, ez - 2.6], hx("#ff9490")); dot([9.2, -3.9, ez - 2.6], hx("#ff9490"));
    dot([10.0, 0.8, ez - 3.6], hx("#963842")); dot([10.0, 0.8, ez - 3.6], hx("#963842"), 1, 0);

    // Rising magic bubbles & sparkles above flask mouth
    const fs = scr(7.2, fy, fz + 12.2);
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % N) / N;
      const bx = fs[0] + Math.sin(u * Math.PI * 2 + i * 2.0) * 5.0;
      const by = fs[1] - u * 12;
      if (by >= 4 && bx >= 4 && bx <= S - 5) spark(bx, by, u < 0.65 ? 2 : 1, i === 0 ? WHITE : hx("#7be6ff"));
    }
    // Specular dot inside blue potion & goggles
    dot([12.2, fy - 1.5, fz + 1.8], WHITE);
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_alchemist_girl_iso;
},
function(){
const char_chef_cook_iso = (() => {
  // コックさん　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.02;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const coat = rmp5("#4f4c6e", "#9599bc", "#ccd2ea", "#eef2ff", "#ffffff");
  const red = rmp5("#59182a", "#9e2434", "#dc3842", "#f66c6c", "#ffaaa4");
  const pants = rmp5("#252438", "#3e405e", "#5b6084", "#7c82a8", "#a0a6cc");
  const hair = rmp5("#3c201e", "#6a3a28", "#985838", "#be7c50", "#dca474");
  const wood = rmp5("#4e2c1c", "#84502e", "#b87a44", "#daa068", "#f4ca92");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }
  function spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.8;
    const wag = Math.sin(ph * 2) * 0.34;
    const tz = 7.0 + bob;
    const hz = 27.6 + bob;

    // 1. Tall puffy white pleated chef toque hat & smiling head with moustache!
    grp(() => {
      cyl(-0.4, 0, hz + 5.2, hz + 12.2, 9.8, 10.6, coat, (x, y, z) => {
        if (z > hz + 6.5 && (Math.round(Math.atan2(y, x) * 6) & 1) === 0) return [coat[1], coat[2], coat[2], coat[3], coat[4]];
        return coat;
      });
      ell(-0.4, 0, hz + 14.5, 11.4, 11.6, 5.2, coat);
      ell(-5.2, 5.0, hz + 13.8, 5.8, 5.8, 5.0, coat);
      ell(4.6, 4.4, hz + 13.5, 5.8, 5.6, 4.8, coat);
      ell(3.8, -5.0, hz + 13.5, 5.6, 5.6, 4.8, coat);
      ell(-4.8, -4.6, hz + 13.6, 5.6, 5.6, 4.8, coat);
      ell(0.6, 0, hz, 9.4, 9.8, 8.6, skin);
      ell(-3.2, 0, hz + 1.8, 8.0, 9.0, 6.2, hair);
      // Friendly bushy moustache!
      ell(9.4, 2.2, hz - 3.0, 2.4, 3.0, 1.5, hair);
      ell(9.0, -1.6, hz - 3.0, 2.4, 2.8, 1.5, hair);
      ell(0.2, 10.0, hz - 0.6, 2.1, 1.7, 2.4, skin);
    }, true);

    // 2. Near arm (+y)
    grp(() => {
      limb([0.8, 9.4, tz + 11.5], [5.8, 11.0, tz + 6.6], 3.1, 2.6, coat);
      ell(6.2, 10.8, tz + 6.0, 2.5, 2.5, 2.3, skin);
    }, true);

    // 3. Far arm (-y) happily waving wooden spatula!
    grp(() => {
      const piv = [1.0, -9.4, tz + 11.8];
      xf(mm(rotY(wag), rotZ(-0.18)), piv);
      limb(piv, [7.6, -13.6, tz + 10.4], 3.1, 2.6, coat);
      ell(8.2, -14.0, tz + 10.6, 2.5, 2.5, 2.4, skin);
      cyl(8.4, -14.2, tz + 8.0, tz + 21.8, 1.2, 1.1, wood);
      box(8.4, -14.2, tz + 24.4, 3.6, 2.2, 4.4, wood);
      endXf();
    }, true);

    // 4. White double-breasted chef jacket & red neckerchief
    grp(() => {
      cyl(0, 0, tz, tz + 13.8, 9.4, 8.6, coat);
      cyl(0, 0, tz + 11.8, tz + 14.8, 8.8, 7.6, red);
      ell(8.0, 1.4, tz + 12.2, 2.2, 2.6, 2.4, red);
    }, true);

    // 5. Trousers & shoes
    grp(() => {
      cyl(-1.4, 4.5, 0, 7.2, 3.2, 3.0, pants);
      ell(1.4, 4.6, 1.8, 3.8, 3.0, 2.0, pants);
    }, true);
    grp(() => {
      cyl(1.8, -4.4, 0, 7.2, 3.2, 3.0, pants);
      ell(4.6, -4.4, 1.8, 3.8, 3.0, 2.0, pants);
    }, true);

    // Cheerful eyes, rosy cheeks & double-breasted buttons
    const ez = hz - 0.1;
    dot([10.0, 3.4, ez], OUT, -1, 0); dot([10.0, 3.4, ez], OUT, 0, 0);
    dot([10.0, 3.4, ez], OUT, -1, 1); dot([10.0, 3.4, ez], OUT, 0, 1);
    dot([10.0, 3.4, ez], WHITE, -1, -1);
    dot([9.4, -2.0, ez], OUT, 0, 0); dot([9.4, -2.0, ez], OUT, 0, 1);
    dot([9.4, -2.0, ez], WHITE, -1, -1);
    dot([9.7, 5.4, ez - 2.2], hx("#ff8e88")); dot([9.0, -3.7, ez - 2.2], hx("#ff8e88"));
    // Jacket dark buttons
    dot([9.0, 2.4, tz + 9.2], OUT); dot([9.0, 2.4, tz + 5.8], OUT); dot([9.0, 2.4, tz + 2.6], OUT);
    dot([8.6, -1.8, tz + 9.2], OUT); dot([8.6, -1.8, tz + 5.8], OUT); dot([8.6, -1.8, tz + 2.6], OUT);

    // Golden delicious aroma sparkles rising near the wooden spatula
    const sp = scr(8.4, -14.2, tz + 28.0);
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % N) / N;
      const sx = sp[0] + Math.sin(u * Math.PI * 2 + i * 2.3) * 5.2;
      const sy = sp[1] - u * 12;
      if (sy >= 4 && sx >= 4 && sx <= S - 5) spark(sx, sy, u < 0.65 ? 2 : 1, i === 1 ? WHITE : hx("#ffe278"));
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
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
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    for (const q of sparks) {
      const r = q[2];
      if (r < 1) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_chef_cook_iso;
},
function(){
const char_mail_carrier_iso = (() => {
  // 郵便配達員　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 54, K = 1.12;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const red = rmp5("#59182a", "#9e2434", "#dc3842", "#f66a68", "#ffaaa4");
  const blue = rmp5("#1c2b66", "#2c50ae", "#467ae0", "#7baaff", "#bcd8ff");
  const leather = rmp5("#3a201c", "#683b28", "#965a34", "#bc7c4e", "#daa274");
  const paper = rmp5("#5c5a7a", "#9fa6c6", "#d4daf0", "#f2f4ff", "#ffffff");
  const hair = rmp5("#3c201d", "#6d3b26", "#9d5a34", "#c27e50", "#e2a874");
  const gold = rmp5("#6a3f1e", "#b57424", "#eab038", "#ffd86c", "#fff2aa");
  const pants = rmp5("#1e233e", "#313b66", "#4b5a90", "#6c7eb6", "#92a4d6");

  let prims = [], stamps = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2], lz0 = c[2] - e[2];
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bob = Math.abs(step) * 1.4;
    const tz = 7.4 + bob;
    const hz = 29.0 + bob;

    // 1. Head & bright red peaked mail carrier cap
    grp(() => {
      ell(0.6, 0, hz, 9.4, 9.8, 8.8, skin);
      ell(-2.8, 0, hz + 1.8, 8.6, 9.6, 6.8, hair);
      ell(4.6, 7.6, hz + 1.5, 3.4, 2.8, 3.8, hair);
      ell(4.6, -7.6, hz + 1.5, 3.4, 2.8, 3.8, hair);
      // Red cap crown, peak visor & gold postal badge
      ell(-0.4, 0, hz + 6.4, 10.6, 10.6, 5.2, red);
      ell(8.2, 0, hz + 4.4, 5.8, 7.8, 1.4, red);
      box(9.8, 0, hz + 7.2, 1.2, 2.2, 1.6, gold);
      ell(0.2, 10.2, hz - 0.8, 2.1, 1.7, 2.4, skin);
    }, true);

    // 2. Near arm (+y) & chunky leather mail satchel with peeking white letter!
    grp(() => {
      limb([0.5, 8.8, tz + 10.8], [5.0, 10.6, tz + 6.8 - step * 1.4], 2.7, 2.4, blue);
      ell(5.6, 10.4, tz + 6.4 - step * 1.4, 2.3, 2.3, 2.2, skin);
      // Big leather satchel at near hip
      box(2.2, 10.8, tz + 3.8, 5.0, 2.8, 4.8, leather);
      box(2.2, 10.8, tz + 9.2, 3.8, 1.0, 2.6, paper);
      box(2.6, 13.8, tz + 4.8, 1.4, 0.8, 1.4, gold);
    }, true);

    // 3. Far arm (-y) offering crisp sealed white envelope forward!
    const lx = 10.4 + step * 1.8;
    grp(() => {
      limb([1.2, -9.0, tz + 11.2], [lx - 1.8, -11.4, tz + 9.6], 2.7, 2.4, blue);
      ell(lx - 1.2, -11.6, tz + 9.8, 2.3, 2.3, 2.2, skin);
      box(lx + 1.8, -12.6, tz + 11.8, 4.8, 1.0, 3.4, paper);
    }, true);

    // 4. Royal blue postal uniform jacket & diagonal leather satchel strap
    grp(() => {
      cyl(0, 0, tz, tz + 13.4, 7.6, 7.8, blue);
      cyl(0, 0, tz + 2.4, tz + 4.4, 7.9, 7.7, pants);
      box(6.8, 0, tz + 3.4, 1.2, 1.8, 1.4, gold);
      box(6.8, -1.8, tz + 11.4, 1.2, 2.6, 1.4, red);
    }, true);

    // 5. Marching legs & brown postal boots
    grp(() => {
      limb([-1.4, 4.5, 8.2 + bob], [-1.4 + step * 2.8, 4.6, 2.2], 2.9, 2.6, pants);
      ell(1.2 + step * 2.8, 4.6, 1.8, 3.8, 2.8, 2.0, leather);
    }, true);
    grp(() => {
      limb([1.6, -4.4, 8.2 + bob], [1.6 - step * 2.8, -4.4, 2.2], 2.9, 2.6, pants);
      ell(4.2 - step * 2.8, -4.4, 1.8, 3.8, 2.8, 2.0, leather);
    }, true);

    // Warm friendly eyes, blush, gold buttons & red heart/stamp on envelope!
    const ez = hz - 0.6;
    dot([10.2, 3.5, ez], WHITE, -1, -1); dot([10.2, 3.5, ez], OUT, 0, -1);
    dot([10.2, 3.5, ez], OUT, -1, 0); dot([10.2, 3.5, ez], OUT, 0, 0);
    dot([10.2, 3.5, ez], OUT, -1, 1); dot([10.2, 3.5, ez], OUT, 0, 1);
    dot([9.6, -2.1, ez], OUT, 0, -1); dot([9.6, -2.1, ez], OUT, 0, 0);
    dot([9.6, -2.1, ez], OUT, 0, 1); dot([9.6, -2.1, ez], WHITE, -1, -1);
    dot([9.8, 5.4, ez - 2.6], hx("#ff9490")); dot([9.2, -3.7, ez - 2.6], hx("#ff9490"));
    dot([10.0, 0.8, ez - 3.6], hx("#8a3634")); dot([10.0, 0.8, ez - 3.6], hx("#8a3634"), 1, 0);
    // Gold jacket buttons
    dot([8.0, 0.8, tz + 9.2], hx("#ffd86c")); dot([8.0, 0.8, tz + 6.4], hx("#ffd86c"));
    // Red wax seal / stamp on letter
    dot([lx + 3.0, -11.6, tz + 12.2], hx("#e03848"));
    dot([lx + 3.0, -11.6, tz + 12.2], hx("#e03848"), 1, 0);
    dot([2.6, 11.4, tz + 9.4], hx("#e03848"));
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_mail_carrier_iso;
},
function(){
const char_bus_driver_iso = (() => {
  // バス運転手　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.08;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const navy = rmp5("#161d3a", "#263668", "#3a569a", "#5c7ec8", "#8cb0ec");
  const shirt = rmp5("#4b5074", "#8e98c0", "#cad2ec", "#eef2ff", "#ffffff");
  const glove = rmp5("#545274", "#989ac0", "#d0d4ec", "#f0f4ff", "#ffffff");
  const wheel = rmp5("#1c1d2e", "#33354c", "#4d5070", "#6c7096", "#9094bc");
  const gold = rmp5("#6a3f1e", "#b57424", "#eab038", "#ffd86c", "#fff2aa");
  const tie = rmp5("#521828", "#942434", "#d03844", "#ef686c", "#ffa6a4");
  const hair = rmp5("#1e1824", "#352c40", "#4f435c", "#6c5e7c", "#8e80a0");

  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = wld(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function xf(M, piv) {
    curM = M;
    curT = [
      piv[0] - (M[0] * piv[0] + M[1] * piv[1] + M[2] * piv[2]),
      piv[1] - (M[3] * piv[0] + M[4] * piv[1] + M[5] * piv[2]),
      piv[2] - (M[6] * piv[0] + M[7] * piv[1] + M[8] * piv[2])
    ];
  }
  function endXf() { curM = null; curT = null; }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const M = p.M;
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2] - oz, lz0 = c[2] - e[2] - oz;
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const look = Math.sin(ph) * 0.2;
    const steer = Math.sin(ph * 2) * 0.32;
    const bob = Math.sin(ph * 4) * 0.45;
    const tz = 6.8 + bob;
    const hz = 29.0 + bob;

    // 1. Head checking left & right safely + navy peaked driver's cap with gold badge!
    grp(() => {
      xf(rotZ(look), [0, 0, hz]);
      ell(0.6, 0, hz, 9.4, 9.8, 8.8, skin);
      ell(-2.8, 0, hz + 1.8, 8.8, 9.6, 6.8, hair);
      // Peaked navy uniform cap
      cyl(-0.4, 0, hz + 4.8, hz + 6.4, 10.6, 11.4, navy);
      ell(-0.6, 0, hz + 8.6, 12.2, 12.2, 3.6, navy);
      // Glossy dark front visor & gold emblem
      ell(8.2, 0, hz + 4.4, 6.2, 8.0, 1.3, wheel);
      box(10.0, 0, hz + 7.8, 1.2, 2.2, 1.7, gold);
      ell(0.2, 10.0, hz - 0.8, 2.1, 1.7, 2.4, skin);
      dot([10.2, 3.5, hz - 0.5], WHITE, -1, -1); dot([10.2, 3.5, hz - 0.5], OUT, 0, -1);
      dot([10.2, 3.5, hz - 0.5], OUT, -1, 0); dot([10.2, 3.5, hz - 0.5], OUT, 0, 0);
      dot([10.2, 3.5, hz - 0.5], OUT, -1, 1); dot([10.2, 3.5, hz - 0.5], OUT, 0, 1);
      dot([9.6, -2.1, hz - 0.5], OUT, 0, -1); dot([9.6, -2.1, hz - 0.5], OUT, 0, 0);
      dot([9.6, -2.1, hz - 0.5], OUT, 0, 1); dot([9.6, -2.1, hz - 0.5], WHITE, -1, -1);
      dot([9.9, 0.8, hz - 3.6], hx("#8a3634")); dot([9.9, 0.8, hz - 3.6], hx("#8a3634"), 1, 0);
      endXf();
    }, true);

    // 2. Crisp angled steering wheel & white-gloved hands turning it!
    const wcx = 11.4, wcy = 0, wcz = tz + 7.4;
    const wr = 8.4;
    grp(() => {
      // Steering column going forward-down
      limb([wcx, wcy, wcz], [wcx + 2.5, wcy, tz - 2.0], 2.0, 2.2, wheel);
      // 12-segment tilted ring facing driver
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + steer;
        const px = wcx - Math.cos(a) * wr * 0.35;
        const py = wcy + Math.sin(a) * wr;
        const pz = wcz + Math.cos(a) * wr * 0.72;
        ell(px, py, pz, 0.98, 0.98, 0.98, wheel);
      }
      ell(wcx, wcy, wcz, 1.7, 1.7, 1.6, wheel);
      limb([wcx, wcy, wcz], [wcx + Math.cos(steer) * wr * 0.2, wcy + Math.sin(steer + 1.57) * wr * 0.9, wcz + Math.cos(steer + 1.57) * wr * 0.65], 0.9, 0.85, wheel);
      limb([wcx, wcy, wcz], [wcx + Math.cos(steer) * wr * 0.2, wcy + Math.sin(steer - 1.57) * wr * 0.9, wcz + Math.cos(steer - 1.57) * wr * 0.65], 0.9, 0.85, wheel);
    }, true);

    // White gloved hands gripping steering wheel rim!
    const hyL = wcy + Math.sin(1.2 + steer) * wr, hzL = wcz + Math.cos(1.2 + steer) * wr * 0.72;
    const hyR = wcy + Math.sin(-1.2 + steer) * wr, hzR = wcz + Math.cos(-1.2 + steer) * wr * 0.72;
    grp(() => {
      limb([1.0, 9.2, tz + 10.6], [wcx - 1.2, hyL, hzL], 2.7, 2.3, navy);
      ell(wcx - 0.8, hyL, hzL, 2.8, 2.7, 2.6, glove);
    }, true);
    grp(() => {
      limb([1.4, -9.2, tz + 10.6], [wcx - 1.2, hyR, hzR], 2.7, 2.3, navy);
      ell(wcx - 0.8, hyR, hzR, 2.8, 2.7, 2.6, glove);
    }, true);

    // 3. Navy uniform jacket, white shirt collar & crisp red tie
    grp(() => {
      cyl(0, 0, tz, tz + 13.8, 8.2, 8.4, navy);
      box(7.4, 0, tz + 11.4, 1.4, 3.0, 2.4, shirt);
      box(8.1, 0, tz + 8.8, 1.0, 1.1, 3.4, tie);
      // Gold epaulettes on shoulders
      box(0, 8.6, tz + 13.6, 2.4, 2.0, 0.9, gold);
      box(0, -8.6, tz + 13.6, 2.4, 2.0, 0.9, gold);
    }, true);

    // 4. Legs & glossy dark shoes
    grp(() => {
      cyl(-1.4, 4.6, 0, 7.2, 3.0, 2.8, navy);
      ell(1.4, 4.6, 1.8, 3.8, 2.8, 2.0, wheel);
    }, true);
    grp(() => {
      cyl(1.8, -4.4, 0, 7.2, 3.0, 2.8, navy);
      ell(4.6, -4.4, 1.8, 3.8, 2.8, 2.0, wheel);
    }, true);

    dot([wcx + 0.6, 0.4, wcz + 0.8], hx("#ffd86c"));
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * lx + ny * ly + nz * lz) / ll)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_bus_driver_iso;
},
function(){
const char_waitress_cafe_iso = (() => {
  // ウェイトレス　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 53, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp5(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp5("#ab5f56", "#e49e84", "#ffccb0", "#ffe0ca", "#fff2e4");
  const hair = rmp5("#42221f", "#733e2b", "#a35e3c", "#c88258", "#e6aa7e");
  const dress = rmp5("#2c1e26", "#4d343a", "#724e50", "#986e6c", "#be9490");
  const apron = rmp5("#504c70", "#969ac0", "#ccd2ea", "#eef2ff", "#ffffff");
  const tray = rmp5("#48506c", "#8292b8", "#bacbe6", "#e2ecfc", "#ffffff");
  const coffee = rmp5("#2a1614", "#48261e", "#6d3b28", "#945436", "#b8744a");
  const mist = hx("#f4f6ff"), mistL = hx("#9aa2c4");

  let prims = [], stamps = [], puffs = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = stg; o.bc = o.c; prims.push(o); }
  function grp(fn, hardEdge) { const g = gid, s = stg; gid = g || ++nid; stg = hardEdge || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat) { add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); }
  function limb(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const n = Math.max(2, Math.min(6, Math.ceil(l / Math.max(1.0, Math.min(r0, r1) * 0.9))));
    grp(() => {
      for (let j = 0; j <= n; j++) {
        const k = j / n, r = r0 + (r1 - r0) * k;
        ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    });
  }
  function dot(p, c, dx = 0, dy = 0) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0] + dx, s[1] + dy, s[2] + 10, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      const hx0 = c[0] + e[0] - ox, lx0 = c[0] - e[0] - ox;
      const hy0 = c[1] + e[1] - oy, ly0 = c[1] - e[1] - oy;
      const hz0 = c[2] + e[2], lz0 = c[2] - e[2];
      let lo = lx0 > ly0 ? lx0 : ly0; if (lz0 > lo) lo = lz0;
      let hi = hx0; hnx = 1; hny = 0; hnz = 0;
      if (hy0 < hi) { hi = hy0; hnx = 0; hny = 1; hnz = 0; }
      if (hz0 < hi) { hi = hz0; hnx = 0; hny = 0; hnz = 1; }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const step = Math.sin(ph * 2);
    const bob = Math.abs(step) * 1.1;
    const tz = 6.2 + bob;
    const hz = 29.0 + bob;

    // 1. Head, chestnut hair with cute bouncy side ponytail & white frilly cafe headband
    grp(() => {
      ell(0.6, 0, hz, 9.4, 9.8, 8.8, skin);
      ell(-2.4, 0, hz + 3.0, 9.6, 10.6, 8.2, hair);
      ell(-0.6, 0, hz + 7.4, 8.6, 9.2, 4.6, hair);
      // Cute side ponytail bouncing on viewer-left back (+y,-x)
      ell(-3.4, 11.4, hz + 2.0 - step * 0.6, 4.4, 4.0, 5.2, hair);
      ell(4.8, 7.6, hz + 1.8, 3.6, 2.8, 4.4, hair);
      ell(4.8, -7.6, hz + 1.8, 3.4, 2.6, 4.0, hair);
      ell(6.0, 0.8, hz + 5.8, 4.0, 7.8, 2.4, hair);
      // White frilly cafe headband arching over top
      cyl(0.2, 0, hz + 5.2, hz + 7.6, 10.8, 10.4, apron);
      ell(6.4, 0, hz + 8.0, 2.8, 6.8, 2.0, apron);
    }, true);

    // 2. Near arm (+y)
    grp(() => {
      ell(0.5, 8.8, tz + 13.0, 3.4, 3.2, 3.0, apron);
      limb([2.0, 9.6, tz + 11.6], [6.2, 10.2, tz + 7.4], 2.2, 2.0, skin);
    }, true);

    // 3. Far arm (-y) balancing round silver serving tray with steaming coffee cup!
    const ty = -14.8, tzTray = tz + 14.0 + Math.sin(ph * 2) * 0.6;
    grp(() => {
      ell(1.0, -8.8, tz + 13.2, 3.4, 3.2, 3.0, apron);
      limb([2.2, -9.8, tz + 11.8], [6.4, ty + 1.2, tzTray - 1.6], 2.2, 2.0, skin);
      // Round silver tray
      cyl(6.8, ty, tzTray - 0.8, tzTray + 0.6, 8.0, 8.6, tray);
      // White saucer + coffee cup + rich coffee surface
      cyl(6.8, ty, tzTray + 0.6, tzTray + 1.6, 5.2, 5.8, apron);
      cyl(6.8, ty, tzTray + 1.6, tzTray + 7.2, 3.6, 4.2, apron, (x, y, z) => z > tzTray + 6.8 ? coffee : apron);
      // Cup handle
      ell(4.0, ty - 4.2, tzTray + 4.4, 1.4, 1.6, 2.0, apron);
    }, true);

    // 4. Cafe brown dress + crisp white frilly apron with rear bow
    grp(() => {
      cyl(0, 0, tz, tz + 15.2, 10.6, 7.6, dress, (x, y, z) => {
        if (x > 3.2 && Math.abs(y) < 6.4 && z > tz + 0.8 && z < tz + 13.2) return apron;
        return dress;
      });
      // White apron waist band & ruffle bow behind (-x)
      cyl(0, 0, tz + 8.6, tz + 10.4, 8.6, 8.4, apron);
      box(-9.2, 0, tz + 9.2, 2.2, 4.8, 2.4, apron);
      // White chest bib
      box(5.8, 0, tz + 12.2, 2.0, 4.4, 2.8, apron);
    }, true);

    // 5. Little brown shoes stepping cheerfully
    grp(() => { ell(1.6 + step * 1.4, 4.2, 1.8, 3.5, 2.7, 2.0, dress); }, true);
    grp(() => { ell(2.4 - step * 1.4, -4.0, 1.8, 3.5, 2.7, 2.0, dress); }, true);

    // Happy bright eyes & rosy cheeks
    const ez = hz - 0.6;
    dot([10.2, 3.5, ez], WHITE, -1, -1); dot([10.2, 3.5, ez], OUT, 0, -1);
    dot([10.2, 3.5, ez], OUT, -1, 0); dot([10.2, 3.5, ez], OUT, 0, 0);
    dot([10.2, 3.5, ez], OUT, -1, 1); dot([10.2, 3.5, ez], OUT, 0, 1);
    dot([9.6, -2.1, ez], OUT, 0, -1); dot([9.6, -2.1, ez], OUT, 0, 0);
    dot([9.6, -2.1, ez], OUT, 0, 1); dot([9.6, -2.1, ez], WHITE, -1, -1);
    dot([9.8, 5.4, ez - 2.6], hx("#ff9494")); dot([9.2, -3.7, ez - 2.6], hx("#ff9494"));
    dot([10.0, 0.8, ez - 3.6], hx("#963842")); dot([10.0, 0.8, ez - 3.6], hx("#963842"), 1, 0);

    // Animated coffee steam curling gently above the cup
    const cs = scr(6.8, ty, tzTray + 8.0);
    for (let k = 0; k < 14; k++) {
      if ((k - Math.floor(t / 2) + 48) % 10 >= 6) continue;
      const sx = Math.round(cs[0] + Math.sin(k * 0.55 - ph * 2) * 1.6);
      const sy = cs[1] - k;
      if (sy >= 5 && sx >= 4 && sx <= S - 5) puffs.push([sx, sy]);
    }
  }

  function render(t) {
    prims = []; stamps = []; puffs = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.22, ly = 0.58, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const ox = sy + sx * 0.5, oy = sy - sx * 0.5;
          if (!hit(p, ox, oy)) continue;
          const dv = ox + oy + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.8 : 6.0)) { c = lin[j]; break; }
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
    for (const m of puffs) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * S + x]) put(x, y, mistL);
      }
    }
    for (const m of puffs) put(m[0], m[1], mist);
    for (const s of stamps) {
      const x = s[0], y = s[1], i = y * S + x;
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[3]);
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return char_waitress_cafe_iso;
}
]);
