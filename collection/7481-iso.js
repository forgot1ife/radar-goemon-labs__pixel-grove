window.pixelBatch("7481-iso",[
function(){
const ui_web_before_after_slider_iso = (() => {
  // 前後比較スライダーUI（角丸枠・左淡灰／右青空風景・丸つまみ往復）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [36, 40, 62], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#202436");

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
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const frameCol = ramp("#dde4f0", 0.38), frameBase = ramp("#8d99b0", 0.45);
  const knobW = ramp("#ffffff", 0.25), barW = flat("#f6faff"), arrowL = flat("#3b78bd"), arrowR = flat("#1e82eb");
  // Muted pale gray BEFORE palette
  const gSkyA = flat("#d4dae3"), gSkyB = flat("#e6eaf0"), gCloud = flat("#f3f5f8"), gSun = flat("#e8edf2");
  const gMtn = flat("#c3cad5"), gHillA = flat("#b5bdcb"), gHillB = flat("#9aa3b2");
  // Vivid azure AFTER palette
  const bSkyA = flat("#2d7ee0"), bSkyB = flat("#66b8fa"), bSkyC = flat("#a8dcff"), bCloud = flat("#ffffff"), bSun = flat("#ffd84d");
  const bMtn = flat("#4a7ab8"), bHillA = flat("#5ac86e"), bHillB = flat("#2f8f47");

  function scene(x, y, after) {
    const c1 = Math.hypot((x + 10) / 5.5, (y + 6) / 2.8) <= 1;
    const c2 = Math.hypot((x - 9) / 5.0, (y + 7) / 2.5) <= 1;
    const sunD = Math.hypot(x - 10, y + 5.5);
    const mtn = 5.5 - Math.max(0, 10 - Math.abs(x - 1) * 0.9);
    const hA = 6.2 + Math.sin(x * 0.18 + 0.5) * 2.2;
    const hB = 9.5 + Math.sin(x * 0.14 + 2.2) * 2.0;
    if (y >= hB) return after ? bHillB : gHillB;
    if (y >= hA) return after ? bHillA : gHillA;
    if (y >= mtn) return after ? bMtn : gMtn;
    if (sunD < 3.4) return after ? bSun : gSun;
    if (c1 || c2) return after ? bCloud : gCloud;
    if (!after) return y < 0 ? gSkyA : gSkyB;
    return y < -5 ? bSkyA : y < 2 ? bSkyB : bSkyC;
  }

  const BW = 20.5, BH = 16.5, CC = 4.0;
  const cardPts = [[-BW + CC, -BH], [BW - CC, -BH], [BW, -BH + CC], [BW, BH - CC], [BW - CC, BH], [-BW + CC, BH], [-BW, BH - CC], [-BW, -BH + CC]];

  function build(f) {
    const splitX = Math.sin((f / N) * Math.PI * 2) * 10.5;
    // Tilt card TOWARD viewer ray (+1,+1,+1) so scenic before/after comparison shines clearly!
    S.rot(mul(Ry(0.42), Rx(-0.42)), [0, 0, 0]);
    // 1. Thick sleek rounded-square silver UI frame card (single merged primitive for speed!)
    S.vpr(-3.6, 2.6, cardPts, frameCol, (x, y, z, nz) => {
      if (nz > 0.5 && Math.abs(x) < 17.5 && Math.abs(y) < 13.5) {
        return scene(x, y, x > splitX);
      }
      return z < -0.4 ? frameBase : frameCol;
    });

    // 2. Raised white vertical slider divider bar gliding smoothly left & right
    S.line_(() => {
      S.box(splitX, 0, 3.2, 0.9, 14.5, 0.8, barW);
      // 3. Chunky round white slider knob cylinder with crisp opposing blue arrow chevrons
      S.cyl(splitX, 0, 2.4, 5.4, 4.9, 4.6, knobW, (x, y, z, nz) => {
        if (nz > 0.5) {
          const lx = x - splitX, ay = Math.abs(y);
          // Crisp left chevron (<)
          if (lx >= -3.4 && lx <= -1.2 && Math.abs(ay - (lx + 3.2)) < 0.72) return arrowL;
          // Crisp right chevron (>)
          if (lx >= 1.2 && lx <= 3.4 && Math.abs(ay - (3.2 - lx)) < 0.72) return arrowR;
        }
        return knobW;
      });
    });
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_web_before_after_slider_iso;
},
function(){
const elephant_trunk_curl_iso = (() => {
  // くるんと巻くゾウの長い鼻（深い皺・牙の付け根・器用に開く二つの指状突起）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 44, K = 0.95;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 30, 50], L = [235, 232, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251e2c");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.0));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function render(f) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const grey = ramp("#9692a8", 0.52), greyDark = ramp("#66627a", 0.52), greyHi = ramp("#b8b4c9", 0.45);
  const ivory = ramp("#f2e4c8", 0.42), pinkTip = ramp("#9c6274", 0.45);
  const eyePal = { K: hx("#251e2c"), W: hx("#fffef8") };
  const EYE = [".KK.", "KWKK", ".KK."];

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const curl = 0.5 + 0.5 * Math.cos(ph); // 1 curled up .. 0 uncurled forward-down
    const open = 1.0 - curl;

    // 1. Sculpted grey elephant brow/cheek muzzle anchor on upper-left
    S.grp(() => {
      S.ell(-14.0, -4.0, 14.0, 8.8, 7.6, 8.8, grey);
      S.ell(-12.5, -5.0, 20.0, 7.2, 6.2, 5.2, greyHi);
    });
    S.stamp([-13.8, 3.6, 17.5], EYE, eyePal, 12);

    // 2. Curved muscular grey trunk spiraling in 3D space with deep wrinkle ridge segments!
    const segs = 22;
    let cx = -11.0, cy = -1.0, cz = 11.5;
    let ang = -1.02 + curl * 0.14; // slopes downward-right smoothly in (X, Z)
    S.grp(() => {
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const r = 7.4 * (1 - t * 0.54);
        const crease = i >= 2 && i <= segs - 2 && i % 3 === 0;
        const ridge = i >= 2 && i <= segs - 2 && (i + 1) % 3 === 0;
        S.ell(cx, cy, cz, r, r * 0.94, r, crease ? greyDark : ridge ? greyHi : grey);
        if (i < segs) {
          const step = 2.05 - curl * 0.18;
          const bend = (0.04 + curl * 0.185) * Math.pow(t, 0.95) + curl * 0.15 * Math.pow(t, 2.1);
          ang += bend;
          cx += Math.cos(ang) * step;
          cz += Math.sin(ang) * step;
          cy += 0.25;
        }
      }
    });

    // Two dexterous opposing finger-like lobes around dusty-pink nostril tip!
    const spread = 0.44 + open * 0.56;
    const f1 = ang + spread, f2 = ang - spread;
    S.line_(() => {
      S.ell(cx + Math.cos(ang) * 1.4, cy, cz + Math.sin(ang) * 1.4, 1.9, 1.9, 1.7, pinkTip);
      S.chain([[cx, cy, cz], [cx + Math.cos(f1) * 5.8, cy + 0.5, cz + Math.sin(f1) * 5.8]], 1.9, 0.9, greyHi);
      S.chain([[cx, cy, cz], [cx + Math.cos(f2) * 4.4, cy - 0.4, cz + Math.sin(f2) * 4.4]], 1.7, 0.82, greyDark);
    });

    // 3. Gleaming curved IVORY TUSK emerging prominently forward from cheek/trunk base
    S.line_(() => {
      S.chain([[-12.0, 5.2, 10.6], [-4.8, 8.8, 6.2], [2.4, 10.6, 5.6]], 3.2, 1.0, ivory);
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return elephant_trunk_curl_iso;
},
function(){
const apothecaries_pill_roller_iso = (() => {
  // 木製丸薬板（深い真鍮溝・ころころ往復する白い丸薬・木製ローラー板）12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 20, 26], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#26161d"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 6) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t], c]); } }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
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
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(f) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const wood = ramp("#b46532", 0.52), woodGrain = ramp("#934c24", 0.52);
  const brass = ramp("#d9a234", 0.45), brassHi = ramp("#ffe47a", 0.3), brassDark = ramp("#6b4512", 0.52);
  const pill = ramp("#eef2f8", 0.3), spCol = hx("#fff6cc");

  function build(f) {
    const roll = Math.sin((f / N) * Math.PI * 2);
    const pillY = 1.6 + roll * 5.8;

    // 1. Warm mahogany wooden base block with wood grain, brass brackets & inlaid side strip
    S.grp(() => {
      S.box(0, 0, -2.0, 21.0, 14.5, 4.2, wood, (x, y, z, nx, ny, nz) => {
        if (Math.abs(x) > 18.8 && z < 1.8 && Math.abs(y) > 12.2) return brass;
        if (Math.abs(ny) > 0.5 && Math.abs(z + 2.0) < 0.7 && Math.abs(x) < 16.5) return brassHi;
        return Math.sin(x * 0.28 + y * 0.75) > 0.25 ? woodGrain : wood;
      });
      // Corner pegs
      for (const [px0, py0] of [[-18.8, -12.4], [18.8, -12.4], [-18.8, 12.4], [18.8, 12.4]]) {
        S.ell(px0, py0, 2.3, 0.9, 0.9, 0.6, brassHi);
      }
    });

    // 2. Inset fluted antique brass pill-forming plate (6 wide crisp grooves!)
    S.box(0, 1.5, 2.6, 17.5, 10.6, 0.9, brassDark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const u = (x + 17.5) / 35.0;
        const slot = (u * 6) % 1;
        if (slot < 0.14 || slot > 0.86) return brassHi;
        if (slot < 0.3 || slot > 0.7) return brass;
        return brassDark;
      }
      return brass;
    });
    // Raised thin dividing ridge ribs between the 6 grooves
    for (let i = 0; i <= 6; i++) {
      const rx = -17.5 + i * (35.0 / 6);
      S.box(rx, 1.5, 3.65, 0.42, 10.6, 0.55, brassHi);
    }

    // 3. Six plump white apothecary pills rolling cleanly back-and-forth in unison!
    const sq = 1.0 - Math.abs(Math.cos((f / N) * Math.PI * 2)) * 0.1;
    for (let i = 0; i < 6; i++) {
      const cx = -17.5 + (i + 0.5) * (35.0 / 6);
      S.ell(cx, pillY, 5.2, 2.15, 2.15 * sq, 2.05, pill);
    }

    // 4. Companion handheld wooden-and-brass roller paddle hovering along the back rim
    const padY = -10.5 + roll * 1.4;
    S.line_(() => {
      S.grp(() => {
        S.box(0, padY, 6.2, 19.2, 3.0, 2.1, wood, (x, y, z) => (z < 4.7 ? brassHi : wood));
        S.ell(-20.8, padY, 6.2, 2.2, 1.8, 1.8, woodGrain);
        S.ell(20.8, padY, 6.2, 2.2, 1.8, 1.8, woodGrain);
      });
    });

    S.tw(f, 0, [-17.5 + 1.5 * (35 / 6), pillY, 7.6], spCol);
    S.tw(f, 18, [-17.5 + 4.5 * (35 / 6), pillY, 7.6], spCol);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return apothecaries_pill_roller_iso;
},
function(){
const tarot_spread_cloth_iso = (() => {
  // 紫のベルベット布に扇状に並ぶ三枚のタロット占い札（中央が返って黄金の太陽紋様が輝く）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 12, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b1026"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
        const c = k === r ? q[3] : hx("#fff9d4");
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const velvet = ramp("#5b2c92", 0.52), velvetHi = ramp("#793fb8", 0.42);
  const gold = ramp("#f0c850", 0.35), goldD = ramp("#9a6216", 0.5);
  const navy = flat("#151d47"), navyMid = flat("#212e6b"), starG = flat("#ffd966"), starW = flat("#fff8d4");
  const parch = flat("#f7ebd0"), parchD = flat("#e3cfa3"), sunA = flat("#ffbe2e"), sunB = flat("#fff7b8");
  const spGold = hx("#ffd85e");
  const TILT = mul(Ry(0.24), Rx(-0.24));

  function cardBackPat(x, y, z, nz) {
    if (nz < 0.5) return gold;
    const ax = Math.abs(x) / 6.2, ay = Math.abs(y) / 10.6;
    if (ax > 0.85 || ay > 0.9) return gold;
    if (ax > 0.72 || ay > 0.8) return velvet;
    const ux = Math.abs(x), uy = Math.abs(y);
    if ((ux < 0.75 && uy < 3.4) || (uy < 0.75 && ux < 3.4) || (ux < 1.6 && uy < 1.6)) return ux < 0.8 && uy < 0.8 ? starW : starG;
    if (ax > 0.42 && ax < 0.6 && ay > 0.55 && ay < 0.68) return starG;
    return (Math.abs(y) < 5 && Math.abs(x) < 4) ? navyMid : navy;
  }

  function cardSunPat(f) {
    return (x, y, z, nz) => {
      if (nz > 0.5) {
        const ax = Math.abs(x) / 6.6, ay = Math.abs(y) / 11.2;
        if (ax > 0.86 || ay > 0.91) return gold;
        if (ax > 0.76 || ay > 0.82) return goldD;
        const r = Math.hypot(x, y + 1.0);
        const a = Math.atan2(y + 1.0, x);
        const ray = Math.cos(a * 8 + (f / N) * Math.PI * 2);
        if (r <= 3.6) return r < 1.8 ? sunB : sunA;
        if (r <= 6.2 + ray * 1.1 && ray > 0.25) return starG;
        if (y > 6.5 && y < 8.0 && (Math.abs(x) < 1.0 || Math.abs(Math.abs(x) - 3.2) < 0.8)) return goldD;
        return r < 7.8 ? parch : parchD;
      }
      if (nz < -0.5) {
        return cardBackPat(x, y, z, 1);
      }
      return gold;
    };
  }

  function matVec(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function build(f) {
    const flip = (f / N) * Math.PI * 2; // 0 = front sun facing viewer, PI = flipped to star back!
    const lift = Math.max(0, Math.cos(flip)) * 2.2 + Math.abs(Math.sin(flip)) * 6.5;

    S.rot(TILT, [0, 0, 0]);
    // 1. Deep purple velvet spread cloth with double gold border & 4 corner tassels
    S.grp(() => {
      S.box(0, 0, -1.6, 20.8, 17.6, 1.5, velvet, (x, y, z, nz) => {
        if (nz > 0.5) {
          const d = Math.min(20.8 - Math.abs(x), 17.6 - Math.abs(y));
          if (d < 1.3) return gold;
          if (d < 2.2) return goldD;
          if (d > 3.1 && d < 4.0) return gold;
          return Math.sin(x * 0.2 + y * 0.16) > 0.28 ? velvetHi : velvet;
        }
        return z > -0.6 ? gold : velvet;
      });
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        S.ell(sx * 20.8, sy * 17.6, -2.5, 1.5, 1.5, 2.2, gold);
      }
    });

    // 2. Left & Right fanned tarot cards placed cleanly ON the tilted velvet surface!
    for (const [cx, cy, ang] of [[-12.2, 1.2, -0.32], [12.2, 1.2, 0.32]]) {
      curM = mul(TILT, Rz(ang));
      curT = matVec(TILT, [cx, cy, 0.65]);
      S.line_(() => {
        S.box(0, 0, 0, 5.8, 10.2, 0.55, gold, cardBackPat);
      });
      S.end();
    }

    // 3. Center tarot card flipping smoothly in true 3D above the velvet center!
    curM = mul(TILT, Ry(flip));
    curT = matVec(TILT, [0, -0.5, 1.5 + lift]);
    S.line_(() => {
      S.box(0, 0, 0, 6.2, 10.8, 0.62, gold, cardSunPat(f));
    });
    S.end();

    if (Math.cos(flip) > 0.35 && (f % 12) < 6) {
      S.rot(TILT, [0, 0, 0]);
      S.star([f < 24 ? -8.5 : 8.5, -10.5, 7.5], [0, 1, 2, 2, 1, 0][f % 12], spGold);
      S.end();
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tarot_spread_cloth_iso;
},
function(){
const smart_thermostat_dial_iso = (() => {
  // 壁掛けスマート温調ダイヤル（銀色リング・黒画面・青から橙へ色づき脈打つ温度環）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 30, 48], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flatC(c) { const p = pack(c); return [p, p, p, p, p]; }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1e2030");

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
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add({ c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
    const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
    const D = B * B - A * C;
    if (D < 0 || A < 1e-9) return false;
    const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
    let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
    if (za > zb) { const w = za; za = zb; zb = w; }
    const lo = sa > za ? sa : za;
    let s;
    if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
    else {
      if (sb < lo) return false;
      s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
      hnx = x / l; hny = y / l; hnz = -kk * r / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(f) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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

  const metal = ramp("#c2ccd9", 0.45), metalDark = ramp("#4b5368", 0.52);
  const oled = flat("#0d101b"), oledSheen = flat("#1e2538"), tickOff = flat("#1d2233"), white = flat("#ffffff");
  const COOL_D = [26, 98, 178], COOL_M = [56, 184, 255], COOL_H = [184, 240, 255];
  const WARM_D = [194, 62, 24], WARM_M = [255, 134, 42], WARM_H = [255, 232, 148];
  // Tilt dial TOWARD viewer ray (+1,+1,+1) so brushed silver ring & glowing LED OLED display clearly!
  const TILT = mul(Ry(0.42), Rx(-0.42));

  function build(f) {
    const warmth = 0.5 - 0.5 * Math.cos((f / N) * Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 6);
    const rD = flatC(mix(COOL_D, WARM_D, warmth));
    const rM = flatC(mix(COOL_M, WARM_M, warmth));
    const rH = flatC(mix(COOL_H, WARM_H, warmth));
    const rimB = flatC(mix([92, 152, 206], [218, 132, 86], warmth));

    const startAng = 2.35;
    const sweepMax = 3.6 + warmth * 1.15;
    const tipAng = startAng + sweepMax;
    const tx = Math.cos(tipAng) * 14.0, ty = Math.sin(tipAng) * 14.0;

    S.rot(TILT, [0, 0, 0]);
    S.grp(() => {
      // Knurled dark metallic base wall mount puck
      S.cyl(0, 0, -5.8, -0.5, 22.0, 22.2, metalDark, (x, y, z, nz) => {
        if (nz > 0.5) return metalDark;
        const a = Math.atan2(y, x);
        return (Math.floor((a + 4) * 14) & 1) ? metalDark : metal;
      });
      // Outer brushed stainless-silver aluminum dial ring + recessed glossy black OLED screen
      S.cyl(0, 0, -0.5, 3.6, 22.4, 21.8, metal, (x, y, z, nz) => {
        if (nz < 0.5) return metal;
        const r = Math.hypot(x, y);
        if (r >= 17.6) return r < 18.6 ? rimB : metal;
        // Tip glowing LED indicator knob
        const dTip = Math.hypot(x - tx, y - ty);
        if (dTip < 2.2) return dTip < 1.1 ? white : rH;
        // Segmented glowing LED temperature ring track (bold & luminous!)
        if (r >= 11.4 && r <= 16.4) {
          let rel = Math.atan2(y, x) - startAng;
          while (rel < 0) rel += Math.PI * 2;
          while (rel >= Math.PI * 2) rel -= Math.PI * 2;
          if (rel <= 4.72) {
            if (Math.floor(rel * 10) !== Math.floor((rel + 0.022) * 10)) return oled;
            if (rel <= sweepMax) {
              const tPos = rel / sweepMax;
              if (r < 12.2 || r > 15.6) return rD;
              if (tPos > 0.84 || (pulse > 0.55 && r > 13.4 && r < 14.6)) return rH;
              return rM;
            }
            return tickOff;
          }
        }
        // Center pulsing ambient ring + minimalist snowflake / flame droplet icon (NO text!)
        if (r >= 5.2 && r <= 6.2) return pulse > 0.4 ? rD : tickOff;
        if (warmth < 0.48) {
          if ((Math.abs(x) < 0.8 && Math.abs(y) < 4.0) || (Math.abs(y) < 0.8 && Math.abs(x) < 4.0) || (Math.abs(Math.abs(x) - Math.abs(y)) < 0.7 && Math.abs(x) < 3.0)) {
            return r < 1.0 ? white : rM;
          }
        } else {
          const hw = y < -1 ? (y + 4.4) * 0.7 : y < 1.8 ? 3.0 : (4.2 - y) * 1.1;
          if (y >= -4.2 && y <= 3.8 && Math.abs(x) <= hw) return Math.hypot(x, y - 0.8) < 1.5 ? white : rM;
        }
        // Curved sapphire-glass diagonal sheen on black OLED
        if (r < 16.5 && x + y * 1.1 < -5 && x + y * 1.1 > -13 && y < 4) return oledSheen;
        return oled;
      });
    });
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return smart_thermostat_dial_iso;
},
function(){
const charcoal_stick_box_iso = (() => {
  // 木炭棒の紙箱　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 48], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], dots = [], curM = null, curT = null;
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
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  // y軸に沿う水平円柱（炭棒用）
  function hcylY(cx, y0, y1, cz, r, mat, pat) {
    add(4, { c: [cx, (y0 + y1) / 2, cz], q: [cx, y0, y1, cz, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
  }
  function polyPrism(pts, z0, z1, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl, c, r, mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[3], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[1] - oy) / dy, yb = (q[2] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) {
        if (yb < lo) return false;
        s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, z = uz + s * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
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

  function hash(a, b) { return ((Math.round(a * 3) * 73 + Math.round(b * 3) * 139) ^ Math.round(a * b * 11)) & 15; }
  function ease(t) { return t * t * (3 - 2 * t); }

  const kraft = ramp("#c9ae82", 0.48);
  const kraftIn = ramp("#6b553d", 0.5);
  const kraftRim = ramp("#e8d5b0", 0.25);
  const label = ramp("#f5ecda", 0.22);
  const stripe = flat("#59422e");
  const stripeL = flat("#ded0b4");
  const charM = ramp("#3a3445", 0.62);
  const charHi = ramp("#625a72", 0.42);
  const charKnot = ramp("#201c28", 0.55);
  const dust0 = hx("#1e1a26"), dust1 = hx("#383242"), dust2 = hx("#5c5468");

  const paperPat = (x, y, z) => {
    const h = hash(x + z, y - z);
    if (h === 0) return [kraft[0], kraft[0], kraft[1], kraft[2], kraft[3]];
    if (h === 15) return [kraft[1], kraft[2], kraft[3], kraft[4], kraft[4]];
    return kraft;
  };
  const floorPat = (x, y) => {
    // Corrugated grooves along y for 5 sticks
    const g = ((x + 15) % 6);
    if (Math.abs(g - 3) < 0.7 && Math.abs(x) < 13) return [kraftIn[0], kraftIn[0], kraftIn[0], kraftIn[1], kraftIn[1]];
    return hash(x, y) === 1 ? [kraftIn[0], kraftIn[0], kraftIn[1], kraftIn[1], kraftIn[2]] : kraftIn;
  };
  const frontWallPat = (x, y, z) => {
    if (z < 2.2 && z > 1.2 && Math.abs(x) > 4.5 && Math.abs(x) < 13) return stripe;
    if (z <= 1.2 && z > 0.5 && Math.abs(x) > 4.5 && Math.abs(x) < 13) return stripeL;
    if (z > 6.5) return kraftRim;
    return paperPat(x, y, z);
  };
  const lidPat = (x, y, z) => {
    if (z > 9.4 && Math.abs(x) < 10.5 && y > -8.6 && y < 3.4) {
      // Geometric blank cream label with subtle rules (zero text!)
      if (Math.abs(x) > 9.3 || y < -7.5 || y > 2.3) return stripe;
      if (y > -4.0 && y < -3.0 && Math.abs(x) < 6.5) return [stripe[0], kraft[1], kraft[1], kraft[1], kraft[1]];
      if (y > -1.2 && y < -0.3 && Math.abs(x) < 4.2) return kraft;
      return label;
    }
    return paperPat(x, y, z);
  };

  function stick(idx, slide, seed) {
    const cx = -10.8 + idx * 5.4;
    const y0 = -12.5 + (idx === 2 ? -0.5 : (idx % 2) * 0.8) + slide;
    const y1 = 13.5 + (idx === 2 ? 1.8 : ((idx + 1) % 2) * 0.6) + slide;
    const r = idx === 2 ? 1.95 : 1.72;
    const cz = 4.6;
    const pat = (x, y, z) => {
      if (Math.abs(y - y1) < 0.6) return charKnot;
      if (hash(x * 1.4, y * 1.1) === 0) return charKnot;
      if (idx === 2 && z > cz + 1.1 && Math.abs(x - cx) < 0.9) return charHi;
      return charM;
    };
    grp(() => {
      hcylY(cx, y0, y1, cz, r, charM, pat);
      // Natural woody knots on each slender charcoal stick
      const ky1 = y0 + (y1 - y0) * (0.28 + (seed % 3) * 0.05);
      const ky2 = y0 + (y1 - y0) * (0.68 - (seed % 2) * 0.06);
      ell(cx + (seed % 2 ? 0.35 : -0.35), ky1, cz + 0.35, r * 1.18, 1.8, r * 1.12, charKnot);
      ell(cx - (seed % 2 ? 0.25 : -0.3), ky2, cz + 0.25, r * 1.12, 1.6, r * 1.08, charM);
      // Snapped subtle tip cone facet
      ell(cx, y1, cz, r * 0.92, 0.8, r * 0.88, charKnot);
    }, true);
  }

  function build(t) {
    let sNorm = 0;
    if (t >= 6 && t < 20) sNorm = ease((t - 6) / 14);
    else if (t >= 20 && t < 30) sNorm = 1;
    else if (t >= 30 && t < 44) sNorm = 1 - ease((t - 30) / 14);
    const slide = sNorm * 11.2;
    const lidAng = 0.88 + sNorm * 0.14; // Open lid angled cleanly backward

    // 1. Cardboard tray floor & outer/inner walls
    grp(() => {
      // Bottom floor slab
      box(0, 0, 1.1, 15.2, 15.6, 1.1, kraft, (x, y, z) => z > 1.8 ? floorPat(x, y) : paperPat(x, y, z));
      // Back wall
      box(0, -14.7, 4.6, 15.2, 1.0, 3.6, kraft, paperPat);
      // Left inner/outer wall
      box(-14.2, 0, 4.6, 1.0, 15.6, 3.6, kraft, (x, y, z) => x < -14.8 ? paperPat(x, y, z) : (z > 7.4 ? kraftRim : kraftIn));
      // Right outer wall
      box(14.2, 0, 4.6, 1.0, 15.6, 3.6, kraft, (x, y, z) => x > 14.8 ? paperPat(x, y, z) : (z > 7.4 ? kraftRim : kraftIn));
      // Front wall split with thumb notch cutout so hero center stick glides cleanly over!
      box(-9.2, 14.7, 4.4, 6.0, 1.0, 3.3, kraft, frontWallPat);
      box(9.2, 14.7, 4.4, 6.0, 1.0, 3.3, kraft, frontWallPat);
      box(0, 14.7, 2.5, 3.4, 1.0, 1.1, kraftIn);
    });

    // 2. Five slender knotted black charcoal sticks inside tray
    stick(0, 0, 1);
    stick(1, 0, 2);
    stick(3, 0, 4);
    stick(4, 0, 5);
    stick(2, slide, 3);

    // 3. Hinged upper cream-kraft lid tilted slightly open toward back-right
    rot(Rx(lidAng), [0, -14.8, 8.1]);
    grp(() => {
      box(0, -14.8 + 12.2, 8.9, 15.8, 12.2, 0.85, kraft, (x, y, z) => {
        if (z > 9.4) return lidPat(x, y, z);
        return paperPat(x, y, z);
      });
      // Slight side tuck flaps descending on left/right of lid
      polyPrism([[14.6, -14.8], [15.8, -14.8], [15.8, -1.5], [14.6, -1.5]], 5.5, 8.6, kraft, paperPat);
      polyPrism([[-15.8, -14.8], [-14.6, -14.8], [-14.6, -1.5], [-15.8, -1.5]], 5.5, 8.6, kraft, paperPat);
    }, true);
    end();

    // 4. Tiny resting charcoal dust grains inside front lip & drifting motes
    const speck = [[-3.5, 13.0, 2.6], [2.8, 12.6, 2.6], [-1.2, 13.5, 3.7], [1.4, 13.8, 3.7]];
    for (let i = 0; i < speck.length; i++) {
      const s = scr(speck[i][0], speck[i][1], speck[i][2]);
      dots.push([s[0], s[1], i % 2 ? dust0 : dust1]);
    }
    if (sNorm > 0.1) {
      const ph = (t % 24) / 24;
      const tip = scr(0, 15.4 + slide, 4.6);
      const motes = [[-5, -2, 0], [-8, 3, 0.2], [4, 2, 0.42], [-2, 6, 0.6], [-7, -4, 0.78], [5, -1, 0.15]];
      for (const [mx, my, o] of motes) {
        const u = (ph + o) % 1;
        if (u > 0.76) continue;
        const dx = Math.round(tip[0] + mx * (0.4 + u * 0.85) - u * 3);
        const dy = Math.round(tip[1] + my * (0.35 + u * 0.7) + u * 3.5);
        dots.push([dx, dy, u < 0.28 ? dust0 : (u < 0.54 ? dust1 : dust2)]);
      }
    }
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
    for (const d of dots) {
      if (d[0] >= 2 && d[1] >= 2 && d[0] < size - 2 && d[1] < size - 2) buf[d[1] * size + d[0]] = d[2];
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return charcoal_stick_box_iso;
},
function(){
const library_step_chair_iso = (() => {
  // 脚立になる図書椅子　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [48, 22, 34], L = [255, 244, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#261722"), WHITE = hx("#ffffff"), GOLD = hx("#f7d863");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const pts = [];
    for (const sx of [-a, a]) for (const sy of [-b, b]) for (const sz of [-c, c]) pts.push([cx + sx, cy + sy, cz + sz]);
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r, 0], r: Math.hypot(r, (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function tw(f, at, p) {
    const d = f - at;
    if (d >= 0 && d < 8) {
      const s = scr(p[0], p[1], p[2]);
      sparks.push([s[0], s[1], [0, 1, 2, 3, 3, 2, 1, 0][d]]);
    }
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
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
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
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

  function ease(t) { return t * t * (3 - 2 * t); }

  const oak = ramp("#ba7538", 0.55);
  const oakD = ramp("#8f5324", 0.55);
  const oakL = ramp("#d69650", 0.48);
  const brass = ramp("#d4a434", 0.48);
  const peg = ramp("#3d2212", 0.4);

  const grain = (mat, alongZ) => (x, y, z) => {
    const g = alongZ ? (Math.round(x * 2.2 + y * 1.6) & 5) : (Math.round(y * 2.2 + x * 0.6 + z * 0.5) & 5);
    if (g === 0) return [mat[0], mat[0], mat[1], mat[2], mat[3]];
    if (g === 5) return [mat[1], mat[2], mat[3], mat[4], mat[4]];
    return mat;
  };

  function build(t) {
    let open = 0;
    if (t >= 4 && t < 20) open = ease((t - 4) / 16);
    else if (t >= 20 && t < 30) open = 1;
    else if (t >= 30 && t < 46) open = 1 - ease((t - 30) / 16);
    const tilt = open * 0.46; // 前へ傾けて3段のステップ構造を見せる

    // 1. Fixed front chair base (+y が手前左向き)
    grp(() => {
      // Front-left & front-right stout oak legs
      box(-10.5, 9.5, 9.5, 1.8, 1.8, 9.5, oak, grain(oak, true));
      box(10.5, 9.5, 9.5, 1.8, 1.8, 9.5, oak, grain(oak, true));
      // Lower rear fixed legs
      box(-10.5, -6.5, 9.5, 1.8, 1.8, 9.5, oakD, grain(oakD, true));
      box(10.5, -6.5, 9.5, 1.8, 1.8, 9.5, oakD, grain(oakD, true));
      // Horizontal stretchers
      box(0, 9.5, 5.2, 9.6, 1.2, 1.2, oakD, grain(oakD, false));
      box(-10.5, 1.5, 5.2, 1.2, 7.6, 1.2, oakD, grain(oakD, false));
      box(10.5, 1.5, 5.2, 1.2, 7.6, 1.2, oakD, grain(oakD, false));
      // Fixed seat plank front half
      box(0, 2.0, 19.6, 12.8, 10.6, 1.4, oakL, grain(oakL, false));
    });

    // 2. Central brass folding hinges on both left & right sides
    grp(() => {
      for (const sx of [-12.6, 12.6]) {
        box(sx, -1.2, 19.8, 0.9, 2.2, 2.2, brass);
        ell(sx + (sx > 0 ? 0.8 : -0.8), -1.2, 19.8, 0.8, 0.8, 0.8, peg);
      }
    }, true);

    // 3. Three hidden oak steps revealing as backrest tilts forward!
    const stepShift = open * 4.5;
    rot(Rx(tilt * 0.28), [0, -1.2, 19.8], [0, -stepShift * 0.5, 0]);
    grp(() => {
      // Rear ladder side stiles peeking under backrest
      box(-9.2, -9.2, 16.0, 1.2, 1.5, 15.8, oakD, grain(oakD, true));
      box(9.2, -9.2, 16.0, 1.2, 1.5, 15.8, oakD, grain(oakD, true));
      // Three distinct step treads clearly visible!
      const s = [[7.5, -1.5 - stepShift * 0.2], [15.5, -5.2 - stepShift * 0.45], [23.8, -9.0 - stepShift * 0.7]];
      for (const [sz, sy] of s) {
        box(0, sy, sz, 9.8, 3.6, 1.15, oakL, grain(oakL, false));
        // Mortise dowel pegs
        ell(-8.8, sy + 2.8, sz + 0.2, 0.65, 0.65, 0.65, peg);
        ell(8.8, sy + 2.8, sz + 0.2, 0.65, 0.65, 0.65, peg);
      }
    }, true);
    end();

    // 4. Tall hinged slatted oak backrest tilting forward around brass hinge!
    rot(Rx(tilt), [0, -1.2, 19.8]);
    grp(() => {
      // Left & right tall stiles
      box(-10.5, -9.2, 31.5, 1.8, 1.8, 13.5, oak, grain(oak, true));
      box(10.5, -9.2, 31.5, 1.8, 1.8, 13.5, oak, grain(oak, true));
      // Lower & curved upper crest rails
      box(0, -9.2, 23.0, 10.6, 1.3, 1.6, oak, grain(oak, false));
      box(0, -9.2, 43.2, 12.2, 1.7, 2.2, oakL, grain(oakL, false));
      // Three tidy vertical backrest slats
      for (const sx of [-5.2, 0, 5.2]) {
        box(sx, -9.2, 33.0, 1.15, 0.9, 9.2, oakL, grain(oakL, true));
      }
      // Dowel pegs on crest rail
      cyl(-9.6, -9.2, 44.5, 45.6, 0.75, peg);
      cyl(9.6, -9.2, 44.5, 45.6, 0.75, peg);
    }, true);
    end();

    // 5. Crisp gold twinkle when open showing the 3 steps
    tw(t, 18, [0, -12.0, 26.0]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      const M = p.M;
      if (p.pts) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        const t = p.t;
        for (const q of p.pts) {
          let wx = q[0], wy = q[1], wz = q[2];
          if (M) { wx = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; wy = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; wz = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
          const sx = OX + K * (wx - wy), sy = OY + K * ((wx + wy) * 0.5 - wz);
          if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy;
        }
        xa = Math.max(2, Math.floor(a - 1)); xb = Math.min(size - 3, Math.ceil(b + 1));
        ya = Math.max(2, Math.floor(c - 1)); yb = Math.min(size - 3, Math.ceil(d + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
    for (const q of sparks) {
      const r = q[2];
      if (r <= 0) continue;
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? GOLD : WHITE;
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
return library_step_chair_iso;
},
function(){
const film_splicer_cutter_iso = (() => {
  // 映画フィルムのスプライサー　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 28, 52], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231826"), WHITE = hx("#ffffff"), GOLD = hx("#ebd062");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const pts = [];
    for (const sx of [-a, a]) for (const sy of [-b, b]) for (const sz of [-c, c]) pts.push([cx + sx, cy + sy, cz + sz]);
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r, 0], r: Math.hypot(r, (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = ybVal(zb); hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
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
  function ybVal(v) { return v; }
  function ease(t) { return t * t * (3 - 2 * t); }

  const steel = ramp("#8b9ab2", 0.55);
  const steelD = ramp("#59667d", 0.55);
  const steelL = ramp("#c2cfdf", 0.35);
  const rubber = ramp("#32293b", 0.5);
  const brass = ramp("#c49328", 0.48);
  const red = ramp("#d43a44", 0.52);
  const film = ramp("#854524", 0.52);
  const amber = ramp("#d99a5b", 0.32);
  const filmDark = ramp("#4a2413", 0.5);
  const flash = flat("#f2e4bd");

  const basePat = (x, y, z) => {
    // Engraved ticks along front wall
    if (y > 9.4 && z > 3.2 && z < 6.0 && (Math.round(x + 30) % 5 === 0)) return steelL;
    return steel;
  };
  const filmPat = (offset, joinedFlash) => (x, y, z) => {
    if (joinedFlash && Math.abs(x) < 0.7) return flash;
    if (Math.abs(y) > 3.4) {
      return (Math.floor((x - offset + 40) / 3.2) % 2 === 0) ? steelD : filmDark;
    }
    const mod = ((x - offset + 40) % 6.2);
    if (mod < 0.9) return filmDark;
    return (mod > 1.8 && mod < 4.5 && z > 8.4) ? amber : film;
  };

  function clampArm(side, angle) {
    // side = -1 (left hinge), +1 (right hinge)
    const hx0 = side * 16.5;
    rot(Ry(side < 0 ? -angle : angle), [hx0, 0, 9.6]);
    grp(() => {
      // Hinge bracket post & brass pivot pin
      box(hx0, -4.5, 9.8, 1.8, 1.8, 2.2, steelD);
      ell(hx0, -6.2, 9.8, 0.9, 0.6, 0.9, brass);
      // Tapered silver clamping arm reaching toward center seam
      box(hx0 - side * 7.8, 0, 10.6, 7.2, 3.6, 1.0, steelL);
      // Glossy red bakelite thumb knob on top!
      ell(hx0 - side * 10.4, 0.4, 13.0, 2.9, 2.9, 2.3, red);
      ell(hx0 - side * 10.4, 0.4, 11.4, 1.5, 1.5, 1.0, brass);
    }, true);
    end();
  }

  function build(t) {
    let armOpen = 1, gap = 2.6, bladeDrop = 0;
    if (t < 8) { armOpen = 1; gap = 2.6; }
    else if (t < 17) { const u = ease((t - 8) / 9); gap = 2.6 * (1 - u); }
    else if (t < 25) { gap = 0; armOpen = 1 - ease((t - 17) / 8); }
    else if (t < 32) { gap = 0; armOpen = 0; bladeDrop = Math.sin((t - 25) / 7 * Math.PI) * 5.8; }
    else if (t < 39) { gap = 0; armOpen = 0; }
    else { const u = ease((t - 39) / 9); armOpen = u; gap = 2.6 * u; }

    // 1. Dark rubber corner feet
    grp(() => {
      for (const fx of [-18.5, 18.5]) for (const fy of [-7.5, 7.5]) {
        box(fx, fy, 1.1, 2.2, 2.2, 1.1, rubber);
      }
    });

    // 2. Heavy cast-metal silver baseplate with recessed central film channel
    grp(() => {
      // Lower apron base
      box(0, 0, 4.6, 22.8, 10.2, 2.8, steel, basePat);
      // Raised front & back channel guide rails
      box(0, -7.8, 8.2, 22.8, 2.4, 1.1, steelL);
      box(0, 7.8, 8.2, 22.8, 2.4, 1.1, steelL);
      // Corner hex bolts
      for (const bx of [-19.8, 19.8]) for (const by of [-7.8, 7.8]) {
        cyl(bx, by, 9.1, 10.0, 1.0, steelD);
      }
      // Brass registration pins along the channel
      for (const ax of [-13.5, -7.5, 7.5, 13.5]) {
        cyl(ax, -4.1, 7.4, 9.2, 0.75, brass);
        cyl(ax, 4.1, 7.4, 9.2, 0.75, brass);
      }
    });

    // 3. Central cutter tower & sliding steel guillotine blade
    grp(() => {
      // Rear guide tower behind channel
      box(0, -10.8, 15.0, 3.8, 2.8, 9.6, steelD);
      // Coil springs at top
      cyl(0, -10.8, 24.4, 28.0, 1.5, steelL);
      box(0, -10.8, 28.4, 2.4, 2.0, 0.9, steel);
      // Sliding sharp cutter blade dropping onto seam
      box(0, -4.2, 16.5 - bladeDrop, 3.2, 3.8, 3.6, steelL);
    }, true);

    // 4. Sepia movie film halves gliding together along X axis
    const joinedFlash = gap === 0 && t >= 25 && t <= 37 && (t % 2 === 0);
    grp(() => {
      const halfLen = 11.4;
      box(-halfLen - gap, 0, 8.0, halfLen, 5.2, 0.65, film, filmPat(-gap, joinedFlash));
      box(halfLen + gap, 0, 8.0, halfLen, 5.2, 0.65, film, filmPat(gap, joinedFlash));
    }, true);

    // 5. Left & right hinged silver clamping arms with red bakelite knobs!
    const ang = armOpen * 0.78;
    clampArm(-1, ang);
    clampArm(1, ang);

    // 6. Sparkle glint on the freshly spliced film seam
    if (gap === 0 && t >= 31 && t <= 37) {
      const r = [0, 1, 2, 3, 2, 1, 0][t - 31];
      if (r > 0) {
        const s = scr(0, 0, 10.5);
        sparks.push([s[0], s[1], r]);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      const M = p.M;
      if (p.pts) {
        let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
        const t = p.t;
        for (const q of p.pts) {
          let wx = q[0], wy = q[1], wz = q[2];
          if (M) { wx = M[0] * q[0] + M[1] * q[1] + M[2] * q[2] + t[0]; wy = M[3] * q[0] + M[4] * q[1] + M[5] * q[2] + t[1]; wz = M[6] * q[0] + M[7] * q[1] + M[8] * q[2] + t[2]; }
          const sx = OX + K * (wx - wy), sy = OY + K * ((wx + wy) * 0.5 - wz);
          if (sx < a) a = sx; if (sx > b) b = sx; if (sy < c) c = sy; if (sy > d) d = sy;
        }
        xa = Math.max(2, Math.floor(a - 1)); xb = Math.min(size - 3, Math.ceil(b + 1));
        ya = Math.max(2, Math.floor(c - 1)); yb = Math.min(size - 3, Math.ceil(d + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
    for (const q of sparks) {
      const r = q[2];
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? GOLD : WHITE;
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
return film_splicer_cutter_iso;
},
function(){
const venturi_tube_flow_iso = (() => {
  // ベンチュリ管　12fps・48コマ（2:1アイソメ3Dレイキャスト）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 32, 62], L = [235, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f2438");

  let prims = [], bubbles = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r, 0], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
  }
  // x軸に沿う水平円柱・円錐台
  function hcylX(x0, x1, cy, cz, r0, r1, mat, pat) {
    add(4, { c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r0, (r1 - r0) / (x1 - x0)], r: Math.hypot(Math.max(r0, r1), (x1 - x0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], r = q[4];
      const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
      }
    } else if (p.k === 4) {
      const q = p.q, uy = oy - q[2], uz = oz - q[3], kk = q[5], w0 = q[4] + kk * (ox - q[0]);
      const A = 2 - kk * kk, B = uy + uz - kk * w0, C = uy * uy + uz * uz - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const xa = q[0] - ox, xb = q[1] - ox;
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = 1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const y = uy + s, z = uz + s, r = q[4] + kk * (ox + s - q[0]);
        const l = Math.hypot(y, z, kk * r) || 1;
        hnx = -kk * r / l; hny = y / l; hnz = z / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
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

  function tubeHalf(x) {
    const d = Math.abs(x);
    if (d >= 15) return 6.2;
    const t = d / 15;
    return 3.0 + 3.2 * (t * t * (3 - 2 * t));
  }

  const glass = ramp("#72a6c4", 0.35);
  const glassEmpty = ramp("#cbe9f8", 0.22);
  const glassW = flat("#ffffff");
  const glassHi = flat("#dff6ff");
  const glassEdge = flat("#3e6985");
  const water = ramp("#166cc9", 0.56);
  const waterTop = ramp("#3ca0eb", 0.32);
  const waterStreak = flat("#9be3ff");
  const metal = ramp("#5b6b85", 0.55);
  const brass = ramp("#c29228", 0.45);
  const bCol = hx("#ffffff"), bEdge = hx("#9be3ff");

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const flowPulse = 0.65 + 0.35 * Math.sin(ph);
    const ZC = 10.5;

    // 1. Two sturdy lab clamp stands holding left & right flanged ends
    grp(() => {
      for (const sx of [-20.5, 20.5]) {
        box(sx, 0, 1.4, 4.2, 4.2, 1.4, metal);
        cyl(sx, 0, 2.5, 5.2, 1.4, metal);
        cyl(sx, 0, 4.8, 16.5, 1.8, brass);
      }
    });

    // 2. Three vertical glass manometer standpipes + bobbing water columns (center dramatically LOW!)
    const pipes = [
      { x: -16.5, lvl: 35.5 + flowPulse * 2.0 },
      { x: 0,     lvl: 19.5 - flowPulse * 2.2 },
      { x: 16.5,  lvl: 31.0 + flowPulse * 1.6 }
    ];
    for (const pp of pipes) {
      const bob = Math.sin(ph * 2 + pp.x * 0.22) * 0.7;
      const zTop = 41.5;
      const zBase = ZC + tubeHalf(pp.x) - 0.8;
      // Solid inner azure water column
      grp(() => {
        cyl(pp.x, 0, zBase, pp.lvl + bob, 2.35, water, (x, y, z, nz) => nz > 0.5 ? waterTop : water);
      }, true);
      // Translucent glass outer pipe sleeve (solid pale glass above water, cutout over blue column!)
      grp(() => {
        cyl(pp.x, 0, zBase, zTop, 3.1, glass, (x, y, z, nz, nx, ny) => {
          if (z > zTop - 1.2) return nz > 0.5 ? glassEdge : glassHi;
          if (nz > 0.5) return null;
          // Etched graduation ticks along right edge
          if (x > pp.x + 1.8 && Math.abs((z % 4) - 2) < 0.45) return glassEdge;
          // Specular white glass streak on front-left
          if (nx < -0.2 && ny > 0.8 && (Math.floor(z) % 4 !== 0)) return glassW;
          // Grazing silhouette rim
          if (Math.abs(nx + ny) < 0.62) return glass;
          // Empty upper glass tube stays filled with pale sky-glass tint (no interior dark dots!)
          if (z > pp.lvl + bob + 0.8) return glassEmpty;
          return null;
        });
        // Flared glass rim lip at very top
        cyl(pp.x, 0, zTop - 0.9, zTop + 0.5, 3.8, glassHi, (x, y, z, nz) => nz > 0.5 ? glassEdge : glassHi);
      });
    }

    // 3. Horizontal Venturi tube: 3D azure water core + glass rim cutout!
    const waterPat = (x, y, z) => {
      const stretch = Math.abs(x) < 10 ? 0.42 : 0.92;
      const str = Math.floor(x * stretch - t * 2.1 + y * 0.35 + z * 0.4) & 7;
      if (str === 0 && z > ZC - 1.0) return waterStreak;
      return z > ZC + 2.0 ? waterTop : water;
    };
    const glassPat = (x, y, z, nz, nx, ny) => {
      if (x < -22.6 || x > 22.6) return glassHi;
      if (nz > 0.82 && (Math.floor(x + 30) % 5 !== 0)) return glassW;
      // Keep only grazing top/bottom glass rim edges where ny+nz is near 0!
      if (Math.abs(ny + nz) < 0.58) return glass;
      return null;
    };

    grp(() => {
      // Wide left -> taper -> narrow throat -> flare -> wide right (water core)
      hcylX(-23.5, -14.5, 0, ZC, 5.2, 5.2, water, waterPat);
      hcylX(-14.5, -4.5, 0, ZC, 5.2, 2.35, water, waterPat);
      hcylX(-4.5, 4.5, 0, ZC, 2.35, 2.35, water, waterPat);
      hcylX(4.5, 14.5, 0, ZC, 2.35, 5.2, water, waterPat);
      hcylX(14.5, 23.5, 0, ZC, 5.2, 5.2, water, waterPat);
    }, true);
    grp(() => {
      // Flanged glass collars at both ends
      hcylX(-25.0, -23.0, 0, ZC, 7.6, 7.6, glassHi);
      hcylX(23.0, 25.0, 0, ZC, 7.6, 7.6, glassHi);
      // Outer glass body ribs/glare
      hcylX(-23.0, -14.5, 0, ZC, 6.2, 6.2, glass, glassPat);
      hcylX(-14.5, -4.5, 0, ZC, 6.2, 3.3, glass, glassPat);
      hcylX(-4.5, 4.5, 0, ZC, 3.3, 3.3, glass, glassPat);
      hcylX(4.5, 14.5, 0, ZC, 3.3, 6.2, glass, glassPat);
      hcylX(14.5, 23.0, 0, ZC, 6.2, 6.2, glass, glassPat);
    });

    // 4. Rushing white bubbles accelerating & elongating across the narrow throat!
    const bDefs = [
      [0, -0.35, 0.2], [11, 0.3, -0.3], [22, -0.1, 0.1],
      [33, 0.28, 0.3], [42, -0.25, -0.2], [7, 0.05, 0.35], [29, -0.3, 0.0]
    ];
    for (const [off, ry, rz] of bDefs) {
      const raw = ((t * 1.45 + off) % N) / N;
      const bx = -21.5 + raw * 43;
      const hh = Math.max(1.2, tubeHalf(bx) - 2.1);
      const s = scr(bx, ry * hh + 1.8, ZC + rz * hh + 1.6);
      bubbles.push([s[0], s[1], Math.abs(bx) < 8 ? 1 : 0]);
    }
    // Tiny rising bubble inside the central standpipe!
    const mb = (t * 0.65) % 13;
    if (mb < 9.5) {
      const s = scr(0, 1.2, ZC + 2.5 + mb * 0.85);
      bubbles.push([s[0], s[1], 0]);
    }
  }

  function render(t) {
    prims = []; bubbles = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hnx, hny) : p.mat;
          if (!r) continue;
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
    for (const b of bubbles) {
      const x = b[0], y = b[1];
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      buf[y * size + x] = bCol;
      if (b[2]) { buf[y * size + x - 1] = bEdge; buf[y * size + x + 1] = bEdge; }
      else buf[y * size + x + 1] = bEdge;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return venturi_tube_flow_iso;
},
function(){
const public_book_drop_chute_iso = (() => {
  // 図書館の本返却ポスト　12fps・48コマ（2:1アイソメ3Dレイキャスト・文字なし）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [22, 20, 48], L = [245, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#1c1526"), WHITE = hx("#ffffff"), ICE = hx("#9fd0fa");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function rot(M, pivot) {
    const p = pivot;
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ypr(y0, y1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      pl.push(ez, 0, -ex, ez * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let a = 1e9, c = 1e9, d = -1e9, f = -1e9;
    for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < c) c = p[1]; if (p[1] > f) f = p[1]; }
    add(0, { pl, c: [(a + d) / 2, (y0 + y1) / 2, (c + f) / 2], r: Math.hypot(d - a, y1 - y0, f - c) / 2, mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ey = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ey, ez); ey /= l; ez /= l;
      pl.push(0, ez, -ey, ez * p[0] - ey * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    let b = 1e9, c = 1e9, e = -1e9, f = -1e9;
    for (const p of pts) { if (p[0] < b) b = p[0]; if (p[0] > e) e = p[0]; if (p[1] < c) c = p[1]; if (p[1] > f) f = p[1]; }
    add(0, { pl, c: [(x0 + x1) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(x1 - x0, e - b, f - c) / 2, mat, pat });
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }
  function ease(t) { return t * t * (3 - 2 * t); }

  const blue = ramp("#245299", 0.55);
  const blueD = ramp("#163261", 0.5);
  const red = ramp("#c9303c", 0.52);
  const silver = ramp("#a5b2c7", 0.48);
  const plinth = ramp("#667387", 0.5);
  const cavity = ramp("#141221", 0.2);
  const gold = ramp("#e6bd4e", 0.45);
  const book = ramp("#286bc7", 0.48);
  const pages = ramp("#f2e7cc", 0.22);

  // Purely pictorial open-book emblem & door seam on front face (NO text!)
  const frontPat = (x, y, z) => {
    if (y < 10.6) return blue;
    // Door frame recess
    if (z > 4 && z < 18.5 && Math.abs(x) < 9.2) {
      if (Math.abs(x) > 8.2 || z < 4.9 || z > 17.6) return blueD;
      // Silver door latch on right
      if (x > 5.0 && x < 6.6 && z > 10 && z < 13.4) return silver;
      // Open-book pictogram (pure shapes, zero letters)
      if (Math.abs(x + 1.0) < 4.8 && z > 8.6 && z < 13.6) {
        if (Math.abs(x + 1.0) < 0.45) return gold;
        if (z < 9.4 || z > 12.8) return blueD;
        return pages;
      }
      return blue;
    }
    // Base rivets
    if (z > 2.2 && z < 3.4 && (Math.round(x + 20) % 5 === 0)) return silver;
    return blue;
  };

  function build(t) {
    let flap = 0, bookU = -1;
    if (t < 22) {
      bookU = t / 22;
      if (t >= 4 && t < 11) flap = ease((t - 4) / 7);
      else if (t >= 11 && t < 19) flap = 1;
      else if (t >= 19) flap = 1 - ease((t - 19) / 3);
    } else if (t < 27) {
      flap = Math.sin((t - 22) / 5 * Math.PI) * 0.14;
    } else if (t >= 40) {
      bookU = -0.35 + (t - 40) / 8 * 0.35;
    }

    // 1. Heavy steel base plinth flange
    grp(() => {
      box(0, 0, 1.3, 14.5, 13.5, 1.3, plinth);
    });

    // 2. Deep-blue steel cabinet body & rounded vaulted dome roof
    grp(() => {
      box(0, 0, 18.0, 12.5, 11.4, 15.6, blue, frontPat);
      // Vaulted arched roof along X axis
      const dome = [];
      for (let i = 0; i <= 10; i++) {
        const a = i * Math.PI / 10;
        dome.push([Math.cos(a) * 11.4, 33.4 + Math.sin(a) * 6.8]);
      }
      xpr(-12.5, 12.5, dome, blue);
    });

    // 3. Projecting slanted red book-drop chute hood on front (+y) face
    grp(() => {
      // Hood outer frame with recessed dark mouth cavity
      ypr(11.4, 18.0, [[-9.6, 20.5], [9.6, 20.5], [9.6, 29.8], [-9.6, 29.8]], red);
      // Slanted rain hood visor sloping down-front
      xpr(-9.6, 9.6, [[11.0, 34.0], [11.0, 29.4], [19.4, 29.4], [19.4, 30.8]], red);
      // Dark interior chute mouth opening
      box(0, 17.8, 25.0, 7.6, 0.8, 3.3, cavity);
      // Silver inner lip shelf
      box(0, 18.0, 21.3, 7.8, 0.9, 0.55, silver);
    }, true);

    // 4. Hinged silver deposit flap swinging inward (-y/upward) when book enters!
    rot(Rx(-flap * 0.95), [0, 18.2, 28.1]);
    grp(() => {
      box(0, 18.1, 25.2, 7.2, 0.55, 2.9, silver);
      box(0, 18.6, 23.8, 5.2, 0.35, 0.5, plinth);
      box(-5.6, 18.6, 27.6, 0.65, 0.4, 0.65, gold);
      box(5.6, 18.6, 27.6, 0.65, 0.4, 0.65, gold);
    }, true);
    end();

    // 5. Cerulean-blue hardcover book gliding smoothly INTO the slot!
    if (bookU >= -0.35 && bookU <= 0.88) {
      const by = 24.8 - bookU * 10.5;
      const bz = 21.4 + bookU * 3.0;
      const clipY = 17.9;
      if (by + 4.8 > clipY) {
        const coverPat = (x, y, z) => {
          if (y < clipY) return null; // Swallowed cleanly inside chute mouth!
          if (z > bz - 0.5 && z < bz + 0.5 && (y > by + 3.2 || x > 3.6)) return pages;
          if (Math.abs(x + 2.0) < 0.7 && z > bz + 0.6) return gold;
          return book;
        };
        grp(() => {
          box(0, by, bz, 4.6, 5.4, 1.0, book, coverPat);
        }, true);
      }
    }

    // 6. Crisp metallic sheen twinkle on the vaulted blue roof dome
    if (t >= 28 && t <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][t - 28];
      if (r > 0) {
        const s = scr(-5.5, 4.5, 39.2);
        sparks.push([s[0], s[1], r]);
      }
    }
  }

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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
    for (const q of sparks) {
      const r = q[2];
      const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? ICE : WHITE;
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
return public_book_drop_chute_iso;
}
]);
