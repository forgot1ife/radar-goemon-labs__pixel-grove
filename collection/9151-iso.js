window.pixelBatch("9151-iso",[
function(){
const char_tennis_player_iso = (() => {
  // テニス選手　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 66, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#563018", "#965a28", "#cc883e", "#ecb662", "#fce098");
  const wear = rmp("#7c8aa8", "#b4c2d8", "#dde6f4", "#f4f8ff", "#ffffff");
  const blue = rmp("#1a3478", "#2a56be", "#4282f0", "#76aeff", "#b8d6ff");
  const red = rmp("#5e1626", "#a42436", "#dc3c48", "#f6686e", "#ffa6a4");
  const mesh = rmp("#7a889e", "#aab8ce", "#d4deec", "#edf2f8", "#ffffff");
  const ballY = rmp("#8c8a12", "#c8cc1a", "#e8f02c", "#f6ff6e", "#ffffb8");
  const cheek = hx("#ff8e8c"), smile = hx("#8f343a");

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
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 14) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      let za = (q[2] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zb = (q[3] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zsg = 1;
      if (za > zb) { const w = za; za = zb; zb = w; zsg = -1; }
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = zsg;
      } else {
        if (hiA < lo) return false;
        s = hiA;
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.abs(Math.sin(ph * 2)) * 2.4;
    const swing = Math.sin(ph * 2 - 0.3) * 0.34;
    const tz = 8.5 + bounce;
    const hz = 31.8 + bounce * 1.05;

    // Sporty legs & white-blue sneakers
    grp(() => {
      cyl(-1.6, 4.2, bounce * 0.5, 9.2 + bounce * 0.5, 2.3, 2.4, skin);
      ell(0.2, 4.4, bounce * 0.5 + 1.8, 3.8, 2.6, 1.9, wear, (x, y, z) => z < bounce * 0.5 + 1.6 ? blue : wear);
    }, true);
    grp(() => {
      cyl(2.0, -4.0, bounce * 0.5, 9.2 + bounce * 0.5, 2.3, 2.4, skin);
      ell(3.8, -4.0, bounce * 0.5 + 1.8, 3.8, 2.6, 1.9, wear, (x, y, z) => z < bounce * 0.5 + 1.6 ? blue : wear);
    }, true);

    // Crisp white tennis polo & pleated skirt with royal blue accent hem
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 4.8, 9.2, 7.0, wear, (x, y, z) => z < tz + 0.0 ? blue : wear);
      cyl(0, 0, tz + 4.6, tz + 14.6, 6.8, 7.4, wear, (x, y, z) => {
        if (z > tz + 13.0) return blue;
        if (Math.abs(y) > 5.6 && z > tz + 8.0) return blue;
        return wear;
      });
    }, true);

    // Left balance arm with wristband
    grp(() => {
      chain([[0.4, 7.6, tz + 12.6], [4.4, 10.6, tz + 9.2]], 2.2, 1.9, skin);
      ell(4.8, 11.0, tz + 8.8, 2.2, 2.2, 1.9, wear);
    }, true);

    // Right arm swinging red-and-white oval tennis racket with hollow string mesh
    const piv = [0.6, -7.8, tz + 13.0];
    grp(() => {
      xf(mm(rotZ(-0.22 + swing), rotY(0.18)), piv);
      chain([piv, [6.2, -11.4, tz + 12.6], [9.2, -12.8, tz + 14.2]], 2.2, 1.9, skin);
      ell(9.6, -13.0, tz + 14.5, 2.1, 2.1, 2.0, wear);
      // Handle
      cyl(9.6, -13.0, tz + 13.0, tz + 21.8, 1.1, 1.0, wear);
      // Oval red racket frame + hollow cross-hatched mesh strings
      const rcx = 9.6, rcy = -13.0, rcz = tz + 28.4;
      ell(rcx, rcy, rcz, 6.6, 1.4, 7.8, red, (x, y, z) => {
        const dx = (x - rcx) / 6.6, dz = (z - rcz) / 7.8;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.62) return red;
        if (Math.abs(((x - rcx) + 20) % 2.4 - 1.2) < 0.35 || Math.abs(((z - rcz) + 20) % 2.4 - 1.2) < 0.35) return mesh;
        return null;
      });
      endXf();
    }, true);

    // Bright yellow tennis ball bouncing near racket
    const ballZ = tz + 27.5 + Math.sin(ph * 4) * 4.5;
    grp(() => {
      ell(13.8, -10.5, ballZ, 2.6, 2.6, 2.6, ballY);
    }, true);

    // Head, golden-brown bouncy ponytail & azure sun visor
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.0, 0, hz + 2.2, 8.6, 9.4, 7.4, hair);
      ell(1.0, 0, hz + 6.4, 7.0, 8.0, 3.6, hair);
      // Blue sun visor cap + brim
      cyl(0.4, 0, hz + 3.4, hz + 5.8, 9.6, 9.5, blue);
      ell(6.8, 0, hz + 3.4, 6.2, 8.2, 1.4, blue);
      // Energetic bouncing ponytail
      chain([
        [-7.6, 1.6, hz + 4.8],
        [-12.8, 2.6, hz + 4.6 + Math.sin(ph * 2 - 0.8) * 2.2],
        [-16.4, 3.4, hz - 0.4 + Math.sin(ph * 2 - 1.2) * 2.8]
      ], 3.4, 1.8, hair);
    }, true);

    // Happy bright eyes & smile
    const fz = hz - 1.1;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 16);
      putDot([sx, py, fz], WHITE, -1, -1, 16);
      putDot([sx, py, fz], OUT, 0, 0, 16);
      putDot([sx, py, fz], OUT, -1, 0, 16);
      putDot([sx, py, fz], OUT, 0, 1, 16);
    }
    putDot([9.0, 4.9, fz - 2.2], cheek);
    putDot([8.4, -3.6, fz - 2.2], cheek);
    putDot([9.0, 0.4, fz - 2.8], smile);
    putDot([9.0, 0.4, fz - 2.8], smile, 1, 0);

    if (t % 24 < 7) star([15.2, -10.5, ballZ + 2.8], (t % 24 > 1 && t % 24 < 5) ? 2 : 1, hx("#ffffaa"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
return char_tennis_player_iso;
},
function(){
const char_painter_artist_iso = (() => {
  // 絵描きさん　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66, K = 1.12;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#3d201c", "#6e3a28", "#9c5838", "#c27c50", "#e2a678");
  const beret = rmp("#561524", "#982230", "#d4383a", "#f4645e", "#ff9e92");
  const smock = rmp("#7c8aa8", "#b4c2d8", "#dde6f4", "#f4f8ff", "#ffffff");
  const wood = rmp("#563218", "#945e2c", "#ca9252", "#e6bc80", "#f8dea8");
  const pants = rmp("#242038", "#3e3a5c", "#5e5a84", "#807ca8", "#a4a0c6");
  const silver = rmp("#444c6c", "#7c88b0", "#b8c6e4", "#e4ecfc", "#ffffff");
  const pR = rmp("#7a1a2a", "#c82a3c", "#f44c54", "#ff8484", "#ffc2c0");
  const pB = rmp("#1a3276", "#2858c0", "#428cf4", "#7ab8ff", "#bce0ff");
  const pY = rmp("#8e6014", "#d0981c", "#fcc82e", "#ffe46c", "#fff8b8");
  const pG = rmp("#184828", "#2a843c", "#46bc52", "#7ce078", "#b8f6b0");
  const cheek = hx("#ff8e8c"), smile = hx("#8f343a");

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
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 14) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      let za = (q[2] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zb = (q[3] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zsg = 1;
      if (za > zb) { const w = za; za = zb; zb = w; zsg = -1; }
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = zsg;
      } else {
        if (hiA < lo) return false;
        s = hiA;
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.0;
    const sw = Math.sin(ph * 2) * 0.28;
    const tz = 8.5 + bob;
    const hz = 31.8 + bob * 1.06;

    // Trousers & boots
    grp(() => {
      cyl(-1.6, 4.0, 0, 9.0, 2.5, 2.4, pants);
      ell(0.2, 4.2, 2.0, 3.8, 2.6, 2.0, wood);
    }, true);
    grp(() => {
      cyl(2.0, -3.8, 0, 9.0, 2.5, 2.4, pants);
      ell(3.8, -3.8, 2.0, 3.8, 2.6, 2.0, wood);
    }, true);

    // Roomy white artist smock with colorful paint splatters & red ribbon bow
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 14.5, 9.0, 7.6, smock, (x, y, z) => {
        if (x > 4.0 && Math.abs(y - 2.6) < 1.3 && Math.abs(z - (tz + 5.2)) < 1.2) return pR;
        if (x > 4.2 && Math.abs(y + 2.8) < 1.2 && Math.abs(z - (tz + 7.2)) < 1.2) return pB;
        if (y > 4.0 && Math.abs(x - 1.5) < 1.3 && Math.abs(z - (tz + 2.4)) < 1.2) return pY;
        if (z > tz + 12.6) return beret;
        return smock;
      });
      ell(6.8, 0, tz + 12.6, 2.2, 3.2, 1.5, beret);
    }, true);

    // Left arm holding wooden artist's palette with raised rainbow paint dabs
    const px = 6.2, py = 12.6, pz = tz + 8.6;
    grp(() => {
      chain([[0.8, 7.6, tz + 12.0], [5.2, 10.6, pz + 1.0]], 2.4, 2.1, smock);
      ell(5.8, 11.0, pz + 0.8, 2.0, 2.0, 1.9, skin);
      ell(px, py, pz, 6.2, 4.8, 1.2, wood);
      ell(px + 2.6, py + 1.2, pz + 1.4, 1.7, 1.5, 1.1, pR);
      ell(px + 0.2, py + 2.6, pz + 1.4, 1.7, 1.5, 1.1, pY);
      ell(px - 2.4, py + 1.6, pz + 1.4, 1.7, 1.5, 1.1, pB);
      ell(px - 1.6, py - 1.2, pz + 1.4, 1.6, 1.4, 1.1, pG);
    }, true);

    // Right arm waving paintbrush gracefully outward
    const piv = [0.6, -7.8, tz + 12.6];
    grp(() => {
      xf(mm(rotZ(-0.18 + sw), rotY(0.24)), piv);
      chain([piv, [6.6, -11.4, tz + 12.8], [9.4, -12.6, tz + 14.0]], 2.4, 2.1, smock);
      ell(9.8, -12.8, tz + 14.2, 2.1, 2.1, 2.0, skin);
      cyl(9.8, -12.8, tz + 12.2, tz + 23.0, 1.0, 0.9, wood);
      cyl(9.8, -12.8, tz + 22.8, tz + 25.0, 1.1, 1.1, silver);
      ell(9.8, -12.8, tz + 26.8, 1.8, 1.8, 2.6, (Math.floor(t / 12) % 2 === 0) ? pB : pR);
      endXf();
    }, true);

    // Head, fluffy brown hair & tilted puffy crimson beret
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.0, 0, hz + 1.8, 8.8, 9.4, 7.6, hair);
      ell(4.6, 0.4, hz + 4.8, 3.6, 7.0, 2.2, hair);
      ell(3.8, 7.2, hz + 1.4, 3.0, 2.6, 4.0, hair);
      xf(rotY(-0.22), [0, 0, hz + 6.2]);
      ell(-0.8, 0.4, hz + 7.2, 10.6, 10.4, 4.4, beret);
      cyl(-1.0, 0.4, hz + 11.2, hz + 13.4, 1.2, 0.8, beret);
      endXf();
    }, true);

    // Happy eyes & smile
    const fz = hz - 0.6;
    for (const [py0, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py0, fz], OUT, 0, -1, 14);
      putDot([sx, py0, fz], WHITE, -1, -1, 14);
      putDot([sx, py0, fz], OUT, 0, 0, 14);
      putDot([sx, py0, fz], OUT, -1, 0, 14);
      putDot([sx, py0, fz], OUT, 0, 1, 14);
    }
    putDot([9.0, 4.9, fz - 2.3], cheek);
    putDot([8.4, -3.6, fz - 2.3], cheek);
    putDot([9.0, 0.4, fz - 3.0], smile);
    putDot([9.0, 0.4, fz - 3.0], smile, 1, 0);

    // Colorful sparkling paint droplets around brush tip
    const dropCols = [hx("#ff6e84"), hx("#ffe45c"), hx("#62d4ff")];
    for (let k = 0; k < 3; k++) {
      const a = ph * 2 + k * 2.1;
      const q = [14.5 + Math.cos(a) * 4.0, -14.5 + Math.sin(a) * 4.0, tz + 26.5 + Math.sin(ph * 4 + k) * 3.0];
      star(q, (Math.sin(ph * 4 + k * 2) > 0.2) ? 2 : 1, dropCols[k]);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
return char_painter_artist_iso;
},
function(){
const mon_blue_slime_drop_iso = (() => {
  // 水スライム　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64, K = 0.90;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const slime = rmp("#143480", "#1e5ec8", "#2d92f2", "#6ec8ff", "#c4eeff");
  const dropC = rmp("#1e5ec8", "#2d92f2", "#64c0ff", "#a4e2ff", "#e8f8ff");
  const gloss = rmp("#a6e4ff", "#d4f4ff", "#f0fcff", "#ffffff", "#ffffff");
  const cheek = hx("#ff8eb0"), mouthC = hx("#162c66");

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 18) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph * 2);
    const bounce = Math.max(0, wave) * 7.5;
    const squash = wave < 0 ? (-wave) * 0.22 : -(wave) * 0.14;
    const sx = 1 + squash;
    const sz = 1 - squash * 0.78;
    const rx = 18.0 * sx, ry = 18.0 * sx, rz = 14.0 * sz;
    const cz = bounce + rz * 0.76;

    // Smooth jewel-like teardrop slime body (grouped so silhouette merges cleanly)
    const lag = Math.sin(ph * 2 - 0.8);
    grp(() => {
      ell(0, 0, cz, rx, ry, rz, slime, (x, y, z) => {
        if (x > 2 && y > 6 && z > cz + 3.0 && z < cz + rz * 0.7 && Math.hypot(x - 6, y - 10, z - (cz + rz * 0.45)) < 4.5) return gloss;
        return slime;
      });
      ell(-0.8 * lag, -0.8 * lag, cz + rz * 0.56, 12.8 * sx * 0.92, 12.8 * sx * 0.92, 9.5 * sz, slime);
      ell(-1.6 * lag, -1.4 * lag, cz + rz * 1.02, 7.6, 7.6, 7.2 * sz, slime);
      ell(-2.2 * lag, -1.8 * lag, cz + rz * 1.38, 3.6, 3.6, 4.4 * sz, slime);
    }, true);

    // Glossy specular shine patch on upper-left rounded dome
    putDot([4.0, 12.0, cz + rz * 0.52], WHITE, -1, 0, 22);
    putDot([4.0, 12.0, cz + rz * 0.52], WHITE, 0, 0, 22);
    putDot([4.0, 12.0, cz + rz * 0.52], WHITE, -1, 1, 22);
    putDot([4.0, 12.0, cz + rz * 0.52], hx("#c8f0ff"), -2, 1, 22);

    // Cute big shiny eyes, rosy cheeks & joyful smile
    const ef = rx * 0.96;
    const ez = cz + 0.8;
    for (const [py, px] of [[6.2, ef - 1.0], [-4.8, ef - 1.4]]) {
      putDot([px, py, ez], OUT, -1, -2, 22);
      putDot([px, py, ez], OUT, 0, -2, 22);
      putDot([px, py, ez], OUT, 1, -2, 22);
      putDot([px, py, ez], WHITE, -1, -1, 22);
      putDot([px, py, ez], OUT, 0, -1, 22);
      putDot([px, py, ez], OUT, 1, -1, 22);
      putDot([px, py, ez], OUT, -1, 0, 22);
      putDot([px, py, ez], OUT, 0, 0, 22);
      putDot([px, py, ez], OUT, 1, 0, 22);
      putDot([px, py, ez], OUT, -1, 1, 22);
      putDot([px, py, ez], OUT, 0, 1, 22);
      putDot([px, py, ez], OUT, 1, 1, 22);
    }
    putDot([ef - 0.2, 10.2, ez - 3.6], cheek);
    putDot([ef - 0.2, 10.2, ez - 3.6], cheek, 1, 0);
    putDot([ef - 1.2, -8.8, ez - 3.6], cheek);
    putDot([ef, 0.8, ez - 4.4], mouthC, -2, -1);
    putDot([ef, 0.8, ez - 4.4], mouthC, -1, 0);
    putDot([ef, 0.8, ez - 4.4], mouthC, 0, 0);
    putDot([ef, 0.8, ez - 4.4], mouthC, 1, 0);
    putDot([ef, 0.8, ez - 4.4], mouthC, 2, -1);

    // Leaping glossy blue water droplets arcing off sides on bounce
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 24) / 24;
      const side = k === 0 ? 1 : -1;
      const dist = 14.0 + u * 12.0;
      const dz = 10.0 + Math.sin(u * Math.PI) * 18.0;
      const dr = (1 - Math.abs(u - 0.5) * 1.4) * 3.2;
      if (dr > 1.2) {
        grp(() => {
          ell(-side * dist * 0.4, side * dist, dz, dr, dr, dr * 1.15, dropC);
        }, true);
        putDot([-side * dist * 0.4 + 1, side * dist + 1, dz + 1], WHITE, 0, 0, 22);
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
return mon_blue_slime_drop_iso;
},
function(){
const mon_goblin_archer_iso = (() => {
  // ゴブリン弓兵　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 67, K = 1.26;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#244420", "#3c722a", "#5ca83c", "#84cf54", "#b8ee86");
  const leather = rmp("#381e1c", "#663622", "#945230", "#ba7444", "#dc9a68");
  const cap = rmp("#2c1a1c", "#4c2e24", "#704632", "#966246", "#be8462");
  const wood = rmp("#442416", "#7a4424", "#b26c38", "#d89656", "#f2c284");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");
  const flint = rmp("#323446", "#585c74", "#868ca8", "#b6bce0", "#e4e8fa");
  const eyeY = hx("#ffe040"), strC = hx("#ece4cc"), mouthC = hx("#2e181c");

  let prims = [], stamps = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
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
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat, pat) {
    const capP = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(capP).flat(), c, r, mat, pat });
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function line3(a, b, c, tol = 14) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c, tol]); }
  function putDot(p, c, dx = 0, dy = 0, tol = 14) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      let lo = -1e9, hi = 1e9, bn = -1;
      const o = [X0 - c[0], Y0 - c[1], -c[2]];
      for (let a = 0; a < 3; a++) {
        const ext = e[a];
        const t1 = -ext - o[a], t2 = ext - o[a];
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; bn = a; }
        if (lo > hi) return false;
      }
      if (bn < 0) return false;
      s = hi; hnx = bn === 0 ? 1 : 0; hny = bn === 1 ? 1 : 0; hnz = bn === 2 ? 1 : 0;
    } else if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      const za = q[2], zb = q[3];
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (hiA < lo) return false;
        s = hiA;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const stepL = Math.max(0, Math.sin(ph * 4)) * 3.0;
    const stepR = Math.max(0, -Math.sin(ph * 4)) * 3.0;
    const bob = Math.abs(Math.sin(ph * 4)) * 1.1;
    const draw = 0.5 + 0.5 * Math.sin(ph * 2);
    const earW = Math.sin(ph * 4 - 0.5) * 1.2;
    const tz = 7.5 + bob;
    const hz = 26.8 + bob * 1.05;

    // Compact nimble goblin legs & leather boots
    grp(() => {
      cyl(-1.6, 4.2, stepL, 8.2 + bob * 0.4, 2.5, 2.3, skin);
      ell(0.2, 4.4, stepL + 1.8, 3.8, 2.6, 1.9, cap);
    }, true);
    grp(() => {
      cyl(2.0, -4.0, stepR, 8.2 + bob * 0.4, 2.5, 2.3, skin);
      ell(3.8, -4.0, stepR + 1.8, 3.8, 2.6, 1.9, cap);
    }, true);

    // Hunched leather vest torso & belt
    grp(() => {
      cyl(0, 0, tz - 1.2, tz + 3.4, 7.6, 6.8, leather);
      cyl(0, 0, tz + 3.2, tz + 5.2, 7.4, 7.2, cap);
      box(6.6, 0.2, tz + 4.2, 1.1, 1.8, 1.4, gold);
      cyl(0, 0, tz + 5.0, tz + 12.8, 6.6, 7.0, leather, (x, y, z) => x > 4.2 && Math.abs(y) < 1.8 ? skin : leather);
    }, true);

    // Large goblin head, bulbous nose, long pointed ears & leather cap
    grp(() => {
      ell(1.0, 0, hz, 8.6, 9.2, 7.6, skin);
      // Bulbous nose
      ell(9.6, 0.2, hz - 1.2, 2.4, 2.0, 1.8, skin);
      // Long pointed green ears sticking far out sideways
      prm(0, hz - 0.8, hz + 2.8, [
        [-1.0, 8.2], [-3.8, 16.5 + earW], [2.6, 10.6]
      ], skin);
      prm(0, hz - 0.8, hz + 2.8, [
        [-1.0, -8.2], [-3.8, -16.5 - earW], [2.6, -10.6]
      ], skin);
      // Leather ranger cap
      ell(-0.4, 0, hz + 4.6, 9.6, 10.0, 5.8, cap);
      cyl(0.2, 0, hz + 2.8, hz + 5.4, 9.8, 9.6, leather);
      box(9.2, 0.2, hz + 4.0, 1.0, 1.2, 1.2, gold);
    }, true);

    // Glowing mischievous yellow eyes & cheeky fang grin
    const fz = hz - 0.2;
    for (const [py, sx] of [[3.6, 9.2], [-2.8, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 16);
      putDot([sx, py, fz], eyeY, 0, 0, 16);
      putDot([sx, py, fz], eyeY, -1, 0, 16);
      putDot([sx, py, fz], OUT, 0, 1, 16);
    }
    putDot([8.8, 1.6, fz - 3.6], mouthC);
    putDot([9.0, 0.4, fz - 3.8], mouthC);
    putDot([8.8, -1.0, fz - 3.6], mouthC);
    putDot([8.8, 1.4, fz - 3.2], WHITE);

    // Left arm holding gnarled wooden hunting bow outward
    const bx = 15.2, by = 0.8, bz = tz + 8.8;
    const flex = draw * 2.2;
    grp(() => {
      chain([[1.0, 6.8, tz + 10.2], [8.0, 4.4, tz + 9.4], [14.0, 1.4, bz]], 2.4, 2.0, skin);
      chain([
        [bx - 3.8 - flex, by + 0.5, bz + 12.8],
        [bx - 0.8 - flex * 0.4, by + 0.2, bz + 7.5],
        [bx, by, bz],
        [bx - 0.8 - flex * 0.4, by - 0.2, bz - 7.5],
        [bx - 3.8 - flex, by - 0.5, bz - 12.8]
      ], 1.5, 1.5, wood);
    }, true);

    // Drawing right hand & string + arrow
    const pullX = 7.2 - draw * 3.0;
    grp(() => {
      chain([[1.0, -6.5, tz + 10.2], [4.2, -3.5, bz + 0.4], [pullX, -0.8, bz]], 2.3, 1.9, skin);
    }, true);
    const topTip = [bx - 3.8 - flex, by + 0.5, bz + 12.4];
    const botTip = [bx - 3.8 - flex, by - 0.5, bz - 12.4];
    const nockPt = [pullX, -0.4, bz];
    const arrowTip = [bx + 9.6 - draw * 1.8, by + 0.4, bz];
    line3(topTip, nockPt, strC, 16);
    line3(botTip, nockPt, strC, 16);
    line3(nockPt, arrowTip, hx("#d49e60"), 18);
    grp(() => {
      ell(arrowTip[0], arrowTip[1], arrowTip[2], 2.2, 1.4, 1.7, flint);
    }, true);
    if (draw > 0.72) star([arrowTip[0] + 1.5, arrowTip[1] + 0.8, arrowTip[2] + 1.5], draw > 0.9 ? 2 : 1, hx("#fff59e"));
  }

  function render(t) {
    prims = []; stamps = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (const l of lines) {
      const a = l[0], b = l[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) {
          const d = a[2] + (b[2] - a[2]) * k / n;
          if (!col[y * S + x] || dep[y * S + x] <= d + l[3]) put(x, y, l[2]);
        }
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
return mon_goblin_archer_iso;
},
function(){
const mon_skeleton_mage_iso = (() => {
  // 骸骨魔導士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 66, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const robe = rmp("#24123a", "#3c2064", "#58348c", "#7c52b4", "#a87ce0");
  const robeD = rmp("#140b24", "#201236", "#2e1a4c", "#42286a", "#583886");
  const bone = rmp("#7c726c", "#b8ae9e", "#e2dac8", "#f4efe2", "#fffcf6");
  const ruby = rmp("#5c0e22", "#a81832", "#f02c48", "#ff7888", "#ffd4d8");
  const eyeR = hx("#ff3c58"), eyeHi = hx("#ffc8ce"), sparkR = hx("#ff7888");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 16) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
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
      let lo = -1e9, hi = 1e9, bn = -1, bs = 1;
      const o = [ox - c[0], oy - c[1], oz - c[2]], d = [dx, dy, dz];
      for (let a = 0; a < 3; a++) {
        const ext = e[a];
        if (Math.abs(d[a]) < 1e-8) { if (Math.abs(o[a]) > ext) return false; continue; }
        let t1 = (-ext - o[a]) / d[a], t2 = (ext - o[a]) / d[a], sg = d[a] > 0 ? 1 : -1;
        if (t1 > t2) { const w = t1; t1 = t2; t2 = w; }
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; bn = a; bs = sg; }
        if (lo > hi) return false;
      }
      if (bn < 0) return false;
      s = hi; hnx = bn === 0 ? bs : 0; hny = bn === 1 ? bs : 0; hnz = bn === 2 ? bs : 0;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      let za = (q[2] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zb = (q[3] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zsg = 1;
      if (za > zb) { const w = za; za = zb; zb = w; zsg = -1; }
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = zsg;
      } else {
        if (hiA < lo) return false;
        s = hiA;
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

  function shade(l) { return l > 0.90 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hover = 2.6 + Math.sin(ph * 2) * 2.2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const sway = Math.sin(ph * 2 - 0.6);
    const hz = 31.5 + hover;

    // Tattered purple robe hovering above ground with jagged cutout hem + visible ivory ribcage
    grp(() => {
      cyl(0, 0, hover, 23.0 + hover, 12.2, 7.6, robe, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const rag = 3.2 + Math.sin(ang * 7) * 2.4;
        if (z < hover + rag) return null;
        if (x > 4.2 && Math.abs(y) < 3.6 && z > hover + 13.0 && z < hover + 21.8) {
          if (Math.abs((z - hover) % 2.4 - 1.2) < 0.55) return bone;
          return robeD;
        }
        return robe;
      });
      // Draped robe collar & sleeves
      cyl(0, 0, 20.5 + hover, 24.5 + hover, 10.6, 8.8, robe);
      chain([[1.0, 7.8, 22.0 + hover], [6.2, 10.0, 15.8 + hover]], 3.2, 3.6, robe);
      ell(7.0, 10.4, 15.0 + hover, 2.2, 2.2, 2.1, bone);
      chain([[1.4, -7.8, 22.0 + hover], [7.2, -11.4, 21.0 + hover + sway * 1.0]], 3.1, 3.5, robe);
      ell(8.0, -12.0, 21.0 + hover + sway * 1.0, 2.3, 2.3, 2.2, bone);
    }, true);

    // Sculpted ivory skull inside deep purple hood
    grp(() => {
      // Back & overhanging pointed hood
      ell(-2.4, 0, hz + 1.4, 10.6, 11.4, 10.8, robe);
      chain([
        [-4.0, 0, hz + 8.6],
        [-9.8, 0, hz + 10.2 + sway * 1.0],
        [-14.6, 0, hz + 6.4 + sway * 1.6]
      ], 6.4, 2.4, robe);
      ell(1.4, 0, hz, 8.0, 8.0, 7.6, bone);
      // Lower jaw / teeth block
      box(4.8, 0, hz - 5.2, 4.0, 4.2, 2.6, bone);
    }, true);

    // Dark hollow eye sockets with eerie glowing red pinpoints + nasal hole + teeth line
    const fz = hz + 0.0;
    for (const [py, sx] of [[2.8, 8.6], [-2.8, 8.2]]) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 0; dx++) {
        putDot([sx, py, fz], OUT, dx, dy, 16);
      }
      putDot([sx, py, fz], eyeR, 0, 0, 16);
      if (pulse > 0.45) putDot([sx, py, fz], eyeHi, -1, 0, 16);
    }
    putDot([8.6, 0.0, fz - 2.6], OUT, 0, 0, 16);
    for (let k = -2; k <= 2; k++) {
      putDot([8.6, k * 1.1, hz - 5.2], OUT, 0, 0, 16);
    }

    // Tall ivory bone staff + prongs cradling pulsing crimson ruby gem
    const sp = [9.2, -13.2, 21.6 + hover + sway * 1.0];
    grp(() => {
      xf(rotY(0.10), sp);
      cyl(sp[0], sp[1], sp[2] - 18.0, sp[2] + 15.6, 1.5, 1.7, bone);
      ell(sp[0], sp[1], sp[2] + 15.8, 3.0, 3.0, 2.0, bone);
      box(sp[0] + 2.8, sp[1], sp[2] + 19.0, 0.9, 1.0, 2.6, bone);
      box(sp[0] - 2.8, sp[1], sp[2] + 19.0, 0.9, 1.0, 2.6, bone);
      endXf();
    }, true);

    const gemPos = [sp[0] + 2.2, sp[1] + 0.0, sp[2] + 22.0];
    const gr = 4.6 + pulse * 0.9;
    grp(() => {
      ell(gemPos[0], gemPos[1], gemPos[2], gr * 0.9, gr * 0.9, gr * 1.15, ruby);
    }, true);
    putDot([gemPos[0] + 2, gemPos[1] + 2, gemPos[2] + 2], WHITE, -1, -1, 16);

    // Pulsing crimson sparks around ruby gem
    for (let k = 0; k < 2; k++) {
      const a = ph * 2 + k * Math.PI;
      star([gemPos[0] + Math.cos(a) * 7.6, gemPos[1] + Math.sin(a) * 7.6, gemPos[2] + Math.sin(a * 2) * 2.5], pulse > 0.5 ? 2 : 1, sparkR);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
return mon_skeleton_mage_iso;
},
function(){
const mon_sand_golem_iso = (() => {
  // 砂のゴーレム　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const sand = rmp("#5c3a1e", "#9e6e32", "#d4a04a", "#f0cb72", "#fce8aa");
  const sandD = rmp("#442818", "#784e24", "#a87434", "#cc984c", "#e6bc70");
  const runeA = rmp("#126094", "#1c9cd8", "#34d6ff", "#8cf0ff", "#e0fcff");
  const runeB = rmp("#1a80b8", "#30beee", "#6ae6ff", "#b8f6ff", "#ffffff");
  const grain = hx("#f6d27a"), grainD = hx("#d49e44");

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 18) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      let lo = -1e9, hi = 1e9, bn = -1;
      const o = [X0 - c[0], Y0 - c[1], -c[2]];
      for (let a = 0; a < 3; a++) {
        const ext = e[a];
        const t1 = -ext - o[a], t2 = ext - o[a];
        if (t1 > lo) lo = t1;
        if (t2 < hi) { hi = t2; bn = a; }
        if (lo > hi) return false;
      }
      if (bn < 0) return false;
      s = hi; hnx = bn === 0 ? 1 : 0; hny = bn === 1 ? 1 : 0; hnz = bn === 2 ? 1 : 0;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const armL = Math.sin(ph * 2) * 3.8;
    const armR = -Math.sin(ph * 2) * 3.8;
    const pulse = Math.sin(ph * 4) > 0;
    const runeM = pulse ? runeB : runeA;
    const tz = 13.0 + bob;

    const stonePat = (x, y, z) => {
      if (Math.abs((z + 10) % 6.0) < 0.7) return sandD;
      if (Math.abs(((x - y) + 20) % 8.0) < 0.6) return sandD;
      return sand;
    };

    // Heavy pillar legs & blocky feet
    grp(() => {
      box(-2.0, 6.2, 5.8, 4.6, 4.0, 5.8, sand, stonePat);
      box(0.0, 6.2, 2.0, 5.6, 4.6, 2.0, sandD);
    }, true);
    grp(() => {
      box(2.2, -6.2, 5.8, 4.6, 4.0, 5.8, sand, stonePat);
      box(4.2, -6.2, 2.0, 5.6, 4.6, 2.0, sandD);
    }, true);

    // Massive blocky torso with glowing cyan diamond rune core on chest
    grp(() => {
      box(0, 0, tz + 1.5, 7.6, 8.8, 3.6, sandD);
      box(0, 0, tz + 11.6, 9.6, 11.8, 7.8, sand, (x, y, z) => {
        if (x > 8.6) {
          const d = Math.abs(y) + Math.abs(z - (tz + 11.8));
          if (d < 4.4) return runeM;
          if (d < 5.8) return sandD;
          if (Math.abs(y) > 7.4 && Math.abs(z - (tz + 11.8)) < 1.1) return runeM;
        }
        return stonePat(x, y, z);
      });
      // Floating mini glowing core diamond highlight
      box(9.8, 0, tz + 11.8, 0.8, 2.2, 2.2, runeM);
    }, true);

    // Broad stepped shoulder slabs
    grp(() => {
      box(-0.6, 13.8, tz + 16.2 + armL * 0.3, 5.8, 4.8, 4.6, sand, stonePat);
      box(-0.6, -13.8, tz + 16.2 + armR * 0.3, 5.8, 4.8, 4.6, sand, stonePat);
    }, true);

    // Massive floating heavy rectangular stone fists moving up & down
    grp(() => {
      ell(0.6, 15.6, tz + 9.2 + armL * 0.6, 2.6, 2.6, 2.2, sandD);
      box(2.0, 15.8, tz + 2.8 + armL, 5.4, 5.0, 5.6, sand, (x, y, z) => {
        if (x > 6.4 && Math.abs(z - (tz + 2.8 + armL)) < 1.0 && Math.abs(y - 15.8) < 2.6) return runeM;
        return stonePat(x, y, z);
      });
    }, true);
    grp(() => {
      ell(0.6, -15.6, tz + 9.2 + armR * 0.6, 2.6, 2.6, 2.2, sandD);
      box(2.0, -15.8, tz + 2.8 + armR, 5.4, 5.0, 5.6, sand, (x, y, z) => {
        if (x > 6.4 && Math.abs(z - (tz + 2.8 + armR)) < 1.0 && Math.abs(y + 15.8) < 2.6) return runeM;
        return stonePat(x, y, z);
      });
    }, true);

    // Flat blocky sandstone head nested between shoulder slabs + glowing cyan slot eyes
    const hz = tz + 23.6;
    grp(() => {
      box(0.4, 0, hz, 6.8, 7.6, 5.4, sand, stonePat);
      box(0.0, 0, hz + 5.8, 5.4, 6.0, 1.3, sandD);
    }, true);
    for (const py of [3.0, -3.0]) {
      putDot([7.4, py, hz], runeM[4], 0, 0, 20);
      putDot([7.4, py, hz], runeM[2], 1, 0, 20);
      putDot([7.4, py, hz], runeM[2], -1, 0, 20);
    }

    // Falling golden sand grains trickling from shoulders & fists
    for (let k = 0; k < 5; k++) {
      const u = ((t * 1.4 + k * 9.6) % 48) / 48;
      const side = k % 2 === 0 ? 1 : -1;
      const gx = 1.0 + (k - 2) * 1.2;
      const gy = side * (13.0 + (k % 3) * 1.8);
      const gz = tz + 14.0 - u * 26.0;
      if (gz > 2.0) putDot([gx, gy, gz], k % 2 === 0 ? grain : grainD, 0, 0, 24);
    }
    if (pulse) star([10.8, 0, tz + 12.2], 2, hx("#b8f8ff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
return mon_sand_golem_iso;
},
function(){
const mon_poison_spider_iso = (() => {
  // 毒グモ　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.96;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const body = rmp("#201030", "#341c4e", "#4c2a70", "#6a4094", "#9262ba");
  const legM = rmp("#1c0e2a", "#2e1a44", "#442862", "#623c84", "#865caa");
  const toxic = rmp("#2c6216", "#50a822", "#84ea32", "#b8ff64", "#e4ffae");
  const venom = rmp("#5c18a4", "#8a2ee0", "#b85cff", "#de9aff", "#fff0ff");
  const eyeR = hx("#ff2a48"), eyeHi = hx("#ffc2ca");

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
    o.bc = wld(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const segLen = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const steps = Math.max(6, Math.ceil(segLen / 1.5));
        for (let j = 0; j < steps; j++) {
          const u = (i + j / steps) / (pts.length - 1), k = j / steps, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 20) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.9;
    const bodyZ = 14.0 + Math.sin(ph * 4) * 0.8;

    // Bulbous purple abdomen with vivid toxic lime-green warning spots
    grp(() => {
      ell(-9.5, 0, bodyZ + 4.0, 12.2 + pulse * 0.5, 11.4 + pulse * 0.5, 10.2, body, (x, y, z) => {
        if (z > bodyZ + 8.5 && Math.abs(x + 9.0) + Math.abs(y) * 1.1 < 5.6) return toxic;
        if (z > bodyZ + 3.0 && Math.abs(y) > 5.0 && Math.hypot(x + 7.5, z - (bodyZ + 6.5)) < 3.4) return toxic;
        if (z > bodyZ + 3.0 && Math.abs(y) > 5.0 && Math.hypot(x + 14.5, z - (bodyZ + 4.5)) < 2.8) return toxic;
        return body;
      });
    }, true);

    // Cephalothorax head + curved chelicera fangs dripping violet poison
    grp(() => {
      ell(6.0, 0, bodyZ - 0.5, 7.6, 7.8, 6.2, body);
      // Fangs
      chain([[11.8, 3.0, bodyZ - 2.0], [14.6, 2.8, bodyZ - 5.2]], 1.8, 0.9, legM);
      chain([[11.8, -3.0, bodyZ - 2.0], [14.6, -2.8, bodyZ - 5.2]], 1.8, 0.9, legM);
    }, true);

    // Dripping glossy purple venom drops
    const d1 = ((t) % 24) / 24;
    const d2 = ((t + 12) % 24) / 24;
    for (const [fy, du] of [[2.8, d1], [-2.8, d2]]) {
      const dz = bodyZ - 6.0 - du * 8.0;
      const dr = 1.6 + (1 - du) * 0.8;
      if (dz > 1.0) {
        grp(() => ell(14.8, fy, dz, dr, dr, dr * 1.25, venom), true);
        putDot([15.2, fy + 0.5, dz + 0.5], WHITE, 0, 0, 22);
      }
    }

    // All 8 continuous articulated spiky spider legs (4 per side) scuttling cleanly
    const legSpecs = [
      [8.0, 14.2, 10.5, 18.0, 0],
      [3.2, 15.6, 3.0, 20.0, 1],
      [-2.0, 15.0, -4.5, 19.6, 2],
      [-6.8, 13.4, -11.8, 17.5, 3]
    ];
    for (const side of [1, -1]) {
      for (const [sx, ky, fx, fy, idx] of legSpecs) {
        const lift = Math.max(0, Math.sin(ph * 4 + idx * 1.55 + (side < 0 ? Math.PI : 0))) * 3.8;
        const shift = Math.cos(ph * 4 + idx * 1.55 + (side < 0 ? Math.PI : 0)) * 1.8;
        const root = [sx * 0.65 + 1.5, side * 5.2, bodyZ - 0.5];
        const knee = [sx + shift * 0.5, side * ky, bodyZ + 9.5 + lift * 0.7];
        const foot = [fx + shift, side * fy, lift];
        chain([root, knee, foot], 2.2, 1.2, legM);
      }
    }

    // Cluster of glowing ruby-red spider eyes
    for (const [py, sx, dz] of [[2.8, 12.6, 1.8], [-2.8, 12.4, 1.8], [5.4, 10.6, 0.8], [-5.4, 10.4, 0.8]]) {
      const big = Math.abs(py) < 4;
      putDot([sx, py, bodyZ + dz], eyeR, 0, 0, 22);
      if (big) {
        putDot([sx, py, bodyZ + dz], eyeR, -1, 0, 22);
        putDot([sx, py, bodyZ + dz], eyeR, 0, 1, 22);
        putDot([sx, py, bodyZ + dz], eyeHi, -1, 0, 22);
      }
    }
    if (d1 < 0.25) star([16.0, 2.8, bodyZ - 6.0], 1, hx("#e8b4ff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
return mon_poison_spider_iso;
},
function(){
const mon_frost_spirit_iso = (() => {
  // 雪の精霊　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const cloak = rmp("#2a548e", "#4686cc", "#74bfff", "#b4e6ff", "#e8f8ff");
  const ice = rmp("#3a80c0", "#64b6f0", "#9ee4ff", "#d4f6ff", "#ffffff");
  const hair = rmp("#3a66a4", "#669ee0", "#98ccff", "#c8ecff", "#f0faff");
  const skin = rmp("#7c98be", "#b6cce8", "#dceaff", "#f0f6ff", "#ffffff");
  const eyeB = hx("#1c3876"), cheek = hx("#9ec8ff"), snowC = hx("#d4f6ff");

  let prims = [], stamps = [], sparks = [], flakes = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
  function wld(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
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
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat, pat) {
    const capP = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(capP).flat(), c, r, mat, pat });
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 16) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function addFlake(p, r) { const s = scr(p[0], p[1], p[2]); flakes.push([s[0], s[1], r, s[2]]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * X0 + P[i + 1] * Y0);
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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      const za = q[2], zb = q[3];
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (hiA < lo) return false;
        s = hiA;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hover = 5.5 + Math.sin(ph * 2) * 3.0;
    const sw = Math.sin(ph * 2 - 0.7) * 1.4;
    const hz = 29.0 + hover;

    // Translucent floating ice-blue cloak with jagged icicle tail cutouts
    grp(() => {
      cyl(0, 0, hover - 2.0, 22.0 + hover, 10.6, 6.8, cloak, (x, y, z) => {
        const ang = Math.atan2(y, x);
        const wisp = 3.8 + Math.sin(ang * 5 + ph * 2) * 3.0;
        if (z < hover + wisp) return null;
        return z > 19.0 + hover ? ice : cloak;
      });
      // Gracefully raised flowing sleeves
      chain([[0.4, 6.6, 20.0 + hover], [3.6, 11.8, 17.5 + hover + sw * 0.6]], 2.6, 3.2, cloak);
      chain([[0.4, -6.6, 20.0 + hover], [3.6, -11.8, 18.2 + hover - sw * 0.6]], 2.6, 3.2, cloak);
    }, true);

    // Porcelain-ice head, swept icy bob hair & crystalline 5-point ice crown
    grp(() => {
      ell(0.6, 0, hz, 8.2, 8.6, 7.8, skin);
      ell(-2.2, 0, hz + 1.8, 8.8, 9.4, 8.0, hair);
      ell(4.6, 0.2, hz + 5.0, 3.6, 6.8, 2.2, hair);
      ell(3.2, 7.4, hz - 0.6, 2.8, 2.6, 5.4, hair);
      ell(3.2, -7.4, hz - 0.6, 2.8, 2.6, 5.4, hair);
      // Ice crystal crown base + tall pointed crystal prisms
      cyl(0.0, 0, hz + 5.0, hz + 7.2, 8.2, 8.6, ice);
      prm(1, -1.6, 1.6, [[4.5, hz + 6.8], [6.2, hz + 16.5], [8.0, hz + 6.8]], ice);
      prm(2, -1.6, 1.6, [[4.0, hz + 6.8], [6.2, hz + 13.8], [8.2, hz + 6.8]], ice);
      prm(2, -1.6, 1.6, [[-8.2, hz + 6.8], [-6.2, hz + 13.8], [-4.0, hz + 6.8]], ice);
    }, true);

    // Serene sapphire eyes & cute smile
    const fz = hz - 0.6;
    for (const [py, sx] of [[3.0, 8.8], [-2.5, 8.4]]) {
      putDot([sx, py, fz], eyeB, 0, -1, 16);
      putDot([sx, py, fz], WHITE, -1, -1, 16);
      putDot([sx, py, fz], eyeB, 0, 0, 16);
      putDot([sx, py, fz], eyeB, -1, 0, 16);
      putDot([sx, py, fz], eyeB, 0, 1, 16);
    }
    putDot([8.6, 4.6, fz - 2.2], cheek);
    putDot([8.0, -3.5, fz - 2.2], cheek);
    putDot([8.6, 0.4, fz - 2.8], eyeB);

    // 4 crisp hexagonal snowflake crystals orbiting in 3D space
    for (let k = 0; k < 4; k++) {
      const a = ph + (k * Math.PI) / 2;
      const fx = Math.cos(a) * 19.0;
      const fy = Math.sin(a) * 19.0;
      const fzz = 22.0 + hover + Math.sin(ph * 2 + k * 1.5) * 6.0;
      addFlake([fx, fy, fzz], k % 2 === 0 ? 3 : 2);
      if ((t + k * 12) % 24 < 6) star([fx, fy, fzz + 4], 1, WHITE);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; flakes = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    // Orbiting 6-point snowflake crystals with dark crisp border so they pop clearly
    for (const f of flakes) {
      const fx = f[0], fy = f[1], r = f[2], fz = f[3];
      const pts = [[0, 0]];
      for (let k = 1; k <= r; k++) {
        pts.push([k, 0], [-k, 0], [0, k], [0, -k]);
        if (k < r) pts.push([k, k], [-k, k], [k, -k], [-k, -k]);
      }
      for (const [dx, dy] of pts) {
        const x = fx + dx, y = fy + dy;
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        if (col[y * S + x] && dep[y * S + x] > fz + 8) continue;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!buf[(y + oy) * S + (x + ox)]) put(x + ox, y + oy, ice[0]);
        }
      }
      for (const [dx, dy] of pts) {
        const x = fx + dx, y = fy + dy;
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        if (col[y * S + x] && dep[y * S + x] > fz + 8) continue;
        put(x, y, (dx === 0 && dy === 0) ? WHITE : snowC);
      }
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
return mon_frost_spirit_iso;
},
function(){
const mon_baby_dragon_blue_iso = (() => {
  // 青い子竜　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 64, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const blue = rmp("#163274", "#2258b6", "#3a98ec", "#76ccff", "#bceaff");
  const wingM = rmp("#1c4086", "#2e70cc", "#5ab2f8", "#9ee0ff", "#e0f6ff");
  const belly = rmp("#7c8ea8", "#b6c8dc", "#e0ecf8", "#f4faff", "#ffffff");
  const horn = rmp("#6e728c", "#a8aec6", "#d8deee", "#f2f5fc", "#ffffff");
  const mistC = hx("#e4f8ff"), mistE = hx("#6ab4ea");

  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], mists = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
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
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      area += p[0] * q[1] - q[0] * p[1];
    }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const o = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      o.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return o;
  }
  function prm(ax, u0, u1, pts, mat, pat) {
    const capP = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bnd(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPl(pts, ax).concat(capP).flat(), c, r, mat, pat });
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
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 18) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function puff(p, r) { const s = scr(p[0], p[1], p[2]); mists.push([s[0], s[1], r]); }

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
      const A = dx * dx + dy * dy - kk * kk * dz * dz;
      const B = ux * dx + uy * dy - kk * dz * w0;
      const C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      let za = (q[2] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zb = (q[3] - oz) / (Math.abs(dz) < 1e-6 ? 1e-6 : dz);
      let zsg = 1;
      if (za > zb) { const w = za; za = zb; zb = w; zsg = -1; }
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = zsg;
      } else {
        if (hiA < lo) return false;
        s = hiA;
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

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 4) * 0.42;
    const bob = Math.sin(ph * 4) * 1.4;
    const wag = Math.sin(ph * 2) * 2.5;
    const tz = 6.0 + bob;

    // Sturdy baby dragon feet & claws
    grp(() => {
      ell(-1.0, 5.4, 2.5, 4.4, 3.0, 2.4, blue);
      ell(2.6, -5.0, 2.5, 4.4, 3.0, 2.4, blue);
      ell(3.8, 6.2, 6.8 + bob * 0.5, 3.2, 2.2, 2.4, blue);
      ell(5.2, -5.2, 6.8 + bob * 0.5, 3.2, 2.2, 2.4, blue);
    }, true);

    // Curving frosted tail wagging behind
    chain([
      [-6.0, 0, tz + 4.5],
      [-12.5, wag * 0.5, tz + 4.2],
      [-18.2, wag, tz + 7.2],
      [-21.2, wag * 1.2, tz + 11.4]
    ], 4.8, 1.8, blue);
    ell(-21.6, wag * 1.2, tz + 12.6, 2.6, 2.0, 2.8, horn);

    // Chunky azure body with creamy-white ridged belly
    grp(() => {
      ell(-0.8, 0, tz + 8.6, 9.6, 9.0, 10.4, blue, (x, y, z) => {
        if (x > 3.6 && Math.abs(y) < 5.6 && z < tz + 14.2) {
          return Math.abs((z - tz) % 3.2 - 1.6) < 0.4 ? blue : belly;
        }
        return blue;
      });
      // Small pale ice dorsal spikes along spine
      ell(-8.4, 0, tz + 14.8, 2.4, 1.4, 2.4, horn);
      ell(-9.6, 0, tz + 9.2, 2.6, 1.4, 2.2, horn);
    }, true);

    // Flapping webbed baby dragon wings
    for (const side of [1, -1]) {
      grp(() => {
        xf(rotX(side * (-0.35 + flap)), [-2.2, side * 7.2, tz + 14.8]);
        prm(1, side * 6.8 - 1.2, side * 6.8 + 1.2, [
          [-2.0, tz + 13.8],
          [-12.8, tz + 24.5],
          [-17.2, tz + 18.8],
          [-13.5, tz + 12.6],
          [-8.0, tz + 10.8]
        ], wingM, (x, y, z) => z > tz + 20.5 && x < -7 ? blue : wingM);
        endXf();
      }, true);
    }

    // Adorable slightly oversized head, snout, swept horns & shiny eyes
    const hz = tz + 22.8;
    grp(() => {
      ell(2.6, 0, hz, 8.8, 9.0, 8.2, blue);
      ell(9.8, 0, hz - 2.0, 5.4, 5.6, 4.4, blue);
      // Swept pale ivory horns
      chain([[-3.2, 4.2, hz + 5.8], [-8.8, 5.4, hz + 11.4], [-11.8, 5.8, hz + 14.0]], 2.6, 1.0, horn);
      chain([[-3.2, -4.2, hz + 5.8], [-8.8, -5.4, hz + 11.4], [-11.8, -5.8, hz + 14.0]], 2.6, 1.0, horn);
    }, true);

    // Cute dark shiny eyes & nostrils
    for (const [py, sx] of [[4.6, 9.8], [-3.8, 9.4]]) {
      putDot([sx, py, hz + 0.8], OUT, 0, -1, 18);
      putDot([sx, py, hz + 0.8], WHITE, -1, -1, 18);
      putDot([sx, py, hz + 0.8], OUT, 0, 0, 18);
      putDot([sx, py, hz + 0.8], OUT, -1, 0, 18);
      putDot([sx, py, hz + 0.8], OUT, 0, 1, 18);
    }
    putDot([14.4, 1.6, hz - 1.2], OUT, 0, 0, 18);
    putDot([14.4, -1.6, hz - 1.2], OUT, 0, 0, 18);

    // Cute puffing white-cyan frost mist drifting out from snout
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u < 0.72) {
        const dist = 16.0 + u * 11.5;
        const r = u < 0.2 ? 2 : u < 0.5 ? 3 : 2;
        puff([dist, Math.sin(u * Math.PI * 2 + k) * 1.6, hz - 2.2 + u * 5.0], r);
      }
    }
  }

  function render(t) {
    prims = []; stamps = []; mists = []; curM = null; curT = null; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
    for (const [mx, my, r] of mists) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const bx = mx + dx + ox, by = my + dy + oy;
            if (bx >= 2 && by >= 2 && bx < S - 2 && by < S - 2 && !buf[by * S + bx]) put(bx, by, mistE);
          }
        }
      }
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) put(mx + dx, my + dy, (dx < 0 && dy < 0) ? WHITE : mistC);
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
return mon_baby_dragon_blue_iso;
},
function(){
const mon_treasure_ghost_iso = (() => {
  // 金貨おばけ　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.07;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const ghost = rmp("#6e7ca2", "#a8b6d8", "#dce4f4", "#f4f8ff", "#ffffff");
  const gold = rmp("#6a3c12", "#b47218", "#e8b428", "#ffdc5c", "#fff6ae");
  const coinD = rmp("#562e10", "#945a16", "#c89022", "#e8be4a", "#fce088");
  const ruby = rmp("#5c0e22", "#a81832", "#f02c48", "#ff7888", "#ffd4d8");
  const cheek = hx("#ff9eb0"), tongue = hx("#ff6884");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, stg = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = null; o.t = null; o.id = gid || ++nid; o.s = stg;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j < 3; j++) {
          const u = (i + j / 3) / (pts.length - 1), k = j / 3, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 18) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-6) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const loA = Math.min(sa, sb), hiA = Math.max(sa, sb);
      const za = q[2], zb = q[3];
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (hiA < lo) return false;
        s = hiA;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; }

  const coins = [
    [-12, -10, 0, 2.2, 4.6], [-4, -14, 0, 3.0, 4.5], [6, -13, 0, 2.6, 4.7], [14, -7, 0, 2.4, 4.5],
    [-15, 0, 0, 3.2, 4.8], [-11, 10, 0, 2.8, 4.6], [-2, 15, 0, 3.0, 4.7], [9, 13, 0, 2.6, 4.5],
    [16, 4, 0, 2.8, 4.6], [-7, -5, 2.6, 7.6, 4.8], [3, -6, 2.4, 8.8, 4.9], [10, -2, 2.0, 6.2, 4.5],
    [-8, 5, 2.6, 8.2, 4.7], [2, 8, 2.8, 7.8, 4.8], [10, 6, 2.2, 5.8, 4.5]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 3.6;
    const wave = Math.sin(ph * 2 - 0.5) * 3.2;
    const gz = 24.0 + bob;

    // Lush layered mound of gleaming antique gold coins
    grp(() => {
      ell(0, 0, 3.2, 18.0, 17.5, 6.0, coinD);
      for (const [cx, cy, z0, z1, r] of coins) {
        cyl(cx, cy, z0, z1, r, r, gold, (x, y, z) => (Math.abs((z - z0) % 2.2) < 0.55) ? coinD : gold);
      }
    }, true);

    // Sparkling crimson ruby gem nestled in the front coins
    grp(() => {
      ell(12.2, 6.8, 8.2, 4.0, 4.0, 4.4, ruby);
    }, true);
    putDot([13.6, 8.2, 10.6], WHITE, 0, 0, 22);

    // Plump white-lavender ghost popping happily out of coin pile
    grp(() => {
      cyl(0, 0, 10.0 + bob * 0.4, gz, 12.2, 11.4, ghost);
      ell(0, 0, gz, 11.4, 11.4, 12.8, ghost);
      // Playful waving stubby ghost arms
      chain([[1.0, 10.6, gz - 2.0], [3.0, 15.2, gz + 1.8 + wave]], 3.8, 3.0, ghost);
      chain([[1.0, -10.6, gz - 2.0], [3.0, -15.2, gz + 1.8 - wave]], 3.8, 3.0, ghost);
    }, true);

    // Classic mischievous oval dark eyes, rosy cheeks & cheeky wide grin
    const ez = gz + 1.0;
    for (const [py, sx] of [[4.2, 11.4], [-3.2, 11.0]]) {
      putDot([sx, py, ez], OUT, 0, -2, 20);
      putDot([sx, py, ez], OUT, -1, -2, 20);
      putDot([sx, py, ez], WHITE, -1, -1, 20);
      putDot([sx, py, ez], OUT, 0, -1, 20);
      putDot([sx, py, ez], OUT, 0, 0, 20);
      putDot([sx, py, ez], OUT, -1, 0, 20);
      putDot([sx, py, ez], OUT, 0, 1, 20);
      putDot([sx, py, ez], OUT, -1, 1, 20);
    }
    putDot([11.2, 6.4, ez - 3.0], cheek);
    putDot([10.4, -5.0, ez - 3.0], cheek);
    for (let k = -3; k <= 3; k++) {
      putDot([11.6, 0.5 - k * 0.9, ez - 4.0], OUT);
      if (Math.abs(k) <= 2) putDot([11.6, 0.5 - k * 0.9, ez - 5.1], Math.abs(k) <= 1 ? tongue : OUT);
    }

    // Shimmering sparkles twinkling around coins & ruby
    const spPts = [[-13, -11, 7], [15, -6, 9], [14, 10, 12], [-10, 12, 11]];
    for (let k = 0; k < spPts.length; k++) {
      const f = (t + k * 12) % 48;
      if (f < 10) star(spPts[k], [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][f], k === 2 ? hx("#ff9ea8") : hx("#fff59e"));
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; stg = false;
    build(t);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2]) - (a.bc[0] + a.bc[1] + a.bc[2]));
    const lx = -0.18, ly = 0.58, lz = 0.79, ll = Math.hypot(lx, ly, lz);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
return mon_treasure_ghost_iso;
}
]);
