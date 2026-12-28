window.pixelBatch("6671-iso",[
function(){
const wooden_pull_along_dog_iso = (() => {
  // 紐で引く木製タイヤの犬玩具　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 22, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), EYE = hx("#251728");
  const birch = ramp("#e8c89c", 0.46);
  const earWood = ramp("#c28452", 0.52);
  const red = ramp("#dc424c", 0.48);
  const cream = ramp("#fff4dc", 0.26);
  const nose = ramp("#3a222c", 0.48);
  const gold = ramp("#e8b84a", 0.40);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.72)));
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    },
    eye(p) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + 5]); }
  };

  let LX = -0.25, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  let spin = 0;
  function wheelPat(cx, cy) {
    return (x, y) => {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      if (r < 2.6) return birch;
      if (r < 6.4 && r > 3.6) {
        const a = Math.atan2(dy, dx) + spin;
        if (Math.abs(Math.sin(a * 2)) > 0.78) return cream;
      }
      return red;
    };
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    spin = ph;
    const bob = Math.sin(ph * 2) * 0.95;
    const earFlap = Math.sin(ph * 2) * 0.28;
    const wag = Math.sin(ph * 3) * 0.36;

    // Wooden axle dowels & 4 spinning red wooden disc wheels (scaled ~20% bigger for 79% occ!)
    const wheelY = [-9.8, 9.8];
    for (const wy of wheelY) {
      S.rot(Ry(Math.PI / 2), [0, wy, -8.5]);
      S.cyl(0, wy, -19.2, -12.6, 1.8, 1.8, earWood);
      S.end();
      for (const side of [-1, 1]) {
        const wx = side * 9.2;
        S.rot(Ry(Math.PI / 2), [wx, wy, -8.5]);
        const z0 = side > 0 ? -11.4 : -7.6;
        const z1 = side > 0 ? -7.6 : -11.4;
        S.cyl(wx, wy, Math.min(z0, z1), Math.max(z0, z1), 8.4, 8.4, red, wheelPat(wx, wy));
        S.end();
      }
    }

    // Playfully bobbing birch-wood dog body, collar, head & wagging tail
    S.grp(() => {
      // Long rounded wooden dachshund torso
      S.rot(Rx(Math.PI / 2), [0, 0, 1.4 + bob]);
      S.cyl(0, 0, -11.6, 11.6, 6.2, 6.2, birch);
      S.end();
      S.ell(0, -11.8, 1.4 + bob, 5.9, 5.4, 5.9, birch);
      S.ell(0, 11.6, 1.4 + bob, 5.9, 5.4, 5.9, birch);

      // Painted red collar & tiny brass eyelet ring on chest
      S.rot(Rx(0.28), [0, 11.2, 6.6 + bob]);
      S.cyl(0, 11.2, 4.4, 7.6, 6.0, 5.5, red);
      S.end();
      S.ell(0, 16.5, 4.6 + bob, 1.5, 1.5, 1.5, gold);

      // Cute plump rounded dog head & protruding snout facing front-left (+y)
      S.ell(0, 12.0, 12.0 + bob, 6.6, 7.0, 6.3, birch);
      S.ell(0, 18.4, 10.4 + bob, 4.4, 5.4, 4.1, birch);
      S.ell(0, 23.8, 10.9 + bob, 2.0, 1.75, 1.75, nose);
      S.eye([5.0, 15.8, 13.4 + bob]);
      S.eye([-5.0, 15.8, 13.4 + bob]);
    }, true);

    // Floppy hinged wooden ears flapping cheerfully
    for (const side of [-1, 1]) {
      const ex = side * 6.6;
      S.rot(mul(Rz(side * (-0.18 + earFlap)), Ry(side * 0.25)), [ex, 10.6, 14.8 + bob]);
      S.ell(ex, 10.4, 8.8 + bob, 2.1, 3.8, 6.4, earWood);
      S.end();
    }

    // Perky wagging wooden tail angled up-back
    S.rot(mul(Rz(wag), Rx(-0.48)), [0, -14.8, 4.6 + bob]);
    S.ell(0, -17.4, 9.6 + bob, 2.2, 2.2, 5.8, earWood);
    S.end();

    // Red pull-string curving gracefully forward to a bright red pull bead
    const beadBob = Math.sin(ph * 2 + 0.8) * 1.2;
    S.chain([[0, 16.8, 3.8 + bob], [0, 22.8, -0.4 + beadBob * 0.5], [0, 28.6, -4.6 + beadBob]], 0.9, red);
    S.ell(0, 29.2, -4.6 + beadBob, 2.7, 2.7, 2.7, red);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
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
    for (const st of stamps) {
      const x = st[0], y = st[1];
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[y * size + x] && dep[y * size + x] <= st[2]) {
        buf[y * size + x] = EYE;
        buf[(y + 1) * size + x] = EYE;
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
return wooden_pull_along_dog_iso;
},
function(){
const ceramic_maneki_cat_gold_iso = (() => {
  // 福を招く黄金の小さな招き猫　12fps・48コマ（2:1 アイソメ立体）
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
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [62, 24, 34], L = [255, 252, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffe86a");
  const gold = ramp("#eeb628", 0.52);
  const goldHi = flat("#fff8ca");
  const koban = ramp("#f6cc44", 0.44);
  const earIn = ramp("#de6836", 0.48);
  const red = ramp("#d83044", 0.50);
  const cush = ramp("#c62c44", 0.52);
  const bellCol = ramp("#f4ca3e", 0.46);
  const facePal = { K: hx("#381c22"), R: hx("#d83844"), G: hx("#f8e080") };

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + tol, rows]); },
    spark(p, r) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r]); }
  };

  let LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  let sheenZ = 0;
  function ceramicPat(x, y, z) {
    return (Math.abs(z - sheenZ) < 1.3 && x < -1 && y > 3) ? goldHi : gold;
  }
  function kobanPat(x, y, z) {
    return (Math.abs(z + 2) < 0.7 || Math.abs(z + 6) < 0.7) ? red : koban;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph * 2) * 0.42;
    sheenZ = -8 + ((t % N) / N) * 38;
    const Mface = Rz(-0.55);

    S.rot(Mface, [0, 0, 0]);
    // Plump crimson silk cushion beneath the seated lucky cat
    S.grp(() => {
      S.box(0, 0, -13.0, 14.2, 13.0, 2.2, cush);
      S.ell(0, 0, -13.0, 17.5, 16.0, 3.0, cush);
    });

    // Plump pear-shaped golden ceramic body + tucked haunches + rear tail
    S.grp(() => {
      S.ell(0, -0.5, -2.5, 12.2, 11.4, 10.6, gold, ceramicPat);
      S.ell(-7.2, 4.5, -8.2, 4.8, 5.2, 4.0, gold);
      S.ell(7.2, 4.5, -8.2, 4.8, 5.2, 4.0, gold);
      S.ell(0, -11.5, -5.0, 3.6, 4.2, 5.2, gold);
    });

    // Red collar band & dangling golden suzu bell
    S.cyl(0, 0, 6.2, 8.8, 10.8, 10.2, red);
    S.ell(0, 10.8, 5.2, 3.1, 3.1, 3.1, bellCol);

    // Round glossy golden cat head + sculpted pointed ears with warm orange inner triangles
    S.grp(() => {
      S.ell(0, 0, 15.8, 11.8, 10.6, 9.6, gold, ceramicPat);
      for (const s of [-1, 1]) {
        S.rot(mul(Mface, Ry(s * -0.25)), [s * 7.8, -0.8, 22.8]);
        S.cyl(s * 7.8, -0.8, 22.4, 29.8, 4.4, 1.1, gold);
        S.ell(s * 7.8, 1.2, 24.4, 2.2, 1.4, 3.0, earIn);
        S.rot(Mface, [0, 0, 0]);
      }
    });

    // Left forepaw cradling the lucky golden koban coin (viewer's right side)
    S.ell(9.2, 8.6, -2.0, 4.2, 4.2, 6.8, koban, kobanPat);
    S.ell(8.5, 9.2, 1.8, 3.8, 3.8, 4.0, gold);

    // Raised beckoning RIGHT forepaw (viewer's left side: -x!) waving smoothly
    S.rot(mul(Mface, Rx(0.18 + wave)), [-10.5, 2.0, 9.5]);
    S.ell(-11.4, 4.4, 16.8, 4.0, 4.0, 8.6, gold);
    S.ell(-11.4, 6.2, 23.8, 4.2, 4.2, 4.0, gold);
    S.ell(-11.4, 9.0, 23.6, 2.2, 1.4, 2.0, earIn);
    S.rot(Mface, [0, 0, 0]);

    // Cheerful painted cat face stamp clearly centered on the rounded head
    S.stamp([0, 11.2, 18.2], [
      "....RR...",
      "...R..R..",
      "KKK...KKK",
      "...K.K...",
      ".K..R..K.",
      "...K.K..."
    ], 8);
    S.end();

    // Twinkling golden fortune sparkles around beckoning paw & koban
    const tw1 = (t + 6) % 48;
    if (tw1 < 10) S.spark([-15, 11, 22], [0, 1, 2, 2, 1, 0, 1, 1, 0, 0][tw1]);
    const tw2 = (t + 28) % 48;
    if (tw2 < 9) S.spark([12, 12, 2], [0, 1, 2, 1, 0, 1, 1, 0, 0][tw2]);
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6) { c = lin[j]; break; }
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
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[y * size + x] && dep[y * size + x] <= s[2]) {
          buf[y * size + x] = facePal[ch];
        }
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
return ceramic_maneki_cat_gold_iso;
},
function(){
const archery_quiver_arrows_iso = (() => {
  // 羽根矢が詰まった革製の矢筒　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [34, 42, 68] : [48, 22, 34], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GLINT = hx("#c8f2ff");
  const leather = ramp("#96562e", 0.54);
  const leatherDk = ramp("#64341a", 0.54);
  const strap = ramp("#c88648", 0.46);
  const brass = ramp("#f0c448", 0.42);
  const shaft = ramp("#dcba78", 0.44);
  const featherRed = ramp("#e03c48", 0.46);
  const featherWht = ramp("#f8f0dc", 0.28);
  const steel = ramp("#b4cbe2", 0.48, true);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.8));
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    }
  };

  let LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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
              hnx = -wx / l; hny = -wy / l; hnz = 0.14;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function quiverPat(x, y, z, inside) {
    if (inside) return leatherDk;
    if (Math.abs(z + 10) < 2.2 || Math.abs(z - 4.5) < 2.2) return strap;
    return (Math.abs(z + 2) < 0.7 && Math.sin(Math.atan2(y, x) * 14) > 0.3) ? strap : leather;
  }
  function featherPat(x, y, z) {
    return (z > 25.0 && z < 28.4) ? featherWht : featherRed;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const Mq = mul(Rz(-0.22), Ry(0.42));
    const piv = [0, 0, -2.0];

    S.rot(Mq, piv);
    // Cylindrical stitched leather quiver body + reinforced bottom cap + rim lip (scaled +6%)
    S.cyl(0, 0, -23.0, -19.2, 8.8, 9.2, leatherDk);
    S.tube(0, 0, -19.2, 10.8, 8.6, 10.2, 2.0, 5.0, leather, quiverPat);
    S.tube(0, 0, 8.4, 11.4, 10.4, 10.8, 2.0, 5.0, strap);
    // Brass buckle hardware on upper leather strap
    S.box(0.5, 10.4, 4.5, 2.6, 1.3, 2.5, brass);
    S.box(-1.0, 10.0, -10.0, 2.2, 1.2, 2.2, brass);

    // Arched leather shoulder strap loop on right-back side
    S.chain([[9.2, -2.2, 6.2], [17.4, -5.2, -1.5], [17.4, -5.2, -12.0], [8.6, -1.8, -17.0]], 2.0, strap);

    // Four distinct fanned wooden arrows with sharp angled red-white fletching vanes
    const arrows = [
      [-4.6, -2.8, -0.18, 0.08],
      [3.6, -4.0, 0.20, -0.06],
      [-2.4, 4.0, -0.06, 0.20],
      [4.6, 2.6, 0.24, 0.08]
    ];
    for (let i = 0; i < arrows.length; i++) {
      const a = arrows[i];
      const flutter = Math.sin(ph * 2 + i * 1.3) * 0.08;
      S.rot(mul(Mq, mul(Ry(a[2] + flutter), Rx(a[3]))), [a[0], a[1], 7.0]);
      S.grp(() => {
        S.cyl(a[0], a[1], 6.0, 32.8, 1.2, 1.2, shaft);
        S.ell(a[0], a[1], 27.2, 3.8, 0.85, 4.8, featherRed, featherPat);
        S.ell(a[0], a[1], 27.2, 0.85, 3.6, 4.8, featherWht, featherPat);
      }, true);
    }

    // Side-slung spare arrow showing a crisp gleaming silver steel arrowhead outside the quiver!
    S.rot(mul(Mq, Ry(-0.36)), [-11.8, 6.2, 3.5]);
    S.grp(() => {
      S.cyl(-11.8, 6.2, -14.0, 3.5, 1.15, 1.15, shaft);
      S.cyl(-11.8, 6.2, -21.8, -14.0, 0.35, 4.2, steel);
    }, true);
    S.end();

    // Crisp glints on steel arrowhead & brass buckle
    const tw1 = (t + 4) % 48;
    if (tw1 < 10) {
      S.rot(mul(Mq, Ry(-0.36)), [-11.8, 6.2, 3.5]);
      const sp = scr(-11.8, 6.2, -18.5);
      S.end();
      sparks.push([sp[0], sp[1], [0, 1, 2, 2, 1, 0, 1, 1, 0, 0][tw1], GLINT]);
    }
    const tw2 = (t + 26) % 48;
    if (tw2 < 8) {
      S.rot(Mq, piv);
      const sp2 = scr(0.5, 11.2, 4.5);
      S.end();
      sparks.push([sp2[0], sp2[1], [0, 1, 2, 1, 1, 0, 0, 0][tw2], WHITE]);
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hin) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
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
return archery_quiver_arrows_iso;
},
function(){
const wooden_pan_flute_pipe_iso = (() => {
  // 音階が並ぶ竹製パンフルート　12fps・48コマ（2:1 アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 34], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), NOTE_C = hx("#6ac8ff"), NOTE_HI = hx("#b6ecff"), NOTE_OUT = hx("#285c94");
  const bamboo = ramp("#d8a856", 0.50);
  const bambooNode = ramp("#9a682a", 0.50);
  const hollow = ramp("#3a2018", 0.45);
  const cord = ramp("#de384a", 0.48);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], notes = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.1));
          for (let j = 0; j <= n; j++) {
            const u = j / n;
            S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
          }
        }
      });
    }
  };

  let LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlz = 0, hin = false;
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
    } else if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.14;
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
    hs = s; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function pipePat(x, y, z, inside) {
    if (inside) return hollow;
    if (Math.abs(z - 2) < 0.7 || Math.abs(z + 8) < 0.7) return bambooNode;
    return bamboo;
  }

  const NOTE_SINGLE = [
    "...K.",
    "...KK",
    "...K.",
    ".KKK.",
    ".KKK."
  ];
  const NOTE_DOUBLE = [
    "..KKKK",
    "..K..K",
    "..K..K",
    ".KK.KK",
    ".KK.KK"
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tasselSway = Math.sin(ph * 2) * 1.8;

    S.rot(Rz(-0.18), [0, 0, 0]);
    // Seven graduated hollow bamboo pan-flute pipes stepped neatly down along X
    const topZ = 14.5;
    for (let i = 0; i < 7; i++) {
      const px = -15.6 + i * 5.2;
      const botZ = -18.5 + i * 3.4;
      S.tube(px, 0, botZ, topZ, 2.75, 2.75, 0.9, topZ - 5.0, bamboo, pipePat);
    }

    // Crimson binding strap rail across the front & back + vertical wraps + softly curved tassel
    S.grp(() => {
      S.box(0, 3.0, 6.2, 18.8, 0.95, 1.45, cord);
      S.box(0, -3.0, 6.2, 18.8, 0.95, 1.45, cord);
      for (let i = 0; i < 6; i++) {
        const wx = -13.0 + i * 5.2;
        S.box(wx, 0, 6.2, 0.85, 3.6, 1.5, cord);
      }
    }, true);
    S.chain([[18.0, 2.2, 6.2], [19.4 + tasselSway * 0.35, 2.6, 1.4], [19.8 + tasselSway, 2.6, -4.4]], 1.25, cord);
    S.ell(19.8 + tasselSway, 2.6, -5.8, 1.9, 1.9, 2.6, cord);

    // Three floating sky-blue musical notes rising out of the pipe openings
    const nSeeds = [
      [-11.0, 0, 17, 0, false],
      [-0.5, 0, 17, 16, true],
      [9.5, 0, 17, 32, false]
    ];
    for (let i = 0; i < nSeeds.length; i++) {
      const ns = nSeeds[i];
      const u = ((t + ns[3]) % N) / N;
      const p = scr(ns[0] + Math.sin(u * Math.PI * 2 + i) * 3.0, ns[1], ns[2] + u * 21.0);
      if (p[1] >= 5 && p[1] < size - 8) notes.push([p[0], p[1], ns[4] ? NOTE_DOUBLE : NOTE_SINGLE, u]);
    }
    S.end();
  }

  function render(t) {
    prims = []; notes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(0, 0, hlz, hin) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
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
    for (const n of notes) {
      const rows = n[2], h = rows.length, w = rows[0].length, mainC = n[3] < 0.5 ? NOTE_HI : NOTE_C;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        if (rows[j][k] !== "K") continue;
        const x = n[0] - (w >> 1) + k, y = n[1] - (h >> 1) + j;
        put(x, y + 1, NOTE_OUT);
      }
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        if (rows[j][k] !== "K") continue;
        const x = n[0] - (w >> 1) + k, y = n[1] - (h >> 1) + j;
        put(x, y, j === 0 && k < 4 ? WHITE : mainC);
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
return wooden_pan_flute_pipe_iso;
},
function(){
const spun_raw_silk_skein_iso = (() => {
  // 艶やかに束ねた白い生糸の綛　12fps・48コマ（2:1 アイソメ立体）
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
  function ramp(h, dk, cool) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk;
    const D = cool ? [68, 76, 114] : [58, 22, 42], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.85)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SILV = hx("#dceaff");
  const silk = ramp("#e8eef8", 0.54, true);
  const silkShade = ramp("#c6d2e8", 0.52, true);
  const silkSheen = flat("#ffffff");
  const silkTint = flat("#dce8fc");
  const tie = ramp("#e64a62", 0.48);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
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
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(p, r) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r]); }
  };

  let LX = -0.25, LY = 0.56, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.60 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }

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

  let sheenPos = 0;
  function silkPat(x, y, z) {
    // Traveling silky silver sheen wave gliding diagonally from end to end
    const d = z - sheenPos;
    if (d > -2.6 && d < 1.6) return silkSheen;
    if (d >= 1.6 && d < 4.2) return silkTint;
    // Fine longitudinal spun-silk fiber striations along the twist
    const strand = Math.sin(x * 1.45 + y * 1.1 + z * 0.32);
    return strand > 0.48 ? silkShade : silk;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    sheenPos = -26 + ((t % N) / N) * 56;
    const Msk = mul(Rz(-0.52), mul(Rx(0.28), Ry(0.72)));

    S.rot(Msk, [0, 0, 0]);
    // Two plump intertwined helical raw silk rope bundles forming a twisted figure-8 hank
    for (let strand = 0; strand < 2; strand++) {
      S.grp(() => {
        const steps = 16;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const z = -24.5 + u * 49.0;
          const bulge = Math.sin(u * Math.PI);
          const waist = 1.0 - 0.52 * Math.exp(-Math.pow((u - 0.5) / 0.14, 2));
          const twist = u * Math.PI * 2.2 + strand * Math.PI;
          const radOffset = (2.4 + bulge * 3.8) * waist * 0.82;
          const cx = Math.cos(twist) * radOffset;
          const cy = Math.sin(twist) * radOffset;
          const r = 3.2 + bulge * 4.2 * waist;
          S.ell(cx, cy, z, r * 1.08, r * 0.96, r * 1.28, strand === 0 ? silk : silkShade, silkPat);
        }
      });
    }

    // Folded looped silk ends tucked smoothly at both tips of the skein
    S.ell(0, 0, -24.8, 5.5, 4.6, 3.8, silkShade, silkPat);
    S.ell(0, 0, 24.8, 5.5, 4.6, 3.8, silk, silkPat);

    // Bold crisp coral-red silk ribbon band clearly cinching the pinched center waist
    S.grp(() => {
      S.cyl(0, 0, -3.2, 3.2, 8.9, 8.9, tie);
      S.ell(3.2, 8.6, 0.2, 2.8, 1.6, 2.4, tie);
    }, true);

    // Subtle crisp ice-white star twinkles riding along the sliding sheen crest
    const tw1 = (t + 2) % 48;
    if (tw1 < 10) S.spark([-2, 6, 11], [0, 1, 2, 2, 1, 0, 1, 1, 0, 0][tw1]);
    const tw2 = (t + 26) % 48;
    if (tw2 < 9) S.spark([3, 5, -10], [0, 1, 2, 1, 0, 1, 1, 0, 0][tw2]);
    S.end();
    void ph;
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6)) { c = lin[j]; break; }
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
        const c = k === r ? SILV : WHITE;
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
return spun_raw_silk_skein_iso;
},
function(){
const woven_bamboo_colander_iso = (() => {
  // 竹ざる（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2b190d"), b0 = C("#6b3c18"), b1 = C("#a66728"), b2 = C("#d99c42"), b3 = C("#f5d47a"), W = C("#fffbe3");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const dy = Math.round(Math.sin(ph) * 2), cx = 40, cy = 36 + dy;
    out.fill(0);
    // Isometric shallow woven bamboo basket bowl body + inner concave floor
    const R = 30, ry = 16;
    for (let y = cy; y <= cy + 20; y++) {
      const t = (y - cy) / 20;
      const hw = R * Math.sqrt(Math.max(0.25, 1 - t * t * 0.55));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const wv = ((Math.floor((x + y) / 4) + Math.floor((x - y) / 4)) & 1);
        const col = u < -0.25 ? (wv ? b2 : b1) : u > 0.35 ? (wv ? b1 : b0) : (wv ? b2 : b0);
        px(x, y + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.6, col);
      }
    }
    // Inner woven top isometric ellipse sloping into basket dish
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - R; x <= cx + R; x++) {
      const u = (x - cx) / R, v = (y - cy) / ry;
      if (u * u + v * v > 0.96) continue;
      const wv = ((Math.floor((x + y) / 4) + Math.floor((x - y) / 4)) & 1);
      const gleam = Math.abs((x - cx) + (y - cy) * 0.6 - (f * 1.9 - 44)) < 3;
      let col = v < -0.45 ? (wv ? b1 : b0) : (wv ? b3 : b2);
      if (gleam) col = W;
      px(x, y, col);
    }
    // Thick double-wrapped bamboo hoop rim with bindings
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      const rx0 = cx + Math.cos(a) * R, ry0 = cy + Math.sin(a) * ry;
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (i * i + j * j <= 5) {
          const col = (Math.floor(a * 3) % 2 === 0 && Math.abs(i) < 1) ? b3 : (j < 0 ? b2 : b0);
          px(rx0 + i, ry0 + j, col);
        }
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return woven_bamboo_colander_iso;
},
function(){
const arcane_rune_ring_glow_iso = (() => {
  // 蒼い魔法陣リング（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#111b36"), b0 = C("#1d4f9c"), b1 = C("#3e96eb"), b2 = C("#8ce0ff"), W = C("#f0fcff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 46 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Floating double concentric isometric arcane magic circle rings
    for (const [r, z, col] of [[24, 0, b1], [22, 0, b2], [14, 2, b2], [19, 12, b1]]) {
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        const p = iso(Math.cos(a) * r, Math.sin(a) * r, z);
        px(p[0], p[1], col); px(p[0], p[1] + 1, z === 0 ? b0 : b1);
      }
    }
    // Rotating hexagram inscribed cleanly on isometric ground plane
    for (let g = 0; g < 2; g++) {
      for (let k = 0; k < 3; k++) {
        const a0 = ph + g * Math.PI / 3 + k * Math.PI * 2 / 3;
        const a1 = ph + g * Math.PI / 3 + (k + 1) * Math.PI * 2 / 3;
        const p0 = iso(Math.cos(a0) * 22, Math.sin(a0) * 22, 1);
        const p1 = iso(Math.cos(a1) * 22, Math.sin(a1) * 22, 1);
        line(p0[0], p0[1], p1[0], p1[1], b2);
      }
    }
    // Glowing hovering rune diamond crystal at center axis
    const cz = 16 + Math.sin(ph * 2) * 3;
    const top = iso(0, 0, cz + 10), bot = iso(0, 0, cz - 8);
    const pt = k => iso(Math.cos(ph * 2 + k * Math.PI / 2) * 6, Math.sin(ph * 2 + k * Math.PI / 2) * 6, cz + 1);
    for (let k = 0; k < 4; k++) {
      const a = pt(k), b = pt((k + 1) % 4);
      line(top[0], top[1], a[0], a[1], k < 2 ? W : b2);
      line(bot[0], bot[1], a[0], a[1], b1);
      line(a[0], a[1], b[0], b[1], b2);
    }
    // Rising mana star sparkles spiraling upward from circle rim
    for (let k = 0; k < 8; k++) {
      const u = ((f + k * 6) % 48) / 48;
      const a = k * 0.8 + ph;
      const p = iso(Math.cos(a) * 20, Math.sin(a) * 20, u * 34);
      px(p[0], p[1], u < 0.5 ? W : b2);
      if (k % 2 === 0) { px(p[0] + 1, p[1], b2); px(p[0] - 1, p[1], b2); }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return arcane_rune_ring_glow_iso;
},
function(){
const silver_key_inventory_iso = (() => {
  // 銀の鍵インベントリ枠（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#11172a"), n0 = C("#142142"), n1 = C("#223a6b"), n2 = C("#3b60a3");
  const g0 = C("#8a6116"), g1 = C("#e0aa36"), g2 = C("#ffe885");
  const s0 = C("#5c6c8a"), s1 = C("#a8bcd9"), s2 = C("#e0edff"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const zK = 14 + Math.sin(ph) * 2.5;
    out.fill(0);
    // Compact isometric gold-trimmed inventory pedestal slot tile (fits ~80% occ)
    box(-16, -16, 0, 32, 32, 8, n2, n1, n0);
    box(-13, -13, 8, 26, 26, 2, n1, g0, g0);
    for (const [bx, by, w, d] of [[-16, -16, 32, 2.5], [-16, 13.5, 32, 2.5], [-16, -13.5, 2.5, 27], [13.5, -13.5, 2.5, 27]]) {
      box(bx, by, 8, w, d, 3, g2, g1, g0);
    }
    const sweep = ((f % 36) / 36) * 38 - 19;
    const sCol = (x, y) => (f < 36 && Math.abs((x - 40) + (y - 34) - sweep) < 3) ? W : s2;
    box(-13, -4.5, zK, 10, 9, 4, sCol, s1, s0);
    box(-10, -1.8, zK + 1, 5, 3.6, 4, n1, n0, n0);
    box(-3, -1.8, zK + 1, 17, 3.6, 3, sCol, s1, s0);
    box(7, 1.8, zK + 1, 3.5, 6, 3, s2, s1, s0);
    box(12, 1.8, zK + 1, 2.5, 4.5, 3, s2, s1, s0);
    const sp = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sp > 0.3) {
      const p = iso(-7, -3, zK + 10);
      px(p[0], p[1], W); px(p[0] - 1, p[1], g2); px(p[0] + 1, p[1], g2); px(p[0], p[1] - 1, g2); px(p[0], p[1] + 1, g2);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_key_inventory_iso;
},
function(){
const yellow_harbor_tugboat_iso = (() => {
  // 黄色いタグボート（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#151c2e"), y0 = C("#9e6b14"), y1 = C("#e0a626"), y2 = C("#ffe066");
  const r0 = C("#731a1f"), r1 = C("#c43333"), r2 = C("#f0665c");
  const w0 = C("#17477a"), w1 = C("#2e7bb8"), w2 = C("#78ccf0"), W = C("#f7fcff");
  const g0 = C("#26354d"), g1 = C("#8fd4ff"), d0 = C("#2d2c36");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 49 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 2;
    out.fill(0);
    // Isometric harbor water slab base
    box(-19, -15, -6, 38, 30, 6, w1, w0, w0);
    for (let k = 0; k < 5; k++) {
      const rx = -14 + k * 7, ry = Math.sin(ph * 2 + k) * 3;
      const p = iso(rx, 6 + ry, 0.5);
      px(p[0], p[1], w2); px(p[0] + 1, p[1], W);
    }
    // Red lower waterline hull + yellow bulwark
    box(-14, -9, bob, 26, 18, 5, r2, r1, r0);
    box(-13, -8, 5 + bob, 24, 16, 6, y2, y1, y0);
    // Tapered bow bumper & hanging tire fenders
    box(11, -6, 4 + bob, 5, 12, 6, d0, d0, d0);
    const f1 = iso(-4, 9, 4 + bob), f2 = iso(5, 9, 4 + bob);
    ell(f1[0], f1[1], 2, 2, d0); ell(f2[0], f2[1], 2, 2, d0);
    // Cozy pilothouse cabin with blue glass panes
    box(-9, -6, 11 + bob, 14, 12, 10, W, y2, y1);
    box(1, -4, 14 + bob, 5, 8, 4, g1, g1, g0);
    box(-7, 5.5, 14 + bob, 8, 1.5, 4, g1, g1, g0);
    // Tall red & charcoal smokestack funnel puffing steam
    box(-8, -3, 21 + bob, 6, 6, 9, d0, r2, r1);
    box(-8.5, -3.5, 29 + bob, 7, 7, 2, d0, d0, d0);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const sp = iso(-5 - u * 14, -u * 5, 32 + bob + u * 12);
      ell(sp[0], sp[1], 2.5 + u * 2.5, 2 + u * 2, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yellow_harbor_tugboat_iso;
},
function(){
const stone_dovecote_tower_iso = (() => {
  // 石造りの鳩舎塔（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#241c1a"), s0 = C("#565c6b"), s1 = C("#8a92a3"), s2 = C("#c4ccd9");
  const r0 = C("#6b261c"), r1 = C("#ad4432"), r2 = C("#db6b50");
  const g0 = C("#2e5c30"), g1 = C("#5c9c4e"), d0 = C("#3d2b20"), W = C("#f8fbff"), o0 = C("#ffaa42");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 57 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const base = new Uint32Array(S * S);
  out.fill(0);
  // Compact grassy plinth fitting comfortably around 80% occ
  box(-15, -15, -5, 30, 30, 5, g1, g0, d0);
  // Solid cylindrical stone tower with masonry banding
  for (let z = 0; z <= 30; z += 0.7) {
    const p = iso(0, 0, z);
    const mortar = (Math.floor(z) % 6 === 0);
    ell(p[0], p[1], 11.5, 6, mortar ? s0 : s1);
    ell(p[0] - 2.5, p[1], 7.5, 4.8, mortar ? s0 : s2);
    ell(p[0] + 4.5, p[1], 5, 4.2, s0);
  }
  // Tiny dark arched pigeon cubbies
  for (const [cx, cy, cz] of [[-4, 10, 21], [3, 10, 21], [-1, 10.5, 11], [6, 9, 12]]) {
    const p = iso(cx, cy, cz);
    ell(p[0], p[1], 2, 2.8, K); px(p[0], p[1] + 2, s2);
  }
  // Solid conical terracotta shingle roof
  for (let z = 30; z <= 47; z += 0.6) {
    const r = Math.max(0.8, 15 * (1 - (z - 30) / 17));
    const p = iso(0, 0, z);
    const band = (Math.floor(z) % 4 === 0);
    ell(p[0], p[1], r, r * 0.48, band ? r0 : r1);
    if (r > 3) ell(p[0] - r * 0.25, p[1], r * 0.55, r * 0.32, band ? r1 : r2);
  }
  rim();
  base.set(out);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.set(base);
    const flap = f % 6 < 3 ? -2 : 1;
    const dp = iso(8 + Math.cos(ph) * 6, 9 + Math.sin(ph) * 4, 23 + Math.sin(ph * 2) * 3);
    ell(dp[0], dp[1], 3, 2, W);
    px(dp[0] + 3, dp[1] - 1, o0); px(dp[0] - 1, dp[1] + flap, s2); px(dp[0] - 2, dp[1] + flap - 1, W);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_dovecote_tower_iso;
}
]);
