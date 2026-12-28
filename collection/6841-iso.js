window.pixelBatch("6841-iso",[
function(){
const retro_milk_frother_cup_iso = (() => {
  // ふわふわ泡立て電動ミルクフォーマー　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 41, OY = 63;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 60], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DROP_OUT = hx("#6f90b0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    torusY(cx, cy, cz, R, rr, mat, pat) { add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, rr], r: R + rr, mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.68), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    drop(p, r, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const glass = ramp("#8cc2db", 0.55);
  const glassHi = flat("#f2fbff");
  const glassMid = flat("#c6e8f7");
  const glassRim = ramp("#5a8aa8", 0.52);
  const milk = [hx("#a4b8cc"), hx("#c8d6e6"), hx("#e3eaf2"), hx("#f5f8fc"), hx("#ffffff")];
  const foam = [hx("#a2b3c7"), hx("#c4d2e0"), hx("#dce6f0"), hx("#f2f7fc"), hx("#ffffff")];
  const red = [hx("#6e1424"), hx("#a81e30"), hx("#db3340"), hx("#f56464"), hx("#ffb0aa")];
  const cream = [hx("#b5aa93"), hx("#d4cbb4"), hx("#e6dec8"), hx("#f7f2e4"), hx("#ffffff")];
  const metal = [hx("#4c5868"), hx("#768596"), hx("#a9b9ca"), hx("#dbe6f2"), hx("#ffffff")];
  const dropCol = hx("#ffffff"), dropShade = hx("#dce8f5");

  const redTilt = mul(Rz(-0.72), Ry(0.68));
  const cupPuffs = [
    [-7.8, 4.0, 26.8, 5.6, 5.4, 4.8],
    [7.0, -4.5, 26.8, 5.4, 5.2, 4.6],
    [-4.0, -5.8, 28.8, 6.2, 5.8, 5.0],
    [4.6, 5.6, 28.5, 6.2, 5.8, 4.9],
    [0.0, 0.4, 30.8, 7.2, 6.8, 5.6],
    [-9.2, -1.6, 25.5, 4.4, 4.2, 3.8],
    [9.2, 2.0, 25.5, 4.4, 4.2, 3.8],
    [0.0, 0.0, 25.4, 12.6, 12.6, 4.1]
  ];

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const swirl = t / 12 * Math.PI * 2;
    const puff = Math.sin(ph) * 1.1;
    const puff2 = Math.cos(ph * 2) * 0.7;
    const vib = Math.sin(swirl * 2) * 0.25;

    // 1. Thick clear glass pedestal foot + cup body showing creamy milk & swirling whisk!
    S.grp(() => {
      S.cyl(0, 0, 0, 3.4, 11.2, 9.8, glassRim);
      S.cyl(0, 0, 3.4, 24.6, 9.9, 13.6, glass, (x, y, z, _i, nz) => {
        if (nz > 0.5) return glass;
        const ang = Math.atan2(y, x);
        const rHere = Math.hypot(x, y);
        if (z < 5.8) return (ang > 0.6 && ang < 2.2) ? glassHi : glassRim;
        // Crisp glass thickness & vertical specular streaks on front-left & right
        if (ang > 1.72 && ang < 2.02 && z > 7.0 && z < 23.0) return glassHi;
        if (ang > 2.22 && ang < 2.40 && z > 7.4 && z < 21.5) return glassMid;
        if (ang > -0.35 && ang < -0.15 && z > 8.2 && z < 22.0) return glassMid;
        // Upper empty glass lip above milk meniscus
        if (z > 20.0 + Math.sin(ph * 2) * 0.45) return (ang > 1.1 && ang < 2.3) ? glassMid : glass;
        // Subtle swirling whisk ring & milky vortex ribbon seen through front glass
        const sw = Math.sin((z - 11.5) * 0.68 - swirl + ang * 2.0);
        if (Math.abs(z - 11.2) < 1.25 && Math.abs(Math.sin(ang * 4 + swirl)) > 0.6 && rHere > 10.2 && ang > -0.2 && ang < 2.4) return metal;
        if (sw > 0.62 && z > 8.2 && z < 19.0) return foam;
        return milk;
      });
      // Outer glass rim lip around z=24.6
      S.cyl(0, 0, 23.8, 25.4, 14.0, 14.2, glassMid);
    });

    // 2. Curved transparent glass mug handle on right-front (+x, -y side -> sx > 0)
    const handlePts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI * 0.45 + (i / 10) * Math.PI * 0.90;
      const hxPos = 11.5 + Math.cos(a) * 7.4;
      const hyPos = -3.6 - Math.cos(a) * 2.2;
      const hzPos = 13.0 + Math.sin(a) * 7.4;
      handlePts.push([hxPos, hyPos, hzPos]);
    }
    S.chain(handlePts, 2.05, 2.05, (q) => q < 0.25 ? glassHi : glass, null, 1.4);

    // 3. Billowing fluffy milk foam dome rising above cup rim
    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i < cupPuffs.length; i++) {
          const [px0, py0, pz0, rx, ry, rz] = cupPuffs[i];
          const dz = i === 4 ? puff : (i % 2 === 0 ? puff2 * 0.7 : -puff2 * 0.6);
          S.ell(px0, py0, pz0 + dz, rx, ry, rz, foam);
        }
        // Small foam collar wrapping shaft entry point
        S.ell(-2.2, 1.8, 31.8 + puff * 0.45, 3.2, 3.0, 1.8, foam);
      });
    });

    // 4. Angled retro cherry-red handheld electric milk frother descending into foam!
    const pivot = [-2.2 + vib * 0.6, 1.8, 31.2];
    S.line_(() => {
      S.rot(redTilt, pivot, [0, 0, 0]);
      // Stainless steel whisk shaft descending from handle into foam dome
      S.cyl(pivot[0], pivot[1], pivot[2] - 1.5, pivot[2] + 10.6, 1.35, 1.35, metal);
      // Cream lower ferrule collar
      S.grp(() => {
        S.cyl(pivot[0], pivot[1], pivot[2] + 10.0, pivot[2] + 12.6, 3.4, 3.9, cream);
      });
      // Main cherry-red enamel rounded cylinder body
      S.grp(() => {
        S.cyl(pivot[0], pivot[1], pivot[2] + 12.4, pivot[2] + 25.2, 4.0, 4.7, red, (x, y, z) => {
          const ang = Math.atan2(y - pivot[1], x - pivot[0]);
          const lz = z - pivot[2];
          // Cream retro racing waist band across middle
          if (lz > 18.0 && lz < 20.4) return cream;
          // White specular stripe along upper-left curve
          if (ang > 1.8 && ang < 2.25 && lz > 14.0 && lz < 24.0) return foam;
          return red;
        });
        // Rounded top cap dome on handle
        S.ell(pivot[0], pivot[1], pivot[2] + 25.2, 4.6, 4.6, 2.5, red);
        // Tiny silver thumb power button on front-facing side
        S.ell(pivot[0] + 0.5, pivot[1] + 4.3, pivot[2] + 17.0, 1.65, 1.2, 1.9, metal);
      });
      S.end();
    });

    // 5. Tiny flying white foam puffs popping upward above the swirling dome
    for (let k = 0; k < 2; k++) {
      const bp = (t / N + k * 0.5) % 1;
      if (bp < 0.72) {
        const bx = 5.8 + k * 3.5 + Math.sin(bp * Math.PI * 2 + k) * 1.2;
        const by = -4.0 + Math.cos(bp * Math.PI * 2 + k) * 1.0;
        const bz = 36.2 + bp * 9.5;
        S.drop([bx, by, bz], bp < 0.42 ? 1 : 0, bp < 0.35 ? dropCol : dropShade);
      }
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Floating foam droplets with soft blue-grey outline
    for (const [dx, dy, r, c] of dots) {
      if (r === 1) {
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = dx + ox, yy = dy + oy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, DROP_OUT);
        }
        put(dx, dy, c);
        put(dx - 1, dy, WHITE);
      } else {
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = dx + ox, yy = dy + oy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, DROP_OUT);
        }
        put(dx, dy, c);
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
return retro_milk_frother_cup_iso;
},
function(){
const brass_ruler_triangle_iso = (() => {
  // 黄金色に輝く真鍮の三角定規　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 42, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#2e1b0d"), SPARK_OUT = hx("#9c6818"), WHITE = hx("#fffbe0");
  const BRASS = [
    hx("#5e360f"),
    hx("#8f5816"),
    hx("#bf8120"),
    hx("#e5b13a"),
    hx("#fbd96b"),
    hx("#fff6c4")
  ];
  const ENGRAVE = hx("#442409");
  const ENGRAVE_LITE = hx("#754414");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // Right triangle plate tilted proudly TOWARD (1,1,1) camera so cutout, bevels & ticks shine!
  const M = mul(Rz(-0.22), mul(Ry(0.26), Rx(-0.26)));
  const A = [-15.2, 15.2], B = [-15.2, -14.8], C = [16.0, -14.8];
  const ia = [-8.6, 4.4], ib = [-8.6, -8.4], ic = [4.6, -8.4];
  const HALF_T = 2.6;

  function triSign(px0, py0, ax, ay, bx, by) {
    return (px0 - bx) * (ay - by) - (ax - bx) * (py0 - by);
  }
  function inTri(u, v, p0, p1, p2) {
    const d1 = triSign(u, v, p0[0], p0[1], p1[0], p1[1]);
    const d2 = triSign(u, v, p1[0], p1[1], p2[0], p2[1]);
    const d3 = triSign(u, v, p2[0], p2[1], p0[0], p0[1]);
    const neg = d1 < 0 || d2 < 0 || d3 < 0;
    const pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }
  function edgeDist(px0, py0, ax, ay, bx, by) {
    const abx = bx - ax, aby = by - ay, l2 = abx * abx + aby * aby;
    const k = Math.max(0, Math.min(1, ((px0 - ax) * abx + (py0 - ay) * aby) / l2));
    return Math.hypot(px0 - (ax + abx * k), py0 - (ay + aby * k));
  }

  // Precompute 6 vertical prism side wall planes (3 outer + 3 inner cutout)
  function wallInfo(p0, p1, inward) {
    let ex = p1[0] - p0[0], ey = p1[1] - p0[1];
    const l = Math.hypot(ex, ey); ex /= l; ey /= l;
    let nx = ey, ny = -ex;
    if (inward) { nx = -nx; ny = -ny; }
    // Ensure outer normals face outward from triangle centroid
    const midx = (p0[0] + p1[0]) * 0.5, midy = (p0[1] + p1[1]) * 0.5;
    const cx0 = inward ? (ia[0] + ib[0] + ic[0]) / 3 : (A[0] + B[0] + C[0]) / 3;
    const cy0 = inward ? (ia[1] + ib[1] + ic[1]) / 3 : (A[1] + B[1] + C[1]) / 3;
    const dotC = (midx - cx0) * nx + (midy - cy0) * ny;
    if ((!inward && dotC < 0) || (inward && dotC > 0)) { nx = -nx; ny = -ny; }
    return { p0, p1, nx, ny, d: nx * p0[0] + ny * p0[1] };
  }
  const outerWalls = [wallInfo(A, B, false), wallInfo(B, C, false), wallInfo(C, A, false)];
  const innerWalls = [wallInfo(ia, ib, true), wallInfo(ib, ic, true), wallInfo(ic, ia, true)];

  function worldPt(x, y, z) {
    return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
  }
  function scrPt(x, y, z) {
    const w = worldPt(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const sA = scrPt(A[0], A[1], HALF_T), sB = scrPt(B[0], B[1], HALF_T), sC = scrPt(C[0], C[1], HALF_T);
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(cx, cy, r) {
    for (let d = -r; d <= r; d++) { put(cx + d, cy, BRASS[5]); put(cx, cy + d, BRASS[5]); }
    if (r >= 2) {
      put(cx - 1, cy - 1, BRASS[4]); put(cx + 1, cy - 1, BRASS[4]);
      put(cx - 1, cy + 1, BRASS[4]); put(cx + 1, cy + 1, BRASS[4]);
    }
    put(cx, cy, WHITE);
  }

  const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];

  function shadeBrass(nl, gloss) {
    const v = nl + gloss;
    if (v > 0.96) return BRASS[5];
    if (v > 0.72) return BRASS[4];
    if (v > 0.42) return BRASS[3];
    if (v > 0.14) return BRASS[2];
    if (v > -0.28) return BRASS[1];
    return BRASS[0];
  }

  // Precompute static 3D raycast triangle geometry once at init so per-frame sheen is blazing fast!
  const staticPx = [];
  const baseBuf = new Uint32Array(len);
  for (let y = 8; y < size - 8; y++) {
    for (let x = 8; x < size - 8; x++) {
      const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
      const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
      const ox = M[0] * X0 + M[3] * Y0;
      const oy = M[1] * X0 + M[4] * Y0;
      const oz = M[2] * X0 + M[5] * Y0;

      let bestS = -1e9, hitNx = 0, hitNy = 0, hitNz = 0, hitKind = 0;
      let hu = 0, hv = 0;

      const sTop = (HALF_T - oz) / dz;
      const sBot = (-HALF_T - oz) / dz;
      const capCandidates = dz >= 0 ? [[sTop, 1], [sBot, -1]] : [[sBot, -1], [sTop, 1]];
      for (const [sc, dirZ] of capCandidates) {
        if (sc <= bestS) continue;
        const u = ox + sc * dx, v = oy + sc * dy;
        if (inTri(u, v, A, B, C) && !inTri(u, v, ia, ib, ic)) {
          bestS = sc; hitNx = 0; hitNy = 0; hitNz = dirZ; hitKind = dirZ > 0 ? 1 : 2;
          hu = u; hv = v;
          break;
        }
      }
      for (const w of outerWalls) {
        const den = w.nx * dx + w.ny * dy;
        if (Math.abs(den) < 1e-6) continue;
        const sc = (w.d - (w.nx * ox + w.ny * oy)) / den;
        if (sc <= bestS) continue;
        const z = oz + sc * dz;
        if (z < -HALF_T || z > HALF_T) continue;
        const u = ox + sc * dx, v = oy + sc * dy;
        const ax = w.p0[0], ay = w.p0[1], bx = w.p1[0], by = w.p1[1];
        const tSeg = ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
        if (tSeg >= -0.01 && tSeg <= 1.01) {
          bestS = sc; hitNx = w.nx; hitNy = w.ny; hitNz = 0; hitKind = 3;
          hu = u; hv = v;
        }
      }
      for (const w of innerWalls) {
        const den = w.nx * dx + w.ny * dy;
        if (Math.abs(den) < 1e-6) continue;
        const sc = (w.d - (w.nx * ox + w.ny * oy)) / den;
        if (sc <= bestS) continue;
        const z = oz + sc * dz;
        if (z < -HALF_T || z > HALF_T) continue;
        const u = ox + sc * dx, v = oy + sc * dy;
        const ax = w.p0[0], ay = w.p0[1], bx = w.p1[0], by = w.p1[1];
        const tSeg = ((u - ax) * (bx - ax) + (v - ay) * (by - ay)) / ((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
        if (tSeg >= -0.01 && tSeg <= 1.01) {
          bestS = sc; hitNx = w.nx; hitNy = w.ny; hitNz = 0; hitKind = 4;
          hu = u; hv = v;
        }
      }
      if (bestS < -1e8) continue;

      const wnx = M[0] * hitNx + M[1] * hitNy + M[2] * hitNz;
      const wny = M[3] * hitNx + M[4] * hitNy + M[5] * hitNz;
      const wnz = M[6] * hitNx + M[7] * hitNy + M[8] * hitNz;
      const nl = (wnx * LX + wny * LY + wnz * LZ) / LL;
      const idx = y * size + x;
      col[idx] = 1;

      if (hitKind === 1) {
        const brush = Math.sin(hv * 1.4 + hu * 0.14) * 0.08;
        const dOut = Math.min(
          edgeDist(hu, hv, A[0], A[1], B[0], B[1]),
          edgeDist(hu, hv, B[0], B[1], C[0], C[1]),
          edgeDist(hu, hv, C[0], C[1], A[0], A[1])
        );
        const dIn = Math.min(
          edgeDist(hu, hv, ia[0], ia[1], ib[0], ib[1]),
          edgeDist(hu, hv, ib[0], ib[1], ic[0], ic[1]),
          edgeDist(hu, hv, ic[0], ic[1], ia[0], ia[1])
        );
        let engraved = 0;
        if (hv < -10.8 && hu > -12.6 && hu < 12.6) {
          const tickI = Math.round((hu + 12.0) / 1.55);
          const posX = -12.0 + tickI * 1.55;
          if (Math.abs(hu - posX) < 0.42) {
            const tickLen = tickI % 5 === 0 ? 3.8 : (tickI % 5 === 2 || tickI % 5 === 3 ? 2.3 : 1.5);
            if (hv < -14.8 + tickLen) engraved = hv < -13.5 ? 2 : 1;
          }
        }
        if (hu < -11.2 && hv > -12.0 && hv < 10.8) {
          const tickI = Math.round((hv + 11.6) / 1.6);
          const posY = -11.6 + tickI * 1.6;
          if (Math.abs(hv - posY) < 0.42) {
            const tickLen = tickI % 5 === 0 ? 3.6 : 1.8;
            if (hu < -15.2 + tickLen) engraved = hu < -13.9 ? 2 : 1;
          }
        }
        if (engraved === 2) baseBuf[idx] = ENGRAVE;
        else if (engraved === 1) baseBuf[idx] = ENGRAVE_LITE;
        else if (dOut < 1.25) baseBuf[idx] = (hu < 9 && hv > -16) ? BRASS[5] : BRASS[2];
        else if (dIn < 1.25) baseBuf[idx] = (hv < -7.5 || hu > -7) ? BRASS[4] : BRASS[1];
        else staticPx.push([idx, hu - hv * 0.85, nl + 0.05 + brush]);
      } else if (hitKind === 3) {
        baseBuf[idx] = shadeBrass(nl - 0.16, 0.0);
      } else if (hitKind === 4) {
        baseBuf[idx] = shadeBrass(nl - 0.24, 0.0);
      } else {
        baseBuf[idx] = BRASS[0];
      }
    }
  }
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) baseBuf[i] = OUT;
    }
  }

  function render(t) {
    const sheenPos = -32 + (t / (N - 1)) * 66;
    buf.set(baseBuf);
    for (let i = 0; i < staticPx.length; i++) {
      const p = staticPx[i];
      const dSh = Math.abs(p[1] - sheenPos);
      const dSh2 = Math.abs(p[1] - (sheenPos - 9.5));
      let gloss = 0;
      if (dSh < 4.0) gloss += 0.45;
      else if (dSh < 7.0) gloss += 0.22;
      if (dSh2 < 1.9) gloss += 0.25;
      buf[p[0]] = shadeBrass(p[2], gloss);
    }

    const sparkles = [];
    if (t >= 3 && t <= 11) sparkles.push([sA[0], sA[1], (t >= 6 && t <= 8) ? 3 : 2]);
    if (t >= 15 && t <= 23) sparkles.push([sB[0], sB[1], (t >= 18 && t <= 20) ? 3 : 2]);
    if (t >= 25 && t <= 33) sparkles.push([sC[0], sC[1], (t >= 28 && t <= 30) ? 3 : 2]);
    for (const [sx, sy, sr] of sparkles) {
      for (let dy = -sr - 1; dy <= sr + 1; dy++) {
        for (let dx2 = -sr - 1; dx2 <= sr + 1; dx2++) {
          if (Math.abs(dx2) + Math.abs(dy) === sr + 1 || (Math.abs(dx2) === 1 && Math.abs(dy) === 1 && sr >= 2)) {
            const xx = sx + dx2, yy = sy + dy;
            if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, SPARK_OUT);
          }
        }
      }
      star(sx, sy, sr);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brass_ruler_triangle_iso;
},
function(){
const wooden_magazine_rack_iso = (() => {
  // 帆布張りの木製マガジンラック　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 42], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#2e1b18"), DUST = hx("#fff0b3");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    // Cylinder along X axis (rails joining front/back X frames!)
    xcyl(x0, x1, cy, cz, rad, mat) {
      add(5, { c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, rad], r: Math.hypot((x1 - x0) / 2, rad), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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
    } else if (p.k === 5) {
      const q = p.q, uy = oy - q[2], uz = oz - q[3], rad = q[4];
      const A = dy * dy + dz * dz, B = uy * dy + uz * dz, C = uy * uy + uz * uz - rad * rad;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (q[0] - ox) / dx, xb = (q[1] - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const py = uy + s * dy, pz = uz + s * dz, l = Math.hypot(py, pz) || 1;
        hnx = 0; hny = py / l; hnz = pz / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const wood = [hx("#542d17"), hx("#824c2a"), hx("#b26f3e"), hx("#d99a62"), hx("#f0c492")];
  const cloth = [hx("#a39073"), hx("#bfb094"), hx("#dbd0b7"), hx("#ebe2ce"), hx("#f7f1e3")];
  const stitch = [hx("#78654b"), hx("#8a775d"), hx("#99866d"), hx("#a8957c"), hx("#b8a58d")];
  const brass = ramp("#e6b94c", 0.45);
  const bookY = [hx("#9c6812"), hx("#d69a24"), hx("#f2c852"), hx("#ffe48c"), hx("#fff4c4")];
  const bookT = [hx("#1b5263"), hx("#2b7d91"), hx("#4eabbd"), hx("#8fd9e6"), hx("#c7f2f7")];
  const bookR = [hx("#821e2b"), hx("#bd3340"), hx("#e35e60"), hx("#f79c99"), hx("#ffc9c4")];
  const page = [hx("#bfb39c"), hx("#d8ceba"), hx("#ede5d3"), hx("#f7f1e3"), hx("#ffffff")];
  const tagC = ramp("#2e8599", 0.42);

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const sway1 = Math.sin(ph) * 0.05;
    const sway2 = Math.sin(ph + 1.1) * 0.05;
    const sway3 = Math.sin(ph + 2.2) * 0.04;
    const droop = Math.sin(ph * 2) * 0.5;

    // Frame width runs along X (-17..17), sling opens front-back along Y (-13..13)
    // Crossed oak X-frame legs on left (-x) and right (+x) ends
    for (const sx of [-14.8, 14.8]) {
      S.grp(() => {
        S.rot(Rx(0.72), [sx, 0, 11.4]);
        S.box(sx, 0, 11.4, 1.4, 1.6, 14.6, wood);
        S.end();
        S.rot(Rx(-0.72), [sx, 0, 11.4]);
        S.box(sx, 0, 11.4, 1.4, 1.6, 14.6, wood);
        S.end();
        // Brass pivot rivet at center of X-frame crossing
        S.ell(sx + (sx > 0 ? 1.55 : -1.55), 0, 11.4, 1.0, 1.75, 1.75, brass);
      });
    }

    // Horizontal cylindrical oak suspension rails + lower stabilizer dowel
    S.grp(() => {
      S.xcyl(-17.8, 17.8, -10.0, 21.0, 1.75, wood);
      S.xcyl(-17.8, 17.8, 10.0, 21.0, 1.75, wood);
      S.xcyl(-15.0, 15.0, 0, 5.8, 1.4, wood);
      // Turned wooden knob finials at rail ends
      for (const sx of [-17.9, 17.9]) {
        S.ell(sx, -10.0, 21.0, 2.0, 2.3, 2.3, wood);
        S.ell(sx, 10.0, 21.0, 2.0, 2.3, 2.3, wood);
      }
    });

    // Curved cream canvas sling cradling the books between y = -9.6 and y = 9.6
    S.grp(() => {
      const segs = 6;
      for (let i = 0; i < segs; i++) {
        const y0 = -9.6 + (i / segs) * 19.2;
        const y1 = -9.6 + ((i + 1) / segs) * 19.2;
        const ym = (y0 + y1) * 0.5;
        const u0 = y0 / 9.6, u1 = y1 / 9.6, um = ym / 9.6;
        const z0 = 8.4 - droop * (1 - u0 * u0) + u0 * u0 * 12.0;
        const z1 = 8.4 - droop * (1 - u1 * u1) + u1 * u1 * 12.0;
        const zm = (z0 + z1) * 0.5;
        const tilt = Math.atan2(z1 - z0, y1 - y0);
        S.rot(Rx(-tilt), [0, ym, zm]);
        S.box(0, ym, zm, 13.0, (y1 - y0) * 0.58 + 0.5, 1.1, cloth, (x, y, z) => {
          const isTopEdge = Math.abs(ym) > 8.0;
          if (isTopEdge && Math.round(x + 20) % 3 === 0) return stitch;
          if (x > 8.2 && x < 11.8 && Math.abs(ym - 7.5) < 1.7) return tagC;
          return ((Math.round(x * 1.4) + Math.round(y * 1.4)) & 1) === 0 ? cloth : stitch;
        });
        S.end();
      }
    });

    // 3 thick colorful hardcover picture books angled inside the sling!
    // Back-right tall mustard-yellow storybook
    S.line_(() => {
      S.grp(() => {
        S.rot(Rx(-0.22 + sway1), [5.6, -4.2, 21.4]);
        S.box(5.6, -4.2, 21.4, 6.2, 1.8, 12.2, bookY, (x, y, z, _i, nz) => {
          if (nz > 0.5 || x > 11.0) return Math.round(y * 2.5) % 2 === 0 ? page : cloth;
          if (y > -2.8 && z > 25.5 && z < 28.5 && Math.abs(x - 5.6) < 3.8) return page;
          return bookY;
        });
        S.end();
      });
    });
    // Middle-left teal-blue botanical picture book
    S.line_(() => {
      S.grp(() => {
        S.rot(Rx(0.08 + sway2), [-5.2, 0.2, 21.0]);
        S.box(-5.2, 0.2, 21.0, 6.6, 1.85, 11.8, bookT, (x, y, z, _i, nz) => {
          if (nz > 0.5 || x > 0.6) return Math.round(y * 2.5) % 2 === 0 ? page : cloth;
          if (y > 1.7 && Math.hypot(x + 5.2, z - 25.2) < 2.4) return page;
          return bookT;
        });
        S.end();
      });
    });
    // Front coral-red cozy storybook leaning forward
    S.line_(() => {
      S.grp(() => {
        S.rot(Rx(0.28 + sway3), [1.6, 4.4, 20.2]);
        S.box(1.6, 4.4, 20.2, 6.8, 1.9, 10.6, bookR, (x, y, z, _i, nz) => {
          if (nz > 0.5 || x > 7.5) return Math.round(y * 2.5) % 2 === 0 ? page : cloth;
          if (y > 5.8 && Math.abs(x - 1.6) < 3.8 && z > 22.8 && z < 26.2) return page;
          if (y > 5.8 && Math.hypot(x - 1.6, z - 20.0) < 1.4) return bookY;
          return bookR;
        });
        S.end();
      });
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Sunlit dust mote drifting gently near the top books
    if (t % 20 < 14) {
      const m = scr(13.5 + Math.sin(ph) * 2.5, -6.5, 34.5 + Math.cos(ph * 2) * 2.0);
      put(m[0], m[1], DUST);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_magazine_rack_iso;
},
function(){
const glass_crookes_radiometer_iso = (() => {
  // 光で回るガラスのラジオメーター　12fps・32コマ（アイソメトリック立体）
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 63;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 42, 62], L = [242, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#1e2d3d"), SPARK_OUT = hx("#a6842c"), WHITE = hx("#ffffff"), GOLD = hx("#ffeb99");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(cx, cy, r, c) {
    put(cx, cy, WHITE);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : WHITE;
      put(cx - k, cy, cc); put(cx + k, cy, cc); put(cx, cy - k, cc); put(cx, cy + k, cc);
    }
  }

  const baseGlass = ramp("#547d9e", 0.55);
  const bulbBack = [hx("#588aad"), hx("#76aad0"), hx("#99c9e8"), hx("#bce4f7"), hx("#d9f2ff")];
  const glassHi = hx("#e8f7ff");
  const metal = ramp("#95a6ba", 0.52);
  const blackV = [hx("#161622"), hx("#222230"), hx("#323244"), hx("#48485c"), hx("#616178")];
  const whiteV = [hx("#9cb2c7"), hx("#bdcfe0"), hx("#d8e4f0"), hx("#f0f7fc"), hx("#ffffff")];

  const BULB_Z = 33.0, BULB_R = 17.8;
  const DIAMOND = Ry(Math.PI * 0.25);

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const spin = t / N * Math.PI * 2 + 0.52;

    // 1. Flared clear-blue molded glass pedestal foot + neck ring collar
    S.grp(() => {
      S.cyl(0, 0, 0, 2.8, 12.0, 10.2, baseGlass);
      S.cyl(0, 0, 2.8, 8.2, 9.8, 6.4, baseGlass);
      S.cyl(0, 0, 8.2, 14.5, 6.2, 4.8, baseGlass);
      S.cyl(0, 0, 14.5, 16.5, 6.8, 6.6, bulbBack);
    });

    // 2. Inner glass mounting tube rising from neck up into center of spherical bulb
    S.cyl(0, 0, 16.2, 27.5, 3.4, 1.6, baseGlass);

    // 3. Central steel needle spindle & pivot cap inside bulb
    S.cyl(0, 0, 27.2, 39.2, 0.85, 0.85, metal);
    S.ell(0, 0, 39.2, 1.7, 1.7, 2.0, metal);

    // 4. Four rotating 3D black/white diamond vanes mounted on cross-arms!
    for (let i = 0; i < 4; i++) {
      const ang = spin + i * Math.PI * 0.5;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const R = 10.6;
      S.grp(() => {
        // Horizontal spoke from central spindle out to vane
        S.rot(Rz(ang), [0, 0, 34.4]);
        S.box(R * 0.5, 0, 34.4, R * 0.5, 0.6, 0.6, metal);
        S.end();
        const localM = mul(Rz(ang), DIAMOND);
        S.rot(localM, [0, 0, 34.4], [R * ca, R * sa, 0]);
        S.box(0, 0, 34.4, 3.8, 0.68, 3.8, whiteV, (_lx, ly) => {
          return ly > 0 ? blackV : whiteV;
        });
        S.end();
      });
    }

    // Top tiny glass seal knob crowning spherical bulb
    S.ell(0, 0, BULB_Z + BULB_R + 0.1, 2.7, 2.7, 2.1, bulbBack);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // Pass A: Glass sphere back wall backdrop (drawn behind internal vanes & spindle!)
    const bulbScrX = OX, bulbScrY = OY - BULB_Z;
    const bulbPxR = BULB_R * 1.4143; // Wait: isometric sphere radius in screen pixels is R * sqrt(2)? No!
    // Check: x=R*cos -> sx=R*sqrt(2), z=R -> sy=R*sqrt(3/2)? Let's check exact ray intersection!
    const bx0 = Math.max(3, Math.floor(bulbScrX - BULB_R * 1.45)), bx1 = Math.min(size - 4, Math.ceil(bulbScrX + BULB_R * 1.45));
    const by0 = Math.max(3, Math.floor(bulbScrY - BULB_R * 1.45)), by1 = Math.min(size - 4, Math.ceil(bulbScrY + BULB_R * 1.45));
    const sphereA = 3.0;
    const rr = BULB_R * BULB_R;
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const cz = -BULB_Z;
        const B = X0 + Y0 + cz;
        const C = X0 * X0 + Y0 * Y0 + cz * cz - rr;
        const D = B * B - sphereA * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        const sBack = (-B - sq) / sphereA;
        const ux = X0 + sBack, uy = Y0 + sBack, uz = sBack - BULB_Z;
        const rEdge = sq / Math.sqrt(sphereA * rr); // 0 at rim, 1 at center
        const idx = y * size + x;
        dep[idx] = X0 + Y0 + 3 * sBack;
        oid[idx] = 900;
        let c;
        if (rEdge < 0.24) c = bulbBack[0];
        else if (rEdge < 0.42) c = bulbBack[1];
        else if (ux - uy < -6 && uz > 4) c = bulbBack[4];
        else if (ux + uy > 10 && uz < -4) c = bulbBack[1];
        else c = bulbBack[2];
        col[idx] = c;
        lin[idx] = bulbBack[0];
      }
    }

    // Pass B: True 3D raycast of base, inner tube, spindle, arms, rotating diamond vanes & top knob!
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.0 && oid[i] !== 900) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Pass C: Crisp sweeping 3D specular highlight arc & subtle bottom bounce on front glass shell
    for (let a = Math.PI * 0.96; a <= Math.PI * 1.44; a += 0.04) {
      const gx = Math.round(bulbScrX + Math.cos(a) * (BULB_R * 0.92));
      const gy = Math.round(bulbScrY + Math.sin(a) * (BULB_R * 0.92));
      put(gx, gy, WHITE);
      put(gx + 1, gy + 1, glassHi);
    }
    for (let a = Math.PI * 0.14; a <= Math.PI * 0.36; a += 0.06) {
      const gx = Math.round(bulbScrX + Math.cos(a) * (BULB_R * 0.98));
      const gy = Math.round(bulbScrY + Math.sin(a) * (BULB_R * 0.98));
      put(gx, gy, glassHi);
    }
    put(bulbScrX - 10, bulbScrY - 12, WHITE);
    put(bulbScrX + 10, bulbScrY + 12, GOLD);

    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Sunlight star sparkles outside upper-left & right dome
    const drawSpark = (cx, cy, r, c) => {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx2 = -r - 1; dx2 <= r + 1; dx2++) {
        if (Math.abs(dx2) + Math.abs(dy) === r + 1) {
          const xx = cx + dx2, yy = cy + dy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, SPARK_OUT);
        }
      }
      star(cx, cy, r, c);
    };
    const r1 = (t % 16 < 10) ? ((t % 16 >= 3 && t % 16 <= 6) ? 2 : 1) : 1;
    drawSpark(17, 17, r1, GOLD);
    if ((t + 8) % 16 < 8) drawSpark(61, 22, 1, glassHi);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glass_crookes_radiometer_iso;
},
function(){
const compact_label_scanner_iso = (() => {
  // 赤い光を放つ卓上バーコード台　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 32, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  const OUT = hx("#222536");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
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
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.1, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function line2(a, b, c) {
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
    for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c);
  }
  function star(cx, cy, r, c, core) {
    for (let d = -r; d <= r; d++) { put(cx + d, cy, c); put(cx, cy + d, c); }
    put(cx, cy, core);
  }

  const ivory = [hx("#7f8ca1"), hx("#aebacb"), hx("#d6dfe9"), hx("#edf3f8"), hx("#ffffff")];
  const slate = [hx("#161b26"), hx("#242c3b"), hx("#364257"), hx("#50607a"), hx("#6d809e")];
  const metal = [hx("#545f70"), hx("#7d8b9e"), hx("#a8b7c9"), hx("#d4e0ed"), hx("#ffffff")];
  const red = [hx("#8a0e24"), hx("#c41833"), hx("#eb2f49"), hx("#ff6e7e"), hx("#ffc7d1")];
  const green = [hx("#0a693b"), hx("#169c55"), hx("#28d474"), hx("#78ffa8"), hx("#e3ffee")];

  const neckTilt = Ry(-0.18);
  const headTilt = Ry(0.24);

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const isScan = t <= 20;
    const isBeep = t >= 21 && t <= 30;
    const scanSweep = Math.sin(t / 20 * Math.PI * 2) * 3.0;

    // 1. Short tucked rear dark power cable looping behind-left (-x, +y)
    S.chain([[-9.5, 3.5, 2.0], [-13.5, 5.4, 1.7], [-16.8, 2.8, 1.5]], 1.55, 1.45, slate, 1.5);

    // 2. Wide sturdy dark slate base plate + brushed silver collar ring
    S.grp(() => {
      S.cyl(0, 0, 0, 3.8, 11.4, 10.6, slate);
      S.cyl(-0.8, 0, 3.8, 5.6, 4.6, 4.2, metal);
    });

    // 3. Angled sleek brushed metal hinge neck rising from base
    S.rot(neckTilt, [-0.8, 0, 5.0]);
    S.grp(() => {
      S.cyl(-0.8, 0, 5.0, 20.8, 3.3, 2.9, metal);
      S.ell(-0.8, 0, 20.8, 3.2, 4.0, 2.9, slate);
    });
    S.end();

    // 4. Compact tilted ivory-white desktop barcode scanner head facing +x (down-right)
    S.line_(() => {
      S.rot(headTilt, [-0.8, 0, 22.8]);
      S.grp(() => {
        S.box(0.2, 0, 29.0, 8.8, 9.5, 8.8, ivory, (x, y, z) => {
          // Side cooling vent slots on visible +y face
          if (y > 9.0 && Math.abs(x + 2.0) < 3.2 && (Math.abs(z - 25.0) < 0.7 || Math.abs(z - 28.2) < 0.7 || Math.abs(z - 31.4) < 0.7)) return slate;
          return ivory;
        });
        // Top angled visor brow overhang
        S.box(3.8, 0, 36.6, 8.0, 10.1, 2.6, ivory);
        // Status LED bar perched cleanly on top visor front face
        S.box(11.8, 0, 36.6, 0.75, 6.4, 1.5, isBeep ? green : isScan ? red : [red[0], red[0], red[1], red[1], red[2]]);
        // Recessed dark slate angled front face bezel facing +x
        S.box(8.8, 0, 28.0, 1.1, 8.0, 6.8, slate, (_x, y, z) => {
          // Inner recessed scan optics lens strip
          if (Math.abs(y) < 5.8 && z > 23.8 && z < 31.6) {
            if (isBeep) return green;
            if (isScan && Math.abs(z - (27.8 + scanSweep * 0.4)) < 1.15) return red;
            return [red[0], red[0], red[0], red[1], red[1]];
          }
          return slate;
        });
      });
      S.end();
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Crisp 3D projected red laser fan plane OR emerald green beep chime!
    const lensCenter = scr(12.2, 0, 26.2);
    const browCenter = scr(12.2, 0, 37.2);
    if (isScan) {
      const ext = Math.min(1, t / 4) * (t > 17 ? (21 - t) / 4 : 1);
      const beamLen = 10 + ext * 11;
      const eL = scr(12.2 + beamLen, -4.4, 26.2 + scanSweep * 0.35 - 3.6);
      const eR = scr(12.2 + beamLen, 4.4, 26.2 + scanSweep * 0.35 - 3.6);
      const eM = scr(12.2 + beamLen, 0, 26.2 + scanSweep * 0.35 - 3.6);
      // Scan fan corner edge rays & vibrant glowing center line
      line2(lensCenter, eL, red[1]);
      line2(lensCenter, eR, red[1]);
      line2(lensCenter, eM, red[3]);
      line2([eL[0], eL[1]], [eR[0], eR[1]], red[2]);
      if (t % 6 < 4) star(eM[0], eM[1], 2, red[2], red[4]);
    } else if (isBeep) {
      const bp = (t - 21) / 9;
      star(browCenter[0], browCenter[1] - 4, bp < 0.45 ? 3 : 2, green[2], green[4]);
      const eM = scr(12.2 + 10 + (1 - bp) * 10, 0, 24.0);
      for (let i = 0; i <= 12; i++) {
        if (i % 2 === 0 || i < 4) {
          put(Math.round(lensCenter[0] + (eM[0] - lensCenter[0]) * i / 12), Math.round(lensCenter[1] + (eM[1] - lensCenter[1]) * i / 12), green[2]);
        }
      }
      star(eM[0], eM[1], 2, green[1], green[4]);
      for (let a = -0.8; a <= 0.5; a += 0.25) {
        const rr = 6 + bp * 8;
        put(Math.round(browCenter[0] + Math.cos(a) * rr), Math.round(browCenter[1] + Math.sin(a) * rr), green[3]);
      }
    } else {
      const p = (t - 31) / 8;
      const eM = scr(12.2 + 6 + p * 6, 0, 24.8);
      for (let i = 0; i <= 6; i += 2) {
        put(Math.round(lensCenter[0] + (eM[0] - lensCenter[0]) * i / 6), Math.round(lensCenter[1] + (eM[1] - lensCenter[1]) * i / 6), red[1]);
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
return compact_label_scanner_iso;
},
function(){
const vintage_park_lamp_green_iso = (() => {
  // 深緑のクラシカルな公園街灯　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 68;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [18, 34, 28], L = [225, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#14211c"), HALO_OUT = hx("#a66d26");

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    // Hexagonal frustum (6 crisp vertical/tapered facets for classic lantern!)
    hexPrism(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(6, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, r1], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          S.ell(p[0], p[1], p[2], r, r, r, mat);
        }
      });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 6) {
      // Exact convex 6-sided tapered prism intersection
      const [cx, cy, z0, z1, r0, r1] = p.q;
      const h = z1 - z0;
      const kk = (r1 - r0) / h;
      let lo = (z0 - oz) / dz, hi = (z1 - oz) / dz, bn = [0, 0, 1];
      if (lo > hi) { const w = lo; lo = hi; hi = w; }
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.25;
        const nx = Math.cos(a), ny = Math.sin(a), nz = -kk;
        const nl = Math.hypot(nx, ny, nz);
        const ax = nx / nl, ay = ny / nl, az = nz / nl;
        const dPlane = (r0 - kk * z0) / nl * 0.866;
        const den = ax * dx + ay * dy + az * dz;
        const num = dPlane - (ax * (ox - cx) + ay * (oy - cy) + az * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bn = [ax, ay, az]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      s = hi; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const iron = [hx("#132b24"), hx("#1f4538"), hx("#306651"), hx("#509174"), hx("#84bf9e")];
  const brass = ramp("#db9e34", 0.48);
  const amber = [hx("#b34d14"), hx("#e6821c"), hx("#ffb938"), hx("#ffe47a"), hx("#fffbd4")];

  // Precompute graceful Bezier crook path from post top (px,py) arching over to lantern tip
  const px0 = -9.5, py0 = 6.0;
  const crookPts = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28, m = 1 - u;
    const x = m * m * m * px0 + 3 * m * m * u * px0 + 3 * m * u * u * 11.5 + u * u * u * 11.0;
    const y = m * m * m * py0 + 3 * m * m * u * py0 + 3 * m * u * u * -8.5 + u * u * u * -8.2;
    const z = m * m * m * 36.5 + 3 * m * m * u * 56.5 + 3 * m * u * u * 58.0 + u * u * u * 44.0;
    crookPts.push([x, y, z]);
  }
  const scrollPts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const x = px0 + 1.0 + Math.sin(u * Math.PI * 0.95) * 14.0;
    const y = py0 - 0.8 - Math.sin(u * Math.PI * 0.95) * 10.0;
    const z = 30.0 + u * 18.0 + Math.sin(u * Math.PI * 2) * 2.0;
    scrollPts.push([x, y, z]);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const flicker = Math.sin(ph * 3) * 0.5 + Math.cos(ph * 5) * 0.5;
    const sway = Math.sin(ph) * 0.65;

    // 1. Stepped fluted cast-iron pedestal plinth + brass collar
    S.grp(() => {
      S.hexPrism(px0, py0, 0, 2.8, 9.2, 8.6, iron);
      S.cyl(px0, py0, 2.8, 6.2, 7.6, 5.2, iron);
      S.cyl(px0, py0, 6.2, 11.5, 5.2, 3.8, iron);
      S.cyl(px0, py0, 11.5, 13.0, 4.4, 4.2, brass);
    });

    // 2. Slender deep forest-green wrought-iron post with decorative turned rings & warm amber bounce
    S.grp(() => {
      S.cyl(px0, py0, 13.0, 36.8, 2.2, 1.8, iron, (x, y, z) => {
        if (Math.abs(z - 21.0) < 0.9 || Math.abs(z - 31.0) < 0.9) return [iron[0], iron[2], iron[3], iron[4], iron[4]];
        const dx = x - px0, dy = y - py0;
        if (dx > 0.6 && dy < -0.2 && z > 19.0 && z < 34.0) return amber;
        return iron;
      });
      S.cyl(px0, py0, 20.5, 22.0, 2.9, 2.9, iron);
      S.cyl(px0, py0, 30.5, 32.0, 2.6, 2.6, iron);
    });

    // 3. Curved shepherd's crook arch + decorative scroll bracket + top finial ball
    S.chain(crookPts, 1.8, iron);
    S.chain(scrollPts, 1.25, iron);
    S.ell(0.5, -1.5, 51.8, 1.9, 1.9, 1.9, brass);

    // 4. Swinging 3D hexagonal glowing amber glass lantern suspended from crook tip!
    const lx = 11.0 + sway, ly = -8.2 - sway * 0.4;
    // Brass hanging chain link
    S.cyl(lx, ly, 40.5, 44.5, 0.85, 0.85, brass);
    S.grp(() => {
      // Pointed stepped green hexagonal roof hood + brim + brass tip
      S.ell(lx, ly, 40.6, 1.5, 1.5, 1.5, brass);
      S.hexPrism(lx, ly, 33.8, 40.4, 9.8, 1.8, iron);
      S.hexPrism(lx, ly, 32.6, 34.0, 10.6, 10.2, iron);
      // Glowing hexagonal amber glass body with crisp dark corner mullions & inner flame!
      S.hexPrism(lx, ly, 20.2, 32.6, 5.8, 8.6, amber, (x, y, z) => {
        const ang = Math.atan2(y - ly, x - lx) - 0.25;
        const m = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3);
        // Dark wrought-iron corner mullion frames between the 6 glass panes
        if (m < 0.14 || m > Math.PI / 3 - 0.14) return iron;
        // Glowing flickering flame core gradient near lantern center
        const dz = Math.abs(z - (26.2 + Math.max(0, flicker) * 0.6));
        if (dz < 2.6 + flicker * 0.4) return [amber[3], amber[3], amber[4], amber[4], amber[4]];
        if (dz < 5.2) return [amber[2], amber[2], amber[3], amber[3], amber[4]];
        return amber;
      });
      // Lower tapered iron saucer & dangling brass drop finial
      S.hexPrism(lx, ly, 19.0, 20.4, 6.8, 6.8, iron);
      S.hexPrism(lx, ly, 15.0, 19.0, 1.5, 5.6, iron);
      S.ell(lx, ly, 14.5, 1.4, 1.4, 1.6, brass);
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Pulsing crisp warm amber halo light flecks floating around the hanging lantern!
    const lc = scr(lx, ly, 26.2);
    const haloR = 13.5 + flicker * 1.3;
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2 + ph * 0.35;
      const hxPos = Math.round(lc[0] + Math.cos(a) * haloR);
      const hyPos = Math.round(lc[1] + Math.sin(a) * (haloR * 0.90));
      if (hxPos >= 3 && hyPos >= 3 && hxPos < size - 3 && hyPos < size - 3 && !buf[hyPos * size + hxPos]) {
        if (((k + Math.floor(t / 4)) & 1) === 0) {
          for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const xx = hxPos + ox, yy = hyPos + oy;
            if (!buf[yy * size + xx]) put(xx, yy, HALO_OUT);
          }
          put(hxPos, hyPos, k % 3 === 0 ? amber[4] : amber[3]);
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
return vintage_park_lamp_green_iso;
},
function(){
const cherry_blossom_canal_iso = (() => {
  // 桜並木と花筏が流れる春の川　12fps・48コマ（アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  const OUT = hx("#301c2b");

  let prims = [], drops = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat);
      });
    },
    petal(p, c) { const s = scr(p[0], p[1], p[2]); drops.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const soil = [hx("#33262e"), hx("#47353d"), hx("#5c464f"), hx("#785e68"), hx("#967a84")];
  const stone = [hx("#484252"), hx("#625c6e"), hx("#7d768a"), hx("#9e97ab"), hx("#c7c1cf")];
  const moss = [hx("#3c5e34"), hx("#568242"), hx("#78ab54"), hx("#98c968"), hx("#b8e082")];
  const water = [hx("#7ea3cf"), hx("#9cb6de"), hx("#d6a5c2"), hx("#edb8d1"), hx("#fff2f7")];
  const waterSide = [hx("#4a6b94"), hx("#688bb8"), hx("#8fb0d6"), hx("#b8d4ed"), hx("#dff0fa")];
  const bark = [hx("#2c1b20"), hx("#422a2e"), hx("#5c3d3f"), hx("#785252"), hx("#946a68")];
  const sak = [hx("#a3426d"), hx("#c9628d"), hx("#e88cb0"), hx("#f7b8d0"), hx("#ffe6f0")];

  const rafts = [
    [-14, -2.5, 0], [-6, 1.8, 1], [3, -1.2, 2], [11, 2.4, 3], [-1, 3.2, 4], [16, -2.8, 5]
  ];

  function render(t) {
    prims = []; drops = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const sway = Math.sin(ph) * 0.85;

    // 1. Cutaway earth base foundation underneath canal & stone banks
    S.grp(() => {
      S.box(0, 0, 2.5, 16.2, 16.2, 2.5, soil, (x, y, z) => {
        if ((Math.round(x * 0.5) + Math.round(y * 0.5) + Math.round(z)) % 4 === 0) return stone;
        return soil;
      });
    });

    // 2. Wide shimmering canal water channel flowing down X (-16.2..16.2) with pink petal rafts!
    S.grp(() => {
      S.box(0, 0, 6.8, 16.1, 7.6, 2.0, water, (x, y, _z, _i, nz) => {
        if (nz < 0.5) return waterSide;
        const flowX = ((x + t * 0.68 + 48.6) % 32.4) - 16.2;
        for (const [rx, ry, seed] of rafts) {
          const dx = flowX - rx * 0.9, dy = y - (ry + Math.sin(ph + seed) * 0.85);
          if (dx * dx * 0.5 + dy * dy < 4.5) return sak;
        }
        const rip = Math.sin(y * 0.9 + x * 0.28 - ph * 2);
        const glint = Math.sin(x * 0.55 - y * 0.4 - ph * 3) > 0.80;
        if (glint) return [water[4], water[4], water[4], water[4], water[4]];
        if (Math.abs(y) > 4.8) return rip > 0 ? [water[3], water[3], water[3], water[3], water[3]] : [water[2], water[2], water[2], water[2], water[2]];
        return rip > 0.2 ? [water[3], water[3], water[3], water[3], water[3]] : [water[1], water[1], water[1], water[1], water[1]];
      });
    });

    // 3. Stone embankments flanking BOTH sides of the recessed canal with lush moss caps & fallen petals!
    for (const sideY of [-11.8, 11.8]) {
      S.grp(() => {
        S.box(0, sideY, 8.2, 16.2, 4.4, 3.4, stone, (x, y, z, _i, nz) => {
          if (nz > 0.5) {
            if (((Math.round(x * 1.7) + Math.round(y * 2.1)) % 13 === 0)) return sak;
            return moss;
          }
          const course = Math.floor(z / 2.4);
          if (Math.abs(z - course * 2.4) < 0.32) return soil;
          if (Math.abs(((x + course * 3.5) % 5.6) - 2.8) < 0.26) return soil;
          return stone;
        });
      });
    }

    // 4. Two sculpted gnarled cherry blossom trees set wide apart on outer banks so canal sparkles clearly!
    const treeL = [[-9.5, -13.0, 11.8], [-9.2, -12.6, 15.8], [-8.8, -11.5, 19.6], [-8.2, -10.2, 22.0]];
    const treeR = [[8.8, 13.0, 11.8], [8.5, 12.6, 15.6], [8.0, 11.6, 19.0], [7.5, 10.6, 21.2]];
    S.chain(treeL, 1.55, bark);
    S.chain(treeR, 1.55, bark);

    // 5. Lush layered sakura blossom canopies framing BOTH outer embankments!
    S.grp(() => {
      // Back-right embankment sakura canopy (shifted wider toward -y)
      S.ell(-10.5 + sway * 0.4, -12.6, 24.8, 6.2, 5.4, 4.6, sak);
      S.ell(-4.5 + sway * 0.5, -11.8, 26.8, 5.8, 4.8, 4.4, sak);
      S.ell(-12.5 + sway * 0.3, -10.4, 21.8, 4.6, 4.2, 3.8, sak);
      // Front-left embankment sakura canopy (compact & shifted wider toward +y so water channel stays open!)
      S.ell(9.5 - sway * 0.4, 12.8, 23.0, 6.0, 5.2, 4.4, sak);
      S.ell(4.0 - sway * 0.5, 12.2, 24.6, 5.4, 4.6, 4.0, sak);
      S.ell(11.8 - sway * 0.3, 10.8, 20.6, 4.4, 4.0, 3.6, sak);
    });

    // 6. Delicate weeping sakura tendrils + drifting falling petals floating across the open canal!
    for (let i = 0; i < 3; i++) {
      const bx = -10.5 + i * 3.5;
      for (let s = 0; s < 5; s++) {
        const sw = Math.sin(ph - i * 0.9) * (s / 5) * 1.1;
        S.petal([bx + sw, -9.2, 21.5 - s * 1.4], s % 2 === 0 ? sak[4] : sak[3]);
      }
      const fx = 3.5 + i * 3.4;
      for (let s = 0; s < 5; s++) {
        const sw = Math.sin(ph + i * 1.1) * (s / 5) * 1.1;
        S.petal([fx + sw, 9.2, 20.5 - s * 1.4], s % 2 === 0 ? sak[3] : sak[2]);
      }
    }
    for (let i = 0; i < 6; i++) {
      const q = (t / N + i / 6) % 1;
      const fx = -7 + ((i * 5) % 14) + Math.sin(q * Math.PI * 2 + i) * 2.0;
      const fy = -3.5 + ((i * 3) % 7);
      const fz = 26 - q * 16.5;
      if (fz > 9.5) S.petal([fx, fy, fz], i % 2 === 0 ? sak[4] : sak[3]);
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, false, hnz);
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 5.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [dx, dy, c] of drops) put(dx, dy, c);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cherry_blossom_canal_iso;
},
function(){
const hex_basalt_spring_pad_iso = (() => {
  // 湯気が昇る石囲いの露天岩盤　12fps・40コマ（アイソメトリック立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 54;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }
  const OUT = hx("#1d262b"), STEAM_OUT = hx("#9ab6c7"), STEAM_LO = hx("#c9e1ed"), STEAM_HI = hx("#ffffff"), STEAM_MID = hx("#eaf5fa");

  let prims = [], mist = [], nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    hexSlab(cx, cy, z0, z1, r0, mat) {
      add(6, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0], r: Math.hypot(r0, (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(x, y, r) {
      const ri = Math.round(r);
      for (let j = -ri; j <= ri; j++) for (let i = -ri; i <= ri; i++) {
        if (i * i + j * j <= r * r) mist.push([x + i, y + j, j < -0.2 ? STEAM_HI : j < r * 0.45 ? STEAM_MID : STEAM_LO]);
      }
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 6) {
      const [cx, cy, z0, z1, r0] = p.q;
      let lo = (z0 - oz) / dz, hi = (z1 - oz) / dz, bn = [0, 0, 1];
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        const ax = Math.cos(a), ay = Math.sin(a);
        const den = ax * dx + ay * dy;
        const num = r0 * 0.866 - (ax * (ox - cx) + ay * (oy - cy));
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bn = [ax, ay, 0]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      s = hi; hnx = bn[0]; hny = bn[1]; hnz = bn[2];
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rock = [hx("#2a2f38"), hx("#383d47"), hx("#545a66"), hx("#78808f"), hx("#a4adbd")];
  const moss = [hx("#355932"), hx("#4e7d43"), hx("#6ca354"), hx("#8fc267"), hx("#a8d97c")];
  const water = [hx("#166b6e"), hx("#249c96"), hx("#4cd1be"), hx("#9cf2e1"), hx("#e6fffb")];

  const boulders = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    const rad = 16.8 + (i % 3 === 0 ? 0.9 : -0.4);
    const rx = 4.9 + (i % 2) * 0.9;
    const ry = 4.5 + ((i + 1) % 3) * 0.7;
    const rz = 4.2 + (Math.sin(a * 2 + 1) > 0.2 ? 1.2 : 0.2);
    boulders.push([Math.cos(a) * rad, Math.sin(a) * rad, 5.0 + rz * 0.45, rx, ry, rz]);
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;

    // 1. Hexagonal dark basalt pad platform base
    S.hexSlab(0, 0, 0, 4.0, 22.4, rock);

    // 2. Crystalline teal-jade hot spring pool inside the stone ring!
    S.cyl(0, 0, 3.8, 6.2, 15.8, 15.8, water, (x, y) => {
      const d = Math.hypot(x, y) / 15.8;
      const wave = Math.sin(d * 13.0 - ph * 2);
      const r1 = (t / N) % 1, r2 = (t / N + 0.5) % 1;
      const ring1 = Math.abs(d - (0.2 + r1 * 0.65)) < 0.05;
      const ring2 = Math.abs(d - (0.2 + r2 * 0.65)) < 0.05;
      const shimmer = Math.sin(x * 0.45 + y * 0.35 + ph) > 0.78;
      if (d > 0.86) return [water[0], water[0], water[0], water[0], water[0]];
      if (ring1 || ring2 || shimmer) return [water[4], water[4], water[4], water[4], water[4]];
      if (wave > 0.55 || d < 0.35) return [water[3], water[3], water[3], water[3], water[3]];
      return [water[2], water[2], water[2], water[2], water[2]];
    });

    // 3. Twelve distinct faceted grey basalt boulders encircling the hot spring!
    for (let i = 0; i < boulders.length; i++) {
      const [bx, by, bz, rx, ry, rz] = boulders[i];
      const hasMoss = i === 1 || i === 5 || i === 8 || i === 10;
      S.ell(bx, by, bz, rx, ry, rz, rock, (x, y, z) => {
        if (hasMoss && z > bz + rz * 0.42) return moss;
        if (Math.hypot(x, y) < 17.2 && z < 7.6) return [rock[0], rock[0], rock[1], rock[1], rock[2]];
        return rock;
      });
    }
    // Small cozy smooth stone pebble perched on front edge
    S.ell(10.5, 16.5, 9.2, 2.4, 2.0, 1.8, rock);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Soft billowing white hot-spring steam puffs curling lazily upward!
    for (let k = 0; k < 3; k++) {
      const sp = (t / N + k * 0.33) % 1;
      const sc = scr((k % 2 === 0 ? -5.0 : 4.5) + Math.sin(sp * Math.PI * 2 + k) * 3.0, (k === 1 ? -3 : 2), 14.5 + sp * 22.0);
      const sr = sp < 0.25 ? 1.5 + sp * 6.0 : sp < 0.72 ? 3.0 + (sp - 0.25) * 1.4 : Math.max(1.0, 3.7 - (sp - 0.72) * 9.0);
      if (sr >= 1.1) {
        S.puff(sc[0], sc[1], sr);
        S.puff(sc[0] + Math.round(sr * 0.8), sc[1] - 1, sr * 0.65);
        S.puff(sc[0] - Math.round(sr * 0.65), sc[1] + 1, sr * 0.55);
      }
    }
    for (const [mx, my] of mist) {
      if (mx < 3 || my < 3 || mx >= size - 3 || my >= size - 3) continue;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = mx + ox, yy = my + oy;
        if (!buf[yy * size + xx]) put(xx, yy, STEAM_OUT);
      }
    }
    for (const [mx, my, mc] of mist) {
      if (mx >= 3 && my >= 3 && mx < size - 3 && my < size - 3) put(mx, my, mc);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hex_basalt_spring_pad_iso;
},
function(){
const canvas_bucket_hat_sage_iso = (() => {
  // 柔らかなセージ色のバケットハット　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#223026"), BREEZE_OUT = hx("#7ba384"), BREEZE = hx("#e6f7e4");
  const SAGE = [hx("#38523d"), hx("#557858"), hx("#769c75"), hx("#9bc295"), hx("#c4e3b8"), hx("#e8f7df")];
  const STITCH = [hx("#314734"), hx("#456348"), hx("#4e7052"), hx("#618565"), hx("#769c75")];
  const TAG = [hx("#b09f7e"), hx("#c9b998"), hx("#dfd3b8"), hx("#f0e6cc"), hx("#fff9eb")];
  const EYELET = [hx("#1d291f"), hx("#314734"), hx("#38523d"), hx("#557858"), hx("#769c75")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 5 : l > 0.68 ? 4 : l > 0.35 ? 3 : l > 0.02 ? 2 : l > -0.35 ? 1 : 0; }

  let prims = [], nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) return false;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;

    // 1. Dark shadowed inner hat cavity peeking slightly below brim curve
    S.cyl(0, 0, 1.5 + bob, 4.2 + bob, 19.0, 18.0, [SAGE[0], SAGE[0], SAGE[0], SAGE[1], SAGE[1], SAGE[1]]);

    // 2. Wide floppy downward-sloping quilted canvas brim skirt!
    S.cyl(0, 0, 3.6 + bob, 10.8 + bob, 20.8, 14.4, SAGE, (x, y, z) => {
      const r = Math.hypot(x, y);
      const ang = Math.atan2(y, x);
      const wave = Math.sin(ph + ang * 2.0) * 0.7;
      const weave = ((Math.round(x * 1.5) + Math.round(y * 1.5)) & 1) === 0;
      const ring = Math.abs(r - 16.0) < 0.45 || Math.abs(r - 18.0) < 0.45 || Math.abs(r - 19.9) < 0.45;
      if (ring && ((Math.round(ang * 14 + wave) % 3) !== 0)) return STITCH;
      if (z < 4.7 + bob) return [SAGE[0], SAGE[1], SAGE[2], SAGE[3], SAGE[4], SAGE[4]];
      return weave ? SAGE : [SAGE[0], SAGE[1], SAGE[1], SAGE[2], SAGE[3], SAGE[4]];
    });

    // 3. Gently tapered rounded sage canvas bucket crown rising cleanly from brim!
    S.cyl(0, 0, 10.0 + bob, 24.4 + bob, 14.0, 11.2, SAGE, (x, y, z) => {
      const ang = Math.atan2(y, x);
      if (ang > 1.28 && ang < 1.44 && Math.abs(z - (16.4 + bob)) < 1.0) return EYELET;
      if (ang > 1.68 && ang < 1.84 && Math.abs(z - (16.4 + bob)) < 1.0) return EYELET;
      if (Math.abs(ang - 0.85) < 0.045 && Math.round(z) % 2 === 0) return STITCH;
      if (ang > -0.18 && ang < 0.25 && z > 11.4 + bob && z < 15.6 + bob) return TAG;
      if (Math.abs(z - (11.0 + bob)) < 0.45 && Math.round(ang * 14) % 3 !== 0) return STITCH;
      return SAGE;
    });

    // 4. Gently domed & subtly dimpled flat-top oval crown cap with stitched rim
    S.ell(0, 0, 24.4 + bob, 11.2, 11.2, 2.6, SAGE, (x, y) => {
      const r = Math.hypot(x, y);
      if (r > 9.7 && r < 10.5 && ((Math.round(Math.atan2(y, x) * 14) % 3) !== 0)) return STITCH;
      if (r < 4.2) return [SAGE[1], SAGE[2], SAGE[2], SAGE[3], SAGE[3], SAGE[4]];
      return SAGE;
    });

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[Math.min(r.length - 1, shade((hnx * LX + hny * LY + hnz * LZ) / LL))];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Soft drifting breeze swish dashes floating beside the floppy brim
    for (let i = 0; i < 4; i++) {
      const bp = (t / N + i * 0.08) % 1;
      if (bp < 0.65) {
        const bc = scr(15.5 - bp * 3.5 + i * 1.2, -12.0 + bp * 2.5, 24.5 - bp * 3.5);
        if (!buf[bc[1] * size + bc[0]]) {
          for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const xx = bc[0] + ox, yy = bc[1] + oy;
            if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, BREEZE_OUT);
          }
          put(bc[0], bc[1], BREEZE);
        }
      }
    }
    if (t < 22) {
      const bp = t / 22;
      const b2 = scr(-14.5 + bp * 3.0, 9.5, 21.0 + Math.sin(bp * Math.PI) * 3.0);
      if (!buf[b2[1] * size + b2[0]]) {
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = b2[0] + ox, yy = b2[1] + oy;
          if (xx >= 2 && yy >= 2 && xx < size - 2 && yy < size - 2 && !buf[yy * size + xx]) put(xx, yy, BREEZE_OUT);
        }
        put(b2[0], b2[1], BREEZE);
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
return canvas_bucket_hat_sage_iso;
},
function(){
const hot_ginger_lemon_mug_iso = (() => {
  // 蜂蜜レモン浮かぶ温かい生姜湯　12fps・36コマ（アイソメトリック立体）
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 37, OY = 61;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hx(h) { return pack(rgb(h)); }

  const OUT = hx("#362015"), STEAM_OUT = hx("#a69b8a"), STEAM_MID = hx("#f7f2ea"), STEAM_HI = hx("#ffffff");
  const mug = [hx("#8c4f10"), hx("#b87518"), hx("#de9e26"), hx("#f5c644"), hx("#ffe98c"), hx("#fff7cc")];
  const clay = [hx("#8a7158"), hx("#b59d82"), hx("#d6c2a8"), hx("#e8d9c4"), hx("#f7ede0")];
  const tea = [hx("#662908"), hx("#9e4810"), hx("#cf6e18"), hx("#f29d2c"), hx("#ffd466")];
  const lemonRind = [hx("#b8800e"), hx("#d99c14"), hx("#f2c22e"), hx("#ffe04a"), hx("#fff299")];
  const pith = [hx("#cfbe9c"), hx("#e6d8bc"), hx("#f5ebd6"), hx("#fff5c9"), hx("#ffffff")];
  const ginger = [hx("#9e7540"), hx("#c99c5b"), hx("#e3bc7c"), hx("#edcc8f"), hx("#fff2d4")];

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let prims = [], mist = [], nid = 0, gid = 0;
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => { for (const p of pts) S.ell(p[0], p[1], p[2], r, r, r, mat); });
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const handlePts = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI * 0.45 + (i / 10) * Math.PI * 0.90;
    handlePts.push([15.2 + Math.cos(a) * 8.4, -3.5 - Math.cos(a) * 2.4, 15.2 + Math.sin(a) * 8.2]);
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 0.6;
    const rot = Math.sin(ph) * 0.12;

    // 1. Unglazed cream stoneware foot ring
    S.cyl(0, 0, 0, 3.0, 12.2, 13.0, clay);

    // 2. Chunky sunny-yellow ceramic barrel mug with hollow rim & glowing amber honey tea!
    S.tube(0, 0, 2.8, 28.2, 13.6, 15.6, 2.5, 24.4, mug, (x, y, z, inside, nz) => {
      if (inside) {
        if (nz > 0.5) {
          // Glowing amber-honey tea surface with floating bobbing lemon glint
          const d = Math.hypot(x, y) / 13.1;
          if (d > 0.86) return [tea[0], tea[0], tea[1], tea[2], tea[3]];
          return [tea[1], tea[2], tea[3], tea[3], tea[4]];
        }
        return clay;
      }
      if (nz > 0.5) return clay;
      const ang = Math.atan2(y, x);
      // Crisp glossy white specular streak along front-left cheek
      if (ang > 1.72 && ang < 1.98 && z > 7.0 && z < 23.0) return [mug[4], mug[4], mug[5], mug[5], mug[5]];
      // Charming subtle stoneware speckles
      if (((Math.round(x * 3) * 11 + Math.round(z * 5) * 17) % 47) === 0) return [mug[0], mug[0], mug[1], mug[1], mug[2]];
      return mug;
    });

    // 3. Thick curved yellow ceramic mug handle on right-front (+x, -y)
    S.chain(handlePts, 2.65, mug);

    // 4. Floating translucent honey-glazed lemon wheel slice bobbing on top!
    S.cyl(-2.6, 1.2, 24.3 + bob, 25.4 + bob, 6.8, 6.8, lemonRind, (x, y, _z, _i, nz) => {
      if (nz < 0.5) return lemonRind;
      const dx = x + 2.6, dy = y - 1.2, d = Math.hypot(dx, dy);
      if (d > 5.7) return lemonRind;
      if (d > 4.9 || d < 1.2) return pith;
      const spoke = Math.abs(Math.sin((Math.atan2(dy, dx) + rot) * 3));
      return spoke > 0.24 ? lemonRind : pith;
    });

    // 5. Small sliced pale ginger piece floating cozy beside the lemon
    S.ell(6.2, -2.5, 24.8 - bob * 0.5, 3.6, 2.6, 1.0, ginger);

    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1.5, ry = p.r * 1.24 + 1.5;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) r = p.pat(hlx, hly, hlz, hin, hnz);
          dep[idx] = dv; oid[idx] = p.id;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }

    // Curling cozy warm white steam ribbons spiraling gracefully above the mug!
    for (let k = 0; k < 2; k++) {
      const s0 = scr(-4.0 + k * 9.5, 2.0 - k * 4.0, 29.0);
      for (let s = 0; s < 17; s++) {
        const q = s / 16;
        if ((s - Math.floor(t / 2) + k * 5 + N) % 10 >= 6) continue;
        const sx = Math.round(s0[0] + Math.sin(q * Math.PI * 2.3 - ph + k * 2.0) * 2.3);
        const sy = Math.round(s0[1] - s * 1.15);
        mist.push([sx, sy, q < 0.45 ? STEAM_HI : STEAM_MID]);
        if (s < 12) mist.push([sx + 1, sy, STEAM_MID]);
      }
    }
    for (const [mx, my] of mist) {
      if (mx < 3 || my < 3 || mx >= size - 3 || my >= size - 3) continue;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = mx + ox, yy = my + oy;
        if (!buf[yy * size + xx]) put(xx, yy, STEAM_OUT);
      }
    }
    for (const [mx, my, mc] of mist) {
      if (mx >= 3 && my >= 3 && mx < size - 3 && my < size - 3) put(mx, my, mc);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_ginger_lemon_mug_iso;
}
]);
