window.pixelBatch("6651-iso",[
function(){
const compass_quest_marker_iso = (() => {
  // 目的を指す黄金クエスト針 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [66, 26, 36], L = hi || [255, 250, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLDHI = hx("#fff2a0"), CYAN = hx("#9be4ff");
  const gold = ramp("#e8b032", 0.58, [70, 28, 24], [255, 250, 198]);
  const goldBright = ramp("#ffd258", 0.46, [92, 36, 18], [255, 255, 228]);
  const dialBlue = ramp("#2460c4", 0.58, [20, 24, 68], [160, 216, 255]);
  const dialRim = ramp("#3a7ee2", 0.50, [22, 32, 82], [190, 232, 255]);
  const ruby = ramp("#e24a42", 0.52, [64, 14, 34], [255, 198, 176]);

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basisFromZ(dir) {
    const z = norm(dir);
    const up = [0, 0, 1];
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      out.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    return out;
  }
  function vpr(z0, z1, pts, mat, pat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > b) b = p[0];
      if (p[1] < c) c = p[1]; if (p[1] > d) d = p[1];
    }
    const pl = polyPlanes(pts);
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [(a + b) / 2, (c + d) / 2, (z0 + z1) / 2], r: Math.hypot(b - a, d - c, z1 - z0) / 2, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.4;
    // Playful compass needle spin -> locks crisply onto target NE with subtle bounce
    let needleAng;
    const u = t / N;
    if (u < 0.42) {
      const q = u / 0.42;
      const ease = 1 - Math.pow(1 - q, 3);
      needleAng = 0.72 + ease * Math.PI * 2;
    } else if (u < 0.56) {
      const q = (u - 0.42) / 0.14;
      needleAng = 0.72 + Math.sin(q * Math.PI) * 0.16;
    } else {
      needleAng = 0.72 + Math.sin(u * Math.PI * 4) * 0.04;
    }

    // Proud 3/4 upright isometric compass face so royal-blue dial & golden arrow pop heroically!
    const baseM = basisFromZ([0.66, 0.56, 0.48]);
    const center = [-1.5, -1.5, bob - 1.0];
    curM = baseM; curT = center;

    // Lower ornate dark-gold drum housing + upper beveled golden bezel
    gid = 1; strong = true;
    cyl(0, 0, -5.6, 2.2, 19.6, 19.6, gold);
    // 4 crisp bold golden cardinal spikes sticking cleanly out around outer bezel!
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 + 0.38;
      const ca = Math.cos(a), sa = Math.sin(a), pa = -sa, pb = ca;
      const pts = [
        [ca * 17.5 - pa * 4.6, sa * 17.5 - pb * 4.6],
        [ca * 17.5 + pa * 4.6, sa * 17.5 + pb * 4.6],
        [ca * 27.6, sa * 27.6]
      ];
      gid = 2 + i; strong = true;
      vpr(-2.6, 2.6, pts, i === 1 ? goldBright : gold);
    }

    // Recessed glossy cobalt-blue dial face with golden degree tick marks + inner ring
    gid = 6; strong = true;
    cyl(0, 0, 1.4, 3.0, 16.0, 16.0, dialBlue, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (r > 14.3) return dialRim;
      if (r > 11.4 && r < 14.0) {
        const a = Math.atan2(y, x);
        const tick = Math.abs((((a * 8 / (Math.PI * 2)) % 1) + 1) % 1 - 0.5);
        if (tick < 0.065) return goldBright;
      }
      if (r > 8.8 && r < 9.8) return dialRim;
      return dialBlue;
    });

    // Small raised jewel stud marks at cardinal points inside rim
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5 + 0.38;
      gid = 7 + i; strong = false;
      ell(Math.cos(a) * 17.0, Math.sin(a) * 17.0, 3.1, 1.7, 1.7, 1.2, i === 1 ? ruby : goldBright);
    }

    // Chunky floating beveled 3D golden quest arrow hovering cleanly above the dial
    const arrowM = mul(baseM, Rz(needleAng));
    const lift = 5.4 + Math.sin(ph * 2) * 0.5;
    curM = arrowM;
    curT = [
      baseM[2] * lift + center[0],
      baseM[5] * lift + center[1],
      baseM[8] * lift + center[2]
    ];
    gid = 12; strong = true;
    vpr(-1.5, 2.1, [[1.0, -7.8], [15.0, 0], [1.0, 7.8]], goldBright);
    vpr(-1.3, 1.8, [[-11.8, -3.2], [2.0, -3.2], [2.0, 3.2], [-11.8, 3.2]], gold);
    ell(0, 0, 2.0, 2.6, 2.6, 1.7, ruby);

    const tip = scr(15.0, 0, 2.3);
    const gl = t % 24;
    if (gl < 10) sparks.push([tip[0], tip[1], gl < 2 || gl > 7 ? 1 : 2, GOLDHI]);
    curM = baseM; curT = center;
    const nw = scr(0, 26.8, 2.5);
    if ((t + 12) % 24 < 8) sparks.push([nw[0] - 1, nw[1] - 1, 1, CYAN]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.0)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return compass_quest_marker_iso;
},
function(){
const wooden_cable_gondola_iso = (() => {
  // 山の赤い空中ロープウェイゴンドラ 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk;
    const D = sh || [52, 22, 54], L = hi || [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLINT = hx("#eef8ff");
  const red = ramp("#d93840", 0.56, [64, 18, 42], [255, 198, 190]);
  const cream = ramp("#f4ece0", 0.44, [76, 60, 86], [255, 255, 250]);
  const goldTrim = ramp("#f2be48", 0.48, [82, 42, 22], [255, 248, 200]);
  const steel = ramp("#6b7494", 0.56, [30, 30, 56], [216, 228, 248]);
  const steelDark = ramp("#454b68", 0.58, [22, 20, 42], [164, 174, 206]);
  const glass = ramp("#5ba8eb", 0.48, [28, 46, 108], [238, 250, 255]);
  const glassHi = [hx("#a4d8ff"), hx("#c8ebff"), hx("#eefaff"), hx("#ffffff"), hx("#ffffff")];

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const travel = Math.sin(ph) * 2.2;
    const swing = Math.sin(ph * 2) * 0.08;
    const sheen = (t % 24) / 24;

    // 1. Fixed overhead diagonal steel cable spanning across iso X axis
    const cableM = mul(Ry(Math.PI * 0.5 - 0.16), Rz(0));
    curM = cableM; curT = [0, 0, 22.8];
    gid = 1; strong = true;
    cyl(0, 0, -29.0, 29.0, 2.0, 2.0, steelDark, (x, y, z) => {
      return (((z + t * 1.4) % 8 + 8) % 8) < 2.2 ? steel : steelDark;
    });

    // 2. Pulley trolley sliding along cable pivot
    const pivot = [travel, 0, 22.8 + travel * 0.16];
    curM = null; curT = pivot;
    gid = 2; strong = true;
    box(0, 0, 2.0, 6.2, 2.4, 2.6, steel);
    gid = 3; strong = true;
    // Two grooved steel wheels riding on the cable
    const wheelM = Rx(Math.PI * 0.5);
    curM = wheelM;
    curT = [pivot[0] - 4.0, pivot[1], pivot[2] + 1.8];
    cyl(0, 0, -2.5, 2.5, 2.6, 2.6, steelDark);
    curT = [pivot[0] + 4.0, pivot[1], pivot[2] + 1.8];
    cyl(0, 0, -2.5, 2.5, 2.6, 2.6, steelDark);

    // 3. Swinging hanger arm + red-and-cream boxy mountain gondola cabin
    const cabM = Ry(swing);
    curM = cabM; curT = pivot;
    gid = 4; strong = true;
    // Steel suspension arm
    box(0, 0, -7.2, 1.8, 1.8, 8.2, steel);
    // Roof mounting bracket plate
    box(0, 0, -14.8, 4.4, 3.8, 1.5, steelDark);

    // Gondola cabin roof + vent hatch
    gid = 5; strong = true;
    box(0, 0, -16.8, 16.5, 11.8, 1.6, cream, (x, y, z) => {
      if (Math.abs(x) > 15.2 || Math.abs(y) > 10.6) return red;
      return cream;
    });
    box(-4.5, 0, -14.8, 3.8, 3.4, 1.0, steel);

    // Main cabin body: upper cream band, reflective blue glass panes, gold trim, red lower body
    const panePat = (x, y, z, nx, ny) => {
      if (z < -29.2) return red;
      if (z < -27.2) return goldTrim;
      if (z < -25.6) return cream;
      // Upper half glass pane frames (y = front-right side, x = front-left side)
      if (z > -25.2 && z < -18.6) {
        const sBand = (x + y * 0.4 + z * 0.8) - (sheen * 46 - 38);
        const glint = sBand > -1.8 && sBand < 1.8;
        if (Math.abs(y) > 10.8) {
          if (Math.abs(x) > 1.8 && Math.abs(x) < 13.6) return glint ? glassHi : glass;
        }
        if (Math.abs(x) > 15.6) {
          if (Math.abs(y) > 1.8 && Math.abs(y) < 9.2) return glint ? glassHi : glass;
        }
      }
      return cream;
    };
    gid = 6; strong = true;
    box(0, 0, -27.0, 16.2, 11.4, 9.8, cream, panePat);

    // Lower rounded bumper skirt trim + corner rails
    gid = 7; strong = true;
    box(0, 0, -37.2, 15.6, 10.8, 1.5, steelDark);
    gid = 8; strong = false;
    ell(-16.4, 11.4, -33.2, 1.5, 1.5, 1.5, goldTrim);
    ell(16.4, 11.4, -33.2, 1.5, 1.5, 1.5, goldTrim);

    // Subtle glint pixel on front blue glass pane
    const gp = scr(8.0, 11.6, -21.5);
    if (t % 24 < 6) sparks.push([gp[0], gp[1], 1, GLINT]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return wooden_cable_gondola_iso;
},
function(){
const brick_bakery_oven_hut_iso = (() => {
  // 煙突から煙立つレンガのパン窯小屋 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [52, 20, 42], L = hi || [255, 240, 212];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }

  const OUT = hx("#251728"), MIST = hx("#f4f6fc"), MISTL = hx("#8f92b2");
  const brick = ramp("#b84b36", 0.56, [54, 18, 36], [248, 198, 164]);
  const brickDk = ramp("#8b322c", 0.58, [42, 16, 32], [220, 152, 134]);
  const mortar = ramp("#66383e", 0.48, [34, 18, 34], [156, 128, 128]);
  const stone = ramp("#7d8194", 0.54, [34, 32, 54], [202, 208, 224]);
  const stoneDk = ramp("#595b70", 0.54, [24, 22, 42], [156, 160, 184]);
  const soot = ramp("#2d1f2d", 0.55, [16, 10, 18], [92, 68, 78]);
  const wood = ramp("#9a5c36", 0.54, [48, 22, 26], [232, 188, 140]);
  const bread = ramp("#e8a43e", 0.48, [86, 38, 18], [255, 240, 186]);
  const moss = ramp("#5a9c42", 0.5, [28, 52, 34], [182, 232, 132]);
  const fireHot = flat("#fff4a4"), fireMid = flat("#ffa428"), fireRed = flat("#e04a1e");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function puff(x, y, r) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r + 0.6) mist.push([x + i, y + j]);
    }
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function brickPat(x, y, z) {
    const row = Math.floor((z + 40) / 3.4);
    const zIn = ((z + 40) % 3.4);
    if (zIn < 0.72) return mortar;
    const u = (x + y + 60) + (row % 2) * 3.8;
    const uIn = u % 7.6;
    if (uIn < 0.85) return mortar;
    return ((Math.floor(u / 7.6) + row * 3) % 4 === 0) ? brickDk : brick;
  }

  function stonePat(x, y, z) {
    const row = Math.floor((z + 40) / 3.6);
    if ((z + 40) % 3.6 < 0.7) return stoneDk;
    const u = (x - y + 60) + (row % 2) * 4.5;
    if (u % 9.0 < 0.85) return stoneDk;
    return stone;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flk = Math.sin(ph * 6) * 0.9 + Math.cos(ph * 4) * 0.5;
    curM = null; curT = [0, 0, -2.0];

    // 1. Cobblestone foundation plinth + mossy corner tufts
    gid = 1; strong = true;
    box(0, 0, 1.8, 20.5, 19.0, 2.8, stone, stonePat);
    gid = 2; strong = false;
    ell(-16.5, 14.5, 4.6, 3.2, 2.8, 1.4, moss);
    ell(-13.2, 16.2, 4.5, 2.2, 1.8, 1.1, moss);

    // 2. Main red-brick bakery walls (slightly inset on stone plinth)
    gid = 3; strong = true;
    box(-1.0, -1.0, 10.6, 15.2, 14.2, 6.2, brick, brickPat);

    // 3. Vaulted semi-cylindrical arched red-brick roof running along X axis
    curM = Rx(Math.PI * 0.5); curT = [-1.0, -1.0, 14.4];
    gid = 4; strong = true;
    cyl(0, 0, -14.8, 14.8, 15.4, 15.4, brick, (x, y, z) => {
      if (z < -14.0 || z > 14.0) return brickDk;
      const a = Math.atan2(y, x);
      const row = Math.floor((a + 4) * 3.2);
      const u = (z + 30) + (row % 2) * 3.6;
      if (((a + 4) * 3.2) % 1 < 0.16) return mortar;
      if (u % 7.2 < 0.85) return mortar;
      return ((Math.floor(u / 7.2) + row) % 3 === 0) ? brickDk : brick;
    });

    // 4. Protruding front-right arched oven mouth frame + glowing crackling fire!
    curM = null; curT = [0, 0, -2.0];
    gid = 5; strong = true;
    // Lower stone hearth ledge extending out in front of mouth
    box(-1.0, 15.8, 5.2, 9.2, 2.6, 1.2, stone, stonePat);
    // Dark recessed arch interior with animated fire flames
    const firePat = (x, y, z) => {
      const lx = x + 1.0, lz = z - 6.0;
      const r = Math.hypot(lx, lz * 0.9);
      if (r > 7.2) return brickDk;
      if (lz < 0.2) return soot;
      const f = lz + Math.abs(lx) * 0.65 - flk;
      if (f < 4.0) return fireHot;
      if (f < 6.4) return fireMid;
      if (f < 7.8) return fireRed;
      return soot;
    };
    gid = 6; strong = true;
    box(-1.0, 13.6, 9.6, 7.6, 1.6, 4.4, soot, firePat);
    // Arched voussoir brick surround ring
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      gid = 7; strong = true;
      ell(-1.0 + Math.cos(a) * 8.2, 13.8, 9.2 + Math.sin(a) * 7.2, 2.2, 2.2, 2.2, i % 2 === 0 ? brick : brickDk);
    }
    // Side vertical brick pillars flanking hearth
    box(-8.6, 13.8, 7.6, 2.0, 2.2, 3.0, brickDk);
    box(6.6, 13.8, 7.6, 2.0, 2.2, 3.0, brickDk);

    // 5. Small wooden side bread shelf + golden boule loaf on right-front wall
    gid = 8; strong = true;
    box(16.0, 1.5, 8.2, 3.2, 5.6, 0.9, wood);
    gid = 9; strong = true;
    ell(16.4, 1.5, 10.6, 3.2, 3.8, 2.2, bread, (x, y, z) => {
      return (Math.abs(x - 16.4) < 0.6 && Math.abs(y - 1.5) < 2.2 && z > 11.4) ? brickDk : bread;
    });

    // 6. Brick chimney perched on back-left roof corner with flared stone cap
    gid = 10; strong = true;
    box(-10.5, -9.5, 25.4, 4.2, 4.2, 7.8, brick, brickPat);
    gid = 11; strong = true;
    box(-10.5, -9.5, 32.8, 5.1, 5.1, 1.3, stone);
    gid = 12; strong = false;
    box(-10.5, -9.5, 33.8, 2.8, 2.8, 0.8, soot);

    // 7. Fluffy round white smoke puffs bobbing gently out of chimney
    const chTop = scr(-10.5, -9.5, 34.8);
    for (let k = 0; k < 4; k++) {
      const u = ((t * 0.7 + k * 6.0) % 24) / 24;
      const sx = chTop[0] + Math.round(Math.sin(u * 5 + ph) * 2.0 + u * 4.5);
      const sy = chTop[1] - Math.round(u * 13.0);
      const r = u < 0.25 ? 2 : u < 0.7 ? 3 : 2;
      if (u < 0.90 && sy >= 10) puff(sx, sy, r);
    }
  }

  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    // Crisp outlined round chimney smoke puffs
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + d[0], my = m[1] + d[1];
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) buf[my * size + mx] = MISTL;
      }
    }
    for (const m of mist) {
      const mx = m[0], my = m[1];
      if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2) buf[my * size + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return brick_bakery_oven_hut_iso;
},
function(){
const emerald_buckler_shield_iso = (() => {
  // 翠玉をはめた丸い小型バックラー 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [36, 36, 62], L = hi || [244, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), AURA = hx("#52f09a"), AURAHI = hx("#c8ffe0");
  const steel = ramp("#95a2c2", 0.56, [36, 36, 64], [244, 248, 255]);
  const steelRim = ramp("#c6d0e6", 0.50, [48, 46, 78], [255, 255, 255]);
  const gold = ramp("#e8b848", 0.54, [72, 34, 20], [255, 250, 204]);
  const emerald = ramp("#1ec872", 0.54, [14, 58, 42], [202, 255, 224]);
  const sheenMat = [hx("#78e8aa"), hx("#9af2c0"), hx("#c2fbd8"), hx("#e8fff0"), hx("#ffffff")];
  const leather = ramp("#6b3c2c", 0.55, [32, 16, 22], [174, 114, 88]);

  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basisFromZ(dir) {
    const z = norm(dir);
    const up = [0, 0, 1];
    const x = norm(cross(up, z));
    const y = cross(z, x);
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  // Faceted octagonal emerald gemstone prism
  function gem(cx, cy, cz, r, h, mat) {
    const pl = [0, 0, 1, cz + h, 0, 0, -1, -(cz - h * 0.4)];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      pl.push(ca, sa, 0, ca * cx + sa * cy + r);
      const l = Math.hypot(ca * 0.65, sa * 0.65, 0.76);
      const ax = (ca * 0.65) / l, ay = (sa * 0.65) / l, az = 0.76 / l;
      pl.push(ax, ay, az, ax * cx + ay * cy + az * cz + r * 0.85);
    }
    add(0, { pl, c: [cx, cy, cz], r: Math.max(r, h), mat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], z0 = q[2], z1 = q[3], r0 = q[4], kk = q[5];
      const za = (z0 - oz) / dz, zb = (z1 - oz) / dz;
      const zFront = dz > 0 ? zb : za;
      const rCap = dz > 0 ? (r0 + kk * (z1 - z0)) : r0;
      const cxF = ux + zFront * dx, cyF = uy + zFront * dy;
      const hitCap = cxF * cxF + cyF * cyF <= rCap * rCap;
      let sSide = -1e9;
      const w0 = r0 + kk * (oz - z0);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-7) {
        if (Math.abs(B) > 1e-7) {
          const st = -C / (2 * B);
          const z = oz + st * dz;
          if (z >= z0 && z <= z1) sSide = st;
        }
      } else {
        const D = B * B - A * C;
        if (D >= 0) {
          const sq = Math.sqrt(D);
          for (const st of [(-B + sq) / A, (-B - sq) / A]) {
            const z = oz + st * dz;
            if (z >= z0 && z <= z1 && r0 + kk * (z - z0) >= 0 && st > sSide) sSide = st;
          }
        }
      }
      if (!hitCap && sSide < -1e8) return false;
      if (hitCap && zFront >= sSide) {
        s = zFront; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = sSide;
        const x = ux + s * dx, y = uy + s * dy, r = r0 + kk * (oz + s * dz - z0);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const brace = Math.sin(ph) * 0.08;
    const sheen = (t % 24) / 24;
    const sweepPos = sheen * 56 - 28;
    // Proud upright 3/4 isometric knight's buckler stance showing full round riveted face & glowing emerald!
    const baseM = basisFromZ([0.74, 0.44 + brace * 0.6, 0.50]);
    curM = baseM; curT = [-1.0, -1.0, bob - 0.5];

    // Brown leather backing rim peeking neatly behind rim edge
    gid = 1; strong = true;
    cyl(0, 0, -5.0, -1.8, 20.6, 21.6, leather);

    // Outer gleaming thick silver-steel flange rim
    gid = 2; strong = true;
    cyl(0, 0, -2.0, 2.4, 22.4, 22.0, steelRim, (x, y, z) => {
      const d = (x + y * 0.7) - sweepPos;
      if (sheen < 0.72 && d > -2.4 && d < 2.2) return sheenMat;
      return steelRim;
    });

    // Main brushed stepped steel buckler plate
    gid = 3; strong = true;
    cyl(0, 0, 1.8, 3.6, 17.8, 17.0, steel, (x, y, z) => {
      const r = Math.hypot(x, y);
      const d = (x + y * 0.7) - sweepPos;
      if (sheen < 0.72 && d > -2.6 && d < 2.4) return sheenMat;
      if (r > 12.6 && r < 13.8) return steelRim;
      return steel;
    });

    // 8 crisp metal rivets around the outer steel rim flange
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      gid = 4 + i; strong = false;
      ell(Math.cos(a) * 19.6, Math.sin(a) * 19.6, 2.7, 1.55, 1.55, 1.15, steelRim);
    }

    // Raised ornate golden boss ring cradling the emerald gem
    gid = 14; strong = true;
    cyl(0, 0, 3.2, 5.2, 9.8, 8.8, gold);

    // Faceted vivid 3D emerald jewel protruding boldly from the shield center
    gid = 15; strong = true;
    gem(0, 0, 5.0, 7.6, 4.6, emerald);

    // Crisp faint green defense aura arcs circling the shield rim
    const arcPhase = (t % 24) / 24;
    for (let i = 0; i < 12; i++) {
      const a1 = i * 0.08 + arcPhase * Math.PI * 0.35 + 0.6;
      const p1 = scr(Math.cos(a1) * 25.4, Math.sin(a1) * 25.4, 1.5);
      sparks.push([p1[0], p1[1], 0, i % 3 === 0 ? AURAHI : AURA]);
      const a2 = a1 + Math.PI;
      const p2 = scr(Math.cos(a2) * 25.4, Math.sin(a2) * 25.4, 1.5);
      sparks.push([p2[0], p2[1], 0, i % 3 === 0 ? AURAHI : AURA]);
    }
    const gs = scr(-2.0, 2.0, 9.8);
    if (t % 16 < 8) sparks.push([gs[0], gs[1], t % 16 < 3 ? 2 : 1, AURAHI]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 5.0)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(3, Math.min(size - 4, q[0]));
      const y = Math.max(3, Math.min(size - 4, q[1]));
      const r = q[2], c = q[3];
      if (r === 0) { put(x, y, c); continue; }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return emerald_buckler_shield_iso;
},
function(){
const dewdrop_fern_fiddlehead_iso = (() => {
  // くるんと巻く若緑のゼンマイ芽 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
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
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [24, 52, 34], L = hi || [236, 255, 178];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#eeff98"), AQUA = hx("#c8f0ff");
  const fern = ramp("#5ab436", 0.56, [20, 48, 32], [234, 255, 168]);
  const fernBright = ramp("#88d442", 0.48, [26, 62, 32], [248, 255, 198]);
  const fernDark = ramp("#2e7230", 0.56, [14, 34, 26], [150, 212, 114]);
  const soil = ramp("#7a4a32", 0.56, [34, 18, 22], [190, 140, 102]);
  const moss = ramp("#4e8e38", 0.52, [22, 44, 28], [186, 232, 130]);
  const dew = ramp("#5eb8fa", 0.42, [24, 58, 128], [248, 254, 255]);
  const pebble = ramp("#8a8696", 0.52, [38, 32, 48], [210, 208, 220]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const uncurl = Math.sin(ph) * 0.16;
    const stretch = 1.0 + Math.sin(ph) * 0.05;
    curM = Rz(-0.56); curT = [0, 0, -2.0];

    // 1. Rounded earthy soil diorama base with tiny moss cushions & pebbles
    gid = 1; strong = true;
    cyl(0, 0, -3.5, 0.5, 13.5, 14.5, soil);
    ell(0, 0, 0.5, 14.4, 14.4, 4.4, soil);
    gid = 2; strong = false;
    ell(-7.0, 4.5, 3.0, 5.2, 4.0, 2.2, moss);
    ell(6.8, -3.0, 3.0, 4.5, 3.8, 2.0, moss);
    ell(6.5, 5.8, 1.8, 2.2, 1.8, 1.4, pebble);
    ell(-4.5, -7.2, 1.8, 1.8, 1.5, 1.2, pebble);

    // 2. Sculptural rising fern stalk curving cleanly into a tight Archimedean spiral fiddlehead
    gid = 3; strong = true;
    // Lower curved stem rising upward from center of soil
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const sx = -2.2 + Math.sin(u * 1.45) * 6.4;
      const sy = u * 0.4;
      const sz = 2.0 + u * 23.0 * stretch;
      const r = 4.5 - u * 1.1;
      ell(sx, sy, sz, r, r, r, i % 3 === 0 ? fernDark : fern);
    }
    // Tightly coiled spiral head (smooth botanical 1.7 turns curling inward toward deep-green eye!)
    const coilCX = -1.6, coilCZ = 30.8 * stretch;
    const totalPts = 30;
    for (let j = 0; j <= totalPts; j++) {
      const u = j / totalPts;
      const ang = -0.35 + u * (Math.PI * 3.35 - uncurl);
      const rad = 12.6 * Math.pow(1 - u * 0.80, 0.90);
      const px = coilCX + Math.cos(ang) * rad;
      const pz = coilCZ + Math.sin(ang) * rad;
      const r = 3.9 - u * 2.2;
      const mat = u > 0.78 ? fernDark : (u > 0.45 ? fernBright : (j % 4 === 0 ? fernDark : fern));
      ell(px, 0, pz, r, r * 1.05, r, mat);
      if (j % 5 === 1 && j < totalPts - 6) {
        const bx = px + Math.cos(ang) * (r * 0.82);
        const bz = pz + Math.sin(ang) * (r * 0.82);
        ell(bx, 0, bz, 1.65, 1.5, 1.65, fernBright);
      }
    }

    // Two tiny unfurling basal leaflet sprouts near soil base
    gid = 4; strong = true;
    ell(-7.2, 2.0, 10.5, 4.2, 2.0, 2.2, fernBright);
    ell(-9.6, 2.5, 11.8, 2.6, 1.6, 1.6, fern);
    gid = 5; strong = true;
    ell(6.0, -1.5, 7.8, 3.6, 1.8, 1.9, fern);

    // 3. Glossy hanging sky-blue teardrop dewdrop dangling off the outer coil shoulder
    const dAng = 0.08 - uncurl * 0.4;
    const dx = coilCX + Math.cos(dAng) * 14.2;
    const dz = coilCZ + Math.sin(dAng) * 14.2 - 3.6 + Math.sin(ph * 2) * 0.6;
    gid = 6; strong = true;
    ell(dx, 0.8, dz, 3.1, 3.1, 3.6, dew);
    ell(dx, 0.8, dz + 3.0, 1.7, 1.7, 2.4, dew);

    // Bright specular twinkle on dewdrop & tiny golden spring pollen sparkles
    const ds = scr(dx, 2.0, dz + 1.0);
    sparks.push([ds[0] - 1, ds[1] - 1, (t % 16 < 6) ? 1 : 0, WHITE]);
    if (t % 24 < 10) {
      const sp = scr(coilCX - 10, 0, coilCZ + 13);
      sparks.push([sp[0], sp[1], t % 24 < 3 || t % 24 > 7 ? 1 : 2, GOLD]);
    }
    if ((t + 12) % 24 < 8) {
      const sp2 = scr(12, 0, 14);
      sparks.push([sp2[0], sp2[1], 1, AQUA]);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      if (r === 0) { put(x, y, c); continue; }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return dewdrop_fern_fiddlehead_iso;
},
function(){
const star_gazer_astronomer_iso = (() => {
  // 望遠鏡を抱える星見の天文学者 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [32, 20, 56], L = hi || [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLDHI = hx("#fff4a6"), STARCOL = hx("#ffd24a");
  const navy = ramp("#2c4284", 0.58, [18, 16, 46], [136, 168, 232]);
  const navyLt = ramp("#3b5ba4", 0.52, [20, 22, 56], [164, 198, 248]);
  const gold = ramp("#f0bd42", 0.50, [82, 38, 22], [255, 250, 204]);
  const skin = ramp("#f0be96", 0.48, [94, 48, 52], [255, 244, 226]);
  const beard = ramp("#6e4434", 0.56, [34, 18, 26], [176, 128, 100]);
  const boots = ramp("#4a3038", 0.54, [24, 14, 24], [142, 114, 124]);
  const brass = ramp("#e8a836", 0.52, [74, 30, 18], [255, 244, 186]);
  const lens = ramp("#72d4ff", 0.44, [24, 62, 134], [244, 254, 255]);
  const SPEC = hx("#28203a"), LENS = hx("#a8e8ff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.0;
    const nod = Math.sin(ph) * 0.08;
    // Character oriented facing front-right (+X side toward upper-right sky)
    const baseM = Rz(-0.35);
    curM = baseM; curT = [-1.5, 1.5, -2.0 + bob];

    // 1. Sturdy dark leather boots peeking under starry robe
    gid = 1; strong = true;
    ell(-3.2, 4.2, 1.0, 3.8, 3.2, 2.4, boots);
    ell(4.6, 2.0, 1.0, 3.8, 3.2, 2.4, boots);

    // 2. Flared navy-blue robe with gold bottom hem & twinkling gold star specks
    gid = 2; strong = true;
    cyl(0, 0, 1.8, 22.0, 12.2, 7.6, navy, (x, y, z) => {
      if (z < 4.0) return gold;
      const a = Math.atan2(y, x);
      const cell = Math.floor((a + 4) * 3.5) * 7 + Math.floor(z / 4.2) * 13;
      if (cell % 11 === 0) {
        const fa = (((a + 4) * 3.5) % 1) - 0.5;
        const fz = ((z / 4.2) % 1) - 0.5;
        if (Math.abs(fa) + Math.abs(fz) < 0.28) return gold;
      }
      return navy;
    });

    // Shoulder capelet + shiny gold medallion clasp
    gid = 3; strong = true;
    cyl(0, 0, 16.5, 22.8, 10.6, 7.2, navyLt, (x, y, z) => z < 17.8 ? gold : navyLt);
    gid = 4; strong = false;
    ell(6.8, 5.2, 20.6, 2.1, 2.1, 2.1, gold);

    // 3. Cute chibi head + tucked brown hair/beard + round wire spectacles
    gid = 5; strong = true;
    ell(0.5, 0.2, 27.6, 7.4, 7.4, 6.8, skin);
    gid = 6; strong = false;
    ell(-1.6, -2.0, 26.8, 6.6, 6.4, 6.2, beard);
    // Tiny round spectacles stamped crisply right onto the visible peach face!
    const fPos = scr(6.4, 5.2, 28.0);
    stamps.push([fPos[0], fPos[1] - 1, fPos[2] + 6.5, [
      "KK.KK",
      "KLKLL",
      "KK.KK"
    ]]);

    // 4. Oversized pointed astronomer hat with gold trim band & curved tip
    const hatM = mul(baseM, Ry(-0.18 + nod * 0.5));
    const hBase = [0.5, 0.2, 31.6];
    curM = hatM;
    curT = [
      baseM[0] * hBase[0] + baseM[1] * hBase[1] + baseM[2] * hBase[2] - 1.5,
      baseM[3] * hBase[0] + baseM[4] * hBase[1] + baseM[5] * hBase[2] + 1.5,
      baseM[6] * hBase[0] + baseM[7] * hBase[1] + baseM[8] * hBase[2] - 2.0 + bob
    ];
    gid = 7; strong = true;
    cyl(0, 0, -0.5, 1.5, 13.4, 12.6, navyLt, (x, y, z) => Math.hypot(x, y) > 11.4 ? gold : navyLt);
    gid = 8; strong = true;
    cyl(0, 0, 1.2, 4.2, 8.2, 7.4, gold);
    gid = 9; strong = true;
    cyl(0, 0, 4.0, 14.5, 7.4, 3.2, navy, (x, y, z) => (z > 8.5 && z < 10.6 && x > 2.2) ? gold : navy);
    // Curved floppy pointed tip bending slightly back-left
    gid = 10; strong = true;
    ell(-2.2, -0.5, 15.8, 3.2, 3.2, 3.0, navy);
    ell(-4.8, -1.0, 17.6, 2.0, 2.0, 2.0, gold);

    // 5. Raised arms cradling a gleaming stepped brass refracting telescope aimed up-right!
    curM = baseM; curT = [-1.5, 1.5, -2.0 + bob];
    gid = 11; strong = true;
    ell(7.0, 4.2, 20.5, 3.2, 2.8, 2.8, navyLt);
    ell(10.8, 3.2, 22.8, 2.2, 2.2, 2.2, skin);
    ell(3.5, 7.8, 20.2, 2.8, 2.8, 2.8, navyLt);
    ell(7.4, 8.2, 21.8, 2.0, 2.0, 2.0, skin);

    const scopeM = mul(baseM, mul(Ry(1.08 - nod), Rz(0.18)));
    const spPivot = [9.5, 5.6, 21.6];
    curM = scopeM;
    curT = [
      baseM[0] * spPivot[0] + baseM[1] * spPivot[1] + baseM[2] * spPivot[2] - 1.5,
      baseM[3] * spPivot[0] + baseM[4] * spPivot[1] + baseM[5] * spPivot[2] + 1.5,
      baseM[6] * spPivot[0] + baseM[7] * spPivot[1] + baseM[8] * spPivot[2] - 2.0 + bob
    ];
    gid = 12; strong = true;
    cyl(0, 0, -5.0, 4.5, 1.9, 2.3, brass);
    gid = 13; strong = true;
    cyl(0, 0, 4.2, 13.8, 2.7, 3.3, brass);
    gid = 14; strong = true;
    cyl(0, 0, 12.8, 14.5, 3.7, 3.8, gold);
    gid = 15; strong = true;
    cyl(0, 0, 14.4, 15.6, 3.1, 3.1, lens);

    // 6. Twinkling bright golden star floating above the astronomer's telescope!
    curM = baseM; curT = [-1.5, 1.5, -2.0 + bob];
    const sPt = scr(19.0, 2.0, 42.5 + Math.sin(ph * 2) * 1.4);
    const pulse = (t % 24 < 12) ? 4 : 3;
    sparks.push([sPt[0], sPt[1], pulse, STARCOL, 1]);
    const s2 = scr(-13.0, -4.0, 36.0);
    if ((t + 10) % 24 < 10) sparks.push([s2[0], s2[1], 1, GOLDHI, 0]);
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    // Stamps (round spectacles!)
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          buf[y * size + x] = ch === "K" ? SPEC : LENS;
        }
      }
    }
    // Crisp glowing golden star with dark outline on big floating star
    for (const q of sparks) {
      const x = Math.max(7, Math.min(size - 8, q[0]));
      const y = Math.max(7, Math.min(size - 8, q[1]));
      const r = q[2], c = q[3], big = q[4];
      if (big) {
        const pts = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
        for (let k = 2; k <= r + 1; k++) {
          pts.push([-k, 0], [k, 0], [0, -k], [0, k]);
        }
        for (const p of pts) {
          for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + p[0] + d[0], y + p[1] + d[1], OUT);
        }
        for (const p of pts) put(x + p[0], y + p[1], Math.abs(p[0]) + Math.abs(p[1]) <= 1 ? WHITE : (Math.abs(p[0]) + Math.abs(p[1]) <= 2 ? GOLDHI : c));
      } else {
        put(x, y, WHITE);
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? c : WHITE;
          put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return star_gazer_astronomer_iso;
},
function(){
const upload_cloud_arrow_iso = (() => {
  // 雲へ昇るアップロードアイコン 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [28, 52, 126], L = hi || [244, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.42), mix(b, L, 0.80)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), HALO = hx("#b6f0ff"), CYAN = hx("#6ed4ff");
  const cloud = ramp("#6db8fa", 0.54, [32, 62, 146], [244, 252, 255]);
  const cloudBase = ramp("#4b92e8", 0.52, [26, 48, 122], [202, 232, 255]);
  const arrow = ramp("#f4f8ff", 0.50, [48, 68, 126], [255, 255, 255]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      out.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    return out;
  }
  // Extruded prism in XZ plane (depth along Y)
  function ypr(y0, y1, pts, mat) {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > b) b = p[0];
      if (p[1] < c) c = p[1]; if (p[1] > d) d = p[1];
    }
    const pl = polyPlanes(pts);
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    add(0, { pl, c: [(a + b) / 2, (y0 + y1) / 2, (c + d) / 2], r: Math.hypot(b - a, y1 - y0, d - c) / 2, mat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const cloudBob = Math.sin(ph * 2) * 1.2;
    const u = (t % 24) / 24;
    // Smooth elastic rise of the white arrow through the center of the cloud
    let arrowZ;
    if (u < 0.65) {
      const q = u / 0.65;
      arrowZ = -7.0 + Math.sin(q * Math.PI * 0.5) * 14.5;
    } else {
      const q = (u - 0.65) / 0.35;
      arrowZ = 7.5 - Math.pow(q, 2) * 14.5;
    }
    const baseM = mul(Rz(-0.42), Rx(0.14));
    curM = baseM; curT = [0, 0, cloudBob - 1.0];

    // 1. Fluffy plump 3D volumetric blue cloud (unified oid=1 so puffs blend cleanly into one soft mass!)
    gid = 1; strong = false;
    // Wide flat-bottomed cloud pillow base
    ell(-13.5, 0, -1.5, 11.4, 9.8, 9.2, cloudBase);
    ell(13.8, 0, -1.5, 11.0, 9.8, 9.0, cloudBase);
    ell(0, 0, -2.5, 16.5, 10.6, 8.6, cloudBase);
    // Soft upper bulbous billows
    ell(-11.0, -0.5, 5.5, 10.6, 9.2, 9.8, cloud);
    ell(1.0, -1.2, 12.2, 13.0, 10.4, 12.0, cloud);
    ell(12.2, -0.4, 6.2, 9.8, 8.8, 9.2, cloud);

    // 2. Bold chunky 3D extruded white upload arrow emerging cleanly at the front-center!
    gid = 2; strong = true;
    const ay = 10.8;
    // Arrowhead triangle prism (CCW in XZ!)
    ypr(ay - 3.6, ay + 2.8, [[-11.8, arrowZ + 6.8], [11.8, arrowZ + 6.8], [0, arrowZ + 19.6]], arrow);
    // Arrow shaft block
    box(0, ay - 0.4, arrowZ + 0.4, 4.9, 3.2, 6.8, arrow);

    // 3. Completion halo pulse ring above the arrow tip when it reaches its peak!
    if (u > 0.42 && u < 0.88) {
      const hu = (u - 0.42) / 0.46;
      const hr = 4.0 + hu * 8.5;
      const hp = scr(0, ay, arrowZ + 20.5);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const px = hp[0] + Math.round(Math.cos(a) * hr);
        const py = hp[1] + Math.round(Math.sin(a) * hr * 0.55);
        sparks.push([px, py, 0, i % 2 === 0 ? WHITE : HALO]);
      }
    }

    // Crisp side twinkle spark on right cloud puff
    const sp = scr(18.5, 6.0, 1.5);
    if ((t + 8) % 24 < 10) sparks.push([sp[0], sp[1], (t + 8) % 24 < 3 ? 2 : 1, CYAN]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      if (r === 0) { put(x, y, c); continue; }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return upload_cloud_arrow_iso;
},
function(){
const otter_floating_clam_iso = (() => {
  // 仰向けで貝を叩くラッコ 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    const D = sh || [48, 22, 34], L = hi || [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe88a"), FOAM = hx("#e4f6ff"), EYE = hx("#251728");
  const water = ramp("#2e80d6", 0.56, [18, 38, 96], [190, 238, 255]);
  const waterHi = ramp("#6ec4fa", 0.42, [34, 84, 158], [244, 254, 255]);
  const fur = ramp("#8f5e42", 0.56, [44, 20, 28], [218, 178, 146]);
  const furDk = ramp("#633e2d", 0.56, [30, 14, 22], [174, 130, 106]);
  const belly = ramp("#ecd2b0", 0.44, [96, 62, 58], [255, 250, 238]);
  const clam = ramp("#e8a4b2", 0.50, [86, 36, 64], [255, 236, 242]);
  const clamRib = ramp("#c6788e", 0.52, [68, 26, 52], [246, 202, 214]);
  const stone = ramp("#888ea8", 0.54, [38, 36, 62], [220, 226, 244]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }

  const LX = -0.32, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    // Double-tap "kon-kon!" stone tapping rhythm (2 taps per 48-frame cycle)
    const tapCycle = (t % 24) / 24;
    const tapLift = tapCycle < 0.25 ? Math.sin((tapCycle / 0.25) * Math.PI) * 5.2
      : (tapCycle > 0.35 && tapCycle < 0.60 ? Math.sin(((tapCycle - 0.35) / 0.25) * Math.PI) * 4.8 : 0);
    const impact = (tapCycle >= 0.24 && tapCycle <= 0.31) || (tapCycle >= 0.59 && tapCycle <= 0.66);

    const baseM = Rz(-0.56);
    curM = baseM; curT = [0, 0, -4.0];

    // 1. Chunky rounded isometric blue water pool slab with animated concentric ripple bands
    gid = 1; strong = true;
    cyl(0, 0, -4.5, 0.5, 25.4, 26.2, water, (x, y, z) => {
      if (z < -0.5) return water;
      const r = Math.hypot(x * 0.9, y * 1.15);
      const rip = ((r - t * 0.7) % 8 + 8) % 8;
      if (r > 23.0 || (rip < 1.3 && r > 12.0)) return waterHi;
      return water;
    });

    // Floating otter shifted gently vertically with bob
    curT = [-1.0, 1.0, -2.5 + bob];

    // 2. Dark brown paddle tail + two webbed hind flippers gently kicking
    const kick = Math.sin(ph * 4) * 1.4;
    gid = 2; strong = true;
    ell(-20.0, 0.5, 1.5 + kick * 0.5, 7.6, 3.6, 2.2, furDk);
    ell(-13.8, -4.8, 3.8 + kick, 3.4, 2.4, 3.0, furDk);
    ell(-13.8, 5.2, 3.6 - kick, 3.4, 2.4, 3.0, furDk);

    // 3. Plump chestnut otter torso lying happily on its back + fluffy cream belly pad
    gid = 3; strong = true;
    ell(-3.0, 0, 2.2, 13.5, 8.8, 5.8, fur);
    gid = 4; strong = false;
    ell(-2.5, 0.4, 5.2, 9.8, 6.4, 3.4, belly);

    // 4. Cute round otter head tilted warmly toward right-front + tiny ears + cream muzzle
    gid = 5; strong = true;
    ell(11.6, 0.6, 6.2, 8.2, 8.2, 7.2, fur);
    gid = 6; strong = false;
    ell(13.8, 3.6, 6.8, 5.4, 5.2, 4.4, belly);
    gid = 7; strong = true;
    ell(8.6, -5.8, 11.4, 2.2, 2.0, 2.2, furDk);
    ell(15.2, -4.2, 10.6, 2.2, 2.0, 2.2, furDk);
    // Cute eyes and dark button nose stamped crisply right onto the front cream muzzle!
    const face = scr(15.2, 5.4, 6.4);
    stamps.push([face[0], face[1], face[2] + 9, [
      "K...K",
      "..K.."
    ]]);

    // 5. Ribbed pinkish-ivory scalloped clam shell resting on otter's belly!
    gid = 8; strong = true;
    ell(-2.0, 0.8, 9.2, 5.8, 6.2, 3.8, clam, (x, y, z) => {
      const a = Math.atan2(y - 0.8, x + 2.0);
      return Math.abs(((a * 5 / Math.PI) % 1 + 1) % 1 - 0.5) < 0.14 ? clamRib : clam;
    });

    // 6. Front otter paws: left paw steadying clam, right paw tapping a gray river pebble!
    gid = 9; strong = true;
    ell(1.8, 6.0, 8.4, 2.8, 2.4, 2.2, furDk);
    gid = 10; strong = true;
    ell(-3.2, 2.2, 12.2 + tapLift, 2.6, 2.4, 2.1, furDk);
    gid = 11; strong = true;
    ell(-3.0, 1.0, 13.6 + tapLift, 3.1, 2.8, 2.4, stone);

    // Impact golden kon-kon twinkle spark & foam droplets when pebble hits shell!
    if (impact) {
      const ip = scr(-3.0, 1.0, 13.0);
      sparks.push([ip[0], ip[1] - 2, 2, GOLD]);
    }
    const fw = scr(-17.0, 7.0, 0.2);
    if ((t + 4) % 18 < 8) sparks.push([fw[0], fw[1], 0, FOAM]);
    const fw2 = scr(18.0, 6.0, 0.2);
    if ((t + 12) % 18 < 8) sparks.push([fw2[0], fw2[1], 0, FOAM]);
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        if (rows[j][k] === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        put(x, y, EYE);
      }
    }
    for (const q of sparks) {
      const x = Math.max(4, Math.min(size - 5, q[0]));
      const y = Math.max(4, Math.min(size - 5, q[1]));
      const r = q[2], c = q[3];
      if (r === 0) { put(x, y, c); continue; }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return otter_floating_clam_iso;
},
function(){
const steaming_pork_bun_iso = (() => {
  // ふっくら割れた熱々肉まん 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk;
    const D = sh || [70, 72, 102], L = hi || [255, 255, 252];
    return [mix(b, D, d), mix(b, D, d * 0.40), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }

  const OUT = hx("#251728"), MIST = hx("#f7f9ff"), MISTL = hx("#9a9ec0");
  const dough = ramp("#f4f2ee", 0.44, [88, 88, 120], [255, 255, 255]);
  const crease = ramp("#aeb4cb", 0.56, [60, 62, 98], [224, 228, 240]);
  const paper = ramp("#ccb08c", 0.46, [82, 58, 52], [244, 232, 210]);
  const paperEdge = ramp("#a48866", 0.50, [62, 42, 40], [220, 200, 174]);
  const filling = ramp("#b85822", 0.58, [58, 20, 20], [255, 198, 118]);

  let prims = [], mist = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function puff(x, y, r) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r + 0.6) mist.push([x + i, y + j]);
    }
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.50 ? 3 : l > 0.12 ? 2 : l > -0.36 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Soft mochi-like breathing bounce (squash & stretch twice per 48-frame cycle)
    const sq = Math.sin(ph * 2) * 0.055;
    const radXY = 21.8 * (1 + sq);
    const radZ = 15.8 * (1 - sq * 1.4);

    // 1. Round tan parchment steamer liner underneath the bun
    gid = 1; strong = true;
    cyl(0, 0, -2.6, 0.2, 22.8, 22.2, paper, (x, y, z) => {
      const r = Math.hypot(x, y);
      const a = Math.atan2(y, x);
      const rim = r > 19.6 + Math.sin(a * 16) * 1.2;
      if (r > 21.4 + Math.sin(a * 16) * 0.8) return null;
      return rim ? paperEdge : paper;
    });

    // 2. Super plump pillowy white steamed bun with twisted spiral pleats molded into top dome!
    gid = 2; strong = true;
    ell(0, 0, radZ * 0.72, radXY, radXY, radZ, dough, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z > radZ * 0.72 && r < 16.0) {
        const a = Math.atan2(y, x) + r * 0.085;
        const p = Math.abs((((a * 7 / (Math.PI * 2)) % 1) + 1) % 1 - 0.5);
        if (p < 0.12 && r > 2.2) return crease;
      }
      return dough;
    });

    // 3. Soft split crown peak petals parted slightly to expose juicy golden-brown pork filling!
    const topZ = radZ * 1.62;
    gid = 3; strong = true;
    ell(0, 0, topZ - 0.8, 5.2, 5.2, 3.6, filling);
    gid = 4; strong = false;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      ell(Math.cos(a) * 6.2, Math.sin(a) * 6.2, topZ - 0.4, 4.2, 4.2, 3.2, dough);
    }

    // 4. Cozy billowing white steam puffs drifting up from the split crown!
    const sp = scr(0, 0, topZ + 3.2);
    for (let k = 0; k < 5; k++) {
      const u = ((t * 0.75 + k * 5.0) % 24) / 24;
      const sx = sp[0] + Math.round(Math.sin(u * 5.5 + ph) * 3.0);
      const sy = sp[1] - Math.round(u * 21.0);
      const r = u < 0.28 ? 3 : u < 0.72 ? 4 : 3;
      if (u < 0.90 && sy >= 7) puff(sx, sy, r);
    }
  }

  function render(t) {
    prims = []; mist = []; nid = 0; gid = 0; strong = false;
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
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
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
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const mx = m[0] + d[0], my = m[1] + d[1];
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) buf[my * size + mx] = MISTL;
      }
    }
    for (const m of mist) {
      const mx = m[0], my = m[1];
      if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2) buf[my * size + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return steaming_pork_bun_iso;
},
function(){
const flexed_bicep_spark_iso = (() => {
  // 力こぶが光る元気な腕 12fps・48コマ（2:1アイソメ3D）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, sh, hi) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk;
    const D = sh || [78, 30, 38], L = hi || [255, 244, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.30), mix(b, L, 0.68)].map(pack);
  }

  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe24a"), GOLDHI = hx("#fff6a8");
  const skin = ramp("#f09e6c", 0.54, [82, 28, 36], [255, 238, 210]);
  const skinHi = ramp("#f8ba8c", 0.46, [98, 36, 36], [255, 248, 228]);
  const cuffRed = ramp("#e03c44", 0.56, [64, 16, 34], [255, 198, 192]);
  const bandWht = ramp("#f4f4f8", 0.44, [72, 68, 98], [255, 255, 255]);
  const sleeveIn = ramp("#561c28", 0.58, [26, 10, 18], [134, 48, 56]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) {
      const r3 = r * 3;
      for (let c = 0; c < 3; c++) o[r3 + c] = A[r3] * B[c] + A[r3 + 1] * B[3 + c] + A[r3 + 2] * B[6 + c];
    }
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat, step) {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
      seg.push(l); tot += l;
    }
    const n = Math.max(1, Math.ceil(tot / (step || 2.0)));
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0;
      const a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
    }
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }

  const LX = -0.35, LY = 0.48, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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
      const A = ex * ex + ey * ey + ez * ez;
      const B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Energetic flex contraction twice per 48-frame cycle ("guh!")
    const flex = Math.pow(Math.max(0, Math.sin(ph * 2)), 1.5);
    const tremor = (flex > 0.7 && t % 2 === 0) ? 0.55 : 0;
    const baseM = Rz(-0.42);
    curM = baseM; curT = [-1.5, 1.5, -4.0];

    // 1. Sporty cropped red-and-white shoulder sleeve cuff on left end
    curM = mul(baseM, Ry(-Math.PI * 0.5));
    curT = [-17.0, 7.2, 1.8];
    gid = 1; strong = true;
    cyl(0, 0, -2.5, 4.2, 8.8, 9.2, cuffRed, (x, y, z) => z > 1.8 && z < 3.1 ? bandWht : cuffRed);
    gid = 2; strong = false;
    cyl(0, 0, -3.2, -2.2, 7.6, 7.6, sleeveIn);

    // 2. Muscular upper arm + BIG bulging flexed bicep dome rising on flex peak!
    curM = baseM; curT = [-1.5, 1.5, -4.0];
    gid = 3; strong = true;
    ell(-13.2, 0, 5.2, 8.4, 7.4, 7.6, skin);
    ell(-4.0, 0, 3.2, 10.6, 7.8, 6.8, skin);
    gid = 4; strong = true;
    // Iconic rounded glowing bicep peak swelling up vigorously on flex
    const bRad = 9.8 + flex * 2.4;
    ell(-7.4, 0.2, 11.4 + flex * 2.4, bRad, 8.4 + flex * 0.8, 9.8 + flex * 2.6, skinHi);

    // 3. Sturdy bent elbow + tapering forearm angling sharply upward-right
    const pullX = flex * 2.4;
    gid = 5; strong = true;
    chain([[7.0, 0, 2.2], [12.4 - pullX * 0.4, 0, 9.8], [15.4 - pullX, 0, 19.2 + tremor]], 7.6, 5.6, skin, 2.1);

    // 4. Chunky red-and-white sporty sweatband wristband around the wrist
    const wristX = 15.4 - pullX, wristZ = 21.2 + tremor;
    gid = 6; strong = true;
    cyl(wristX, 0, wristZ - 2.6, wristZ + 2.6, 6.4, 6.4, cuffRed, (x, y, z) => Math.abs(z - wristZ) < 1.1 ? bandWht : cuffRed);

    // 5. Clenched 3D cartoon fist (palm + 4 knuckle ridges + curled thumb!)
    gid = 7; strong = true;
    const fx = wristX - 1.2, fz = wristZ + 7.2;
    ell(fx, 0, fz, 6.4, 6.0, 5.8, skinHi);
    for (let i = 0; i < 4; i++) {
      gid = 8 + i; strong = false;
      ell(fx - 4.0 + i * 2.6, 4.4, fz + 2.2 - Math.abs(i - 1.5) * 0.5, 1.9, 2.2, 2.3, skin);
    }
    gid = 12; strong = true;
    ell(fx - 1.8, 5.4, fz - 1.8, 4.4, 2.2, 2.4, skin);

    // 6. Golden strength sparks & pop lines bursting from bicep peak on contraction!
    const bp = scr(-7.4, 0, 24.5 + flex * 2.8);
    if (flex > 0.3) {
      const r = flex > 0.72 ? 3 : 2;
      sparks.push([bp[0] - 6, bp[1] - 3, r, GOLD]);
      sparks.push([bp[0] + 6, bp[1] - 5, flex > 0.72 ? 2 : 1, GOLDHI]);
    } else if (t % 16 < 8) {
      sparks.push([bp[0] - 4, bp[1] - 2, 2, GOLD]);
    }
    const fp = scr(fx, 4, fz + 8);
    if (flex > 0.55) sparks.push([fp[0] + 5, fp[1] + 2, 2, GOLD]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
    for (const q of sparks) {
      const x = Math.max(5, Math.min(size - 6, q[0]));
      const y = Math.max(5, Math.min(size - 6, q[1]));
      const r = q[2], c = q[3];
      for (let k = 1; k <= r; k++) {
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          put(x - k + d[0], y + d[1], OUT); put(x + k + d[0], y + d[1], OUT);
          put(x + d[0], y - k + d[1], OUT); put(x + d[0], y + k + d[1], OUT);
        }
      }
      put(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const cc = k === r ? c : WHITE;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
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
return flexed_bicep_spark_iso;
}
]);
