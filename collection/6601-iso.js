window.pixelBatch("6601-iso",[
function(){
const winking_freckle_face_iso = (() => {
  // そばかすのウインク顔　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe16a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 10) S.star(p, [1, 2, 3, 4, 4, 3, 2, 2, 1, 0][t], c); }
  };

  const LX = -0.25, LY = 0.55, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skin = ramp("#f4ba94", 0.44);
  const blush = ramp("#f27b8a", 0.30);
  const blushHi = ramp("#f79aa6", 0.24);
  const earIn = ramp("#c97d68", 0.42);
  const hair = ramp("#8f5236", 0.56);
  const hairHi = ramp("#ad6844", 0.48);
  const freck = flat("#9e5232");
  const ink = flat("#321a22");
  const sclera = flat("#fffaf5");
  const iris = flat("#432528");
  const glint = flat("#ffffff");
  const mouthIn = flat("#66202c");
  const tongue = ramp("#ee7484", 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.4;
    const tilt = Math.sin(ph) * 0.08;
    const winkAmt = Math.max(0, Math.sin(ph * 2 - 0.5)); // cheerful winking beat
    const isWink = t < 32; // iconic wink pose across main frames, cute blink open 32..47
    const cheekP = 1 + 0.14 * winkAmt;
    const m = mul(Rz(-0.56), Rx(tilt * 0.55));
    const headM = mul(m, Ry(tilt * 0.7));

    S.rot(headM, [0, 0, 0], [0, 0, bob]);

    // 3D sculpted head sphere (local face points toward +y so features map cleanly in 3D)
    const rx = 21.5, ry = 19.5, rz = 19.0;
    const freckPts = [
      [-10.5, -1.5], [-8.4, -3.2], [-7.0, -1.2], [-12.2, 0.2],
      [10.2, -1.4], [8.3, -3.0], [6.9, -1.1], [12.0, 0.3],
      [-2.0, -0.5], [1.9, -0.4]
    ];

    const facePat = (x, y, z) => {
      if (y < 3) return skin;
      // Clean curved bangs hairline leaving big cheerful forehead/face space
      if (z > 13.8 + Math.sin(x * 0.45) * 1.8) return hair;

      // Left eye (viewer left -> -x in local space) - big sparkling anime eye
      const lex = x + 7.4, lez = z - 4.2;
      if (Math.abs(lex) < 5.2 && Math.abs(lez) < 5.4) {
        const ey = (lex / 4.3) ** 2 + (lez / 4.5) ** 2;
        if (ey < 1.0) {
          const ix = (lex - 0.4) / 2.9, iz = (lez + 0.2) / 3.2;
          if (ix * ix + iz * iz < 1.0) {
            if (Math.hypot(lex + 1.0, lez - 1.5) < 1.35) return glint;
            if (Math.hypot(lex - 1.3, lez + 1.3) < 0.72) return glint;
            if (lez < -1.0 && Math.abs(lex - 0.4) < 2.0) return tongue;
            return iris;
          }
          return sclera;
        }
        if (ey >= 1.0 && ey < 1.52 && lez > -1.0) return ink;
      }

      // Left eyebrow
      const lbz = z - (10.2 - ((x + 7.6) * 0.22) ** 2);
      if (x > -11.6 && x < -3.4 && Math.abs(lbz) < 1.05) return ink;

      // Right eye (viewer right -> +x in local space) - playful wink!
      const rex = x - 7.6, rez = z - 4.0;
      if (isWink) {
        const arc = -1.6 + Math.abs(rex) * 0.44;
        if (Math.abs(rex) < 4.9 && Math.abs(rez - arc) < 1.15) return ink;
        if (rex > 1.8 && rex < 5.4 && Math.abs(rez - (0.35 * (rex - 1.8) - 0.2)) < 0.88) return ink;
        if (rex > 2.2 && rex < 5.6 && Math.abs(rez - (-0.25 * (rex - 2.2) - 0.8)) < 0.88) return ink;
      } else {
        const ey = (rex / 4.2) ** 2 + (rez / 4.3) ** 2;
        if (ey < 1.0) {
          const ix = (rex + 0.3) / 2.8, iz = (rez + 0.2) / 3.0;
          if (ix * ix + iz * iz < 1.0) {
            if (Math.hypot(rex + 0.9, rez - 1.3) < 1.25) return glint;
            return iris;
          }
          return sclera;
        }
        if (ey >= 1.0 && ey < 1.48 && rez > -1.0) return ink;
      }

      // Right eyebrow (slightly raised during wink)
      const rShift = isWink ? 1.0 : 0;
      const rbz = z - (10.2 + rShift - ((x - 7.6) * 0.20) ** 2);
      if (x > 3.4 && x < 11.6 && Math.abs(rbz) < 1.05) return ink;

      // Freckles across nose bridge & cheeks (crisp dark brown dots)
      for (const [fx, fz] of freckPts) {
        if ((x - fx) ** 2 + (z - (fz + 1.5)) ** 2 < 1.08) return freck;
      }
      // Rosy cheek glow patches under eyes
      const lch = ((x + 11.2) / (4.4 * cheekP)) ** 2 + ((z + 1.8) / (2.7 * cheekP)) ** 2;
      const rch = ((x - 11.2) / (4.4 * cheekP)) ** 2 + ((z + 1.8) / (2.7 * cheekP)) ** 2;
      if (lch < 1.0 || rch < 1.0) return isWink ? blushHi : blush;

      // Open happy smiling mouth with pink tongue
      const mx = x / 6.0, mz = (z + 6.6);
      if (Math.abs(mx) < 1.02 && mz < 1.6 - 1.6 * mx * mx && mz > -4.8 + 3.9 * mx * mx) {
        if (mz < -0.5 && Math.abs(x) < 3.6) return tongue;
        return mouthIn;
      }
      if (Math.abs(mx) < 1.15 && Math.abs(mz - (1.5 - 1.5 * mx * mx)) < 0.78) return ink;

      return skin;
    };

    // Main sculpted head
    S.ell(0, 0, 0, rx, ry, rz, skin, facePat);

    // Cute 3D ears (left & right with recessed inner hue)
    S.grp(() => {
      S.ell(-20.8, 0.5, -1.2, 4.3, 3.6, 5.2, skin);
      S.ell(-20.2, 2.5, -1.2, 2.2, 2.0, 2.9, earIn);
    });
    S.grp(() => {
      S.ell(20.8, 0.5, -1.2, 4.3, 3.6, 5.2, skin);
      S.ell(20.2, 2.5, -1.2, 2.2, 2.0, 2.9, earIn);
    });

    // Small protruding 3D button nose
    S.ell(0, 19.6, 0.2, 2.2, 1.9, 1.6, skin);

    // Plump 3D cheek puffs pulsing slightly on wink
    const cb = isWink ? 1.3 : 0.8;
    S.ell(-11.4, 15.6, -2.0, 3.6 * cheekP, cb, 2.1 * cheekP, isWink ? blushHi : blush);
    S.ell(11.4, 15.6, -2.0, 3.6 * cheekP, cb, 2.1 * cheekP, isWink ? blushHi : blush);

    // Thick 3D sculpted brown hair dome + layered bangs lifted cleanly off forehead
    S.grp(() => {
      S.ell(0, -5.2, 7.6, 21.6, 17.6, 13.8, hair);
      S.ell(0, -1.8, 14.5, 18.6, 14.6, 8.2, hairHi);
      // Side locks framing face
      S.ell(-18.2, 2.8, 6.2, 4.8, 5.6, 8.4, hair);
      S.ell(18.2, 2.8, 6.2, 4.8, 5.6, 8.4, hair);
      // Distinct sculpted front bangs parted across brow line
      S.ell(-10.8, 10.2, 14.6, 6.0, 5.0, 4.2, hairHi);
      S.ell(-1.6, 11.8, 15.6, 5.8, 4.8, 4.0, hairHi);
      S.ell(6.8, 10.8, 15.0, 5.8, 5.0, 4.0, hair);
      S.ell(13.6, 8.2, 12.6, 4.8, 4.8, 4.2, hair);
      // Cute ahoge tuft bounce
      S.ell(-1.5, -1.5, 22.8 + bob * 0.15, 3.2, 3.0, 3.2, hairHi);
    }, true);

    S.end();

    // Cheerful sparkle twinkle near winking eye
    S.tw(t, 0, [-25, 11, 18 + bob * 0.5], GOLD);
    S.tw(t, 24, [24, 9, 17 + bob * 0.5], hx("#ff9eb5"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return winking_freckle_face_iso;
},
function(){
const ear_thermometer_gun_iso = (() => {
  // ピッと測る赤外線耳体温計　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 26, 62], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    waveDot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const body = ramp("#e8f0f6", 0.44);
  const bodySide = ramp("#c6d6e6", 0.46);
  const grip = ramp("#8da9c4", 0.48);
  const probe = ramp("#4eb4d8", 0.48);
  const probeTip = ramp("#2c7aa0", 0.46);
  const redBtn = ramp("#eb565b", 0.44);
  const blueBtn = ramp("#4d8be0", 0.44);
  const lcdOff = flat("#9cdbb2");
  const lcdGlow = flat("#b8f5c8");
  const lcdInk = flat("#1e4438");
  const frameDark = ramp("#50687e", 0.45);
  const waveHi = hx("#c8f8ff"), waveMid = hx("#58c8eb"), waveDark = hx("#2d759a");

  // 3x5 digits for "36.5"
  const DIG = [
    "1110111001111", // 3 (unused directly; use string rows)
  ];
  const LCD = [
    "111.111...111",
    "..1.1.....1..",
    "111.111...111",
    "..1.1.1.....1",
    "111.111.1.111"
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.1;
    const beep = (t % 24) >= 8 && (t % 24) < 18;
    const btnPress = (t % 24) >= 5 && (t % 24) < 9 ? 0.9 : 0;

    // Slight iso tilt so the white body faces left-front (+y) warmly and probe aims right-up
    const bodyM = mul(Rz(-0.22), Rx(Math.sin(ph) * 0.04));
    S.rot(bodyM, [0, 0, 8], [0, 0, bob]);

    // Ergonomic curved white lower handle
    S.grp(() => {
      const hPts = [
        [-11, -13], [-4, -14], [1, -4], [0, 6], [-10, 4], [-14, -5]
      ];
      S.ypr(-5.4, 5.4, hPts, body, (x, y, z) => (x < -9.5 && z < -2 ? grip : body));
      // Rounded bottom cap of handle
      S.ell(-7.6, 0, -12.5, 4.6, 5.4, 3.6, bodySide);
    });

    // Main chunky rounded head housing
    S.grp(() => {
      S.box(-2, 0, 12.5, 11.8, 6.2, 8.6, body);
      S.ell(-13.2, 0, 12.5, 5.0, 6.2, 8.5, body);
      S.ell(-2, 0, 19.6, 11.6, 5.8, 3.2, body);
      S.ell(-2, 0, 5.8, 11.4, 5.6, 3.0, bodySide);
      // Shaded seam ridge around side housing
      S.box(-2, -0.1, 12.5, 12.1, 1.0, 8.8, bodySide);
    });

    // Soft glowing green LCD panel on left-front hero face (+y)
    S.grp(() => {
      S.box(-4.2, 6.2, 13.8, 7.6, 0.85, 4.8, frameDark);
      S.box(-4.2, 6.9, 13.8, 6.6, 0.45, 3.8, beep ? lcdGlow : lcdOff, (x, y, z) => {
        if (y < 7.0) return beep ? lcdGlow : lcdOff;
        const gx = Math.round((x + 10.0) * 1.15);
        const gz = Math.round((16.5 - z) * 0.92);
        if (gz >= 0 && gz < 5 && gx >= 0 && gx < 13 && LCD[gz][gx] === "1") return lcdInk;
        return beep ? lcdGlow : lcdOff;
      });
    }, true);

    // Physical tactile 3D buttons on left-front handle/body
    S.grp(() => {
      S.ell(-6.2, 5.7 - btnPress, 4.2, 2.3, 1.6, 2.3, redBtn);
      S.ell(-2.4, 5.5, -1.6, 2.0, 1.5, 2.0, blueBtn);
      // Rear white trigger button protruding behind handle
      S.box(-12.8, 0, -2.5, 2.2, 2.8, 2.8, blueBtn);
    }, true);

    // Cyan-blue tapered infrared ear probe extending right-front (+x)
    const pM = mul(bodyM, Ry(Math.PI / 2 - 0.14));
    S.rot(pM, [9.5, 0, 14.0], [0, 0, bob]);
    S.grp(() => {
      // Base collar ring
      S.cyl(9.5, 0, 12.6, 17.6, 6.4, 5.6, bodySide);
      // Blue probe cone
      S.cyl(9.5, 0, 17.4, 24.4, 5.0, 3.0, probe);
      // Dark rounded sensor tip
      S.cyl(9.5, 0, 24.2, 26.8, 2.8, 2.1, probeTip);
    }, true);

    // Pulsing infrared radio wave rings radiating out from probe tip!
    const wShift = (t % 24) / 24;
    for (let k = 0; k < 3; k++) {
      const u = (wShift + k * 0.34) % 1;
      const dist = 29.8 + u * 12.5;
      const rad = 2.8 + u * 6.4;
      const c = u < 0.38 ? waveHi : u < 0.72 ? waveMid : waveDark;
      for (let a = -0.95; a <= 0.95; a += 0.22) {
        S.waveDot([9.5 + Math.cos(a) * rad * 0.35, Math.sin(a) * rad, dist + Math.cos(a) * 1.4], c);
      }
    }

    S.end();
  }

  function render(t) {
    prims = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = d[0] + ox, y = d[1] + oy;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, OUT);
      }
    }
    for (const d of dots) {
      put(d[0], d[1], d[2]);
      put(d[0], d[1] + 1, d[2]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ear_thermometer_gun_iso;
},
function(){
const retro_pop_toaster_iso = (() => {
  // 焼きたて食パンのポップトースター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 54], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#a5a0be");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.55 - f * Math.PI / 12 + seed) * 1.6);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || hx("#ffe885")]); }
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const mint = ramp("#8ad4c0", 0.48);
  const chrome = ramp("#cfdce6", 0.48);
  const darkMet = ramp("#4a5562", 0.45);
  const slotIn = ramp("#302834", 0.40);
  const redBtn = ramp("#eb565b", 0.44);
  const crust = ramp("#c06c2c", 0.46);
  const crumb = ramp("#f5cf86", 0.34);
  const toastHi = ramp("#dc954a", 0.36);

  function build(t) {
    // Springy pop-up rhythm across 48 frames
    let pop = 0;
    if (t < 8) pop = 0;
    else if (t < 13) { const u = (t - 8) / 5; pop = Math.sin(u * Math.PI * 0.5) * 1.18; }
    else if (t < 18) { const u = (t - 13) / 5; pop = 1.18 - 0.18 * u; }
    else if (t < 38) pop = 1.0 + Math.sin((t - 18) * 0.4) * 0.04;
    else { const u = (t - 38) / 10; pop = 1.0 - u * u; }
    const lift = pop * 9.5;
    const leverZ = 19.5 - (1 - Math.min(1, pop)) * 8.5;

    // 4 rubber feet at bottom corners
    for (const sx of [-13.5, 13.5]) {
      for (const sy of [-9.5, 9.5]) {
        S.cyl(sx, sy, 0, 2.8, 2.8, 2.5, darkMet);
      }
    }

    // Chrome base plinth skirt
    S.box(0, 0, 4.4, 17.6, 12.6, 2.0, chrome);

    // Main rounded retro mint body (extruded arch cross-section along X)
    const arch = [
      [-12.2, 6.2], [12.2, 6.2], [12.2, 20.5], [10.4, 24.4],
      [7.4, 26.2], [-7.4, 26.2], [-10.4, 24.4], [-12.2, 20.5]
    ];
    const bodyPat = (x, y, z, i, nz) => {
      if (nz > 0.7 && z > 25.5 && Math.abs(x) < 13.5) {
        // Two dark toast slots along X axis
        if ((Math.abs(y - 3.6) < 2.2) || (Math.abs(y + 3.6) < 2.2)) return slotIn;
        if ((Math.abs(y - 3.6) < 3.0) || (Math.abs(y + 3.6) < 3.0)) return chrome;
      }
      // Chrome vertical trim stripes on front left side (+y)
      if (y > 11.8 && Math.abs(z - 15.2) < 0.75) return chrome;
      if (y > 11.8 && Math.abs(z - 18.0) < 0.75) return chrome;
      // Side slot groove on right face (+x)
      if (x > 16.0 && Math.abs(y) < 1.2 && z > 9.5 && z < 21.5) return slotIn;
      return mint;
    };
    S.xpr(-16.6, 16.6, arch, mint, bodyPat);

    // Chrome end-cap frames slightly inset for rich retro look
    S.box(16.6, 0, 14.5, 0.7, 9.2, 7.6, chrome, (x, y, z) => (Math.abs(y) < 1.3 && z > 9.8 && z < 21.0 ? slotIn : chrome));

    // Left-front chrome control dial & red eject button (+y hero face)
    S.grp(() => {
      S.ell(-7.2, 12.8, 12.8, 3.6, 1.5, 3.6, chrome);
      S.ell(-7.2, 13.7, 12.8, 2.2, 1.0, 2.2, darkMet);
      S.box(2.2, 13.0, 12.6, 2.2, 1.2, 1.8, redBtn);
    }, true);

    // Right-front push-down chrome/dark lever handle moving synchronously with toast!
    S.grp(() => {
      S.box(17.8, 0, leverZ, 1.8, 3.4, 1.2, chrome);
      S.box(19.2, 0, leverZ, 1.3, 4.0, 1.4, darkMet);
    }, true);

    // Two golden-brown toasted bread slices popping out of the two top slots
    const drawSlice = (cy) => {
      const zBase = 17.5 + lift;
      const breadPat = (x, y, z) => {
        if (Math.abs(x) > 10.6 || z > zBase + 14.2) return crust;
        const distC = Math.hypot(x / 8.5, (z - (zBase + 7.2)) / 5.5);
        return distC < 0.78 ? toastHi : crumb;
      };
      S.grp(() => {
        S.box(0, cy, zBase + 5.8, 11.4, 1.45, 5.8, crust, breadPat);
        S.ell(-5.4, cy, zBase + 12.0, 6.2, 1.5, 3.4, crust, breadPat);
        S.ell(5.4, cy, zBase + 12.0, 6.2, 1.5, 3.4, crust, breadPat);
      }, true);
    };
    drawSlice(3.6);
    drawSlice(-3.6);

    // Warm steam wisps rising from the popped toast
    if (pop > 0.35) {
      S.steam([-5, -3.5, 33 + lift], 10, t, 0);
      S.steam([5, 3.5, 32 + lift], 12, t, 2);
    }
    S.tw(t, 14, [-12, 5, 34 + lift * 0.5]);
    S.tw(t, 28, [10, -4, 33 + lift * 0.5]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + ox, y = m[1] + oy;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return retro_pop_toaster_iso;
},
function(){
const bamboo_water_pistol_iso = (() => {
  // 竹筒の水鉄砲遊び　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 44, K = 0.78;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 48], L = [250, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  const bamboo = ramp("#72b346", 0.48);
  const bambooDark = ramp("#4a7a2c", 0.46);
  const nodeRing = ramp("#94ca62", 0.44);
  const wood = ramp("#cfb06e", 0.46);
  const cutRim = ramp("#e6d49c", 0.36);
  const bore = ramp("#2b3d20", 0.35);
  const water = ramp("#4ec8f5", 0.36);
  const waterHi = ramp("#bcefff", 0.22);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pump = Math.sin(ph * 2) * 3.0; // plunger pumps smoothly twice per loop
    const tilt = mul(Rz(0.28), Rx(1.12)); // tilts local +z barrel diagonally up-right!

    S.rot(tilt, [0, 0, 0], [-1, 2, -2]);

    // Main bamboo body tube with subtle longitudinal fiber pattern
    const bPat = (x, y, z, inner) => {
      if (inner) return z < 11.5 ? bore : cutRim;
      const ang = Math.atan2(y, x);
      return Math.abs(Math.sin(ang * 5.0)) > 0.92 ? bambooDark : bamboo;
    };
    S.grp(() => {
      // Main hollow tube section ending at front nozzle rim
      S.tube(0, 0, -14, 15.5, 5.8, 5.8, 1.5, 11.5, bamboo, bPat);
      // 3 raised bamboo joint node rings
      for (const zN of [-11.5, -1.5, 9.2]) {
        S.cyl(0, 0, zN - 1.3, zN + 1.3, 6.7, 6.7, nodeRing);
        S.cyl(0, 0, zN - 0.3, zN + 0.3, 7.1, 7.1, bambooDark);
      }
      // Pale sliced bamboo muzzle rim bevel
      S.tube(0, 0, 14.5, 16.0, 5.7, 5.2, 1.6, 12.0, cutRim, (x, y, z, inner) => (inner ? bore : cutRim));
    });

    // Sliding wooden plunger rod & grip knob at back (-z end)
    S.grp(() => {
      S.cyl(0, 0, -23.0 + pump, -12.0, 2.2, 2.2, wood);
      S.cyl(0, 0, -25.2 + pump, -22.4 + pump, 4.1, 4.1, wood);
      S.ell(0, 0, -25.2 + pump, 4.0, 4.0, 2.0, cutRim);
    }, true);

    S.end();

    // Sparkling water jet arch shooting out of the bamboo nozzle in world space!
    const muzzle = worldFrom(tilt, [-1, 2, -2], 0, 0, 16.2);
    const numDrops = 10;
    const flow = (t % 24) / 24;
    for (let j = 0; j < numDrops; j++) {
      const u = ((j / numDrops) + flow * 1.0) % 1;
      const sx = muzzle[0] + u * 18.5;
      const sy = muzzle[1] - u * 4.0;
      const sz = muzzle[2] + u * 15.0 - 28.0 * u * u;
      const rad = u < 0.25 ? 2.1 + u * 1.3 : u < 0.72 ? 2.6 : 1.85;
      S.ball([sx, sy, sz], rad, j % 3 === 0 ? waterHi : water);
    }
    // Secondary crisp splash droplets near arc peak & fall
    for (let k = 0; k < 3; k++) {
      const u = ((k / 3) + flow * 1.5 + 0.15) % 1;
      const sx = muzzle[0] + 7.5 + u * 12.5;
      const sy = muzzle[1] - 2.0 - u * 3.0;
      const sz = muzzle[2] + 5.5 - u * 17.0;
      S.ball([sx, sy, sz], 1.5, waterHi);
    }
  }

  function worldFrom(M, move, x, y, z) {
    return [
      M[0] * x + M[1] * y + M[2] * z + move[0],
      M[3] * x + M[4] * y + M[5] * z + move[1],
      M[6] * x + M[7] * y + M[8] * z + move[2]
    ];
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bamboo_water_pistol_iso;
},
function(){
const rattan_peacock_chair_iso = (() => {
  // 孔雀背もたれのラタン編み椅子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [54, 24, 34], L = [255, 244, 206];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD = hx("#ffe885");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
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
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.8));
          for (let j = 0; j < steps; j++) {
            const u = j / steps;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
        const last = pts[pts.length - 1];
        S.ell(last[0], last[1], last[2], r, r, r, mat);
      });
    },
    tw(f, at, p) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], GOLD]); }
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rattan = ramp("#cc8a48", 0.50);
  const rattanDark = ramp("#8b5226", 0.46);
  const rattanLit = ramp("#e8b06a", 0.42);
  const cushion = ramp("#f4f0e8", 0.28);
  const cushDim = ramp("#d8d0c4", 0.30);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 0.9;
    const warmSweep = (t % 24) * 2.1 - 24;

    // 1. Flared hourglass woven rattan pedestal base
    const pedPat = (x, y, z) => {
      const band = Math.floor(z * 0.7) % 2;
      const ang = Math.atan2(y, x) * 6;
      return (band + Math.floor(ang)) % 2 === 0 ? rattan : rattanDark;
    };
    S.grp(() => {
      S.cyl(0, 0, 0, 8.8, 12.6, 8.6, rattan, pedPat);
      S.cyl(0, 0, 8.4, 16.5, 8.6, 13.0, rattan, pedPat);
      S.cyl(0, 0, 7.6, 9.4, 9.5, 9.5, rattanDark);
      S.cyl(0, 0, 0, 1.8, 13.2, 12.8, rattanDark);
    });

    // 2. Round woven seat deck
    S.cyl(0, 0, 15.6, 18.8, 14.5, 14.9, rattanLit, (x, y, z) => {
      const d = x + z * 0.3 - warmSweep;
      if (d > -3 && d < 3) return rattanLit;
      return Math.floor(x * 0.5 + y * 0.5) % 2 === 0 ? rattan : rattanDark;
    });

    // 3. Soft bouncing white seat cushion
    S.ell(0, 1.0, 20.6 + bounce, 12.6, 12.0, 3.5 - bounce * 0.15, cushion, (x, y, z) => {
      if (Math.hypot(x, y - 1.0) < 2.2 && z > 22.0) return cushDim;
      if (Math.hypot(x + 4.8, y + 1.0) < 1.3 && z > 22.5) return cushDim;
      if (Math.hypot(x - 4.8, y + 1.0) < 1.3 && z > 22.5) return cushDim;
      return cushion;
    });

    // 4. Sweeping peacock fan backrest (positioned behind seat along -y, facing +y warmly)
    const fanPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -0.18 + (Math.PI + 0.36) * (i / 14);
      fanPts.push([Math.cos(a) * 20.5, 29.0 + Math.sin(a) * 19.5]);
    }
    const fanPat = (x, y, z) => {
      const dx = x, dz = z - 28.0;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (r > 18.0) {
        const d = x + z * 0.25 - warmSweep;
        return d > -4 && d < 4 ? rattanLit : rattan;
      }
      // Classic peacock chair lattice cutouts (returns null for open holes!)
      if (r > 12.8 && r < 16.5 && Math.abs(Math.sin(ang * 7)) < 0.52) return null;
      if (r > 7.8 && r < 11.2 && Math.abs(Math.sin(ang * 6 + 0.2)) < 0.45) return null;
      const d = x + z * 0.35 - warmSweep;
      if (d > -3 && d < 3) return rattanLit;
      return (Math.abs(Math.sin(ang * 7)) > 0.85 || Math.abs(r - 12.0) < 1.1) ? rattanLit : rattanDark;
    };
    S.grp(() => {
      S.ypr(-12.6, -9.8, fanPts, rattan, fanPat);
      // Outer thick braided rim arch
      const rimPts = [];
      for (let i = 0; i <= 10; i++) {
        const a = -0.15 + (Math.PI + 0.30) * (i / 10);
        rimPts.push([Math.cos(a) * 20.5, -10.8, 29.0 + Math.sin(a) * 19.5]);
      }
      S.chain(rimPts, 1.85, rattanLit);
    });

    // 5. Curved braided rattan armrests sweeping forward on left & right
    const armL = [[-16.2, -9.5, 29.0], [-16.6, -3.0, 26.5], [-15.2, 4.5, 22.8], [-12.5, 8.8, 18.4]];
    const armR = [[16.2, -9.5, 29.0], [16.6, -3.0, 26.5], [15.2, 4.5, 22.8], [12.5, 8.8, 18.4]];
    S.chain(armL, 1.9, rattan);
    S.chain(armR, 1.9, rattan);

    S.tw(t, 10, [-14, -10, 44]);
    S.tw(t, 32, [13, -10, 42]);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rattan_peacock_chair_iso;
},
function(){
const newton_cradle_desk_iso = (() => {
  // カチカチ揺れるニュートン振り子　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 54], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WIRE = hx("#393e52"), WHITE = hx("#ffffff"), SPARK = hx("#ffe98a");

  let prims = [], wires = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.8));
          for (let j = 0; j < steps; j++) {
            const u = j / steps;
            S.ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], r, mat);
          }
        }
        const last = pts[pts.length - 1];
        S.ball(last, r, mat);
      });
    },
    wire(a, b) { wires.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2])]); },
    tw(f, at, p) { const t = (f - at + N) % N; if (t < 4) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [1, 2, 2, 1][t]]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const wood = ramp("#9d6034", 0.50);
  const woodDark = ramp("#6b3c20", 0.45);
  const brass = ramp("#e8bf54", 0.42);
  const foot = ramp("#3b3540", 0.42);
  const chrome = ramp("#b9c8d8", 0.48);
  const silver = ramp("#cfdceb", 0.52);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // Authentic Newton's cradle alternating swing!
    const swing = Math.sin(ph * 2); // 2 full alternating swings per 48f loop
    const angL = swing < 0 ? swing * 0.92 : 0; // swings left (-x)
    const angR = swing > 0 ? swing * 0.92 : 0; // swings right (+x)

    // 4 rubber feet under wooden base
    for (const sx of [-18.5, 18.5]) {
      for (const sy of [-8.8, 8.8]) {
        S.cyl(sx, sy, 0, 2.2, 2.4, 2.1, foot);
      }
    }

    // Solid mahogany beveled wooden pedestal base
    const woodPat = (x, y, z) => {
      if (y > 10.6 && Math.abs(x) < 4.5 && z > 4.2 && z < 6.4) return brass;
      if (z < 3.6) return woodDark;
      return Math.floor(x * 0.35 + y * 0.2) % 3 === 0 ? woodDark : wood;
    };
    S.grp(() => {
      S.box(0, 0, 4.4, 21.8, 11.2, 2.3, woodDark);
      S.box(0, 0, 6.9, 20.6, 10.4, 2.2, wood, woodPat);
    });

    // Twin arched brushed-chrome steel frame rails (front +y, back -y)
    const railY = [-8.6, 8.6];
    for (const ry of railY) {
      S.chain([
        [-17.2, ry, 8.8], [-17.2, ry, 30.8], [-14.2, ry, 34.4],
        [14.2, ry, 34.4], [17.2, ry, 30.8], [17.2, ry, 8.8]
      ], 1.55, chrome);
    }

    // 5 glossy chrome metal spheres suspended on taut V-wires
    const L = 19.6; // wire drop length from top rails z=34.4
    const xs = [-11.8, -5.9, 0.0, 5.9, 11.8];
    const ballPat = (bx, by, bz) => (x, y, z) => {
      if (x - bx < -0.6 && y - by > 0.4 && z - bz > 1.2) return ramp("#ffffff", 0.15);
      return silver;
    };
    for (let i = 0; i < 5; i++) {
      const ax = xs[i];
      const ang = i === 0 ? angL : i === 4 ? angR : 0;
      const bx = ax + Math.sin(ang) * L;
      const bz = 34.4 - Math.cos(ang) * L;
      S.wire([ax, -8.6, 34.4], [bx, 0, bz]);
      S.wire([ax, 8.6, 34.4], [bx, 0, bz]);
      S.grp(() => {
        S.ball([bx, 0, bz], 2.95, silver, ballPat(bx, 0, bz));
      }, true);
    }

    // Crisp clack sparkle when moving ball strikes center row!
    S.tw(t, 0, [-8.1, 1.5, 16.0]);
    S.tw(t, 12, [8.1, 1.5, 16.0]);
    S.tw(t, 24, [-8.1, 1.5, 16.0]);
    S.tw(t, 36, [8.1, 1.5, 16.0]);
  }

  function render(t) {
    prims = []; wires = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // Depth-tested thin steel V-wires
    for (const [a, b] of wires) {
      const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= steps; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / steps);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / steps);
        const z = a[2] + (b[2] - a[2]) * k / steps;
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= z + 2.5) { buf[i] = WIRE; }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? SPARK : WHITE;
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
return newton_cradle_desk_iso;
},
function(){
const portable_cassette_deck_iso = (() => {
  // 窓からテープ回る携帯カセット機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 54], L = [255, 250, 238];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  let prims = [], notes = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    note(p, c, hi, kind) { const s = scr(p[0], p[1], p[2]); notes.push([s[0], s[1], c, hi, kind]); }
  };

  const LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const silver = ramp("#cfd8e4", 0.48);
  const navy = ramp("#304d78", 0.50);
  const navyDk = ramp("#20324e", 0.42);
  const glass = flat("#3f587a");
  const glare = flat("#90b8d8");
  const reelW = flat("#f5f0e8");
  const reelCore = flat("#2b2634");
  const tape = flat("#5c3a2c");
  const labelOr = flat("#e07a3c");
  const ledRed = flat("#ff5a60");
  const ledDim = flat("#8f3238");
  const btnCol = ramp("#9db0c8", 0.44);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const ang = ph * 2; // smooth continuous tape reel rotation
    const ledOn = (t % 16) < 10;

    // Rounded silver rear shell + chunky navy blue front cassette deck shell
    const bodyPat = (x, y, z) => {
      // Shaded right-front (+x) headphone jacks & dark seam
      if (x > 18.6) {
        if (Math.abs(y) < 1.2) return navyDk;
        if (Math.hypot(y - 2.2, z - 20.0) < 1.8) return reelCore;
        if (Math.hypot(y - 2.2, z - 12.0) < 1.4) return ledRed;
      }
      // Left-front (+y) hero face: Walkman-style silver left strip + blue door
      if (y > 6.6) {
        if (x < -11.8) {
          if (Math.hypot(x + 15.2, z - 22.8) < 1.6) return ledOn ? ledRed : ledDim;
          if (Math.abs(x + 15.2) < 1.4 && z > 8.0 && z < 16.0) return navyDk;
          return silver;
        }
        // Bright orange cassette label accent bar above pane
        if (Math.abs(x - 2.8) < 12.0 && z > 20.6 && z < 23.0) return labelOr;
        // Clear viewing pane recessed in front door!
        if (Math.abs(x - 2.8) < 11.4 && z > 8.6 && z < 19.6) {
          // Two white toothed spinning reels
          for (const rx of [-3.4, 9.0]) {
            const dx = x - rx, dz = z - 14.2;
            const r = Math.hypot(dx, dz);
            if (r < 4.7) {
              if (r < 1.55) return reelCore;
              if (r < 3.4) {
                const a = Math.atan2(dz, dx) - ang;
                if (Math.abs(Math.sin(a * 3)) < 0.35 && r > 1.8) return reelCore;
                return reelW;
              }
              return tape;
            }
          }
          // Subtle diagonal glass highlight across pane
          const diag = (x - 2.8) + (z - 14.0) * 1.1;
          if (diag > -2.5 && diag < 0.0) return glare;
          return glass;
        }
        // Lower silver stripe frame
        if (z < 5.6 && x > -11.8) return silver;
        return navy;
      }
      return x < -11.8 ? silver : navy;
    };

    S.grp(() => {
      // Main rectangular prism body with soft bevel strips
      S.box(0, 0, 14.8, 19.2, 6.8, 13.6, navy, bodyPat);
      S.box(-15.5, 0, 14.8, 3.8, 7.1, 13.6, silver, bodyPat);
      // Recessed side seam band + top trim plate
      S.box(0, 0, 28.4, 18.8, 6.4, 0.8, silver);
      S.box(0, 0, 1.2, 18.8, 6.4, 0.8, navyDk);
    });

    // Raised silver/navy playback buttons along top edge (+z)
    S.grp(() => {
      const depress = Math.sin(ph * 4) > 0.7 ? 0.6 : 0;
      S.box(-9.0, 0, 30.2, 3.2, 3.2, 1.6, btnCol);
      S.box(-1.6, 0, 30.2 - depress, 3.4, 3.2, 1.8, silver);
      S.box(5.6, 0, 30.2, 3.2, 3.2, 1.6, btnCol);
      S.box(12.2, 0, 30.2, 2.6, 3.0, 1.5, btnCol);
    }, true);

    // Floating colorful music notes bobbing above the deck!
    const b1 = Math.sin(ph * 2) * 2.2;
    const b2 = Math.sin(ph * 2 + 2.1) * 2.2;
    const b3 = Math.sin(ph * 2 + 4.2) * 1.8;
    S.note([-11, -3, 39 + b1], hx("#f2b632"), hx("#fff0a8"), 0);
    S.note([1, -2, 42 + b2], hx("#58c6e8"), hx("#ccf6ff"), 1);
    S.note([13, -1, 38 + b3], hx("#ee6b9c"), hx("#ffd0e2"), 0);
  }

  function drawNote(x0, y0, c, hi, kind) {
    const shape = kind === 0
      ? [".##..", ".###.", ".#.#.", "##...", "##..."]
      : [".####", ".#..#", ".#..#", "##.##", "##.##"];
    const h = shape.length, w = shape[0].length;
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      if (shape[j][k] !== "#") continue;
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = x0 + k + ox, y = y0 + j + oy;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, OUT);
      }
    }
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
      if (shape[j][k] === "#") put(x0 + k, y0 + j, j < 2 ? hi : c);
    }
  }

  function render(t) {
    prims = []; notes = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const n of notes) drawNote(n[0] - 2, n[1] - 3, n[2], n[3], n[4]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return portable_cassette_deck_iso;
},
function(){
const wrought_iron_hydrant_iso = (() => {
  // 公園の赤いレトロ水飲み栓　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 22, 46], L = [244, 255, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.4));
          for (let j = 0; j < steps; j++) {
            const u = j / steps;
            S.ball([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], r, mat);
          }
        }
        const last = pts[pts.length - 1];
        S.ball(last, r, mat);
      });
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    hin = false;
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
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        if (p.k === 3) {
          const x = ux + hs * dx, y = uy + hs * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs * dx, wy = uy + hs * dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  const iron = ramp("#337860", 0.50);
  const ironDk = ramp("#204c3e", 0.48);
  const chrome = ramp("#d4e0eb", 0.44);
  const accent = ramp("#cc3c3e", 0.42);
  const water = ramp("#4dc4ee", 0.34);
  const ripple = ramp("#c6f6ff", 0.20);
  const waterDrop = ramp("#88e4ff", 0.24);

  function build(t) {
    const ripT = (t % 24) / 24;

    // 1. Stepped cast-iron pedestal base & fluted column
    const flutePat = (x, y, z) => {
      const a = Math.atan2(y, x);
      return Math.sin(a * 8) > 0.35 ? iron : ironDk;
    };
    S.grp(() => {
      S.cyl(0, 0, 0, 3.0, 12.6, 11.4, ironDk);
      S.cyl(0, 0, 2.8, 5.8, 10.6, 8.2, iron);
      S.cyl(0, 0, 5.6, 20.5, 6.2, 5.2, iron, flutePat);
      S.cyl(0, 0, 19.6, 25.0, 5.6, 10.4, ironDk);
    });

    // 2. Wide flared circular drinking fountain catch basin (hollow tube!)
    const basinPat = (x, y, z, inner, nz) => {
      if (inner && z < 30.8) {
        const d = Math.hypot(x - 1.5, y - 0.5);
        const r1 = (ripT * 10.5) % 10.5;
        const r2 = ((ripT + 0.5) * 10.5) % 10.5;
        if (Math.abs(d - r1) < 1.05 || Math.abs(d - r2) < 1.05) return ripple;
        return water;
      }
      if (inner) return ironDk;
      return z > 30.8 ? iron : ironDk;
    };
    S.tube(0, 0, 24.4, 32.8, 11.2, 16.4, 2.5, 30.0, iron, basinPat);

    // 3. Silver chrome arched faucet spout on left rim (-x) with red collar accent
    S.grp(() => {
      S.cyl(-11.2, -2.5, 32.2, 34.4, 3.1, 2.7, accent);
      S.chain([
        [-11.2, -2.5, 34.4], [-10.8, -2.2, 39.2], [-7.5, -1.2, 41.2], [-4.2, -0.5, 39.6]
      ], 1.75, chrome);
      // Right-side push-button valve
      S.cyl(14.5, 1.5, 25.5, 28.0, 2.4, 2.2, chrome);
      S.ell(16.6, 2.2, 26.8, 2.2, 2.2, 2.2, accent);
    }, true);

    // 4. Shimmering arcing water stream shooting into the basin ripple center
    const flow = (t % 16) / 16;
    for (let j = 0; j < 8; j++) {
      const u = ((j / 8) + flow * 0.5) % 1;
      const sx = -3.8 + u * 5.8;
      const sy = -0.4 + u * 0.9;
      const sz = 39.5 + u * 3.8 - 13.5 * u * u;
      S.ball([sx, sy, sz], u < 0.7 ? 1.45 : 1.75, j % 2 === 0 ? ripple : waterDrop);
    }
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wrought_iron_hydrant_iso;
},
function(){
const misty_cedar_shrine_iso = (() => {
  // 朝霧の杉並木と赤い鳥居　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 20, 48], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f0f5ff"), MISTL = hx("#9eb2ca"), GOLD = hx("#ffe98a");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    puff(x, y, rx, ry) {
      for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
        if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) mist.push([Math.round(x + i), Math.round(y + j)]);
      }
    },
    tw(f, at, p) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t]]); }
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const earth = ramp("#4e3c30", 0.48);
  const moss = ramp("#458246", 0.44);
  const stone = ramp("#a5a9b5", 0.42);
  const trunk = ramp("#664028", 0.46);
  const cedar = ramp("#2e6642", 0.48);
  const cedarDk = ramp("#1d452e", 0.46);
  const verm = ramp("#dc4032", 0.46);
  const cap = ramp("#302836", 0.45);
  const gold = ramp("#f0c652", 0.30);

  function tree(cx, cy, h, rad) {
    S.grp(() => {
      S.cyl(cx, cy, 4.0, 12.0, 2.0, 1.7, trunk);
      S.cyl(cx, cy, 9.0, 9.0 + h * 0.42, rad, rad * 0.25, cedarDk);
      S.cyl(cx, cy, 9.0 + h * 0.26, 9.0 + h * 0.72, rad * 0.85, rad * 0.20, cedar);
      S.cyl(cx, cy, 9.0 + h * 0.56, 9.0 + h, rad * 0.65, 0.7, cedar);
    });
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const drift = Math.sin(ph) * 4.5;

    // 1. Isometric mossy forest shrine mound slab with pale stone walkway
    const groundPat = (x, y, z) => {
      if (z < 3.0) return earth;
      if (Math.abs(x) < 4.5 && y > -16 && y < 18) {
        return Math.floor(y * 0.35) % 2 === 0 ? stone : moss;
      }
      return moss;
    };
    S.cyl(0, 0, 0, 4.4, 21.5, 22.0, earth, groundPat);

    // 2. Layered deep-green cedar trees flanking & behind the shrine
    tree(-14.5, -10.5, 28, 7.6);
    tree(13.5, -10.5, 30, 8.0);
    tree(-16.5, 3.5, 23, 6.2);
    tree(15.0, 3.5, 26, 6.8);

    // 3. Classic vermilion-red Torii gate standing proudly in center
    S.grp(() => {
      // Dark stone pillar pedestals
      S.cyl(-8.0, 0, 4.2, 8.0, 2.6, 2.2, cap);
      S.cyl(8.0, 0, 4.2, 8.0, 2.6, 2.2, cap);
      // Tall vermilion pillars
      S.cyl(-8.0, 0, 7.8, 28.0, 2.0, 1.8, verm);
      S.cyl(8.0, 0, 7.8, 28.0, 2.0, 1.8, verm);
      // Lower tie-beam (nuki)
      S.box(0, 0, 22.4, 12.2, 1.2, 1.35, verm);
      // Central name plaque
      S.box(0, 0.8, 25.4, 2.0, 0.9, 2.4, cap, (x, y, z) => (Math.abs(x) < 0.7 && Math.abs(z - 25.4) < 1.2 ? gold : cap));
      // Upper sweeping lintel (kasagi) + charcoal cap
      const lintel = [[-13.8, 27.6], [13.8, 27.6], [15.4, 29.8], [0, 28.9], [-15.4, 29.8]];
      S.ypr(-2.0, 2.0, lintel, verm);
      const roof = [[-15.2, 29.4], [15.2, 29.4], [16.2, 31.2], [0, 30.2], [-16.2, 31.2]];
      S.ypr(-2.3, 2.3, roof, cap);
    }, true);

    // 4. Slow drifting morning mist bank across lower path
    const p1 = scr(-9 + drift, 8, 9);
    const p2 = scr(8 - drift * 0.7, 9, 11);
    S.puff(p1[0], p1[1], 7, 2);
    S.puff(p2[0], p2[1], 6, 2);

    // 5. Golden komorebi sunbeam motes twinkling through the cedars
    S.tw(t, 4, [-2, -6, 36]);
    S.tw(t, 18, [8, -4, 33]);
    S.tw(t, 32, [-10, -2, 30]);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + ox, y = m[1] + oy;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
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
return misty_cedar_shrine_iso;
},
function(){
const basalt_column_steps_iso = (() => {
  // 六角玄武岩の階段地形　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 26, 48], L = [232, 244, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.22), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DROP = hx("#8eeeff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
    hex(cx, cy, z0, z1, r, mat, pat) {
      const pts = [];
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, rad] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r: rad, mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    tw(f, at, p) {
      const t = (f - at + N) % N;
      if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t]]); }
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rock = ramp("#5f6c80", 0.50);
  const rockDk = ramp("#465163", 0.48);
  const moss = ramp("#4fa844", 0.42);
  const mossHi = ramp("#78cc54", 0.34);
  const dropMat = ramp("#7ce6ff", 0.22);

  // Tightly packed hexagonal staircase cluster (x, y, height, mossSeed)
  const cols = [
    [-12.5, -10.5, 36, 1], [-1.0, -14.0, 31, 0], [-14.0, 1.5, 29, 1],
    [-2.5, -2.0, 26, 2], [9.5, -9.0, 22, 1], [-11.5, 13.0, 19, 2],
    [0.0, 10.0, 17, 1], [11.0, 2.5, 15, 2], [11.5, 13.5, 11, 1],
    [-2.0, 19.5, 10, 0]
  ];

  function build(t) {
    const r = 7.4;
    for (const [cx, cy, h, mSeed] of cols) {
      const pFn = (x, y, z, i, nz) => {
        if (nz > 0.7) {
          if (mSeed > 0 && (x - cx) * 0.8 + (y - cy) * 0.6 > (mSeed === 2 ? -2.2 : 1.0)) {
            return (Math.floor(x + y) & 1) ? mossHi : moss;
          }
          return rock;
        }
        // Subtle lush moss drape hugging the upper lip crack of basalt steps
        if (mSeed > 0 && z > h - 3.2 - Math.abs(Math.sin((x + y) * 0.6)) * 2.5) {
          return moss;
        }
        // Horizontal rock fracture seams
        if (Math.floor(z * 0.33) % 3 === 0 && (z % 3) < 0.7) return rockDk;
        return rock;
      };
      S.hex(cx, cy, 0, h, r, rock, pFn);
    }

    // Glistening animated water droplets trickling down mossy basalt ledges
    const u1 = (t % 24) / 24;
    const u2 = ((t + 12) % 24) / 24;
    S.ball([-10.2, 4.8, 28.5 - u1 * 11.5], 1.5, dropMat);
    S.ball([0.8, 12.2, 16.5 - u2 * 8.5], 1.4, dropMat);
    S.ball([11.8, 4.8, 14.5 - u1 * 6.5], 1.35, dropMat);

    // Dew glints twinkling on moss cracks
    S.tw(t, 6, [-10.0, 2.0, 30.0]);
    S.tw(t, 20, [1.5, 9.5, 18.0]);
    S.tw(t, 36, [-2.0, -3.5, 27.2]);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = 1;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.8) { c = lin[j]; break; }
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
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? DROP : WHITE;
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
return basalt_column_steps_iso;
}
]);
