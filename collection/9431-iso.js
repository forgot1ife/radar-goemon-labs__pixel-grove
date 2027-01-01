window.pixelBatch("9431-iso",[
function(){
const ani_budgie_blue_iso = (() => {
  // 青いセキセイインコ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [36, 26, 56], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const sky = ramp("#3ea4eb", 0.48), cobalt = ramp("#2b5eb8", 0.54), capW = ramp("#f5f7fc", 0.34);
  const barD = ramp("#292b40", 0.55), beak = ramp("#f2b638", 0.45), cere = ramp("#4e95db", 0.42);
  const foot = ramp("#e8a8a8", 0.42), wood = ramp("#8c5530", 0.54), leaf = ramp("#58b842", 0.44);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p, v) {
      const d = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + d[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + d[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + d[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.72)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flutter = Math.sin(ph * 4) * 0.14;
    const headTilt = Math.sin(ph) * 0.18;
    const bob = Math.sin(ph * 2) * 0.5;
    const blink = t >= 34 && t <= 36;

    // 3D natural brown wooden perch branch crossing diagonally under feet
    G.chain([[-17.5, 4.5, -1.5], [0, 2.0, -0.5], [16.5, -1.5, -1.0]], 2.1, 1.8, wood, (x, y, z) => (Math.floor(x * 1.4 + z) % 5 === 0) ? ramp("#61371c", 0.55) : wood);
    // Cute tiny green leaf sprout on left tip of perch
    G.grp(() => {
      G.ell(-15.5, 5.2, 1.6, 3.2, 1.6, 1.1, leaf);
      G.ell(-13.8, 4.4, 2.2, 2.4, 1.3, 1.0, leaf);
    }, true);

    // Pink bird toes gripping the wooden perch
    for (const sx of [-3.2, 3.2]) {
      G.grp(() => {
        G.ell(sx, 2.6, 0.8, 1.8, 2.6, 1.3, foot);
        G.ell(sx + 0.6, 4.0, 0.2, 1.1, 1.5, 1.0, foot);
      }, true);
    }

    // Long slender cobalt-blue tail feathers angling down-back
    G.chain([[1.5, -7.0, 4.2], [3.5, -13.5, -4.5 + bob * 0.4], [5.2, -18.8, -12.0 + bob * 0.7]], 3.2, 1.3, (u) => u > 0.45 ? cobalt : sky);

    // Plump bright sky-blue budgie torso perched proudly
    G.ell(0, -0.5, 10.6 + bob * 0.4, 7.6, 8.2, 10.4, sky, (x, y, z) => {
      if (y > 4.2 && z > 15.0) return capW; // white throat bib
      return sky;
    });

    // Folded barred white-and-black budgie wings fluttering slightly!
    G.rot(Ry(flutter), [-6.2, -1.5, 15.0]);
    G.grp(() => G.ell(-6.8, -2.5, 9.6 + bob * 0.4, 3.0, 6.2, 9.4, capW, (x, y, z) => {
      if (z < 5.5) return cobalt;
      return (Math.floor(z * 0.72 + y * 0.22 + 40) % 2 === 0) ? barD : capW;
    }), true);
    G.end();
    G.rot(Ry(-flutter), [6.2, -1.5, 15.0]);
    G.grp(() => G.ell(6.8, -2.5, 9.6 + bob * 0.4, 3.0, 6.2, 9.4, capW, (x, y, z) => {
      if (z < 5.5) return cobalt;
      return (Math.floor(z * 0.72 + y * 0.22 + 40) % 2 === 0) ? barD : capW;
    }), true);
    G.end();

    // Cheerful tilting head with snowy-white cap & iconic black zebra forehead bars
    G.rot(Rx(headTilt * 0.45), [0, 1.8, 21.0], [0, 0, bob * 0.5]);
    G.ell(0, 2.2, 23.8, 7.4, 7.6, 7.0, capW, (x, y, z) => {
      // Classic zebra wave stripes across top crown & nape!
      if (z > 26.8 || y < 0.2) {
        return (Math.floor((y + z * 0.6) * 0.85 + 40) % 2 === 0) ? barD : capW;
      }
      // Cheek royal-blue patch dots
      if (Math.abs(x) > 4.2 && y > 3.2 && y < 6.8 && z > 20.5 && z < 23.5) return cobalt;
      return capW;
    });
    // Sky-blue cere + curved golden parakeet beak facing down-left (+y)
    G.ell(0, 9.6, 22.8, 2.4, 1.6, 1.5, cere);
    G.cyl(0, 10.2, 18.8, 22.4, 0.9, 2.2, beak);

    // Bright dark button eyes with white ring glint & cheek throat dots
    const ep = { K: hx("#251728"), W: WHITE, C: hx("#2b5eb8") };
    const eye = blink ? ["KKKK"] : [".KK.", "KWKK", "KKKK", ".KK."];
    G.stamp([-3.8, 8.2, 24.4], eye, ep, 9);
    G.stamp([3.8, 7.8, 24.2], blink ? ["KKK"] : [".K.", "KWK", ".K."], ep, 9);
    G.stamp([-2.5, 8.8, 19.6], ["C"], ep, 8);
    G.stamp([2.2, 8.6, 19.5], ["C"], ep, 8);
    G.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return ani_budgie_blue_iso;
},
function(){
const ani_red_fox_cub_iso = (() => {
  // アカギツネ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 55, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [52, 18, 44], L = [255, 245, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const red = ramp("#e85a1c", 0.52), cream = ramp("#fff4e3", 0.34), sock = ramp("#332b3d", 0.58);
  const earIn = ramp("#f5c2a8", 0.36), nose = ramp("#281e2c", 0.5);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p, v) {
      const d = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + d[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + d[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + d[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.2, Math.min(r0, r1) * 0.65)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph * 2) * 0.45;
    const tailWag = Math.sin(ph * 2) * 0.30;
    const earTwitch = (t >= 12 && t <= 16) ? Math.sin(((t - 12) / 4) * Math.PI) * 1.4 : 0;
    const blink = t >= 34 && t <= 36;

    // Fluffy huge red-and-white fox tail sweeping generously upward!
    G.rot(Rz(tailWag), [3.5, -10.5, 9.5]);
    G.chain([
      [3.5, -10.5, 9.5],
      [8.5, -16.5, 13.5],
      [11.8, -20.0, 21.5],
      [10.2, -19.5, 29.0]
    ], 5.6, 4.2, (u) => u > 0.65 ? cream : red);
    G.end();

    // Sleek compact seated torso with bright vermilion back & fluffy white chest bib
    G.ell(0, -1.5, 11.8 + breath * 0.3, 8.8, 10.6, 9.8, red, (x, y, z) => {
      if (y > 4.2 && Math.abs(x) < 5.8 && z < 18.5) return cream;
      return red;
    });
    G.ell(-0.8, 8.0, 12.6 + breath * 0.3, 5.8, 4.5, 6.8, cream);

    // Classic dark black-socked slender fox legs & paws
    for (const sx of [-4.6, 4.2]) {
      G.grp(() => {
        G.cyl(sx, 7.6, 0.6, 11.5, 2.5, 3.0, sock, (x, y, z) => z > 6.8 ? red : sock);
        G.ell(sx - 0.5, 9.6, 1.8, 2.7, 3.6, 2.0, sock);
      }, true);
    }
    G.ell(-6.8, -2.5, 2.2, 3.0, 4.5, 2.2, sock);
    G.ell(7.5, -2.5, 2.2, 3.0, 4.5, 2.2, sock);

    // Iconic wide white-cheeked pointed fox head facing down-left (+y)
    const hz = 25.8 + breath * 0.45;
    G.ell(-0.5, 5.8, hz, 9.6, 8.8, 7.8, red, (x, y, z) => {
      // Swept white cheek fur rising underneath eyes
      if (y > 8.2 && z < hz - 0.6) return cream;
      if (Math.abs(x + 0.5) > 5.0 && y > 6.5 && z < hz + 0.4) return cream;
      return red;
    });
    // Fluffy side cheek ruffs
    G.ell(-8.4, 6.8, hz - 2.2, 3.4, 3.8, 3.2, cream);
    G.ell(7.4, 6.4, hz - 2.2, 3.4, 3.8, 3.2, cream);
    // Slender pointed snout with white chin & black button nose
    G.cyl(-0.5, 13.8, hz - 3.6, hz - 0.8, 2.6, 4.2, cream);
    G.ell(-0.5, 14.5, hz - 1.2, 4.0, 5.2, 2.8, red, (x, y, z) => z < hz - 1.8 ? cream : red);
    G.ell(-0.5, 19.2, hz - 0.8, 2.0, 1.6, 1.5, nose);

    // Tall pointed fox ears: vermilion base, dark charcoal tips, pale cream interior
    G.grp(() => G.cyl(-6.2, 4.2, hz + 5.2, hz + 14.5 + earTwitch, 3.8, 0.8, red, (x, y, z) => z > hz + 11.4 ? sock : (y > 5.2 && Math.abs(x + 6.2) < 1.6 ? earIn : red)), true);
    G.grp(() => G.cyl(5.4, 3.8, hz + 5.2, hz + 14.2, 3.8, 0.8, red, (x, y, z) => z > hz + 11.2 ? sock : (y > 4.8 && Math.abs(x - 5.4) < 1.6 ? earIn : red)), true);

    const ep = { K: hx("#251728"), W: WHITE };
    G.stamp([-4.2, 13.4, hz + 0.8], blink ? ["KKKK"] : [".KK.", "KWKK", "KKKK", ".KK."], ep, 9);
    G.stamp([3.6, 12.8, hz + 0.6], blink ? ["KKK"] : [".K.", "KWK", ".K."], ep, 9);
    G.stamp([-1.2, 20.0, hz + 0.0], ["W"], ep, 10);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return ani_red_fox_cub_iso;
},
function(){
const ani_asian_black_bear_iso = (() => {
  // ツキノワグマ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 56, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [22, 16, 36], L = [148, 158, 194];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  function warmRamp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.36 : dk, D = [90, 74, 110], L = [255, 255, 250];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const fur = ramp("#34364a", 0.52), moon = warmRamp("#f7f4ec", 0.35), muzzle = warmRamp("#d1a67e", 0.44);
  const pad = ramp("#524861", 0.48), nose = hx("#1c1421");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 7 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const waveArm = Math.sin(ph * 2) * 3.8;
    const headSway = Math.sin(ph) * 1.4;
    const breath = Math.sin(ph * 2) * 0.45;
    const blink = t >= 34 && t <= 36;

    // Sturdy plump seated bear torso with crisp white crescent-moon chest mark!
    G.ell(0, -1.0, 12.8 + breath * 0.3, 12.2, 11.4, 12.6, fur, (x, y, z) => {
      // Unmistakable Tsukinowaguma white crescent V-chest patch!
      if (y > 6.0 && Math.abs(x) < 8.0 && z > 12.0 && z < 21.5) {
        const arc = Math.abs(x) * Math.abs(x) * 0.14 + 13.8;
        if (z >= arc && z <= arc + 3.2) return moon;
      }
      return fur;
    });

    // Plump seated hind bear legs & grey paw pads
    G.grp(() => {
      G.ell(-7.6, 5.2, 4.4, 4.8, 5.8, 4.4, fur);
      G.ell(-7.8, 10.6, 4.0, 2.8, 1.5, 2.6, pad);
    }, true);
    G.grp(() => {
      G.ell(7.8, 4.8, 4.4, 4.8, 5.8, 4.4, fur);
      G.ell(8.0, 10.2, 4.0, 2.8, 1.5, 2.6, pad);
    }, true);

    // Left front paw resting casually on belly/knee
    G.grp(() => G.ell(10.8, 4.5, 13.0, 4.2, 4.6, 5.8, fur), true);

    // Right front paw raised up waving hello!
    G.grp(() => {
      G.ell(-11.2, 3.6 + waveArm * 0.25, 18.8 + waveArm * 0.55, 4.2, 4.2, 6.2, fur);
      G.ell(-12.2, 6.8 + waveArm * 0.25, 22.8 + waveArm * 0.55, 2.8, 1.5, 2.6, pad);
    }, true);

    // Large rounded glossy bear head swaying softly
    const hx0 = headSway * 0.7;
    const hz = 29.8 + breath * 0.35;
    G.ell(hx0, 2.0, hz, 10.6, 10.0, 9.4, fur);
    // Warm tan bear snout muzzle cushion + glossy black nose
    G.ell(hx0, 10.8, hz - 2.6, 4.8, 4.4, 3.8, muzzle);
    G.ell(hx0, 14.8, hz - 1.6, 2.1, 1.6, 1.5, nose);

    // Iconic round bear ears
    G.grp(() => {
      G.ell(hx0 - 8.2, 0.2, hz + 7.6, 4.0, 2.6, 4.0, fur);
      G.ell(hx0 - 8.2, 2.0, hz + 7.4, 2.4, 1.4, 2.4, pad);
    }, true);
    G.grp(() => {
      G.ell(hx0 + 8.2, 0.0, hz + 7.6, 4.0, 2.6, 4.0, fur);
      G.ell(hx0 + 8.2, 1.8, hz + 7.4, 2.4, 1.4, 2.4, pad);
    }, true);

    // Expressive dark cute bear eyes with white catchlight dots
    const ep = { K: hx("#18111e"), W: WHITE, N: nose };
    G.stamp([hx0 - 4.4, 11.2, hz + 0.8], blink ? ["KKKK"] : [".KK.", "KWKK", "KKKK", ".KK."], ep, 9);
    G.stamp([hx0 + 4.4, 10.8, hz + 0.6], blink ? ["KKK"] : [".K.", "KWK", ".K."], ep, 9);
    G.stamp([hx0, 15.2, hz - 3.6], ["NNN"], ep, 9);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return ani_asian_black_bear_iso;
},
function(){
const ani_red_king_crab_iso = (() => {
  // タラバガニ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 47, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [58, 16, 40], L = [255, 232, 200];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const shell = ramp("#d93d20", 0.54), claw = ramp("#eb5528", 0.50), cream = ramp("#f5dfc6", 0.36);
  const eyeK = hx("#1c1220");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.2, Math.min(r0, r1) * 0.72)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 8 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.8;
    const snipL = Math.max(0, Math.sin(ph * 4)) * 2.2;
    const snipR = Math.max(0, Math.sin(ph * 4 + Math.PI)) * 2.2;
    const stepA = Math.sin(ph * 4) * 1.6;
    const stepB = -stepA;

    // 3 iconic thick spiked walking legs per side splayed boldly in 3D isometric arcs!
    const legDefs = [
      // left side (-x outward)
      [[-8.5, 4.0, 6.5 + bob], [-16.5, 9.5, 11.0 + stepA], [-22.5, 12.5, 1.0 + Math.max(0, stepA)]],
      [[-10.0, -1.0, 6.8 + bob], [-19.5, 2.0, 12.2 + stepB], [-25.5, 2.5, 1.5 + Math.max(0, stepB)]],
      [[-9.0, -6.0, 6.5 + bob], [-17.5, -6.5, 11.5 + stepA], [-22.0, -7.8, 2.0 + Math.max(0, stepA)]],
      // right side (+x outward)
      [[8.5, 3.5, 6.5 + bob], [16.5, 8.8, 11.0 + stepB], [22.5, 11.8, 1.0 + Math.max(0, stepB)]],
      [[10.0, -1.5, 6.8 + bob], [19.5, 1.2, 12.2 + stepA], [25.5, 1.8, 1.5 + Math.max(0, stepA)]],
      [[9.0, -6.5, 6.5 + bob], [17.5, -7.2, 11.5 + stepB], [22.0, -8.5, 2.0 + Math.max(0, stepB)]]
    ];
    for (const pts of legDefs) {
      G.chain(pts, 2.9, 1.3, (u) => u > 0.8 ? cream : (u > 0.45 ? claw : shell));
    }

    // Thick knobby sculpted Red King Crab carapace dome!
    G.ell(0, -1.5, 8.5 + bob, 11.8, 10.2, 6.4, shell, (x, y, z) => {
      if (z < 5.5 + bob) return cream;
      if (z > 12.0 + bob && (Math.abs(x) < 2.2 || Math.abs(Math.abs(x) - 6.0) < 1.2)) return claw;
      return shell;
    });
    // Knobby shell horn spikes across dorsal dome
    for (const [sx, sy, sz] of [[-5, -3, 14.5], [5, -3, 14.5], [0, -6, 14.8], [-7, 2, 13.5], [7, 2, 13.5], [0, 3, 14.0]]) {
      G.ell(sx, sy, sz + bob, 1.8, 1.8, 1.9, claw);
    }
    // Cream front mouth apron
    G.ell(0, 7.2, 6.2 + bob, 5.2, 2.6, 2.6, cream);

    // Pair of imposing curved front claws (bigger right pincer, snipping playfully!)
    G.grp(() => {
      G.chain([[-6.5, 7.0, 7.8 + bob], [-11.5, 12.0, 12.5 + snipL * 0.6]], 2.8, 3.2, shell);
      G.ell(-11.0, 14.5, 15.2 + snipL * 0.8, 4.6, 5.2, 3.8, claw);
      G.ell(-9.5, 19.2, 16.9 + snipL * 1.3, 2.2, 3.0, 1.6, cream);
      G.ell(-12.4, 18.0, 12.6 + snipL * 0.2, 2.2, 2.8, 1.5, shell);
    }, true);
    G.grp(() => {
      G.chain([[6.5, 6.8, 7.8 + bob], [11.5, 11.8, 12.5 + snipR * 0.6]], 2.8, 3.5, shell);
      G.ell(10.8, 14.5, 15.8 + snipR * 0.8, 5.0, 5.6, 4.1, claw);
      G.ell(9.2, 19.6, 17.6 + snipR * 1.3, 2.3, 3.2, 1.7, cream);
      G.ell(12.4, 18.3, 12.9 + snipR * 0.2, 2.3, 3.0, 1.6, shell);
    }, true);

    // Cute stalked dark glossy crab eyes peering above rim!
    const ep = { K: eyeK, W: WHITE };
    G.grp(() => G.ell(-3.4, 7.8, 12.5 + bob, 1.7, 1.7, 2.0, shell), true);
    G.grp(() => G.ell(3.4, 7.6, 12.5 + bob, 1.7, 1.7, 2.0, shell), true);
    G.stamp([-3.4, 9.2, 12.8 + bob], ["KW", "KK"], ep, 10);
    G.stamp([3.4, 9.0, 12.8 + bob], ["KW", "KK"], ep, 10);
  }

  function render(t) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return ani_red_king_crab_iso;
},
function(){
const ani_turban_shell_iso = (() => {
  // サザエの貝　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 54, K = 1.20;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 28, 42], L = [248, 244, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const moss = ramp("#66704e", 0.54), umber = ramp("#8f7854", 0.52), sand = ramp("#cfc09a", 0.40);
  const pearl = ramp("#ebe7dc", 0.34), rimD = ramp("#524436", 0.56);
  const BUB = hx("#b8f0ff"), SPARK = hx("#e8fbff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], fx = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; hs = sb; const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function mottled(x, y, z) {
    const v = Math.sin(x * 0.65 + y * 0.45) + Math.cos(z * 0.75 - x * 0.4);
    if (v > 0.65) return sand;
    if (v < -0.35) return moss;
    return umber;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rock = Math.sin(ph) * 0.08;
    G.rot(Ry(rock), [0, 0, 8]);

    // Main coiled Sazae turban shell whorls stepping up to conical apex
    G.grp(() => G.ell(-1.0, -1.5, 9.8, 13.0, 12.6, 10.6, umber, mottled), true);
    G.grp(() => G.ell(-2.5, -3.5, 18.2, 9.6, 9.2, 7.6, moss, mottled), true);
    G.grp(() => G.ell(-4.0, -5.0, 24.4, 6.2, 6.0, 4.8, umber, mottled), true);
    G.grp(() => G.ell(-5.0, -5.8, 28.6, 3.2, 3.0, 3.0, sand), true);

    // Characteristic blunt protruding horn spines/knobs spiraling around whorls!
    const horns = [
      [-13.5, 0.5, 12.5, 3.8], [-9.5, -9.5, 15.5, 3.6], [1.5, -13.0, 14.5, 3.8],
      [11.0, -5.5, 12.8, 3.4], [-9.8, 1.0, 21.0, 3.0], [1.5, -8.5, 21.8, 2.8],
      [-5.5, -10.5, 24.8, 2.4]
    ];
    for (const [hx1, hy1, hz1, hr] of horns) {
      G.grp(() => {
        G.ell(hx1, hy1, hz1, hr, hr * 0.85, hr * 1.15, sand, (x, y, z) => z < hz1 - 0.5 ? moss : sand);
      }, true);
    }

    // Thickened front shell lip framing the iconic round pearlescent operculum (蓋)!
    G.grp(() => {
      G.ell(5.5, 8.8, 7.2, 9.8, 4.8, 9.0, rimD);
      G.ell(6.2, 11.4, 7.0, 8.0, 3.2, 7.4, pearl, (x, y, z) => {
        const d = Math.hypot(x - 6.8, z - 6.8);
        if (Math.abs(d - 2.2) < 0.7 || Math.abs(d - 4.8) < 0.65) return sand;
        return pearl;
      });
    }, true);
    G.end();

    // Rising tiny clear sea bubbles & seawater sparkles
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      const bx = 22 + i * 12 + Math.sin(ph * 2 + i * 1.9) * 3;
      const by = 60 - p * 46;
      if (by > 8 && by < 68) fx.push([0, Math.round(bx), Math.round(by), i % 2 === 0 ? 2 : 1]);
    }
    const st1 = [0, 1, 2, 3, 2, 1, 0][Math.floor(t / 3) % 16] || 0;
    const st2 = [0, 1, 2, 1, 0][Math.floor((t + 22) / 3) % 16] || 0;
    if (st1) fx.push([1, 59, 25, st1]);
    if (st2) fx.push([1, 20, 42, st2]);
  }

  function render(t) {
    prims = []; fx = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const [type, x, y, r] of fx) {
      if (type === 0) {
        if (x > 2 && x < S - 3 && y > 2 && y < S - 3 && !buf[y * S + x]) {
          buf[y * S + x] = WHITE;
          if (r >= 2) { buf[y * S + x + 1] = BUB; buf[(y + 1) * S + x] = BUB; buf[(y + 1) * S + x + 1] = BUB; }
        }
      } else {
        if (x > 3 && x < S - 4 && y > 3 && y < S - 4) {
          buf[y * S + x] = WHITE;
          for (let k = 1; k <= r; k++) {
            const c = k === r ? SPARK : WHITE;
            buf[y * S + x - k] = c; buf[y * S + x + k] = c; buf[(y - k) * S + x] = c; buf[(y + k) * S + x] = c;
          }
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
return ani_turban_shell_iso;
},
function(){
const ani_yellowtail_fish_iso = (() => {
  // 泳ぐブリ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 42, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 30, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), BUB = hx("#b8f0ff");
  const backB = ramp("#2c68a6", 0.50), bellyS = ramp("#e0e8f4", 0.36), stripeY = ramp("#f0c42a", 0.38);
  const finB = ramp("#5b8ec4", 0.46), gill = ramp("#a8b8d0", 0.45);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], stamps = [], fx = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 8 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const swim = Math.sin(ph * 2) * 0.22;
    const bob = Math.sin(ph) * 1.4;

    // Facing down-left (+y snout, -y tail)
    // Streamlined torpedo Yellowtail body with iconic yellow lateral band!
    G.rot(Rz(swim * 0.22), [0, 0, bob]);
    G.ell(0, 1.0, bob, 6.2, 20.5, 9.2, bellyS, (x, y, z) => {
      const zMid = bob + 0.4 + Math.sin(y * 0.08) * 0.5;
      // Vivid golden-yellow horizontal stripe running nose to tail!
      if (Math.abs(z - zMid) < 1.9 && y < 18.0) return stripeY;
      // Metallic ocean-blue dorsal back
      if (z > zMid + 1.2) return backB;
      // Curved gill crescent line
      if (y > 9.5 && y < 11.4 && z < zMid + 2.5 && z > bob - 5.5) return gill;
      return bellyS;
    });
    // Dorsal crest fin ridge
    G.grp(() => {
      G.ell(0, 0.5, 10.0 + bob, 1.4, 9.0, 3.6, finB);
      G.ell(0, -10.5, 8.2 + bob, 1.2, 4.8, 2.8, finB);
    }, true);
    // Ventral & anal fins
    G.grp(() => G.ell(0, -8.0, -8.2 + bob, 1.2, 5.2, 3.0, stripeY), true);

    // Fluttering pectoral side fins
    G.rot(Rz(swim * 0.8 + 0.35), [5.8, 6.5, bob - 1.5]);
    G.grp(() => G.ell(8.2, 4.0, bob - 2.0, 3.4, 4.8, 1.5, finB), true);
    G.end();
    G.rot(Rz(-swim * 0.8 - 0.35), [-5.8, 6.5, bob - 1.5]);
    G.grp(() => G.ell(-8.2, 4.0, bob - 2.0, 3.4, 4.8, 1.5, finB), true);
    G.end();

    // Eye & crisp catchlight on head flank
    const ep = { K: hx("#1c1a2e"), W: WHITE, G: hx("#f0d860") };
    G.stamp([5.2, 13.8, bob + 2.2], [".GG.", "GKKG", "KWKG", ".GG."], ep, 10);
    G.stamp([-5.2, 13.8, bob + 2.2], [".GG.", "GKKG", "KWKG", ".GG."], ep, 10);

    // Vigorous forked caudal tail fin sweeping smoothly!
    G.rot(Rz(-swim * 1.45), [0, -17.5, bob]);
    G.grp(() => {
      G.ell(0, -19.5, bob, 2.0, 4.0, 3.2, backB);
      G.ell(0, -25.2, bob + 6.4, 1.6, 5.8, 4.8, stripeY, (x, y, z) => y < -24 ? backB : stripeY);
      G.ell(0, -25.2, bob - 6.4, 1.6, 5.8, 4.8, stripeY, (x, y, z) => y < -24 ? backB : stripeY);
    }, true);
    G.end();

    // Trailing crisp cyan-white water bubbles behind swimming tail
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % N) / N;
      const bx = 54 + p * 18;
      const by = 22 + (i % 2) * 8 - p * 10 + Math.sin(ph * 3 + i) * 2;
      if (bx > 4 && bx < S - 4 && by > 4 && by < S - 4) fx.push([Math.round(bx), Math.round(by), i % 2 === 0 ? 2 : 1]);
    }
  }

  function render(t) {
    prims = []; stamps = []; fx = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const [x, y, r] of fx) {
      if (!buf[y * S + x]) {
        buf[y * S + x] = WHITE;
        if (r >= 2) { buf[y * S + x + 1] = BUB; buf[(y + 1) * S + x] = BUB; }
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
return ani_yellowtail_fish_iso;
},
function(){
const ani_pufferfish_cute_iso = (() => {
  // ふぐの丸姿　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 41, K = 1.22;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 28, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), BUB = hx("#b8f0ff");
  const belly = ramp("#f7edd2", 0.36), back = ramp("#947044", 0.52), spot = ramp("#593e24", 0.56);
  const fin = ramp("#e8dfb8", 0.40), lip = ramp("#f5a6b0", 0.38), spike = ramp("#fff5d8", 0.30);

  let prims = [], stamps = [], fx = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const G = {
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 8 : tol), rows, pal]); }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const puff = 1.0 + Math.sin(ph * 2) * 0.14; // puffs round and deflates smoothly!
    const bob = Math.sin(ph) * 1.4;
    const flap = Math.sin(ph * 6) * 2.4;
    const R = 14.2 * puff;

    // Adorable plump spherical inflated pufferfish body!
    G.ell(0, 0, bob, R, R * 1.04, R * 0.94, belly, (x, y, z) => {
      if (z > bob + 1.0) {
        // Warm brown mottled puffer back spots!
        const sp = Math.sin(x * 0.55) * Math.cos(y * 0.55) + Math.sin((x + y) * 0.35);
        return sp > 0.72 ? spot : back;
      }
      return belly;
    });

    // Cute tiny pale spiky nubs popping around the puffed belly & crown
    const spikes = [
      [0, -2, R * 0.96], [-8, 3, R * 0.76], [8, 3, R * 0.76], [-9, -5, R * 0.7], [9, -5, R * 0.7],
      [-12, 2, -2], [12, 2, -2], [0, 8, -R * 0.85], [-8, 8, -R * 0.65], [8, 8, -R * 0.65]
    ];
    for (const [sx, sy, sz] of spikes) {
      G.ell(sx * puff, sy * puff, sz * puff + bob, 1.5, 1.5, 1.5, spike);
    }

    // Fluttering translucent fan pectoral fins
    G.grp(() => G.ell(R + 1.5, 1.0, bob - 1.0 + flap * 0.5, 3.8, 2.2, 4.2, fin), true);
    G.grp(() => G.ell(-R - 1.5, 1.0, bob - 1.0 - flap * 0.5, 3.8, 2.2, 4.2, fin), true);
    // Cute small rounded fan tail wagging gently behind
    G.grp(() => G.ell(flap * 0.45, -R - 3.5, bob + 0.5, 2.0, 5.2, 5.8, fin), true);
    // Tiny top dorsal fin
    G.grp(() => G.ell(0, -R * 0.45, R * 0.92 + bob, 1.6, 4.2, 3.4, fin), true);

    // Cute puckered round lips poking out front (+y)!
    G.grp(() => G.ell(0, R * 1.02, bob - 1.2, 3.2, 2.1, 2.5, lip), true);

    // Wide surprised round cute pufferfish eyes
    const ep = { K: hx("#251728"), W: WHITE, C: hx("#f7edd2") };
    G.stamp([-5.2 * puff, R * 0.92, bob + 3.2], [".CCC.", "CKKKC", "KWKKC", "CKKKC", ".CCC."], ep, 10);
    G.stamp([5.8 * puff, R * 0.82, bob + 3.0], [".CC.", "CKKC", "KWKC", ".CC."], ep, 10);

    // Tiny floating water bubbles rising near puffer
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % N) / N;
      const bx = 20 + i * 19 + Math.sin(ph * 2 + i) * 2;
      const by = 56 - p * 44;
      if (by > 6 && by < 70) fx.push([Math.round(bx), Math.round(by), i === 1 ? 2 : 1]);
    }
  }

  function render(t) {
    prims = []; stamps = []; fx = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const [x, y, r] of fx) {
      if (!buf[y * S + x]) {
        buf[y * S + x] = WHITE;
        if (r >= 2) { buf[y * S + x + 1] = BUB; buf[(y + 1) * S + x] = BUB; }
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
return ani_pufferfish_cute_iso;
},
function(){
const ani_king_dragonfly_iso = (() => {
  // オニヤンマ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728", D: "#343245", M: "#4e4d66",
    Y0: "#b88a18", Y1: "#f0c829", Y2: "#ffe86b",
    E0: "#14613b", E1: "#24ab5b", E2: "#6bf092", E3: "#c9ffda",
    W0: "#82a8cc", W1: "#beddf5", W2: "#e8f6ff", W: "#fffefd"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OX = 42, OY = 40;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function line(k, a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= n; i++) dot(k, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n);
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }

  // Translucent 3D veined dragonfly wing in isometric coordinates
  function drawWing(base, tip, side, width, zLift, shimmer) {
    const dx = tip[0] - base[0], dy = tip[1] - base[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len * side, ny = dx / len * side;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const w = Math.sin(Math.pow(u, 0.55) * Math.PI * 0.96) * width;
      const cx = base[0] + dx * u, cy = base[1] + dy * u, cz = base[2] + (tip[2] - base[2]) * u + zLift * u;
      for (let j = -w; j <= w; j += 0.6) {
        const px = cx + nx * j, py = cy + ny * j;
        const p = iso(px, py, cz);
        const edge = Math.abs(j) > w - 0.85 || u > 0.95;
        const vein = (i % 9 === 0) || Math.abs(j) < 0.65;
        if (edge) {
          dot(u > 0.72 && u < 0.88 && j * side < 0 ? "Y0" : "W0", p[0], p[1]);
        } else if (vein) {
          dot(shimmer && u > 0.3 && u < 0.7 ? "W" : "W1", p[0], p[1]);
        } else if ((Math.round(p[0]) + Math.round(p[1])) % 2 === 0) {
          dot(shimmer ? "W2" : "W1", p[0], p[1]);
        }
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 2.4;
    // Rapid crisp fluttering hover angles for fore and hind wings!
    const wA = Math.sin(ph * 12) * 5.2;
    const wB = Math.sin(ph * 12 + Math.PI * 0.65) * 4.8;
    const shA = (t % 4 < 2);

    buf.fill("");
    px.fill(0);

    // Flying along diagonal from back-right (-y) forward-up-left (+y)!
    // 1. Back/right pair of translucent wings (behind body)
    drawWing([-1.5, 4.0, 9.0 + hover], [-22.5, 11.0, 12.0 + hover], 1, 3.6, wA, shA);
    drawWing([-1.5, 1.5, 8.2 + hover], [-24.0, -5.0, 10.5 + hover], 1, 4.2, wB, !shA);

    // 2. Tiny tucked black insect legs below thorax
    for (const ly of [3.5, 6.2, 8.8]) {
      line("K", iso(2, ly, 4.5 + hover), iso(4.5, ly + 1.5, 0.5 + hover));
      line("K", iso(-2, ly, 4.5 + hover), iso(-4.5, ly + 1.5, 0.5 + hover));
    }

    // 3. Long iconic bold BLACK & YELLOW ringed Oniyanma abdomen!
    const segs = 12;
    for (let i = segs; i >= 0; i--) {
      const u = i / segs;
      const y = 2.0 - u * 31.5;
      const z = 7.0 - u * 12.5 + hover;
      const r = i === 0 ? 3.2 : (i === segs ? 2.1 : 2.3 + (i < 2 ? 0.6 : 0));
      const p = iso(0, y, z);
      const isYellow = (i % 2 === 1) && i < segs;
      oval("D", p[0], p[1] + 0.6, r * 1.15, r * 0.92);
      oval(isYellow ? "Y1" : "M", p[0] - 0.3, p[1] - 0.3, r * 0.95, r * 0.72);
      dot(isYellow ? "Y2" : "W1", p[0] - 1, p[1] - 1);
    }

    // 4. Bulky armored yellow-striped thorax
    const th = iso(0, 5.5, 8.6 + hover);
    oval("D", th[0], th[1], 6.4, 5.5);
    oval("M", th[0] - 1, th[1] - 1, 5.2, 4.2);
    // Bold diagonal golden stripes on thorax
    line("Y1", [th[0] - 3, th[1] - 3], [th[0] + 1, th[1] + 3]);
    line("Y2", [th[0] - 3, th[1] - 2], [th[0] - 1, th[1] + 1]);
    line("Y1", [th[0] + 1, th[1] - 4], [th[0] + 4, th[1] + 1]);
    line("Y2", [th[0] + 1, th[1] - 3], [th[0] + 2, th[1] - 1]);

    // 5. Huge iconic emerald-green compound eyes on rounded head!
    const hd = iso(0, 12.2, 11.8 + hover);
    oval("E0", hd[0], hd[1], 5.8, 4.8);
    oval("E1", hd[0] - 0.7, hd[1] - 0.8, 4.8, 3.8);
    oval("E2", hd[0] - 1.8, hd[1] - 1.6, 2.5, 1.9);
    dot("E3", hd[0] - 2.3, hd[1] - 2.0);
    dot("Y1", hd[0] - 1.5, hd[1] + 3.2); // golden lower mandible mark

    // 6. Front/left pair of gleaming translucent veined wings (over body)
    drawWing([1.5, 4.0, 9.2 + hover], [22.5, 12.0, 12.5 + hover], -1, 3.8, -wA, shA);
    drawWing([1.5, 1.5, 8.4 + hover], [23.5, -5.5, 10.8 + hover], -1, 4.4, -wB, !shA);

    // 7. Crisp 1px plum silhouette outline
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const k = buf[i] ||
        ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
         (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
      if (k) px[i] = C[k];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_king_dragonfly_iso;
},
function(){
const ani_red_dragonfly_iso = (() => {
  // 赤とんぼ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const buf = new Array(S * S);

  const P = {
    K: "#251728",
    R0: "#631426", R1: "#a61e2e", R2: "#db353c", R3: "#ff6659", R4: "#ffad9e",
    W0: "#8ea8c7", W1: "#c7e2f7", W2: "#eef8ff", W: "#fffefd",
    PT: "#b5362c"
  };
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OX = 39, OY = 41;
  function iso(x, y, z) { return [OX + (x - y), OY + (x + y) * 0.5 - z]; }
  function dot(k, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < S - 2 && yi >= 2 && yi < S - 2) buf[yi * S + xi] = k;
  }
  function line(k, a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let i = 0; i <= n; i++) dot(k, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n);
  }
  function oval(k, cx, cy, rx, ry) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry;
      const sp = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - sp); x <= Math.floor(cx + sp); x++) dot(k, x, y);
    }
  }

  function drawWing(base, tip, side, width, zLift, shimmer) {
    const dx = tip[0] - base[0], dy = tip[1] - base[1];
    const len = Math.hypot(dx, dy);
    const nx = -dy / len * side, ny = dx / len * side;
    const steps = Math.ceil(len * 2.2);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const w = Math.sin(Math.pow(u, 0.58) * Math.PI * 0.96) * width;
      const cx = base[0] + dx * u, cy = base[1] + dy * u, cz = base[2] + (tip[2] - base[2]) * u + zLift * u;
      for (let j = -w; j <= w; j += 0.6) {
        const px = cx + nx * j, py = cy + ny * j;
        const p = iso(px, py, cz);
        const edge = Math.abs(j) > w - 0.85 || u > 0.95;
        const vein = (i % 8 === 0) || Math.abs(j) < 0.6;
        if (edge) dot(u > 0.72 && u < 0.9 && j * side < 0 ? "PT" : "W0", p[0], p[1]);
        else if (vein) dot(shimmer ? "W" : "W1", p[0], p[1]);
        else if ((Math.round(p[0]) + Math.round(p[1])) % 2 === 0) dot(shimmer ? "W2" : "W1", p[0], p[1]);
      }
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph) * 3.0;
    const wA = Math.sin(ph * 10) * 5.0;
    const wB = Math.sin(ph * 10 + 1.8) * 4.5;
    const sh = (t % 4 < 2);

    buf.fill("");
    px.fill(0);

    // Facing up-right (-y head? No, let's fly right-forward (+x) so it contrasts nicely with king dragonfly!)
    // 1. Back wings
    drawWing([3.0, -1.5, 9.0 + hover], [10.0, -22.0, 12.2 + hover], 1, 3.6, wA, sh);
    drawWing([0.5, -1.5, 8.2 + hover], [-5.5, -23.5, 10.6 + hover], 1, 4.1, wB, !sh);

    // 2. Delicate tucked dark legs
    for (const lx of [2.5, 5.2, 7.6]) {
      line("R0", iso(lx, 2.0, 4.8 + hover), iso(lx + 1.4, 4.0, 0.8 + hover));
      line("R0", iso(lx, -2.0, 4.8 + hover), iso(lx + 1.4, -4.0, 0.8 + hover));
    }

    // 3. Graceful slender crimson-red segmented abdomen
    const segs = 11;
    for (let i = segs; i >= 0; i--) {
      const u = i / segs;
      const x = 1.5 - u * 27.5;
      const z = 7.2 - u * 10.2 + hover;
      const r = i === 0 ? 3.0 : (i === segs ? 1.9 : 2.1);
      const p = iso(x, 0, z);
      oval("R0", p[0], p[1] + 0.5, r * 1.15, r * 0.9);
      oval(i % 2 === 0 ? "R2" : "R1", p[0] - 0.3, p[1] - 0.3, r * 0.92, r * 0.72);
      dot(i % 2 === 0 ? "R3" : "R2", p[0] - 0.8, p[1] - 0.8);
    }

    // 4. Crimson rounded thorax
    const th = iso(5.2, 0, 8.6 + hover);
    oval("R0", th[0], th[1], 6.0, 5.2);
    oval("R2", th[0] - 0.8, th[1] - 0.8, 4.8, 3.8);
    oval("R3", th[0] - 1.6, th[1] - 1.5, 2.2, 1.6);

    // 5. Large jewel-red compound eyes on rounded head
    const hd = iso(11.6, 0, 11.4 + hover);
    oval("R0", hd[0], hd[1], 5.2, 4.4);
    oval("R2", hd[0] - 0.6, hd[1] - 0.7, 4.2, 3.4);
    oval("R3", hd[0] - 1.5, hd[1] - 1.4, 2.1, 1.5);
    dot("R4", hd[0] - 2.0, hd[1] - 1.8);

    // 6. Front translucent veined wings
    drawWing([3.0, 1.5, 9.2 + hover], [10.5, 22.0, 12.6 + hover], -1, 3.7, -wA, sh);
    drawWing([0.5, 1.5, 8.4 + hover], [-5.8, 23.0, 11.0 + hover], -1, 4.3, -wB, !sh);

    // 7. Crisp 1px plum outline
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const k = buf[i] ||
        ((x > 0 && buf[i - 1]) || (x < S - 1 && buf[i + 1]) ||
         (y > 0 && buf[i - S]) || (y < S - 1 && buf[i + S]) ? "K" : "");
      if (k) px[i] = C[k];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_red_dragonfly_iso;
},
function(){
const ani_giant_stag_iso = (() => {
  // オオクワガタ　12fps・48コマ（2:1アイソメ立体）
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 43, OY = 46, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function lacquer(h) {
    const b = rgb(h);
    return [mix(b, [18, 14, 30], 0.55), mix(b, [28, 24, 48], 0.25), b, mix(b, [118, 134, 178], 0.45), mix(b, [196, 212, 242], 0.72)].map(pack);
  }
  const OUT = hx("#1c1222"), WHITE = hx("#fffefd");
  const shell = lacquer("#32344a"), jaw = lacquer("#3a3a52"), legC = lacquer("#29293b");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const G = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / Math.max(1.0, Math.min(r0, r1) * 0.65)));
      G.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          G.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 9 : tol), rows, pal]); }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pinch = 0.04 + (0.5 - 0.5 * Math.cos(ph * 2)) * 0.24; // powerful rhythmic jaw open/close!

    // 6 crisp armored segmented beetle legs planted firmly in 2:1 iso stance
    const legs = [
      // left side (-x)
      [[-8.0, 5.5, 4.0], [-16.5, 11.5, 5.5], [-21.5, 16.5, 0.5]],
      [[-9.5, -1.5, 4.0], [-19.0, 0.0, 5.2], [-24.5, -2.5, 0.5]],
      [[-8.5, -9.0, 4.0], [-17.0, -13.5, 5.0], [-21.0, -19.0, 0.5]],
      // right side (+x)
      [[8.0, 5.5, 4.0], [16.5, 11.5, 5.5], [21.5, 16.5, 0.5]],
      [[9.5, -1.5, 4.0], [19.0, 0.0, 5.2], [24.5, -2.5, 0.5]],
      [[8.5, -9.0, 4.0], [17.0, -13.5, 5.0], [21.0, -19.0, 0.5]]
    ];
    for (const pts of legs) G.chain(pts, 2.0, 1.1, legC);

    // Glossy domed wing covers (elytra) with center seam & subtle sheen lines
    G.ell(0, -10.5, 6.2, 10.6, 13.0, 6.8, shell, (x, y, z) => {
      if (Math.abs(x) < 0.7 && z > 8.5) return [hx("#14101c"), hx("#14101c"), hx("#14101c"), hx("#14101c"), hx("#14101c")];
      return shell;
    });

    // Wide armored trapezoidal pronotum (thorax plate)
    G.grp(() => G.ell(0, 2.5, 6.8, 11.2, 6.2, 6.0, shell), true);

    // Broad armored stag head shield facing down-left (+y)
    G.grp(() => G.ell(0, 9.8, 6.2, 8.8, 4.8, 4.6, shell), true);

    // Short elbowed stag beetle antennae
    G.chain([[-6.8, 12.2, 6.8], [-11.5, 15.0, 7.6], [-12.0, 17.6, 7.2]], 0.9, 0.7, legC);
    G.chain([[6.8, 12.2, 6.8], [11.5, 15.0, 7.6], [12.0, 17.6, 7.2]], 0.9, 0.7, legC);

    // Iconic massive curved inner-toothed giant mandibles (大アゴ) opening & closing!
    G.rot(Rz(-pinch), [-5.6, 13.0, 6.8]);
    G.grp(() => {
      G.chain([[-5.6, 13.0, 6.8], [-10.5, 19.5, 8.2], [-9.2, 26.8, 9.4], [-3.2, 29.5, 9.6]], 2.9, 1.3, jaw);
      // Inner sharp stag mandible tooth!
      G.ell(-6.8, 22.8, 8.8, 2.2, 1.5, 1.5, jaw);
    }, true);
    G.end();

    G.rot(Rz(pinch), [5.6, 13.0, 6.8]);
    G.grp(() => {
      G.chain([[5.6, 13.0, 6.8], [10.5, 19.5, 8.2], [9.2, 26.8, 9.4], [3.2, 29.5, 9.6]], 2.9, 1.3, jaw);
      G.ell(6.8, 22.8, 8.8, 2.2, 1.5, 1.5, jaw);
    }, true);
    G.end();

    // Subtle crisp glossy catchlight glints traveling slowly across carapace!
    const ep = { W: WHITE, G: hx("#b8c8eb") };
    const gx = Math.round(Math.sin(ph) * 2.5);
    G.stamp([gx - 3.5, -8.5, 13.2], ["GW", "G."], ep, 10);
    G.stamp([-2.5, 3.0, 12.8], ["W"], ep, 10);
    G.stamp([-7.2, 11.4, 7.6], ["G"], ep, 10);
    G.stamp([7.2, 11.2, 7.6], ["G"], ep, 10);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * S + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        let nx = hnx, ny = hny, nz = hnz;
        if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
        const r = p.pat ? (p.pat(hlx, hly, hlz) || p.mat) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) { const j = i + near[k]; if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; } }
      buf[i] = c;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      if (!col[i] && ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S]))) buf[i] = OUT;
    }
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * S + x;
        if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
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
return ani_giant_stag_iso;
}
]);
