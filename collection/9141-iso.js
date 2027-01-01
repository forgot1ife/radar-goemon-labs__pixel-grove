window.pixelBatch("9141-iso",[
function(){
const char_black_mage_iso = (() => {
  // 黒魔道士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 65, K = 1.00;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const navy = rmp("#191e48", "#273370", "#3a4fa0", "#5572cc", "#84a4ee");
  const robe = rmp("#1b2a66", "#2a46a4", "#3e68dc", "#6996f8", "#a4c6ff");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");
  const shadeFace = rmp("#120e1e", "#181328", "#201a34", "#282040", "#32284e");
  const wood = rmp("#442416", "#744224", "#a46436", "#cb8a52", "#eab47a");
  const boots = rmp("#241b30", "#382c4a", "#52436c", "#6c5c8a", "#8e7eae");
  const orb = rmp("#561c9e", "#8234e0", "#b05eff", "#db9aff", "#fff0ff");
  const eyeY = hx("#ffe84c"), eyeHi = hx("#fffde0");
  const sparkP = hx("#cf7cff"), sparkY = hx("#fff18c");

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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const st = 3;
        for (let j = 0; j < st; j++) {
          const u = (i + j / st) / (pts.length - 1);
          const k = j / st, r = r0 + (r1 - r0) * u;
          ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      }
      const p = pts[pts.length - 1];
      ell(p[0], p[1], p[2], r1, r1, r1, mat);
    });
  }
  function putDot(p, c, dx = 0, dy = 0, tol = 10) {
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
    const bob = Math.sin(ph * 2) * 1.1;
    const sway = Math.sin(ph) * 0.08;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 4);
    const hz = 29 + bob;

    // Boots
    grp(() => {
      ell(2.6, 3.8, 2.2, 3.8, 2.6, 2.2, boots);
      ell(-1.6, -4.0, 2.2, 3.8, 2.6, 2.2, boots);
    }, true);

    // Flared royal blue robe with gold hem & central front trim
    grp(() => {
      cyl(0, 0, 3.6 + bob * 0.3, 18.5 + bob, 11.4, 7.2, robe, (x, y, z) => {
        if (z < 6.4 + bob * 0.3) return gold;
        if (z > 6.4 + bob * 0.3 && z < 7.2 + bob * 0.3) return navy;
        if (x > 4.2 && Math.abs(y) < 1.8) return gold;
        return robe;
      });
      // Mantle / collar over shoulders
      cyl(0, 0, 17.5 + bob, 22.8 + bob, 9.8, 7.8, navy, (x, y, z) => z < 19.2 + bob ? gold : navy);
      // Left sleeve resting forward
      chain([[1.0, 7.2, 20.5 + bob], [5.8, 9.5, 14.5 + bob]], 3.2, 3.5, robe);
      ell(6.8, 9.8, 13.8 + bob, 2.1, 2.1, 2.0, shadeFace);
      // Right sleeve lifting staff
      const lift = Math.sin(ph * 2 - 0.5) * 1.2;
      chain([[1.6, -7.2, 20.5 + bob], [7.2, -10.8, 19.5 + bob + lift]], 3.1, 3.4, robe);
      ell(7.8, -11.4, 19.6 + bob + lift, 2.2, 2.2, 2.1, shadeFace);
    }, true);

    // Shadowed head inside deep brim
    grp(() => {
      ell(0.2, 0, hz, 8.2, 8.4, 7.6, shadeFace);
    }, true);

    // Wide-brimmed blue witch hat with bent drooping tip (tilted back slightly so eyes shine)
    grp(() => {
      xf(mm(rotY(-0.20 + sway * 0.6), rotX(0.06)), [0, 0, hz + 5.8]);
      cyl(0, 0, hz + 4.8, hz + 6.8, 16.0, 15.4, navy, (x, y, z) => {
        const d = Math.hypot(x, y);
        return d > 13.8 ? robe : navy;
      });
      cyl(0, 0, hz + 6.6, hz + 9.4, 9.2, 8.4, gold);
      cyl(0, 0, hz + 9.2, hz + 16.5, 8.6, 5.0, navy);
      chain([
        [-0.4, 0, hz + 16.0],
        [-3.8, -0.6, hz + 20.2 + bob * 0.4],
        [-8.6, -1.2, hz + 21.4 + Math.sin(ph * 2) * 1.4],
        [-12.6, -0.8, hz + 18.8 + Math.sin(ph * 2 - 0.4) * 1.6]
      ], 4.6, 1.8, navy);
      endXf();
    }, true);

    // Glowing yellow eyes clearly visible inside deep brim shadow
    const blink = (t === 22 || t === 23 || t === 46);
    const ez = hz - 1.3;
    if (!blink) {
      for (const [py, sx] of [[2.8, 9.2], [-2.8, 8.8]]) {
        putDot([sx, py, ez], eyeY, 0, -1, 16);
        putDot([sx, py, ez], eyeHi, 0, 0, 16);
        putDot([sx, py, ez], eyeY, 0, 1, 16);
        putDot([sx, py, ez], eyeY, -1, -1, 16);
        putDot([sx, py, ez], eyeY, -1, 0, 16);
        putDot([sx, py, ez], eyeY, -1, 1, 16);
      }
    } else {
      for (const [py, sx] of [[2.8, 9.2], [-2.8, 8.8]]) {
        putDot([sx, py, ez], eyeY, 0, 0, 16);
        putDot([sx, py, ez], eyeY, -1, 0, 16);
      }
    }

    // Wooden magic staff & crackling purple orb
    const lift = Math.sin(ph * 2 - 0.5) * 1.2;
    const sp = [9.2, -13.0, 21.0 + bob + lift];
    grp(() => {
      xf(mm(rotY(0.14), rotX(-0.10)), sp);
      cyl(sp[0], sp[1], sp[2] - 18.0, sp[2] + 15.0, 1.5, 1.7, wood);
      // Gold cradle prongs
      cyl(sp[0], sp[1], sp[2] + 14.0, sp[2] + 17.5, 2.0, 3.8, gold);
      box(sp[0] + 2.6, sp[1], sp[2] + 19.0, 0.9, 1.1, 2.4, gold);
      box(sp[0] - 2.6, sp[1], sp[2] + 19.0, 0.9, 1.1, 2.4, gold);
      box(sp[0], sp[1] + 2.6, sp[2] + 19.0, 1.1, 0.9, 2.4, gold);
      box(sp[0], sp[1] - 2.6, sp[2] + 19.0, 1.1, 0.9, 2.4, gold);
      endXf();
    }, true);

    // Orb floating just above staff cradle
    const orbPos = [sp[0] + 2.5, sp[1] + 2.2, sp[2] + 21.8];
    const orbR = 4.6 + pulse * 0.9;
    grp(() => {
      ell(orbPos[0], orbPos[1], orbPos[2], orbR, orbR, orbR, orb);
    }, true);
    putDot([orbPos[0] + 2, orbPos[1] + 2, orbPos[2] + 2], WHITE, -1, -1, 14);
    putDot([orbPos[0] + 2, orbPos[1] + 2, orbPos[2] + 2], WHITE, 0, -1, 14);

    // Crackling purple & gold magic sparks orbiting the orb
    for (let k = 0; k < 3; k++) {
      const a = ph * 2 + (k * Math.PI * 2) / 3;
      const sr = 7.4 + (k % 2) * 1.4;
      const q = [orbPos[0] + Math.cos(a) * sr, orbPos[1] + Math.sin(a) * sr, orbPos[2] + Math.sin(a * 2) * 3.0];
      const rad = (Math.sin(ph * 6 + k * 2.1) > 0.1) ? 2 : 1;
      star(q, rad, k === 1 ? sparkY : sparkP);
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
return char_black_mage_iso;
},
function(){
const char_archer_girl_iso = (() => {
  // 弓使いの少女　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 66, K = 1.05;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#441f1e", "#763826", "#a85634", "#ce7c4a", "#eaab72");
  const green = rmp("#193c28", "#26643c", "#3a9252", "#62bc72", "#9ce0a0");
  const cape = rmp("#561524", "#962432", "#cc383c", "#ee645e", "#ff9e92");
  const leather = rmp("#381f22", "#663a28", "#945a36", "#bc7c4e", "#dc9f72");
  const wood = rmp("#482818", "#7d4a26", "#b6743c", "#dca260", "#f4ca8c");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");
  const steel = rmp("#3b4466", "#7282ac", "#adbde0", "#d8e4f8", "#f6faff");
  const pants = rmp("#2e2438", "#4c3e5a", "#6c5a7c", "#8e7aa0", "#b2a0c2");
  const cheek = hx("#ff8e8c"), mouthC = hx("#8f343a"), strCol = hx("#f4efe0");

  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], stamps = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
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
  function line3(a, b, c, tol = 10) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c, tol]); }
  function putDot(p, c, dx = 0, dy = 0, tol = 10) {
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
    const wave = Math.sin(ph * 2 - 0.7);
    const draw = 0.5 + 0.5 * Math.sin(ph * 2 - 0.3);
    const tz = 9.0 + bob;
    const hz = 32.5 + bob * 1.1;

    // Boots & stance
    grp(() => {
      cyl(-2.0, 4.0, 0, 9.5 + bob * 0.4, 2.5, 2.3, pants);
      ell(-0.4, 4.4, 2.1, 4.0, 2.6, 2.1, leather);
    }, true);
    grp(() => {
      cyl(2.4, -3.6, 0, 9.5 + bob * 0.4, 2.5, 2.3, pants);
      ell(4.0, -3.6, 2.1, 4.0, 2.6, 2.1, leather);
    }, true);

    // Flowing red cape behind
    grp(() => {
      prm(1, -6.5, 6.5, [
        [-3.0, tz + 15.0], [-7.5, tz + 14.5],
        [-17.0 - wave * 2.5, tz + 3.0 + wave * 1.2],
        [-13.5 - wave * 2.0, tz + 0.5 + wave * 1.2]
      ], cape);
      prm(1, -7.2, 7.2, [
        [-12.5 - wave * 1.8, tz + 7.5],
        [-17.0 - wave * 2.4, tz + 3.5 + wave * 1.2],
        [-22.5 - wave * 3.8, tz - 0.2 + wave * 2.2],
        [-18.8 - wave * 3.2, tz - 2.6 + wave * 2.0]
      ], cape);
    }, true);

    // Green tunic, belt, shoulder strap
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 5.0, 8.2, 6.6, green, (x, y, z) => z < tz + 0.2 ? gold : green);
      cyl(0, 0, tz + 4.8, tz + 7.2, 7.0, 6.8, leather);
      box(6.4, 0.2, tz + 6.0, 1.1, 1.9, 1.5, gold);
      cyl(0, 0, tz + 7.0, tz + 14.8, 6.6, 7.2, green, (x, y, z) => {
        if (Math.abs(x * 0.35 + y - 0.8) < 1.3 && x > 2) return leather;
        if (z > tz + 13.4) return gold;
        return green;
      });
      // Red mantle clasp
      cyl(0, 0, tz + 13.6, tz + 16.0, 7.8, 7.2, cape);
      ell(6.4, 0, tz + 14.4, 1.6, 1.6, 1.5, gold);
    }, true);

    // Head & chestnut hair with side bangs and ponytail
    grp(() => {
      ell(0.8, 0, hz, 8.8, 9.2, 8.4, skin);
      ell(-2.4, 0, hz + 2.8, 8.6, 9.6, 7.8, hair);
      ell(-0.4, 3.0, hz + 6.6, 7.0, 7.2, 5.2, hair);
      ell(-0.4, -3.0, hz + 6.4, 6.8, 6.6, 5.0, hair);
      ell(5.6, 0.6, hz + 5.4, 3.8, 7.2, 2.5, hair);
      ell(4.0, 7.2, hz + 2.0, 3.4, 2.8, 4.4, hair);
      ell(4.2, -7.2, hz + 1.8, 3.2, 2.6, 4.0, hair);
      // Green headband
      cyl(0.2, 0, hz + 4.4, hz + 6.2, 9.6, 9.2, green);
      // Ponytail swaying behind side
      chain([
        [-6.6, 5.2, hz + 5.4],
        [-11.8, 6.2, hz + 3.0 + wave * 1.4],
        [-15.2 - wave * 1.4, 6.8, hz - 2.6 + wave * 1.6]
      ], 3.3, 1.9, hair);
    }, true);

    // Determined eyes, cheeks, mouth
    const fz = hz - 0.6;
    for (const [py, sx, sy] of [[3.5, 9.4, 0], [-2.5, 9.0, 0]]) {
      putDot([sx, py, fz], OUT, 0, -1, 12);
      putDot([sx, py, fz], WHITE, -1, -1, 12);
      putDot([sx, py, fz], OUT, 0, 0, 12);
      putDot([sx, py, fz], OUT, -1, 0, 12);
      putDot([sx, py, fz], OUT, 0, 1, 12);
      putDot([sx, py, fz], OUT, -1, 1, 12);
    }
    putDot([9.4, 5.2, fz - 2.4], cheek, 0, 0, 12);
    putDot([9.4, 5.2, fz - 2.4], cheek, 1, 0, 12);
    putDot([8.6, -3.8, fz - 2.4], cheek, 0, 0, 12);
    putDot([9.2, 0.5, fz - 3.3], mouthC, 0, 0, 12);
    putDot([9.2, 0.5, fz - 3.3], mouthC, 1, 0, 12);

    // Left arm extended holding tall wooden recurve bow outward
    const bx = 16.2, by = 0.6, bz = tz + 10.6;
    const flex = draw * 2.4;
    grp(() => {
      chain([[1.5, 6.8, tz + 12.2], [8.8, 4.6, tz + 11.4], [14.8, 1.4, tz + 10.6]], 2.5, 2.1, green);
      ell(15.6, 1.0, bz, 2.1, 2.1, 2.0, skin);
      // Curved bow limbs
      chain([
        [bx - 4.4 - flex, by + 0.6, bz + 16.8],
        [bx - 0.9 - flex * 0.4, by + 0.2, bz + 10.2],
        [bx, by, bz],
        [bx - 0.9 - flex * 0.4, by - 0.2, bz - 10.2],
        [bx - 4.4 - flex, by - 0.6, bz - 16.8]
      ], 1.5, 1.5, wood);
      ell(bx, by, bz, 1.9, 1.9, 2.8, leather);
    }, true);

    // Drawing right arm pulling bowstring back
    const pullX = 7.4 - draw * 3.4;
    grp(() => {
      chain([[1.2, -6.5, tz + 12.2], [4.5, -3.5, tz + 11.0], [pullX, -0.8, bz]], 2.4, 2.1, green);
      ell(pullX, -0.6, bz, 2.0, 2.0, 1.9, skin);
    }, true);

    // Taut bowstring + nocked arrow clearly extending past bow
    const topTip = [bx - 4.4 - flex, by + 0.6, bz + 16.4];
    const botTip = [bx - 4.4 - flex, by - 0.6, bz - 16.4];
    const nockPt = [pullX, -0.4, bz];
    const arrowTip = [bx + 10.6 - draw * 2.0, by + 0.4, bz];
    line3(topTip, nockPt, strCol, 16);
    line3(botTip, nockPt, strCol, 16);
    line3(nockPt, arrowTip, hx("#d8a260"), 18);
    line3(nockPt, [nockPt[0] - 2.6, nockPt[1], bz + 1.5], hx("#ff6e68"), 18);
    line3(nockPt, [nockPt[0] - 2.6, nockPt[1], bz - 1.5], WHITE, 18);
    // Steel arrowhead
    grp(() => {
      ell(arrowTip[0], arrowTip[1], arrowTip[2], 2.5, 1.5, 1.8, steel);
    }, true);

    if (draw > 0.72) star([arrowTip[0] + 1.5, arrowTip[1] + 1.0, arrowTip[2] + 1.5], draw > 0.9 ? 2 : 1, hx("#fff5a8"));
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
return char_archer_girl_iso;
},
function(){
const char_paladin_shield_iso = (() => {
  // 聖なる盾騎士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66, K = 1.04;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const ivory = rmp("#5c6386", "#9aa4c6", "#cfd8ec", "#eef2fc", "#ffffff");
  const steel = rmp("#3d466a", "#6e7da8", "#a4b6dc", "#d2def6", "#f4f8ff");
  const gold = rmp("#6c4014", "#b8761e", "#eab430", "#ffdc6c", "#fff5bc");
  const sheen = rmp("#ffe57f", "#fff1a8", "#fff9d2", "#ffffff", "#ffffff");
  const blue = rmp("#1c2e68", "#2d52b0", "#4a7ce2", "#7daaff", "#bed8ff");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const cheek = hx("#ff908c");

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
  function grp(fn, h) { const g = gid, s = stg; gid = g || ++nid; stg = h || s; fn(); gid = g; stg = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / Math.max(0.01, z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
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
  function putDot(p, c, dx = 0, dy = 0, tol = 10) {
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
    const bob = Math.sin(ph * 2) * 0.9;
    const guard = Math.sin(ph * 2 - 0.5) * 1.4;
    const tz = 8.5 + bob;
    const hz = 32.0 + bob * 1.05;
    const sweep = (t % 24) * 2.1 - 24;

    // Armored boots & greaves
    grp(() => {
      cyl(-1.8, 4.4, 0, 8.8, 3.2, 2.9, ivory, (x, y, z) => z < 3.4 ? gold : ivory);
      ell(0.2, 4.6, 2.1, 4.4, 3.0, 2.2, steel);
    }, true);
    grp(() => {
      cyl(2.2, -4.4, 0, 8.8, 3.2, 2.9, ivory, (x, y, z) => z < 3.4 ? gold : ivory);
      ell(4.2, -4.4, 2.1, 4.4, 3.0, 2.2, steel);
    }, true);

    // Heavy white-and-gold plate armor torso
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 4.5, 8.6, 7.6, blue, (x, y, z) => z < tz + 0.5 ? gold : blue);
      cyl(0, 0, tz + 4.2, tz + 6.4, 8.2, 8.0, gold);
      cyl(0, 0, tz + 6.2, tz + 15.6, 8.2, 9.0, ivory, (x, y, z) => {
        if (x > 5.0 && (Math.abs(y) < 1.3 || Math.abs(z - (tz + 11.2)) < 1.2) && z > tz + 7.5 && z < tz + 14.5) return gold;
        if (z > tz + 14.0) return gold;
        return ivory;
      });
      // Broad gold-rimmed pauldrons
      ell(-0.4, 10.2, tz + 13.8, 4.8, 4.4, 4.2, ivory, (x, y, z) => z < tz + 11.5 ? gold : ivory);
      ell(-0.4, -10.2, tz + 13.8, 4.8, 4.4, 4.2, ivory, (x, y, z) => z < tz + 11.5 ? gold : ivory);
    }, true);

    // Right arm holding holy sword hilt at side
    grp(() => {
      chain([[0.5, -10.5, tz + 12.6], [5.8, -12.6, tz + 11.0 + guard * 0.4]], 2.9, 2.6, ivory);
      ell(6.6, -13.0, tz + 11.2 + guard * 0.4, 2.4, 2.4, 2.3, gold);
      xf(mm(rotY(-0.18), rotX(0.12)), [6.6, -13.0, tz + 11.2 + guard * 0.4]);
      box(6.6, -13.0, tz + 14.0 + guard * 0.4, 1.5, 4.0, 1.1, gold);
      cyl(6.6, -13.0, tz + 15.0 + guard * 0.4, tz + 26.5 + guard * 0.4, 1.7, 0.9, steel);
      endXf();
    }, true);

    // Helmet with open visor, face & crest plume
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.2, 0, hz + 1.8, 9.6, 10.4, 8.8, ivory, (x, y, z) => z > hz + 5.8 ? gold : ivory);
      // Helmet brow & side cheek plates
      cyl(0.0, 0, hz + 4.4, hz + 7.2, 10.2, 9.2, ivory, (x, y, z) => z < hz + 5.6 ? gold : ivory);
      ell(2.6, 8.4, hz - 0.6, 3.6, 2.4, 4.6, ivory);
      ell(2.6, -8.4, hz - 0.6, 3.6, 2.4, 4.6, ivory);
      // Golden crest fin + flowing blue-white plume
      prm(1, -1.6, 1.6, [[-5.0, hz + 8.5], [1.5, hz + 15.5], [5.8, hz + 9.0]], gold);
      const pw = Math.sin(ph * 2 - 0.8) * 1.4;
      chain([[-3.5, 0, hz + 13.5], [-8.5, 0, hz + 14.0 + pw], [-13.0, 0, hz + 9.8 + pw]], 3.2, 1.8, blue);
    }, true);

    // Determined eyes
    const fz = hz - 0.4;
    for (const [py, sx] of [[3.2, 9.2], [-2.4, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 12);
      putDot([sx, py, fz], WHITE, -1, -1, 12);
      putDot([sx, py, fz], OUT, 0, 0, 12);
      putDot([sx, py, fz], OUT, -1, 0, 12);
      putDot([sx, py, fz], OUT, 0, 1, 12);
    }
    putDot([9.0, 4.8, fz - 2.3], cheek, 0, 0, 12);
    putDot([8.4, -3.5, fz - 2.3], cheek, 0, 0, 12);

    // Giant white & gold cross tower shield with sweeping holy light band
    const scx = 8.4 + guard * 0.4, scy = 12.6, scz = tz + 9.2 + guard * 0.6;
    grp(() => {
      chain([[1.0, 9.8, tz + 12.0], [5.5, 11.4, scz + 1.0]], 2.8, 2.5, ivory);
      xf(rotZ(-0.56), [scx, scy, scz]);
      prm(1, scy - 2.0, scy + 2.4, [
        [scx - 9.8, scz + 11.8],
        [scx + 9.8, scz + 11.8],
        [scx + 9.2, scz - 3.5],
        [scx, scz - 12.2],
        [scx - 9.2, scz - 3.5]
      ], ivory, (x, y, z) => {
        const dx = x - scx, dz = z - scz;
        const diag = dx + dz - sweep;
        if (Math.abs(diag) < 1.9) return sheen;
        const edgeSide = Math.abs(dx) > 8.1;
        const edgeTop = dz > 10.1;
        const edgeBot = dz < -3.5 && (Math.abs(dx) * 0.94 + (-3.5 - dz) > 8.0);
        if (edgeSide || edgeTop || edgeBot) return gold;
        if (Math.abs(dx) < 1.7 && dz > -7.8 && dz < 8.4) return gold;
        if (Math.abs(dz - 1.8) < 1.7 && Math.abs(dx) < 6.6) return gold;
        return ivory;
      });
      // Center raised golden boss
      ell(scx, scy + 2.5, scz + 1.8, 2.2, 1.0, 2.2, gold);
      endXf();
    }, true);

    // Holy sparkles gliding across shield
    if (t % 24 < 12) {
      const k = (t % 24) / 11;
      star([scx - 3 + k * 7, scy + 3.2, scz - 3 + k * 8], k > 0.3 && k < 0.7 ? 2 : 1, hx("#fff59e"));
    }
    if ((t + 12) % 24 < 7) star([8.0, -13.0, tz + 24.5], (t + 12) % 24 < 4 ? 2 : 1, hx("#dff2ff"));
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
return char_paladin_shield_iso;
},
function(){
const char_ninja_kunoichi_iso = (() => {
  // くノ一忍者　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 66, K = 1.06;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const suit = rmp("#221238", "#3c2262", "#5a388e", "#7c58b6", "#a482d8");
  const hair = rmp("#28143c", "#422266", "#603492", "#8254b8", "#a87ce0");
  const scarf = rmp("#561422", "#982032", "#d0323c", "#f25a5c", "#ff9692");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const steel = rmp("#3d466a", "#7282ac", "#a8bade", "#d6e2f8", "#f8fbff");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");

  function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function rotX(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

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
  function putDot(p, c, dx = 0, dy = 0, tol = 10) {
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
    const hop = Math.abs(Math.sin(ph * 2)) * 5.2;
    const w1 = Math.sin(ph * 2 - 0.6);
    const w2 = Math.sin(ph * 2 - 1.5);
    const tz = 9.0 + hop;
    const hz = 30.5 + hop;

    // Agile bent legs mid-hop
    grp(() => {
      chain([[1.5, 4.2, tz + 1.5], [4.5, 5.2, tz - 4.0], [1.8, 5.0, hop * 0.8 + 2.0]], 2.7, 2.2, suit);
      ell(3.0, 5.0, hop * 0.8 + 1.6, 3.2, 2.3, 1.8, scarf);
    }, true);
    grp(() => {
      chain([[-1.5, -4.0, tz + 1.5], [-6.5, -4.5, tz - 2.5], [-10.0, -4.0, hop * 0.9 + 5.0]], 2.7, 2.2, suit);
      ell(-10.8, -4.0, hop * 0.9 + 4.4, 3.0, 2.3, 1.9, scarf);
    }, true);

    // Sleek purple shinobi torso & waist sash
    grp(() => {
      cyl(0, 0, tz, tz + 4.8, 7.2, 6.2, suit);
      cyl(0, 0, tz + 3.2, tz + 5.6, 7.1, 6.8, scarf);
      cyl(0, 0, tz + 5.4, tz + 13.8, 6.2, 6.9, suit, (x, y, z) => x > 4.2 && Math.abs(y) < 1.2 ? scarf : suit);
    }, true);

    // Flowing red scarf wrapped around neck + two trailing tails
    grp(() => {
      cyl(0, 0, tz + 12.6, tz + 16.0, 8.2, 7.6, scarf);
      chain([
        [-5.2, 3.2, tz + 14.2],
        [-12.5, 5.0, tz + 12.0 + w1 * 2.4],
        [-20.5, 6.2, tz + 9.0 + w2 * 3.8]
      ], 2.9, 1.4, scarf);
      chain([
        [-5.6, -2.5, tz + 13.6],
        [-12.0, -1.5, tz + 9.2 + w1 * 2.0],
        [-18.8, -0.5, tz + 5.5 + w2 * 3.2]
      ], 2.4, 1.1, scarf);
    }, true);

    // Head with purple mask, forehead plate & high ponytail
    grp(() => {
      ell(0.8, 0, hz, 8.4, 8.6, 7.8, skin);
      // Lower face cloth mask
      ell(1.4, 0, hz - 2.6, 8.4, 8.4, 4.6, suit);
      // Hair & bangs
      ell(-2.0, 0, hz + 2.8, 8.2, 9.0, 7.4, hair);
      ell(0.2, 2.5, hz + 6.4, 6.8, 6.8, 4.6, hair);
      ell(0.2, -2.5, hz + 6.2, 6.6, 6.4, 4.4, hair);
      ell(5.2, 0.4, hz + 5.0, 3.4, 6.8, 2.2, hair);
      // Forehead protector headband
      cyl(0.4, 0, hz + 3.8, hz + 6.0, 9.1, 8.8, scarf);
      box(8.8, 0.2, hz + 4.9, 1.2, 3.2, 1.5, steel);
      // Sweeping high ponytail
      chain([
        [-6.4, 0, hz + 6.2],
        [-12.6, -0.6, hz + 8.6 + w1 * 1.4],
        [-17.4, -1.0, hz + 3.6 + w2 * 2.4]
      ], 3.8, 1.8, hair);
    }, true);

    // Expressive sharp eyes above mask
    const fz = hz + 0.5;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 16);
      putDot([sx, py, fz], WHITE, -1, -1, 16);
      putDot([sx, py, fz], OUT, 0, 0, 16);
      putDot([sx, py, fz], OUT, -1, 0, 16);
      putDot([sx, py, fz], OUT, 0, 1, 16);
      putDot([sx, py, fz], OUT, -1, 1, 16);
    }

    // Front hand brandishing gleaming silver kunai well clear of torso
    const kp = [8.2, 13.8, tz + 13.2];
    grp(() => {
      chain([[1.5, 6.6, tz + 12.2], [5.2, 10.6, tz + 12.6], [7.8, 13.0, tz + 13.0]], 2.3, 2.0, suit);
      ell(kp[0], kp[1], kp[2], 2.0, 2.0, 1.9, skin);
      xf(rotY(0.18 + Math.sin(ph * 2) * 0.14), kp);
      cyl(kp[0], kp[1] + 0.5, kp[2] - 2.6, kp[2] + 2.2, 0.9, 0.9, scarf);
      ell(kp[0], kp[1] + 0.5, kp[2] - 3.6, 1.5, 1.5, 1.5, gold);
      prm(1, kp[1] - 0.6, kp[1] + 1.6, [
        [kp[0] - 0.5, kp[2] + 2.0],
        [kp[0] + 2.7, kp[2] + 4.8],
        [kp[0] + 0.5, kp[2] + 12.2],
        [kp[0] - 2.5, kp[2] + 4.8]
      ], steel);
      endXf();
    }, true);

    // Back balance arm
    grp(() => {
      chain([[0.5, -6.5, tz + 11.8], [-5.5, -10.0, tz + 9.0]], 2.2, 1.9, suit);
      ell(-6.2, -10.6, tz + 8.6, 1.9, 1.9, 1.8, skin);
    }, true);

    // Glint traveling on kunai blade
    const gt = t % 24;
    if (gt < 9) {
      const k = gt / 8;
      star([kp[0] + 0.8, kp[1] + 1.8, kp[2] + 4.0 + k * 7.2], (gt > 2 && gt < 6) ? 2 : 1, hx("#e4f4ff"));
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
return char_ninja_kunoichi_iso;
},
function(){
const char_pirate_sailor_iso = (() => {
  // 陽気な海賊　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 66, K = 1.05;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#8c4a3c", "#c67c5c", "#e8a880", "#f8c8a2", "#ffe4cc");
  const hair = rmp("#301818", "#52281e", "#743c2a", "#96543c", "#b87454");
  const red = rmp("#561524", "#982230", "#d4383a", "#f4645e", "#ff9e92");
  const shirtW = rmp("#7c8aa8", "#b4c2d8", "#dde6f4", "#f4f8ff", "#ffffff");
  const shirtB = rmp("#1c2e64", "#2a4c9e", "#3e70d6", "#6a98f4", "#a8c8ff");
  const navy = rmp("#1a203c", "#2a345c", "#404e84", "#5c6ea8", "#8498cc");
  const leather = rmp("#381f20", "#663a26", "#925a34", "#ba7a4c", "#da9e70");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");
  const steel = rmp("#3d466a", "#7282ac", "#a8bade", "#d6e2f8", "#f8fbff");
  const mouthC = hx("#781e2c"), tongue = hx("#ff7280");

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
  function putDot(p, c, dx = 0, dy = 0, tol = 10) {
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
    const bob = Math.abs(Math.sin(ph * 2)) * 1.8;
    const wave = Math.sin(ph * 2 - 0.6);
    const swAng = -0.22 + 0.36 * Math.sin(ph * 2);
    const tz = 8.5 + bob;
    const hz = 32.0 + bob * 1.08;

    // Navy trousers & sturdy boots
    grp(() => {
      cyl(-1.6, 4.4, 0, 9.2 + bob * 0.4, 2.8, 2.7, navy);
      ell(0.2, 4.6, 2.1, 4.3, 2.8, 2.2, leather);
    }, true);
    grp(() => {
      cyl(2.0, -4.2, 0, 9.2 + bob * 0.4, 2.8, 2.7, navy);
      ell(3.8, -4.2, 2.1, 4.3, 2.8, 2.2, leather);
    }, true);

    // Striped sailor shirt, belt & hip sash (separated from dark trousers)
    grp(() => {
      cyl(0, 0, tz + 1.2, tz + 4.8, 7.8, 7.2, leather);
      box(6.8, 0.2, tz + 3.0, 1.2, 2.2, 1.7, gold);
      cyl(0, 0, tz + 0.2, tz + 1.6, 8.2, 8.0, red);
      cyl(0, 0, tz + 4.6, tz + 15.0, 7.2, 7.8, shirtW, (x, y, z) => {
        if (Math.abs(x * 0.35 - y - 0.5) < 1.2 && x > 2.5) return leather;
        return Math.floor((z - tz) / 2.2) % 2 === 0 ? shirtB : shirtW;
      });
    }, true);

    // Left arm resting on hip with confident stance
    grp(() => {
      chain([[0.4, 7.6, tz + 13.0], [3.0, 10.6, tz + 9.2], [4.0, 8.4, tz + 5.6]], 2.6, 2.2, shirtW);
      ell(4.4, 8.0, tz + 5.2, 2.1, 2.1, 2.0, skin);
    }, true);

    // Right arm cheerfully raising curved cutlass saber
    const piv = [0.6, -7.8, tz + 13.2];
    grp(() => {
      xf(mm(rotY(swAng), rotX(0.10)), piv);
      chain([piv, [6.0, -11.4, tz + 14.5], [7.8, -12.6, tz + 18.0]], 2.6, 2.3, shirtW);
      ell(8.2, -12.8, tz + 18.4, 2.2, 2.2, 2.2, skin);
      // Gold D-guard hilt
      cyl(8.2, -12.8, tz + 15.6, tz + 20.6, 1.1, 1.1, leather);
      ell(8.2, -12.8, tz + 20.6, 2.4, 2.2, 1.5, gold);
      // Curved pirate cutlass blade
      prm(1, -13.8, -11.8, [
        [7.2, tz + 21.0],
        [10.2, tz + 21.4],
        [12.2, tz + 27.6],
        [11.0, tz + 34.4],
        [8.4, tz + 35.6],
        [8.2, tz + 28.4]
      ], steel);
      endXf();
    }, true);

    // Head, side hair, crimson bandana & fluttering knot tails
    grp(() => {
      ell(0.6, 0, hz, 8.8, 9.2, 8.4, skin);
      ell(-2.0, 0, hz + 0.8, 8.6, 9.4, 6.2, hair);
      // Red bandana dome
      ell(-0.4, 0, hz + 4.4, 9.4, 9.8, 6.0, red);
      cyl(0.2, 0, hz + 2.8, hz + 5.2, 9.7, 9.6, red);
      // Gold earring
      ell(0.8, 9.6, hz - 2.0, 1.4, 1.0, 1.5, gold);
      // Fluttering bandana tails behind head
      chain([
        [-7.6, 2.0, hz + 3.2],
        [-13.0, 4.0, hz + 2.0 + wave * 1.8],
        [-17.8, 5.4, hz - 0.8 + wave * 2.8]
      ], 2.5, 1.2, red);
      chain([
        [-7.8, -1.2, hz + 2.8],
        [-12.8, -0.6, hz + 0.2 + wave * 1.5],
        [-16.8, 0.2, hz - 2.8 + wave * 2.2]
      ], 2.1, 1.0, red);
    }, true);

    // Happy laughing eyes & big grin
    const fz = hz - 0.2;
    for (const [py, sx] of [[3.4, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, -1, 0, 12);
      putDot([sx, py, fz], OUT, 0, -1, 12);
      putDot([sx, py, fz], OUT, 1, 0, 12);
    }
    for (let k = -2; k <= 2; k++) {
      putDot([9.4, 0.4 - k * 0.9, fz - 2.5], mouthC, 0, 0, 16);
      putDot([9.4, 0.4 - k * 0.9, fz - 3.6], k === 0 ? tongue : mouthC, 0, 0, 16);
    }

    if (t % 24 < 8) star([10.5, -13.0, tz + 30.5], (t % 24 > 1 && t % 24 < 5) ? 2 : 1, hx("#fff59e"));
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
return char_pirate_sailor_iso;
},
function(){
const char_bakery_staff_iso = (() => {
  // パン屋の店員　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 68, K = 1.18;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#3d221c", "#6c3e2c", "#985e3e", "#be8258", "#deb080");
  const scarf = rmp("#7c6452", "#b49678", "#d8be9e", "#ecd8bc", "#faf0e0");
  const cream = rmp("#7d7384", "#b4aaac", "#dcd4d0", "#f4efea", "#fffcf8");
  const apron = rmp("#361d1c", "#643a26", "#8c5434", "#b2744a", "#d69a6c");
  const basket = rmp("#563218", "#945e28", "#c8883c", "#e6b462", "#f8da96");
  const bread = rmp("#743818", "#b46020", "#e28c32", "#f6b856", "#ffe296");
  const scoreC = rmp("#985a20", "#c88a40", "#eac070", "#fae0a4", "#fff4d0");
  const boots = rmp("#2a1a1c", "#482e28", "#684638", "#8a6250", "#b08870");
  const cheek = hx("#ff8e8c"), smile = hx("#8f343a"), aroma = hx("#ffe98e");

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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    add(3, { c: [cx, cy, cz], e: [a, b, c], r: Math.hypot(a, b, c), mat, pat });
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
    const bob = Math.abs(Math.sin(ph * 2)) * 1.5;
    const tz = 8.5 + bob;
    const hz = 31.8 + bob * 1.05;

    // Shoes & legs
    grp(() => {
      cyl(-1.6, 4.0, 0, 8.8 + bob * 0.4, 2.3, 2.2, boots);
      ell(0.2, 4.2, 2.0, 3.8, 2.6, 2.0, boots);
    }, true);
    grp(() => {
      cyl(2.0, -3.8, 0, 8.8 + bob * 0.4, 2.3, 2.2, boots);
      ell(3.8, -3.8, 2.0, 3.8, 2.6, 2.0, boots);
    }, true);

    // Cream shirt & warm brown baker apron skirt/bib
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 6.0, 9.2, 7.6, apron, (x, y, z) => {
        if (x > 4.2 && Math.abs(y) < 3.6 && z > tz + 1.2 && z < tz + 4.4) return cream;
        return z < tz - 0.3 ? cream : apron;
      });
      cyl(0, 0, tz + 5.8, tz + 14.8, 7.2, 7.6, cream, (x, y, z) => {
        if (x > 3.6 && Math.abs(y) < 5.0 && z < tz + 13.8) return apron;
        return apron;
      });
      // Puffed white shoulder sleeves
      ell(0.4, 8.2, tz + 13.2, 3.4, 3.2, 3.2, cream);
      ell(0.4, -8.2, tz + 13.2, 3.4, 3.2, 3.2, cream);
    }, true);

    // Head, bangs & beige triangular headscarf
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-1.6, 0, hz + 1.2, 8.4, 9.4, 7.0, hair);
      ell(5.2, 0.2, hz + 4.8, 3.6, 7.0, 2.2, hair);
      // Beige kerchief cap
      ell(-0.8, 0, hz + 4.0, 9.6, 10.0, 6.2, scarf);
      cyl(0.0, 0, hz + 3.4, hz + 5.6, 9.9, 9.6, scarf);
      // Tied scarf knot corners behind head
      ell(-9.8, 2.8, hz + 1.4, 3.0, 2.0, 2.6, scarf);
      ell(-9.8, -2.6, hz + 1.2, 2.8, 1.9, 2.4, scarf);
    }, true);

    // Smiling eyes, cheeks & happy mouth
    const fz = hz - 0.5;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 14);
      putDot([sx, py, fz], WHITE, -1, -1, 14);
      putDot([sx, py, fz], OUT, 0, 0, 14);
      putDot([sx, py, fz], OUT, -1, 0, 14);
      putDot([sx, py, fz], OUT, 0, 1, 14);
    }
    putDot([9.0, 4.9, fz - 2.3], cheek);
    putDot([9.0, 4.9, fz - 2.3], cheek, 1, 0);
    putDot([8.4, -3.6, fz - 2.3], cheek);
    putDot([9.0, 0.4, fz - 3.0], smile);
    putDot([9.0, 0.4, fz - 3.0], smile, 1, 0);
    putDot([9.0, 0.4, fz - 3.0], smile, -1, -1);

    // Arms cradling woven wicker basket filled with golden French baguettes (low enough that eyes stay visible)
    const bkx = 12.2, bky = 3.2, bkz = tz + 5.2 + bob * 0.3;
    grp(() => {
      chain([[0.8, 8.0, tz + 11.8], [6.8, 9.6, tz + 8.6], [10.8, 8.6, bkz + 2.0]], 2.4, 2.1, cream);
      ell(11.2, 8.2, bkz + 2.0, 2.0, 2.0, 1.9, skin);
      chain([[0.8, -7.8, tz + 11.8], [6.6, -5.0, tz + 8.6], [10.8, -2.0, bkz + 2.0]], 2.4, 2.1, cream);
      ell(11.2, -1.8, bkz + 2.0, 2.0, 2.0, 1.9, skin);
    }, true);

    grp(() => {
      cyl(bkx, bky, bkz - 3.2, bkz + 4.4, 6.8, 8.2, basket, (x, y, z) => {
        const wv = ((Math.floor(z * 0.9) + Math.floor((x + y) * 0.5)) % 2 === 0);
        return z > bkz + 3.1 ? scoreC : (wv ? basket : apron);
      });
    }, true);

    // 3 crispy golden scored French baguettes angled forward clear of face
    for (const [ox, oy, angY, angZ, h] of [[2.2, 3.0, 0.32, 0.12, 13.5], [-0.4, 0.2, 0.28, 0.0, 14.5], [2.4, -2.4, 0.38, -0.1, 12.5]]) {
      grp(() => {
        const piv = [bkx + ox, bky + oy, bkz + 3.5];
        xf(mm(rotZ(angZ), rotY(angY)), piv);
        cyl(piv[0], piv[1], piv[2] - 2.0, piv[2] + h, 2.5, 2.2, bread, (x, y, z) => {
          return Math.abs(((z - piv[2]) + (x - piv[0]) * 0.8) % 3.4) < 0.9 ? scoreC : bread;
        });
        ell(piv[0], piv[1], piv[2] + h, 2.2, 2.2, 2.4, bread);
        endXf();
      }, true);
    }

    // Warm golden aroma sparkles rising softly from baguettes
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      const sx = bkx + Math.sin(u * Math.PI * 2 + k) * 3.0;
      const sy = bky + (k - 1) * 3.0;
      const sz = bkz + 18.0 + u * 12.0;
      const r = u < 0.2 || u > 0.8 ? 1 : 2;
      if (u < 0.92) star([sx, sy, sz], r, k === 1 ? WHITE : aroma);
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
return char_bakery_staff_iso;
},
function(){
const char_florist_staff_iso = (() => {
  // 花屋の店員　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 68, K = 1.18;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#44241c", "#7c4628", "#b26d3c", "#d89a5c", "#f2ca8c");
  const apron = rmp("#194028", "#266e3c", "#3ea054", "#68c876", "#a4e8a8");
  const cream = rmp("#7d7384", "#b4aaac", "#dcd4d0", "#f4efea", "#fffcf8");
  const kraft = rmp("#6c4e36", "#a67e58", "#d4ae84", "#ecd2ae", "#faf0da");
  const sunY = rmp("#986014", "#d8941c", "#fcc62a", "#ffe064", "#fff6b0");
  const seed = rmp("#2c1816", "#4c2a1e", "#6c3e2a", "#8a5638", "#aa724e");
  const tulipP = rmp("#6c1c40", "#b23262", "#e85484", "#ff84aa", "#ffb8ce");
  const tulipR = rmp("#621622", "#aa2432", "#e03c42", "#ff6c6a", "#ffa69e");
  const leaf = rmp("#184426", "#2a7838", "#48ac4e", "#7cd470", "#b4f0a4");
  const boots = rmp("#2a1a1c", "#482e28", "#684638", "#8a6250", "#b08870");
  const cheek = hx("#ff8e8c"), smile = hx("#8f343a"), petalP = hx("#ff94b8"), petalY = hx("#ffe86a");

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
    const bob = Math.sin(ph * 2) * 1.1;
    const sway = Math.sin(ph * 2 - 0.6) * 0.10;
    const tz = 8.5 + bob;
    const hz = 32.0 + bob * 1.06;

    // Shoes & legs
    grp(() => {
      cyl(-1.6, 4.0, 0, 8.8 + bob * 0.4, 2.3, 2.2, boots);
      ell(0.2, 4.2, 2.0, 3.8, 2.6, 2.0, boots);
    }, true);
    grp(() => {
      cyl(2.0, -3.8, 0, 8.8 + bob * 0.4, 2.3, 2.2, boots);
      ell(3.8, -3.8, 2.0, 3.8, 2.6, 2.0, boots);
    }, true);

    // Botanical green florist apron over cream blouse
    grp(() => {
      cyl(0, 0, tz - 1.5, tz + 6.0, 9.0, 7.4, apron, (x, y, z) => {
        if (x > 4.2 && Math.abs(y) < 3.4 && z > tz + 1.2 && z < tz + 4.4) return cream;
        return z < tz - 0.2 ? cream : apron;
      });
      cyl(0, 0, tz + 5.8, tz + 14.8, 7.0, 7.4, cream, (x, y, z) => {
        return (x > 3.2 && Math.abs(y) < 4.8 && z < tz + 13.5) ? apron : apron;
      });
      ell(0.4, 8.0, tz + 13.0, 3.2, 3.0, 3.0, cream);
      ell(0.4, -8.0, tz + 13.0, 3.2, 3.0, 3.0, cream);
    }, true);

    // Head with light brown bob hair & tiny yellow hairclip
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.0, 0, hz + 1.8, 9.0, 9.8, 8.0, hair);
      ell(0.2, 2.6, hz + 6.4, 7.0, 7.0, 4.8, hair);
      ell(0.2, -2.6, hz + 6.2, 6.8, 6.6, 4.6, hair);
      ell(5.2, 0.4, hz + 5.2, 3.8, 7.4, 2.4, hair);
      ell(3.8, 7.6, hz + 0.8, 3.2, 2.8, 5.2, hair);
      ell(3.8, -7.6, hz + 0.6, 3.2, 2.6, 4.8, hair);
      ell(5.4, 6.2, hz + 3.8, 1.5, 1.2, 1.4, sunY);
    }, true);

    // Cheerful face
    const fz = hz - 0.5;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 14);
      putDot([sx, py, fz], WHITE, -1, -1, 14);
      putDot([sx, py, fz], OUT, 0, 0, 14);
      putDot([sx, py, fz], OUT, -1, 0, 14);
      putDot([sx, py, fz], OUT, 0, 1, 14);
    }
    putDot([9.0, 4.8, fz - 2.3], cheek);
    putDot([9.0, 4.8, fz - 2.3], cheek, 1, 0);
    putDot([8.4, -3.5, fz - 2.3], cheek);
    putDot([9.0, 0.4, fz - 3.0], smile);
    putDot([9.0, 0.4, fz - 3.0], smile, 1, 0);

    // Arms offering lush bouquet prominently forward-left so smiling face stays clear
    const bx = 12.6, by = 6.2, bz = tz + 5.2;
    grp(() => {
      chain([[0.8, 7.8, tz + 11.8], [6.8, 9.6, tz + 8.8], [10.8, 8.6, bz + 2.2]], 2.3, 2.0, cream);
      ell(11.4, 8.2, bz + 2.2, 2.0, 2.0, 1.9, skin);
      chain([[0.8, -7.8, tz + 11.8], [6.4, -0.6, tz + 8.8], [10.8, 3.2, bz + 2.0]], 2.3, 2.0, cream);
      ell(11.2, 3.6, bz + 2.0, 2.0, 2.0, 1.9, skin);
    }, true);

    grp(() => {
      xf(mm(rotX(sway), rotY(0.32)), [bx, by, bz]);
      // Kraft paper cone & pink ribbon bow
      cyl(bx, by, bz - 4.5, bz + 8.5, 2.2, 7.6, kraft);
      cyl(bx, by, bz + 0.5, bz + 2.6, 4.2, 4.8, tulipP);
      // Green leaves rim
      ell(bx + 4.4, by + 3.0, bz + 8.8, 3.4, 2.6, 2.2, leaf);
      ell(bx - 3.8, by + 3.8, bz + 9.0, 3.2, 2.4, 2.2, leaf);
      ell(bx + 3.0, by - 4.2, bz + 8.8, 3.0, 2.8, 2.0, leaf);
      // Big golden sunflower with dark brown seed disc
      ell(bx + 1.8, by + 1.8, bz + 12.2, 5.2, 5.0, 4.4, sunY);
      ell(bx + 4.0, by + 3.6, bz + 12.8, 2.7, 2.5, 2.2, seed);
      // Pink & coral tulips blooming beside sunflower
      ell(bx - 3.0, by + 2.0, bz + 12.8, 3.1, 3.1, 3.8, tulipP);
      ell(bx + 3.6, by - 3.2, bz + 11.8, 3.1, 3.1, 3.8, tulipR);
      ell(bx - 1.4, by - 2.6, bz + 10.6, 2.4, 2.4, 2.6, tulipP);
      endXf();
    }, true);

    // Floating shimmering petals & sparkles around bouquet
    for (let k = 0; k < 3; k++) {
      const a = ph + (k * Math.PI * 2) / 3;
      const sx = bx + Math.cos(a) * 9.5;
      const sy = by + Math.sin(a) * 9.0;
      const sz = bz + 13.5 + Math.sin(ph * 2 + k * 2) * 3.8;
      star([sx, sy, sz], Math.sin(ph * 4 + k * 2) > 0.2 ? 2 : 1, k === 1 ? petalY : petalP);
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
return char_florist_staff_iso;
},
function(){
const char_train_driver_iso = (() => {
  // 電車の運転士　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 66, K = 1.05;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const hair = rmp("#1c1a2e", "#2c2a44", "#403e5e", "#5a587e", "#7c7aa2");
  const navy = rmp("#182046", "#26346c", "#384c96", "#546ec0", "#829ee0");
  const darkV = rmp("#141626", "#22263c", "#343a58", "#505a80", "#828cb8");
  const glove = rmp("#8894b0", "#c2cce0", "#e4ebf6", "#f6faff", "#ffffff");
  const gold = rmp("#6e4118", "#b87622", "#e8b434", "#ffdc6c", "#fff4b4");
  const tie = rmp("#1a326e", "#2a52a8", "#4276d8", "#74a4f6", "#b0d0ff");
  const cheek = hx("#ff908c"), smile = hx("#8f343a");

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
  function putDot(p, c, dx = 0, dy = 0, tol = 14) {
    const s = scr(p[0], p[1], p[2]);
    stamps.push([s[0] + dx, s[1] + dy, s[2] + tol, c]);
  }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1, s = 0;
    if (p.k === 3) {
      const c = p.c, e = p.e;
      let lo = -1e9, hi = 1e9, bn = -1, bs = 1;
      const o = [ox - c[0], oy - c[1], oz - c[2]], d = [dx, dy, dz];
      for (let a = 0; a < 3; a++) {
        const ext = e[a];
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = Math.max(loA, za);
      if (hiA >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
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
    const bob = Math.sin(ph * 2) * 0.7;
    const snap = Math.sin(ph * 2);
    const pointLift = snap > 0 ? 1.8 * Math.pow(snap, 0.5) : snap * 1.4;
    const tz = 9.0 + bob;
    const hz = 32.5 + bob;

    // Navy uniform trousers & polished black shoes
    grp(() => {
      cyl(-1.6, 4.2, 0, 9.6, 2.7, 2.6, navy);
      ell(0.4, 4.4, 2.0, 4.2, 2.7, 2.0, darkV);
    }, true);
    grp(() => {
      cyl(2.0, -4.0, 0, 9.6, 2.7, 2.6, navy);
      ell(4.0, -4.0, 2.0, 4.2, 2.7, 2.0, darkV);
    }, true);

    // Tailored navy jacket with gold double buttons, collar & tie
    grp(() => {
      cyl(0, 0, tz, tz + 15.2, 7.6, 7.9, navy, (x, y, z) => {
        if (x > 5.0 && z > tz + 11.4 && Math.abs(y) < 2.2) {
          return Math.abs(y) < 0.8 ? tie : glove;
        }
        if (x > 5.2 && (Math.abs(y - 2.0) < 0.75 || Math.abs(y + 2.0) < 0.75) && (z > tz + 4 && z < tz + 10) && Math.abs((z - tz) % 3.0 - 1.5) < 0.65) {
          return gold;
        }
        if (z > tz + 1.2 && z < tz + 2.4) return gold;
        return navy;
      });
      box(0.0, 7.8, tz + 14.2, 2.2, 1.5, 0.8, gold);
      box(0.0, -7.8, tz + 14.2, 2.2, 1.5, 0.8, gold);
    }, true);

    // Left arm neatly at belt wearing white glove
    grp(() => {
      chain([[0.4, 7.8, tz + 13.0], [3.2, 10.6, tz + 8.8], [4.2, 8.6, tz + 5.6]], 2.5, 2.2, navy);
      ell(4.6, 8.2, tz + 5.2, 2.3, 2.2, 2.1, glove);
    }, true);

    // Right arm extended cleanly forward-right in shisa-kanko pointing pose
    const tipX = 16.5, tipY = -6.8, tipZ = tz + 14.5 + pointLift;
    grp(() => {
      chain([[1.0, -7.6, tz + 13.0], [7.2, -7.6, tz + 13.0 + pointLift * 0.5], [11.6, -7.0, tz + 13.6 + pointLift * 0.8]], 2.5, 2.2, navy);
      ell(12.2, -7.0, tz + 13.8 + pointLift * 0.8, 2.4, 2.3, 2.2, glove);
      chain([[13.2, -7.0, tz + 14.0 + pointLift * 0.8], [tipX, tipY, tipZ]], 1.3, 1.0, glove);
    }, true);

    // Head, dark hair & iconic navy driver peaked cap with gold badge
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.0, 0, hz + 1.6, 8.8, 9.4, 7.2, hair);
      // Cap band, flared crown & glossy visor brim
      cyl(0.2, 0, hz + 4.4, hz + 7.2, 9.6, 9.8, navy, (x, y, z) => z < hz + 5.6 ? gold : navy);
      cyl(-0.4, 0, hz + 7.0, hz + 11.4, 9.8, 12.2, navy);
      ell(-0.4, 0, hz + 11.2, 12.2, 12.2, 2.6, navy);
      // Visor brim projecting front (+x)
      ell(6.8, 0, hz + 4.2, 6.2, 8.2, 1.4, darkV);
      // Golden emblem badge on front of cap
      ell(9.8, 0.2, hz + 8.4, 1.6, 2.4, 2.2, gold);
    }, true);

    // Determined eyes & neat smile clearly below cap visor
    const fz = hz - 1.8;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 16);
      putDot([sx, py, fz], WHITE, -1, -1, 16);
      putDot([sx, py, fz], OUT, 0, 0, 16);
      putDot([sx, py, fz], OUT, -1, 0, 16);
      putDot([sx, py, fz], OUT, 0, 1, 16);
    }
    putDot([9.0, 4.9, fz - 2.2], cheek);
    putDot([8.4, -3.6, fz - 2.2], cheek);
    putDot([9.0, 0.4, fz - 2.9], smile);
    putDot([9.0, 0.4, fz - 2.9], smile, 1, 0);

    // Sparkle at pointing fingertip & cap badge
    if (snap > 0.2) star([tipX + 2.0, tipY, tipZ + 1.8], snap > 0.7 ? 3 : 2, hx("#fff59e"));
    const gt = (t + 10) % 24;
    if (gt < 8) star([11.2, 0.8, hz + 9.2], (gt > 1 && gt < 5) ? 2 : 1, hx("#fff8cc"));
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
return char_train_driver_iso;
},
function(){
const char_lifeguard_beach_iso = (() => {
  // 海の監視員　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 67, K = 1.12;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#8c4a3c", "#c67c5c", "#e8a880", "#f8c8a2", "#ffe4cc");
  const hair = rmp("#2e1816", "#502a1e", "#76422c", "#9c5e3e", "#c2825a");
  const red = rmp("#561524", "#982230", "#d4383a", "#f4645e", "#ff9e92");
  const shirtW = rmp("#7c8aa8", "#b4c2d8", "#dde6f4", "#f4f8ff", "#ffffff");
  const buoy = rmp("#7e2412", "#c84018", "#f66820", "#ff9442", "#ffc480");
  const shorts = rmp("#182856", "#26448c", "#3a66c0", "#6492ea", "#9ec2ff");
  const darkG = rmp("#1c1a2a", "#302e46", "#4a4868", "#6c6a92", "#9ca0c8");
  const silver = rmp("#444c6c", "#7c88b0", "#b8c6e4", "#e4ecfc", "#ffffff");
  const sandal = rmp("#2e1a1a", "#4e2e26", "#744634", "#9a6448", "#be8868");
  const smile = hx("#781e2c"), cord = hx("#fff4a0");

  function rotY(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], stamps = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, stg = false;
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
  function line3(a, b, c, tol = 14) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c, tol]); }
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
    const stepL = Math.max(0, Math.sin(ph * 2)) * 3.8;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 3.8;
    const bob = Math.abs(Math.sin(ph * 2)) * 1.3;
    const tz = 9.0 + bob;
    const hz = 32.0 + bob * 1.05;

    // Energetic alternating foot-march legs & sandals
    grp(() => {
      cyl(-1.6, 4.2, stepL, 9.6 + bob * 0.4, 2.5, 2.7, skin);
      ell(0.2, 4.4, stepL + 1.6, 3.8, 2.6, 1.6, sandal);
    }, true);
    grp(() => {
      cyl(2.0, -4.0, stepR, 9.6 + bob * 0.4, 2.5, 2.7, skin);
      ell(3.8, -4.0, stepR + 1.6, 3.8, 2.6, 1.6, sandal);
    }, true);

    // Blue swim shorts & bright red lifeguard T-shirt with white chest cross
    grp(() => {
      cyl(0, 0, tz - 1.4, tz + 4.4, 7.6, 7.2, shorts);
      cyl(0, 0, tz + 4.2, tz + 15.0, 7.0, 7.6, red, (x, y, z) => {
        if (x > 5.0 && ((Math.abs(y) < 0.9 && Math.abs(z - (tz + 9.2)) < 3.0) || (Math.abs(z - (tz + 9.2)) < 0.9 && Math.abs(y) < 2.8))) return shirtW;
        return red;
      });
      // Lanyard + shiny silver whistle on chest
      ell(7.5, -0.4, tz + 10.6, 1.8, 1.6, 1.5, silver);
      line3([2.5, 3.6, tz + 15.0], [7.2, -0.4, tz + 11.4], cord, 16);
      line3([2.5, -3.6, tz + 15.0], [7.2, -0.4, tz + 11.4], cord, 16);
    }, true);

    // Right arm swinging slightly with march
    grp(() => {
      chain([[0.6, -7.8, tz + 13.0], [3.5 + Math.sin(ph * 2) * 1.5, -10.8, tz + 8.0]], 2.4, 2.1, skin);
      ell(4.0 + Math.sin(ph * 2) * 1.5, -11.2, tz + 7.4, 2.1, 2.1, 2.0, skin);
    }, true);

    // Prominent orange rescue tube buoy tucked firmly under left arm
    grp(() => {
      chain([[0.6, 7.8, tz + 13.0], [4.5, 11.4, tz + 9.8], [6.2, 11.2, tz + 7.2]], 2.4, 2.1, skin);
      xf(rotY(0.18), [2.6, 13.0, tz + 8.0]);
      cyl(2.6, 13.0, tz - 3.0, tz + 21.0, 3.8, 3.8, buoy, (x, y, z) => Math.abs(z - (tz + 8.0)) < 1.2 ? darkG : buoy);
      ell(2.6, 13.0, tz + 21.0, 3.8, 3.8, 3.4, buoy);
      ell(2.6, 13.0, tz - 3.0, 3.8, 3.8, 3.4, buoy);
      endXf();
    }, true);

    // Tanned face, brown hair & sporty sunglasses perched on forehead
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      ell(-2.0, 0, hz + 2.4, 8.8, 9.6, 7.4, hair);
      ell(1.4, 0, hz + 6.4, 7.2, 8.4, 3.4, hair);
      // Sunglasses perched high on brow
      ell(7.4, 3.6, hz + 4.4, 1.9, 2.8, 2.1, darkG);
      ell(7.2, -3.0, hz + 4.4, 1.9, 2.8, 2.1, darkG);
      line3([7.8, 1.2, hz + 4.6], [7.8, -0.6, hz + 4.6], hx("#2a2638"), 16);
    }, true);

    // Cheerful eyes & big grin
    const fz = hz - 0.8;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 14);
      putDot([sx, py, fz], WHITE, -1, -1, 14);
      putDot([sx, py, fz], OUT, 0, 0, 14);
      putDot([sx, py, fz], OUT, -1, 0, 14);
      putDot([sx, py, fz], OUT, 0, 1, 14);
    }
    for (let k = -2; k <= 2; k++) {
      putDot([9.0, 0.4 - k * 0.8, fz - 2.6], smile);
    }

    // Bright glint on silver whistle
    const gt = t % 24;
    if (gt < 8) star([8.8, -0.6, tz + 11.4], (gt > 1 && gt < 5) ? 2 : 1, hx("#fff8a8"));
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
return char_lifeguard_beach_iso;
},
function(){
const char_baseball_batter_iso = (() => {
  // 野球の打者　12fps・48コマ（アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 67, K = 1.02;

  function hx(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function rmp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const skin = rmp("#a65a52", "#e29c82", "#fccab0", "#ffe0cc", "#fff2e4");
  const jersey = rmp("#7c8aa8", "#b4c2d8", "#dde6f4", "#f4f8ff", "#ffffff");
  const blue = rmp("#182864", "#2646a6", "#3a6ce0", "#6c9af8", "#a8caff");
  const batWood = rmp("#563018", "#945e2c", "#ca9248", "#e8be74", "#fae0a4");
  const grip = rmp("#241b30", "#3a2c48", "#564468", "#746088", "#9682aa");
  const cleat = rmp("#18203c", "#263460", "#3a4e86", "#5870b0", "#8298d4");
  const cheek = hx("#ff8e8c"), smile = hx("#8f343a");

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
    const waggle = Math.sin(ph * 2) * 0.28;
    const bob = Math.sin(ph * 4) * 0.7;
    const tap = Math.max(0, Math.sin(ph * 2)) * 2.2;
    const tz = 9.0 + bob;
    const hz = 32.2 + bob;

    // White baseball pants with blue side stripes & cleats
    grp(() => {
      cyl(-1.8, 4.6, tap, 9.6, 2.8, 2.7, jersey, (x, y) => Math.abs(y - 4.6) > 1.8 ? blue : jersey);
      ell(0.2, 4.8, tap + 1.8, 4.2, 2.8, 2.0, cleat);
    }, true);
    grp(() => {
      cyl(2.2, -4.4, 0, 9.6, 2.8, 2.7, jersey, (x, y) => Math.abs(y + 4.4) > 1.8 ? blue : jersey);
      ell(4.2, -4.4, 1.8, 4.2, 2.8, 2.0, cleat);
    }, true);

    // Pinstripe white-and-blue baseball jersey & blue belt
    grp(() => {
      cyl(0, 0, tz, tz + 3.6, 7.8, 7.4, jersey);
      cyl(0, 0, tz + 3.2, tz + 5.2, 7.7, 7.5, blue);
      cyl(0, 0, tz + 5.0, tz + 14.8, 7.1, 7.6, jersey, (x, y, z) => {
        const ang = Math.atan2(y, x);
        if (Math.abs((ang * 6) % 1) < 0.22) return blue;
        return z > tz + 13.6 ? blue : jersey;
      });
    }, true);

    // Head & classic blue batting helmet with ear flap and brim
    grp(() => {
      ell(0.6, 0, hz, 8.6, 9.0, 8.2, skin);
      // Helmet shell
      ell(-0.4, 0, hz + 3.4, 9.6, 9.8, 7.2, blue);
      ell(6.8, 0, hz + 3.0, 6.2, 8.0, 1.5, blue);
      // Side ear flap
      ell(0.6, 8.8, hz - 0.6, 3.6, 2.2, 4.6, blue);
      // White team emblem dot on front crown
      ell(8.6, 0.2, hz + 7.2, 1.6, 2.0, 1.8, jersey);
    }, true);

    // Determined eyes
    const fz = hz - 0.6;
    for (const [py, sx] of [[3.2, 9.2], [-2.5, 8.8]]) {
      putDot([sx, py, fz], OUT, 0, -1, 14);
      putDot([sx, py, fz], WHITE, -1, -1, 14);
      putDot([sx, py, fz], OUT, 0, 0, 14);
      putDot([sx, py, fz], OUT, -1, 0, 14);
      putDot([sx, py, fz], OUT, 0, 1, 14);
    }
    putDot([9.0, 4.8, fz - 2.3], cheek);
    putDot([8.4, -3.5, fz - 2.3], cheek);
    putDot([9.0, 0.4, fz - 3.0], smile);

    // Raised arms gripping wooden baseball bat angled boldly UP-RIGHT clear of helmet
    const piv = [0.6, -9.8, tz + 14.0];
    grp(() => {
      xf(mm(rotX(0.72 + waggle * 0.5), rotY(0.14 + waggle * 0.3)), piv);
      chain([[0.4, -7.2, tz + 13.0], piv], 2.5, 2.2, blue);
      chain([[1.0, 7.2, tz + 12.6], [2.2, -2.0, tz + 13.2], [0.6, -9.2, tz + 14.2]], 2.4, 2.1, blue);
      ell(0.6, -9.8, tz + 14.2, 2.5, 2.4, 2.3, jersey);
      // Handle grip + long tapered golden-ash barrel swinging clear upper-right
      cyl(0.6, -9.8, tz + 12.0, tz + 19.2, 1.3, 1.3, grip);
      cyl(0.6, -9.8, tz + 19.0, tz + 39.0, 1.4, 3.0, batWood);
      ell(0.6, -9.8, tz + 39.0, 3.0, 3.0, 2.6, batWood);
      endXf();
    }, true);

    if (waggle > 0.14) star([5.5, -27.5, tz + 31.5], waggle > 0.22 ? 2 : 1, hx("#fff5a8"));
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
return char_baseball_batter_iso;
}
]);
