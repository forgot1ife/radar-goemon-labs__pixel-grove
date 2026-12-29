window.pixelBatch("6991-iso",[
function(){
const amber_lantern_staff_iso = (() => {
  // 琥珀ランタンの長杖　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 48, MIRROR = false, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf2");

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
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
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffe66d"), 0]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c || WHITE, 1]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    build(t, S);
    const lx = MIRROR ? LY : LX, ly = MIRROR ? LX : LY;
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * lx + ny * ly + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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

  const bark = ramp("#7d4626", 0.58), barkDk = ramp("#4e2a16", 0.62), wrap = ramp("#b47238", 0.48);
  const iron = ramp("#3b3040", 0.55), gold = ramp("#d9a238", 0.48), moss = ramp("#4ea83e", 0.5);
  const amber = ramp("#f4a62a", 0.35), amberCore = flat("#fff19e"), amberHi = flat("#ffd24d"), amberOrg = ramp("#d96b18", 0.42);
  const glintC = hx("#ffe26a");

  function hexPts(cx, cy, r) {
    const out = [];
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return out;
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const sway = Math.sin(ph) * 0.16;
    const twist = Math.sin(ph) * 0.25;

    // 節のある濃い茶色の木杖（左下から右上へ大きく弧を描く）
    const shaftPts = [
      [-15, 11, -18],
      [-12, 9, -10],
      [-8, 6, -1],
      [-4, 3, 9],
      [-1, 1, 18],
      [2, -2, 26],
      [7, -6, 30],
      [13, -10, 29],
      [16, -13, 24]
    ];
    const barkPat = (x, y, z) => {
      if (z < -12) return gold;
      if (z > -2 && z < 8 && ((Math.floor(z * 1.4 + x * 0.5) & 1) === 0)) return wrap;
      return ((Math.sin(z * 0.9 + x * 0.7) > 0.55) ? barkDk : bark);
    };
    S.grp(() => {
      S.chain(shaftPts, 3.0, 2.5, bark, barkPat, 1.3);
      // 杖の節（木こぶ）
      S.ell(-11, 8, -8, 3.6, 3.4, 2.6, barkDk);
      S.ell(-3, 2, 11, 3.5, 3.3, 2.4, barkDk);
      // 石突き金具
      S.ell(-15.5, 11.4, -19, 2.7, 2.7, 2.4, gold);
      // 杖先の苔と小さな葉
      S.ell(-1, 2, 17, 3.4, 3.2, 2.2, moss);
      S.ell(-3.2, 4.2, 18.6, 2.2, 1.5, 1.2, moss);
      S.ell(1.4, 3.6, 15.8, 1.9, 1.5, 1.2, moss);
      // 曲げ部の小さな飾り紐リング
      S.cyl(2, -2, 23, 26, 3.2, 3.2, gold);
    });

    // 吊り支点
    const pv = [16, -13, 22];
    const M = mul(Ry(sway), mul(Rx(sway * 0.45), Rz(twist)));

    S.line_(() => {
      S.rot(M, pv);
      // 鎖リング（鉄）
      S.grp(() => {
        S.ball([16, -13, 21.5], 1.5, iron);
        S.cyl(16, -13, 17.5, 21, 1.1, 1.1, iron);
        S.ball([16, -13, 17], 1.7, iron);
      });
      // ランタン上蓋（六角形ドーム）
      S.grp(() => {
        S.cyl(16, -13, 13.5, 16.5, 4.8, 1.8, iron);
        S.vpr(11.6, 13.8, hexPts(16, -13, 7.6), iron);
        S.cyl(16, -13, 10.6, 11.8, 7.0, 6.2, gold);
      });
      // 琥珀の発光コア（多面プリズム）
      const corePat = (x, y, z) => {
        const dz = Math.abs(z - 4.8);
        const r = Math.hypot(x - 16, y + 13);
        if (dz < 2.2 + pulse * 1.1 && r < 5.0) return amberCore;
        if (dz < 4.0 + pulse * 0.6) return amberHi;
        return amber;
      };
      S.vpr(-1.0, 10.8, hexPts(16, -13, 5.4), amber, corePat);
      // ランタンの四本支柱（黄金の真鍮枠）
      S.grp(() => {
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + Math.PI / 6;
          if (Math.cos(a) - Math.sin(a) < -0.95) continue;
          const sx = 16 + Math.cos(a) * 6.0, sy = -13 + Math.sin(a) * 6.0;
          S.cyl(sx, sy, -1.2, 11.0, 0.72, 0.72, gold);
        }
      });
      // ランタン下受け皿と尖端
      S.grp(() => {
        S.vpr(-3.2, -0.8, hexPts(16, -13, 7.0), iron);
        S.cyl(16, -13, -7.2, -3.0, 1.4, 5.4, gold);
        S.ell(16, -13, -7.8, 2.0, 2.0, 1.8, amberOrg);
      });
      S.end();
    });

    // 温かな光粒とこぼれる輝き
    const wPivot = [pv[0] + Math.sin(sway) * 18, pv[1] - Math.sin(sway * 0.45) * 8, 5];
    const motes = [
      [wPivot[0] - 9, wPivot[1] + 5, 1 + ((t * 0.25) % 10), 0],
      [wPivot[0] + 6, wPivot[1] - 7, -2 + (((t + 16) * 0.28) % 12), 16],
      [wPivot[0] - 4, wPivot[1] - 4, -8 - ((t * 0.18) % 8), 32],
      [wPivot[0] + 7, wPivot[1] + 3, 7 + (((t + 24) * 0.2) % 8), 24]
    ];
    for (const [mx, my, mz, off] of motes) {
      const f = (t + off) % 48;
      const p = scr(mx, my, mz);
      if (f < 10) S.spark(p[0], p[1], [0, 1, 2, 2, 3, 2, 2, 1, 1, 0][f], glintC);
      else if (f % 3 === 0) S.glint([mx, my, mz], amberHi[0]);
    }
    if ((t % 24) < 8) S.star([wPivot[0] - 11, wPivot[1] + 3, 9], [1, 2, 3, 2, 2, 1, 1, 0][t % 24], glintC);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return amber_lantern_staff_iso;
},
function(){
const origami_lantern_string_iso = (() => {
  // 和紙の四角提灯吊り飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff6d4");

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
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
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([Math.round(x), Math.round(y), r, c || hx("#ffd06b")]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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

  const cord = ramp("#b42432", 0.56), tassel = ramp("#d9323e", 0.52), bead = ramp("#e8ad3a", 0.45);
  const paper = ramp("#f7ecd0", 0.36), crease = ramp("#c89358", 0.42);
  const glowA = flat("#ffab42"), glowB = flat("#ffe894"), glowC = ramp("#f28b30", 0.32);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph) * 1.1;

    // ゆるく垂れた赤い紐（3Dアイソメ空間で手前から奥へ弧を描く）
    const pL = [-16, 16, 22];
    const pM = [0, 0, 11 + bounce * 0.6];
    const pR = [16, -16, 22];
    const cordPts = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, v = 1 - u;
      const cx = v * v * pL[0] + 2 * v * u * pM[0] + u * u * pR[0];
      const cy = v * v * pL[1] + 2 * v * u * pM[1] + u * u * pR[1];
      const cz = v * v * pL[2] + 2 * v * u * pM[2] + u * u * pR[2];
      cordPts.push([cx, cy, cz]);
    }
    S.grp(() => {
      S.chain(cordPts, 1.35, 1.35, cord, null, 1.1);
      // 両端の結び玉と飾り房
      for (const [ex, ey, ez, dir] of [[pL[0], pL[1], pL[2], -1], [pR[0], pR[1], pR[2], 1]]) {
        S.ball([ex, ey, ez], 2.1, cord);
        const ts = Math.sin(ph + dir * 0.9) * 0.2;
        S.rot(Ry(ts), [ex, ey, ez]);
        S.cyl(ex, ey, ez - 5.2, ez - 1.4, 1.8, 0.85, tassel);
        S.ball([ex, ey, ez - 5.4], 1.3, bead);
        S.end();
      }
    });

    // 3つの和紙キューブ提灯（それぞれ独立して揺れ、橙色の灯りが息をする）
    const anchors = [
      { x: -10.5, y: 10.5, z: 16.5 + bounce * 0.4, drop: 5.5, r: 5.4, phase: 0.0, twist: 0.25 },
      { x: 0.0, y: 0.0, z: 13.8 + bounce * 0.7, drop: 7.5, r: 6.1, phase: 1.9, twist: 0.05 },
      { x: 10.5, y: -10.5, z: 16.5 + bounce * 0.4, drop: 5.5, r: 5.4, phase: 3.7, twist: -0.25 }
    ];
    for (const a of anchors) {
      const sw = Math.sin(ph + a.phase) * 0.14;
      const yaw = a.twist + Math.sin(ph + a.phase * 1.2) * 0.18;
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2 + a.phase);
      const pv = [a.x, a.y, a.z];
      const lcz = a.z - a.drop - a.r;
      const M = mul(Ry(sw), mul(Rx(sw * 0.5), Rz(yaw)));

      S.line_(() => {
        S.rot(M, pv);
        // 吊り紐と上部金具
        S.chain([[a.x, a.y, a.z], [a.x, a.y, a.z - a.drop]], 0.9, 0.9, cord, null, 1.0);
        S.ball([a.x, a.y, a.z], 1.6, bead);
        S.cyl(a.x, a.y, a.z - a.drop - 0.6, a.z - a.drop + 1.0, 2.2, 1.4, cord);

        // 折り紙四角提灯本体（本物の3Dキューブ）
        const pat = (x, y, z, nz) => {
          const dx = x - a.x, dy = y - a.y, dz = z - lcz;
          const R = a.r;
          // 折り目（対角クロス）
          const u = Math.abs(nz) > 0.5 ? dx : (Math.abs(dx) > R - 0.4 ? dy : dx);
          const v = Math.abs(nz) > 0.5 ? dy : dz;
          const edge = Math.abs(Math.abs(u) - Math.abs(v)) < 0.72 || Math.abs(u) > R - 0.85 || Math.abs(v) > R - 0.85;
          if (edge) return crease;
          // 中から透ける温かな橙灯
          const dist = Math.hypot(u, v) / R;
          if (dist < 0.34 + pulse * 0.12) return glowB;
          if (dist < 0.62 + pulse * 0.10) return glowA;
          if (dist < 0.80) return glowC;
          return paper;
        };
        S.box(a.x, a.y, lcz, a.r, a.r, a.r, paper, pat);

        // 下部の朱色の留めと房
        S.cyl(a.x, a.y, lcz - a.r - 1.4, lcz - a.r + 0.2, 1.2, 2.1, cord);
        S.cyl(a.x, a.y, lcz - a.r - 5.2, lcz - a.r - 1.3, 1.9, 0.9, tassel);
        S.end();
      });

      const sp = scr(a.x - 1, a.y + 1, lcz);
      if ((t + Math.round(a.phase * 7)) % 24 < 6) {
        S.spark(sp[0], sp[1], (t % 3 === 0 ? 2 : 1), hx("#ffbe4f"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return origami_lantern_string_iso;
},
function(){
const electric_noodle_boiler_iso = (() => {
  // 網かご付き電気ラーメン鍋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 51, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#9aa2c2");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], mist = [], curM = null, curT = null;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.8);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    puff(x, y, r) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([Math.round(x + i), Math.round(y + j)]);
    },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#95a7be", 0.52), steelHi = ramp("#cdd9ea", 0.35), dark = ramp("#383645", 0.6);
  const red = ramp("#d93c36", 0.48), ledOn = flat("#ff5947"), ledDim = flat("#a82c2c");
  const broth = ramp("#c66a1e", 0.48), noodle = ramp("#f4cf6e", 0.32), meshDk = ramp("#555b70", 0.58), scallion = ramp("#5db84a", 0.45);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.sin(ph * 2) * 2.2;
    const tilt = 0.24 + Math.sin(ph * 2) * 0.05;
    const led = Math.sin(ph * 2) > -0.2 ? ledOn : ledDim;

    // 卓上電気ベース（濃いグレーの円筒＋操作パネル突起）
    S.grp(() => {
      S.cyl(0, 0, -11, -3.5, 14.8, 15.6, dark);
      // 電源パイロットランプ（手前左面）
      S.ell(5.5, 14.4, -7.2, 2.2, 1.8, 1.8, led);
      // 火力調整つまみ（手前右面）
      S.cyl(13.8, 4.8, -8.5, -5.8, 2.8, 2.4, steel);
    });

    // 左側の黒い耐熱ハンドル
    S.grp(() => {
      S.chain([[-14.5, 7.0, 7.0], [-20.5, 9.8, 6.2], [-21.0, 10.0, 1.0], [-14.5, 7.0, 0.2]], 2.1, 2.0, dark, null, 1.1);
    });

    // ステンレスの丸い電気鍋本体（中空の容器）
    const potPat = (x, y, z, inn, nz) => {
      if (inn && nz > 0.5) {
        const w = Math.sin(x * 0.65 + y * 0.45 + ph * 2) + Math.cos(y * 0.75 - x * 0.35);
        if (Math.hypot(x - 1, y + 1) < 2.2) return scallion;
        if (w > 0.65) return noodle;
        return broth;
      }
      if (inn) return steel;
      if (z > 10.0) return steelHi;
      if (z < -2.6) return dark;
      return (x < -1 && y > 6) ? steelHi : steel;
    };
    S.tube(0, 0, -4.0, 11.2, 15.5, 16.0, 1.8, 7.2, steel, potPat);

    // パンチング湯切り網かご（軽く上下に揺れる）
    S.line_(() => {
      const M = mul(Rz(-0.62), Ry(tilt));
      const pv = [3.5, -2.5, 11.5 + lift];
      S.rot(M, pv, [0, 0, lift]);
      const basketPat = (x, y, z, inn, nz) => {
        if (inn && nz > 0.5) {
          const w = Math.sin(x * 0.9 + z * 0.4) * Math.cos(y * 0.9);
          return w > -0.25 ? noodle : broth;
        }
        if (z > 13.8) return steelHi;
        const hole = (((Math.round(x * 1.1) + Math.round(z * 1.1) + Math.round(y * 1.1)) & 1) === 0);
        return hole ? meshDk : steel;
      };
      S.tube(3.5, -2.5, 5.2, 14.8, 7.4, 9.6, 1.2, 12.2, steel, basketPat);
      // 持ち手（ステンレス軸＋赤いグリップ）
      S.grp(() => {
        S.chain([[12.2, -2.5, 14.5], [16.5, -2.5, 17.5]], 1.25, 1.15, steelHi, null, 1.1);
        S.chain([[16.2, -2.5, 17.3], [22.8, -2.5, 22.0]], 2.0, 2.25, red, null, 1.1);
      });
      S.end();
    });

    // 勢いよく立ち昇る白い湯気
    S.steam([-7, 5, 16], 18, t, 0);
    S.steam([-2, -3, 18], 20, t, 2);
    S.steam([6, 4, 17], 15, t, 4);
    const sp1 = scr(-7, 2, 22 + ((t * 0.65) % 12));
    const sp2 = scr(-1, -4, 24 + (((t + 20) * 0.65) % 11));
    S.puff(sp1[0], sp1[1], (t % 24) < 12 ? 3 : 2);
    S.puff(sp2[0], sp2[1], (t % 24) >= 12 ? 3 : 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_noodle_boiler_iso;
},
function(){
const pleated_culotte_shorts_iso = (() => {
  // 広がりの綺麗なキュロットスカート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WIND = hx("#c8e4ff"), WINDL = hx("#7da2d4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], gusts = [], curM = null, curT = null;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const v3 = pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1]));
      const [c, r] = bounds(v3);
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), v3, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    gust(x, y, len) { gusts.push([Math.round(x), Math.round(y), len]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  let rdx = 1, rdy = 1, rdz = 1, rm0 = 1, rm1 = 0, rm2 = 0, rm3 = 0, rm4 = 1, rm5 = 0, rm6 = 0, rm7 = 0, rm8 = 1, rt0 = 0, rt1 = 0, rt2 = 0, hasM = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0;
    const dx = rdx, dy = rdy, dz = rdz;
    hin = false;
    if (hasM) {
      const ax = X0 - rt0, ay = Y0 - rt1, az = -rt2;
      ox = rm0 * ax + rm3 * ay + rm6 * az;
      oy = rm1 * ax + rm4 * ay + rm7 * az;
      oz = rm2 * ax + rm5 * ay + rm8 * az;
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl, plen = P.length;
      for (let i = 0; i < plen; i += 4) {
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), invA = 1 / A, sa = (-B - sq) * invA, sb = (-B + sq) * invA;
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
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) * invA : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s * dx, wy = uy + s * dy, il = 1 / (Math.sqrt(wx * wx + wy * wy) || 1);
              hnx = -wx * il; hny = -wy * il; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const nz0 = -kk * r, il = 1 / (Math.sqrt(x * x + y * y + nz0 * nz0) || 1);
        hnx = x * il; hny = y * il; hnz = nz0 * il;
      }
    } else {
      const c = p.c, e = p.e, irx = 1 / e[0], iry = 1 / e[1], irz = 1 / e[2];
      const x = (ox - c[0]) * irx, y = (oy - c[1]) * iry, z = (oz - c[2]) * irz;
      const ex = dx * irx, ey = dy * iry, ez = dz * irz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) * irx, ny = (y + s * ey) * iry, nz = (z + s * ez) * irz;
      const il = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      hnx = nx * il; hny = ny * il; hnz = nz * il;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; gusts = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    const invLL = 1 / LL, lxn = LX * invLL, lyn = LY * invLL, lzn = LZ * invLL;
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    let minX = size - 2, maxX = 1, minY = size - 2, maxY = 1;
    for (const p of prims) {
      const M = p.M;
      hasM = Boolean(M);
      if (M) {
        const pt = p.t;
        rm0 = M[0]; rm1 = M[1]; rm2 = M[2]; rm3 = M[3]; rm4 = M[4]; rm5 = M[5]; rm6 = M[6]; rm7 = M[7]; rm8 = M[8];
        rt0 = pt[0]; rt1 = pt[1]; rt2 = pt[2];
        rdx = rm0 + rm3 + rm6; rdy = rm1 + rm4 + rm7; rdz = rm2 + rm5 + rm8;
      } else {
        rdx = 1; rdy = 1; rdz = 1;
      }
      let xa, xb, ya, yb;
      if (p.v3) {
        xa = 1e9; xb = -1e9; ya = 1e9; yb = -1e9;
        const v3 = p.v3;
        for (let vi = 0; vi < v3.length; vi++) {
          const v = v3[vi];
          const wx = hasM ? rm0 * v[0] + rm1 * v[1] + rm2 * v[2] + rt0 : v[0];
          const wy = hasM ? rm3 * v[0] + rm4 * v[1] + rm5 * v[2] + rt1 : v[1];
          const wz = hasM ? rm6 * v[0] + rm7 * v[1] + rm8 * v[2] + rt2 : v[2];
          const sx = OX + (wx - wy), sy = OY + ((wx + wy) * 0.5 - wz);
          if (sx < xa) xa = sx; if (sx > xb) xb = sx;
          if (sy < ya) ya = sy; if (sy > yb) yb = sy;
        }
        xa = Math.max(2, Math.floor(xa) - 1); xb = Math.min(size - 3, Math.ceil(xb) + 1);
        ya = Math.max(2, Math.floor(ya) - 1); yb = Math.min(size - 3, Math.ceil(yb) + 1);
      } else if (p.k === 1 || p.k === 3) {
        const q = p.q, rmax = Math.max(q[4], q[4] + q[5] * (q[3] - q[2]));
        xa = 1e9; xb = -1e9; ya = 1e9; yb = -1e9;
        for (let cz = 0; cz < 2; cz++) {
          const vz = cz ? q[3] : q[2];
          for (let cx = -1; cx <= 1; cx += 2) {
            const vx = q[0] + cx * rmax;
            for (let cy = -1; cy <= 1; cy += 2) {
              const vy = q[1] + cy * rmax;
              const wx = hasM ? rm0 * vx + rm1 * vy + rm2 * vz + rt0 : vx;
              const wy = hasM ? rm3 * vx + rm4 * vy + rm5 * vz + rt1 : vy;
              const wz = hasM ? rm6 * vx + rm7 * vy + rm8 * vz + rt2 : vz;
              const sx = OX + (wx - wy), sy = OY + ((wx + wy) * 0.5 - wz);
              if (sx < xa) xa = sx; if (sx > xb) xb = sx;
              if (sy < ya) ya = sy; if (sy > yb) yb = sy;
            }
          }
        }
        xa = Math.max(2, Math.floor(xa) - 1); xb = Math.min(size - 3, Math.ceil(xb) + 1);
        ya = Math.max(2, Math.floor(ya) - 1); yb = Math.min(size - 3, Math.ceil(yb) + 1);
      } else {
        const bx = OX + (p.bc[0] - p.bc[1]), by = OY + ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      if (xa < minX) minX = xa; if (xb > maxX) maxX = xb;
      if (ya < minY) minY = ya; if (yb > maxY) maxY = yb;
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const pid = p.id, phard = p.s ? 1 : 0, ppat = p.pat, pmat = p.mat;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = pmat;
          if (ppat) { r = ppat(hlx, hly, hlz, hin); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (hasM) { nx = rm0 * hnx + rm1 * hny + rm2 * hnz; ny = rm3 * hnx + rm4 * hny + rm5 * hnz; nz = rm6 * hnx + rm7 * hny + rm8 * hnz; }
          dep[i] = dv; oid[i] = pid; hard[i] = phard;
          col[i] = r[shade(nx * lxn + ny * lyn + nz * lzn)];
          lin[i] = r[0];
        }
      }
    }
    const y0 = Math.max(1, minY - 1), y1 = Math.min(size - 2, maxY + 1);
    const x0 = Math.max(1, minX - 1), x1 = Math.min(size - 2, maxX + 1);
    for (let y = y0; y <= y1; y++) {
      const row = y * size;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        const ci = col[i];
        if (!ci) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = ci;
        const oi = oid[i], di = dep[i];
        let j = i - 1;
        if (col[j] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 7)) c = lin[j];
        else if (col[j = i + 1] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 7)) c = lin[j];
        else if (col[j = i - size] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 7)) c = lin[j];
        else if (col[j = i + size] && oid[j] !== oi && dep[j] > di + (hard[j] ? 0.6 : 7)) c = lin[j];
        buf[i] = c;
      }
    }
    for (const g of gusts) {
      for (let k = 0; k < g[2]; k++) {
        const x = g[0] + k, y = g[1] + (k % 3 === 1 ? -1 : 0);
        if (!buf[y * size + x]) put(x, y, k === 0 || k === g[2] - 1 ? WINDL : WIND);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const mustard = ramp("#e8b638", 0.44), mustardDk = ramp("#ab781d", 0.52), mustardHi = ramp("#f5d262", 0.3);
  const waistDk = ramp("#7d5218", 0.55), btn = ramp("#593a1d", 0.55);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const swayL = Math.sin(ph) * 0.14;
    const swayR = Math.sin(ph - 0.5) * 0.14;
    const bob = Math.sin(ph * 2) * 0.9;

    // 腰回りの立体ウエストバンド（中空）＋ベルト通し＋中央ボタン
    S.grp(() => {
      S.tube(0, 0, 14 + bob, 21 + bob, 11.2, 10.6, 2.2, 15 + bob, mustard, (x, y, z, inn) => {
        if (inn) return waistDk;
        if (z < 15.2 + bob) return mustardDk;
        return mustardHi;
      });
      // ボタン（手前面中央）
      S.ell(7.5, 7.5, 17.5 + bob, 2.1, 2.1, 2.1, btn);
      // ベルト通し
      S.box(-1.5, 10.4, 17.5 + bob, 1.3, 1.4, 3.2, mustardDk);
      S.box(10.4, -1.5, 17.5 + bob, 1.4, 1.3, 3.2, mustardDk);
    });

    // 左右に分かれて大きく広がるひだ入りキュロット脚（本物の3Dプリーツ群）
    const pleatBase = (side, sway) => {
      const sign = side;
      const pv = [sign * -4.2, sign * 4.2, 14.5 + bob];
      const M = mul(Rz(-0.18 + sway * 0.25), mul(Ry(sway * 0.6 + sign * -0.10), Rx(sway * 0.4 + sign * 0.10)));
      S.rot(M, pv);
      const legPat = (x, y, z) => {
        if (z < -13.5 + bob) return mustardDk;
        const dx = x - pv[0], dy = y - pv[1];
        const f = Math.sin(dx * 0.65 - dy * 0.45);
        return f > 0.35 ? mustardHi : (f < -0.35 ? mustardDk : mustard);
      };
      // 外側へ張り出す立体プリーツひだリブ（手前の3本を先に描画）
      S.grp(() => {
        for (let k = 0; k < 3; k++) {
          const a = 0.05 + k * 0.92 + (side > 0 ? 0.1 : -0.1);
          const ox = pv[0] + Math.cos(a) * 8.2, oy = pv[1] + Math.sin(a) * 8.2;
          const oxTop = pv[0] + Math.cos(a) * 5.0, oyTop = pv[1] + Math.sin(a) * 5.0;
          const dx = -Math.sin(a), dy = Math.cos(a);
          const pts = [
            [oxTop + dx * 1.4, oyTop + dy * 1.4],
            [oxTop - dx * 1.4, oyTop - dy * 1.4],
            [ox - dx * 2.1, oy - dy * 2.1],
            [ox + dx * 2.1, oy + dy * 2.1]
          ];
          S.vpr(-16.2 + bob, 9.5 + bob, pts, (k % 2 === 0) ? mustardHi : mustard);
        }
      });
      // 主体のラッパ型脚（太めに広がる円錐台）
      S.cyl(pv[0], pv[1], -16 + bob, 15 + bob, 12.6, 7.4, mustard, legPat);
      // 裾の折り返しフリル
      S.cyl(pv[0], pv[1], -17 + bob, -14.8 + bob, 13.0, 12.6, mustardDk);
      S.end();
    };

    S.line_(() => {
      pleatBase(-1, swayR);
      pleatBase(1, swayL);
    });

    // そよ風の小さな線
    const g1 = Math.round(8 + (t % 24) * 0.4);
    const g2 = Math.round(62 - ((t + 12) % 24) * 0.4);
    if ((t % 24) < 16) S.gust(g1, 38 + Math.round(Math.sin(ph) * 2), 5);
    if (((t + 12) % 24) < 16) S.gust(g2, 46 - Math.round(Math.sin(ph) * 2), 5);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pleated_culotte_shorts_iso;
},
function(){
const dungeon_floor_depth_ui_iso = (() => {
  // 階層を示す地下階段メダルUI（文字なし）　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff4f4");

  let prims = [], sparks = [];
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
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
    prims.push(o);
  }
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    // 穴あき石板（四角フレームの内側に円形縦穴を穿つ）
    wellFrame(z0, z1, half, rHole, zFloor, mat, pat) {
      add(4, { c: [0, 0, (z0 + z1) / 2], q: [z0, z1, half, rHole, zFloor], r: Math.hypot(half, half, (z1 - z0) / 2), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      // 四角い石枠（上面に円形縦穴が開き、奥の井戸壁と底が映る）
      const [z0, z1, h, rH, zF] = p.q;
      const bx0 = -h - ox, bx1 = h - ox, by0 = -h - oy, by1 = h - oy;
      let lo = Math.max(bx0, by0, z0), hi = Math.min(bx1, by1, z1);
      if (hi < lo) return false;
      s = hi;
      if (s === z1) {
        const hx1 = ox + s, hy1 = oy + s;
        if (hx1 * hx1 + hy1 * hy1 < rH * rH) {
          hin = true;
          const B = ox + oy, C = ox * ox + oy * oy - rH * rH;
          const D = B * B - 2 * C;
          const wall = D > 0 ? (-B - Math.sqrt(D)) / 2 : -1e9;
          if (zF >= wall) { s = zF; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ox + s, wy = oy + s, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.25;
          }
        } else { hnx = 0; hny = 0; hnz = 1; }
      } else if (s === bx1) { hnx = 1; hny = 0; hnz = 0; }
      else { hnx = 0; hny = 1; hnz = 0; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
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
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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

  const stone = ramp("#7d859c", 0.55), stoneHi = ramp("#a5aec4", 0.42), stoneDk = ramp("#44475a", 0.62);
  const abyss = ramp("#1d192b", 0.6), stair = ramp("#959eb8", 0.48), stairDk = ramp("#575c74", 0.55);
  const rivet = ramp("#cbd4e8", 0.45), gemG = flat("#5ef28f"), orb = ramp("#ff4757", 0.25), orbCore = flat("#fff0f0");
  const sparkC = hx("#ff808e");

  function build(t, S) {
    const H = 16.5;
    // 石枠バッジ本体（内側に深い円形の縦穴を穿った本物の3D構造）
    S.wellFrame(-7, 7, H, 12.6, -12, stone, (x, y, z, inn, nz) => {
      if (inn && nz > 0.5) return abyss;
      if (inn) return stoneDk;
      const rr = Math.hypot(x, y);
      if (nz > 0.5) {
        if (rr < 14.0) return stoneHi;
        if (Math.abs(x) > H - 2.2 || Math.abs(y) > H - 2.2) return stoneDk;
        return stone;
      }
      if (z < -3.5 || z > 5.0) return stoneDk;
      return stone;
    });

    // 四隅のリベット金具と面取り飾り
    S.grp(() => {
      for (const [cx, cy] of [[-12.8, -12.8], [12.8, -12.8], [-12.8, 12.8], [12.8, 12.8]]) {
        S.cyl(cx, cy, 6.8, 8.6, 2.0, 1.4, rivet);
      }
      // 左手前の緑のインジケータ宝石
      S.box(-10.2, 16.7, 1.5, 2.0, 1.0, 2.2, gemG);
      // 手前中央下部の逆三角ポインター（石の突起）
      S.vpr(-3.5, 5.5, [[14.5, 14.5], [20.5, 14.5], [14.5, 20.5]], stoneHi);
    });

    // 縦穴の中に降りていく本物の3D螺旋階段（中央柱＋10段のくさび形ステップ）
    S.cyl(0, 0, -12, 5.8, 3.0, 3.0, stoneDk);
    const steps = 10;
    const stepCoords = [];
    for (let i = 0; i < steps; i++) {
      const a0 = -2.2 + i * 0.58;
      const a1 = a0 + 0.62;
      const zTop = 5.4 - i * 1.45;
      const zBot = zTop - 1.7;
      const rIn = 2.6, rOut = 12.4;
      const pts = [
        [Math.cos(a0) * rIn, Math.sin(a0) * rIn],
        [Math.cos(a0) * rOut, Math.sin(a0) * rOut],
        [Math.cos(a1) * rOut, Math.sin(a1) * rOut],
        [Math.cos(a1) * rIn, Math.sin(a1) * rIn]
      ];
      S.vpr(zBot, zTop, pts, i < 5 ? stair : stairDk);
      const am = (a0 + a1) * 0.5;
      stepCoords.push([Math.cos(am) * 7.8, Math.sin(am) * 7.8, zTop + 2.4]);
    }

    // 階段を一段ずつぴょこんと跳んで降りる赤い現在地光点（文字なし）
    const slot = Math.floor(t / 12);
    const u = (t % 12) / 12;
    const sIdx = slot % 4;
    const a = stepCoords[sIdx + 1];
    const b = stepCoords[sIdx + 2];
    const hop = Math.sin(u * Math.PI) * 5.2;
    const ox = a[0] + (b[0] - a[0]) * u;
    const oy = a[1] + (b[1] - a[1]) * u;
    const oz = a[2] + (b[2] - a[2]) * u + hop;

    S.line_(() => {
      S.ball([ox, oy, oz], 2.55, orb, (x, y, z) => (Math.hypot(x - ox, y - oy, z - oz) > 0 && z > oz + 0.9) ? orbCore : orb);
    });
    if (u < 0.25) S.star([ox, oy, oz + 2.8], 3, sparkC);
    else if (u > 0.78) S.star([b[0], b[1], b[2] + 2.8], 2, sparkC);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dungeon_floor_depth_ui_iso;
},
function(){
const film_developing_tank_iso = (() => {
  // 写真を現像する黒い現像タンク　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff4ee");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    arc(pts, c) { sparks.push([pts, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const [pts, c] of sparks) {
      for (const p of pts) if (!buf[p[1] * size + p[0]]) put(p[0], p[1], c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#3b394a", 0.58), bodyHi = ramp("#5d5a73", 0.42), rib = ramp("#282634", 0.62);
  const sealRed = ramp("#d93c42", 0.48), rodRed = ramp("#e8484f", 0.42), rodHi = ramp("#ff858a", 0.25);
  const label = ramp("#2a2836", 0.5), dotG = flat("#66f2b2"), dotA = flat("#ffd15c"), dotW = flat("#d9e4ff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const spin = Math.sin(ph) * 1.45; // 左右へ交互に回転攪拌

    // 底部の安定リングと円筒ボディ（リブ溝付き）
    S.grp(() => {
      S.cyl(0, 0, -16, -12, 14.5, 13.8, rib);
      const tankPat = (x, y, z) => {
        if (z < -10.5 && Math.floor(z * 1.3) % 2 === 0) return rib;
        if (z > 0.2 && z < 1.8) return sealRed; // 遮光シールの赤いライン
        if (z > 3.2 && z < 5.0 && Math.floor((Math.atan2(y, x) + 4) * 5) % 2 === 0) return rib;
        if (x < -1.5 && y > 8) return bodyHi;
        return body;
      };
      S.cyl(0, 0, -12.5, 4.5, 13.8, 13.8, body, tankPat);
      // 側面ラベルプレート（小さなドットマークのみ・文字なし）
      S.box(6.0, 11.4, -4.5, 4.2, 2.2, 4.0, label, (x, y, z) => {
        if (z > -2.5 && z < -1.4 && x > 3.0 && x < 4.3) return dotG;
        if (z > -2.5 && z < -1.4 && x > 5.2 && x < 6.5) return dotA;
        if (z > -2.5 && z < -1.4 && x > 7.4 && x < 8.7) return dotW;
        if (z > -5.5 && z < -4.2 && x > 3.0 && x < 8.6) return bodyHi;
        return label;
      });
    });

    // 上部漏斗蓋（中空の黒い遮光フタ）
    S.grp(() => {
      S.cyl(0, 0, 3.8, 8.2, 15.2, 15.2, rib, (x, y, z) => {
        return (Math.floor((Math.atan2(y, x) + 4) * 8) % 2 === 0) ? body : rib;
      });
      S.tube(0, 0, 8.0, 12.6, 14.8, 13.5, 2.8, 9.6, body, (x, y, z, inn) => inn ? rib : (z > 11.4 ? bodyHi : body));
    });

    // 赤いT字回転攪拌棒（左右へくるくる交互に回転）
    S.line_(() => {
      S.rot(Rz(spin), [0, 0, 0]);
      S.cyl(0, 0, 9.4, 21.8, 2.5, 2.5, rodRed, (x, y, z) => (z > 18.5 ? rodHi : rodRed));
      S.cyl(0, 0, 20.6, 22.8, 4.0, 3.6, rodRed);
      // 横棒ハンドル（両端は丸いグリップ）
      S.box(0, 0, 22.2, 10.6, 2.0, 1.8, rodRed, (x, y, z) => z > 23.0 ? rodHi : rodRed);
      S.ball([-10.6, 0, 22.2], 2.5, rodRed);
      S.ball([10.6, 0, 22.2], 2.5, rodRed);
      S.end();
    });

    // 回転方向の小さな白い風切り弧
    const dir = Math.cos(ph);
    if (Math.abs(dir) > 0.32) {
      const a0 = dir > 0 ? -0.4 : 2.3;
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const a = a0 + i * 0.22 * (dir > 0 ? 1 : -1);
        const s = scr(Math.cos(a) * 14.5, Math.sin(a) * 14.5, 22.8);
        pts.push([s[0], s[1]]);
      }
      S.arc(pts, WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return film_developing_tank_iso;
},
function(){
const french_braid_crown_iso = (() => {
  // 編み込み冠ヘアスタイル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 47, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff6e0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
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
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
      if (D < 0 || A < 1e-9) return false;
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
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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

  const skin = ramp("#f4bfa2", 0.34), hair = ramp("#b47232", 0.48), hairDk = ramp("#814a1e", 0.56);
  const hairHi = ramp("#e6ab54", 0.25), hairGlow = flat("#ffe9a6");
  const facePal = { K: hx("#3b232a"), B: hx("#f08d92"), M: hx("#b85852") };
  const faceRows = [
    "KKK.......KKK",
    "BBB..M.M..BBB"
  ];

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = (t / N) * 14; // 艶のハイライトが冠を一周
    const wisp = Math.sin(ph) * 0.16;

    // 首と小さな肩土台（落ち着いたアイソメ胸像）
    S.grp(() => {
      S.cyl(0, 0, -16, -9, 5.8, 5.0, skin);
      S.ell(0, 0, -16, 10.5, 9.0, 4.0, skin);
    });

    // 頭部（丸みのある立体ヘッド）
    S.ell(0, 0, 2, 13.0, 12.6, 14.0, skin);

    // 耳（左右）
    S.ell(-11.2, 8.2, 0.5, 2.5, 2.0, 3.0, skin);
    S.ell(8.2, -11.2, 0.5, 2.5, 2.0, 3.0, skin);

    // 落ち着いた閉じ目と頬紅の表情スタンプ
    S.stamp([8.8, 8.8, 0.8], faceRows, facePal, 14);

    // 頭頂を包むベース髪ドーム＋なめらかな前髪
    S.grp(() => {
      S.ell(-1.6, -1.6, 7.0, 13.4, 13.2, 11.4, hair, (x, y, z) => {
        if (Math.abs(x + y) < 3.5 && z > 15) return hairDk;
        return z > 12.5 ? hairHi : hair;
      });
      // ふんわり流した前髪
      S.ell(6.0, 9.5, 9.8, 5.2, 4.6, 3.4, hair);
      S.ell(9.8, 5.6, 9.8, 5.2, 4.6, 3.4, hair);
    });

    // 頭頂をぐるりと囲む金茶色の三つ編み冠（本物の3D編み目ブロック連）
    const total = 14;
    S.line_(() => {
      for (let i = 0; i < total; i++) {
        const u = i / (total - 1);
        const a = -0.35 + u * (Math.PI + 0.7);
        // 左側頭から頭頂を越えて右側頭へアーチ状に配置
        const x = -Math.sin(a) * 14.8 * 0.7 + Math.cos(a) * 2.5;
        const y = Math.cos(a) * 14.8 * 0.7 + Math.sin(a) * 2.5;
        const px0 = 8.4 * Math.cos(a) - 5.4 * Math.sin(a);
        const py0 = -8.4 * Math.cos(a) - 5.4 * Math.sin(a);
        const pz0 = 4.6 + Math.sin(u * Math.PI) * 15.6;
        const dist = Math.min(Math.abs(i - sweep), total - Math.abs(i - sweep));
        const mat = dist < 0.7 ? hairGlow : (dist < 1.8 ? hairHi : (i % 2 === 0 ? hair : hairDk));
        const tilt = (i % 2 === 0 ? 0.52 : -0.52);
        S.rot(mul(Rz(a * 0.5), Ry(tilt)), [px0, py0, pz0]);
        S.ell(px0, py0, pz0, 4.6, 3.8, 4.1, mat);
        S.end();
        // 一瞬光る艶星
        if (dist < 0.45 && (t % 12 < 6)) {
          S.star([px0 + 1.5, py0 + 1.5, pz0 + 3.2], 2, hx("#ffe88a"));
        }
        // 編み目同士のつなぎ（下側を厚く）
        if (i === 0 || i === total - 1) {
          S.ell(px0 * 0.92, py0 * 0.92, pz0 - 3.6, 3.4, 3.2, 4.2, hairDk);
        }
        void x; void y;
      }
    });

    // そっと揺れる細かな後れ毛
    S.grp(() => {
      S.rot(Ry(wisp), [-8.5, 11.5, 3.5]);
      S.chain([[-8.5, 11.5, 3.5], [-10.0, 12.8, -2.5], [-9.2, 13.0, -7.8]], 1.9, 0.9, hair, null, 1.0);
      S.end();
      S.rot(Rx(-wisp), [11.5, -8.5, 3.5]);
      S.chain([[11.5, -8.5, 3.5], [12.8, -10.0, -2.5], [13.0, -9.2, -7.8]], 1.9, 0.9, hairDk, null, 1.0);
      S.end();
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return french_braid_crown_iso;
},
function(){
const domra_round_string_iso = (() => {
  // 丸胴の三弦楽器ロシアのドムラ　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 41, OY = 49, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), STR = hx("#fff4d8"), WAVE = hx("#ffe278");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], curM = null, curT = null;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    str(a, b, c, midAmp) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c, midAmp || 0]); },
    wave(p, c) { const s = scr(p[0], p[1], p[2]); lines.push([s, s, c, 99]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const [a, b, c, amp] of lines) {
      if (amp === 99) {
        put(a[0], a[1], c);
        put(a[0] - 1, a[1] - 1, c);
        put(a[0] + 1, a[1] + 1, c);
        continue;
      }
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const vib = Math.sin(u * Math.PI) * amp;
        const x = Math.round(a[0] + (b[0] - a[0]) * u - vib * 0.7);
        const y = Math.round(a[1] + (b[1] - a[1]) * u + vib * 0.7);
        put(x, y, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const bowl = ramp("#6b2e12", 0.58), bowlRib = ramp("#91461d", 0.52);
  const top = ramp("#df9f44", 0.36), topHi = ramp("#f5c66e", 0.25), guard = ramp("#7d3818", 0.5);
  const hole = flat("#24131c"), neck = ramp("#4a2518", 0.56), board = ramp("#ebd7b5", 0.35), peg = ramp("#fff0d2", 0.3);

  function build(t, S) {
    // 弾かれて減衰する弦振動（36コマで2回軽快に弾く）
    const p = t % 18;
    const amp = p < 12 ? Math.sin(p * 1.9) * (1 - p / 12) * 2.2 : 0;

    // 正規直交基底でドムラの表板をカメラ側へ向けつつ、棹を右上へ斜めに掲げる
    const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const Yax = norm3([0.56, -0.56, 0.61]);
    const Zraw = [0.68, 0.68, 0.28];
    const dZY = dot3(Zraw, Yax);
    const Zax = norm3([Zraw[0] - dZY * Yax[0], Zraw[1] - dZY * Yax[1], Zraw[2] - dZY * Yax[2]]);
    const Xax = cross3(Yax, Zax);
    const tiltM = [
      Xax[0], Yax[0], Zax[0],
      Xax[1], Yax[1], Zax[1],
      Xax[2], Yax[2], Zax[2]
    ];
    S.rot(tiltM, [0, 0, 0], [-4, 4, 2]);

    // 丸胴の裏殻（寄せ木の筋入りおわん型）
    S.grp(() => {
      S.ell(0, -10, -4.2, 13.6, 13.6, 8.2, bowl, (x, y) => {
        const ang = Math.atan2(y + 10, x);
        return (Math.floor((ang + 4) * 3) % 2 === 0) ? bowlRib : bowl;
      });
    });

    // 飴色の丸い表板（サウンドホール・べっ甲ピックガード・駒付き）
    S.grp(() => {
      const topPat = (x, y, z) => {
        const r = Math.hypot(x, y + 10);
        if (z < 1.2) return bowl;
        if (r < 3.6) return hole; // サウンドホール
        if (r > 12.2) return guard;
        if (y < -10.5 && x > 1.8 && r < 11.4) return guard; // べっ甲ガード
        if (Math.sin(x * 1.6) > 0.65) return topHi;
        return top;
      };
      S.cyl(0, -10, 0.2, 2.2, 13.8, 13.5, top, topPat);
      // 駒（ブリッジ）とエンドピン
      S.box(0, -16.8, 2.6, 3.8, 0.85, 0.9, neck);
      S.ball([0, -23.4, 1.5], 1.5, peg);
    });

    // 細長い棹（フレット付き）とヘッド・3つの糸巻き
    S.grp(() => {
      S.box(0, 12.5, 0.8, 2.1, 14.2, 1.5, neck, (x, y, z) => {
        if (z > 1.8) {
          return (Math.abs((y % 3.2)) < 0.4) ? neck : board;
        }
        return neck;
      });
      S.box(0, 29.0, 0.4, 3.3, 3.9, 1.4, neck);
      // 3本の糸巻きペグ
      S.ball([-4.0, 27.6, 0.8], 1.35, peg);
      S.ball([-4.0, 30.8, 0.8], 1.35, peg);
      S.ball([4.0, 29.2, 0.8], 1.35, peg);
    });

    // 3本の弦（中央弦がぴんと弾かれて小気味よく震える）
    S.str([-1.0, -17.0, 3.4], [-1.0, 26.6, 2.8], STR, amp * 0.45);
    S.str([0.0, -17.0, 3.6], [0.0, 26.6, 2.9], amp !== 0 ? WAVE : STR, amp);
    S.str([1.0, -17.0, 3.4], [1.0, 26.6, 2.8], STR, -amp * 0.45);

    if (p > 0 && p < 8) {
      S.wave([-4.5, -5.0, 4.5], WAVE);
      S.wave([4.5, -13.0, 4.5], WAVE);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return domra_round_string_iso;
},
function(){
const blue_tongued_skink_iso = (() => {
  // 青い舌を出すアオジタトカゲ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#eef7ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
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
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.78, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    glint(p) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1]]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
    for (const [x, y] of sparks) put(x, y, WHITE);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const tan = ramp("#d9a973", 0.36), cream = ramp("#f5dfc0", 0.25), dark = ramp("#5d3820", 0.56);
  const foot = ramp("#8f5936", 0.48), eye = flat("#21141e");
  const tongue = ramp("#1f78ff", 0.32), tongueHi = flat("#7ec8ff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph * 2) * 0.45;
    const tailWag = Math.sin(ph) * 2.2;
    // 青い舌をぺろっと出して引っ込める愛嬌ある動き
    let tOut = 0;
    if (t >= 10 && t < 18) tOut = (t - 10) / 8;
    else if (t >= 18 && t < 28) tOut = 1 + Math.sin((t - 18) * 1.1) * 0.08;
    else if (t >= 28 && t < 36) tOut = 1 - (t - 28) / 8;

    const stripePat = (x, y, z) => {
      if (z < -0.5) return cream;
      const band = Math.floor((x + 28) / 4.2);
      if (band % 2 === 0) return dark;
      return Math.abs(band % 4) === 1 ? cream : tan;
    };

    S.rot(Rz(-0.22), [0, 0, 0], [0, 0, 0]);

    // 尻尾（なめらかに曲がる茶とクリームの縞）
    S.grp(() => {
      const tPts = [[-13, 0, 1.5], [-19, tailWag * 0.4, 0.8], [-25, tailWag * 0.8, 0.2], [-28, tailWag, -0.3]];
      S.chain(tPts, 4.4, 1.8, tan, stripePat, 1.6);
    });

    // 短い4本の脚と小さな足指
    S.grp(() => {
      const legs = [
        [[-8, 5.5, 1.0], [-9, 9.6, -2.6]],
        [[-8, -5.5, 1.0], [-9, -8.5, -2.6]],
        [[5.5, 5.6, 1.2], [7.0, 9.8, -2.6]],
        [[5.5, -5.6, 1.2], [7.0, -8.5, -2.6]]
      ];
      for (const [a, b] of legs) {
        S.chain([a, b], 2.5, 2.0, foot, null, 1.2);
        S.ell(b[0] + 1.0, b[1] + (b[1] > 0 ? 0.6 : -0.6), b[2] - 0.5, 2.2, 2.0, 1.3, cream);
      }
    });

    // 丸々とした縞模様の胴体
    S.chain([[-14, 0, 1.8], [-6, 0, 2.8 + breath], [2, 0, 2.9 + breath], [9, 0, 2.8]], 6.0, 5.8, tan, stripePat, 2.0);
    S.ell(-2, 0, 3.0 + breath, 12.2, 7.6, 5.4, tan, stripePat);

    // 三角気味の可愛い頭部＋つぶらな黒い目
    S.line_(() => {
      const headNod = tOut > 0.2 ? -0.09 * tOut : 0;
      S.rot(mul(Ry(headNod), Rz(0.06 * Math.sin(ph))), [9, 0, 2.6]);
      S.ell(13.5, 0, 3.2, 6.2, 5.6, 4.1, tan, (x, y, z) => z < 1.2 ? cream : (x > 16.5 && z < 3.0 ? dark : tan));
      S.ell(17.8, 0, 2.4, 3.4, 3.4, 2.6, cream);
      // 目の玉とハイライト
      S.ball([15.2, 4.2, 5.0], 1.4, eye);
      S.ball([15.2, -4.2, 5.0], 1.4, eye);
      S.glint([15.8, 5.0, 5.8]);

      // コバルトブルーの舌（ぺろっと伸びて先端が少し揺れる）
      if (tOut > 0.05) {
        const lenT = tOut * 6.8;
        const wiggle = Math.sin(t * 0.9) * 1.1 * tOut;
        const tip = [19.8 + lenT, wiggle, 1.4 - tOut * 0.8];
        S.chain([[18.5, 0, 1.8], [19.8 + lenT * 0.5, wiggle * 0.4, 1.9], tip], 1.7, 2.1, tongue, (x, y, z) => z > 2.2 ? tongueHi : tongue, 1.1);
        S.glint([tip[0] + 0.5, tip[1], tip[2] + 1.4]);
      }
      S.end();
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blue_tongued_skink_iso;
},
function(){
const mossy_fallen_log_bridge_iso = (() => {
  // 苔に覆われた倒木の一本橋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#f4fcff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    glint(p) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, WHITE]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    if (p.k === 1 || p.k === 3) {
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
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
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 7)) { c = lin[j]; break; }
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
      if (!r) { put(q[0], q[1], q[3]); continue; }
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const bark = ramp("#7d4c2a", 0.54), barkDk = ramp("#4a2b17", 0.62), hollow = ramp("#28161a", 0.65);
  const ring = ramp("#cf9961", 0.42), moss = ramp("#499e3d", 0.48), mossHi = ramp("#78cc4c", 0.3);
  const stem = ramp("#f5ead4", 0.32), capR = ramp("#df3838", 0.44), spot = flat("#fff6ec");
  const dew = ramp("#70dfff", 0.25), dewHi = flat("#ffffff"), leaf = ramp("#5fbf44", 0.4);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.14;

    // 倒木の一本橋（手前が中空の切り口になった横倒し円筒）
    const logM = mul(Rz(-0.18), Ry(Math.PI / 2));
    S.rot(logM, [0, 0, -2], [0, 0, -2]);
    const logPat = (x, y, z, inn, nz) => {
      if (inn && nz > 0.5) return hollow;
      if (inn) return barkDk;
      if (nz > 0.5) {
        const rr = Math.hypot(x, y);
        return rr > 6.8 && rr < 7.8 ? ring : (rr > 5.0 ? ring : hollow);
      }
      return (Math.sin(Math.atan2(y, x) * 6 + z * 0.12) > 0.5) ? barkDk : bark;
    };
    S.tube(0, 0, -21, 21, 8.6, 8.8, 2.2, 8, bark, logPat);
    S.end();

    // 丸太の上に広がるふわふわの苔絨毯
    S.grp(() => {
      const mossPts = [
        [-17, 1.5, 4.5, 6.2, 6.8, 3.8],
        [-10, 0.2, 5.4, 7.6, 7.2, 4.2],
        [-2, -1.0, 5.6, 8.2, 7.0, 4.0],
        [6, -2.5, 5.2, 7.8, 7.2, 3.9],
        [14, -4.2, 4.4, 6.8, 6.4, 3.6],
        [-5, 5.0, 3.0, 4.2, 3.2, 3.2],
        [7, 3.2, 2.6, 3.8, 3.0, 3.0]
      ];
      for (const [mx, my, mz, rx, ry, rz] of mossPts) {
        S.ell(mx, my, mz, rx, ry, rz, mz > 5.2 ? mossHi : moss);
      }
    });

    // 左端の赤いキノコたち（白い水玉付き）
    const shroom = (x, y, z, r, h) => {
      S.grp(() => {
        S.cyl(x, y, z, z + h, r * 0.36, r * 0.28, stem);
        S.ell(x, y, z + h, r, r, r * 0.65, capR, (lx, ly, lz) => {
          const d1 = Math.hypot(lx - (x + r * 0.4), ly - (y + r * 0.35), lz - (z + h + r * 0.3));
          const d2 = Math.hypot(lx - (x - r * 0.45), ly - (y + r * 0.2), lz - (z + h + r * 0.4));
          const d3 = Math.hypot(lx - (x - r * 0.1), ly - (y - r * 0.55), lz - (z + h + r * 0.3));
          return (d1 < r * 0.28 || d2 < r * 0.25 || d3 < r * 0.25) ? spot : capR;
        });
      });
    };
    shroom(-14.5, 1.2, 7.4, 4.4, 5.0);
    shroom(-9.2, 4.6, 7.0, 3.0, 3.6);
    shroom(-11.0, -3.5, 7.4, 2.5, 3.0);

    // 右側でそっと揺れる若葉の芽
    S.grp(() => {
      S.rot(Ry(sway), [12, -3, 7]);
      S.cyl(12, -3, 6.2, 11.5, 0.9, 0.7, moss);
      S.ell(10.0, -2.0, 11.8, 3.2, 1.7, 1.0, leaf);
      S.ell(14.0, -4.0, 11.2, 2.8, 1.5, 0.9, mossHi);
      S.end();
    });

    // 苔の上をきらりと転がる朝露のしずく
    const u = (t / N);
    const dx = -1.5 + u * 14.0;
    const dy = -0.8 - u * 2.8;
    const dz = 10.1 + Math.abs(Math.sin(ph * 4)) * 0.9;
    S.line_(() => {
      S.ball([dx, dy, dz], 2.1, dew, (lx, ly, lz) => lz > dz + 0.7 ? dewHi : dew);
    });
    S.glint([dx - 0.5, dy + 0.8, dz + 1.5]);
    if (t % 16 < 6) S.star([dx + 1.2, dy - 1.0, dz + 2.8], [1, 2, 3, 2, 1, 0][t % 16], hx("#b8f5ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mossy_fallen_log_bridge_iso;
}
]);
