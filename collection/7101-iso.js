window.pixelBatch("7101-iso",[
function(){
const velvet_tassel_key_charm_iso = (() => {
  // 金房が揺れる深青のタッセル飾り　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.96;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [24, 16, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffe885");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const indigo = ramp("#1d3d8c", 0.52);
  const indigoHi = ramp("#3262bd", 0.42);
  const deepSilk = ramp("#122459", 0.58);
  const gold = ramp("#edc045", 0.42);
  const goldHi = ramp("#ffe47a", 0.25);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sw1 = Math.sin(ph) * 0.14; // 上部の揺れ
    const sw2 = Math.sin(ph - 0.55) * 0.22; // 下部の房先が遅れて優雅に揺れる

    // 上部の丸い金リング（キーリング）
    S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rx = Math.cos(a) * 5.6, ry = -Math.cos(a) * 3.0, rz = 29.5 + Math.sin(a) * 5.6;
        S.ell(rx, ry, rz, 1.45, 1.45, 1.45, gold);
      }
    });

    // 上部の丸い結び目＋紐ネック
    S.grp(() => {
      S.rot(mul(Ry(sw1 * 0.5), Rx(-sw1 * 0.3)), [0, 0, 24.5]);
      S.cyl(0, 0, 19.0, 24.8, 1.8, 1.8, indigo);
      S.ell(0, 0, 15.8, 6.2, 6.2, 5.4, indigo, (x, y, z) => {
        if (Math.abs(x - y) < 1.2 || Math.abs(x + y) < 1.2) return indigoHi;
        return indigo;
      });
      S.ell(0, 0, 20.6, 2.7, 2.7, 2.2, goldHi);
      // 束ねる豪華な金紐の3段バンド
      S.cyl(0, 0, 8.6, 12.2, 6.6, 6.0, gold, (x, y, z) => {
        return (((Math.floor(z * 1.4)) & 1) === 0) ? goldHi : gold;
      });
      S.end();
    }, true);

    // 下部にさらさらと揺れ動く深青の絹糸房（先端の金糸ティップ）
    S.grp(() => {
      S.rot(mul(Ry(sw2), Rx(-sw2 * 0.45)), [0, 0, 9.2]);
      // 中芯のふっくら房ボディ
      S.cyl(0, 0, -14.5, 8.8, 10.6, 6.0, indigo, (x, y, z) => {
        const a = Math.atan2(y, x);
        if (z < -11.5) return (((Math.round(a * 8 + 40)) & 1) === 0) ? goldHi : gold;
        const stripe = Math.sin(a * 11);
        if (stripe < -0.5) return deepSilk;
        if (stripe > 0.6) return indigoHi;
        return indigo;
      });
      // 揺れを美しく見せる房の先端フリンジ束
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const fx = Math.cos(a) * 8.6, fy = Math.sin(a) * 8.6;
        S.ell(fx, fy, -15.2, 2.4, 2.4, 3.0, i % 2 === 0 ? gold : indigoHi);
      }
      S.end();
    }, true);

    // 金紐と金房先のきらめき
    if ((t % 16) < 6) {
      S.star([6.0, 4.5, 10.5], [1, 2, 2, 1, 1, 0][t % 16], GOLD_SP);
    }
    if (((t + 8) % 16) < 6) {
      S.star([Math.sin(ph - 0.55) * 6 - 5, 5, -13], [0, 1, 2, 1, 1, 0][(t + 8) % 16], WHITE);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
      if (r <= 0) continue;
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
return velvet_tassel_key_charm_iso;
},
function(){
const railroad_warning_cross_iso = (() => {
  // 赤灯が交互に光る踏切警報柱　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [34, 18, 44], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), RED_SP = hx("#ff8e80"), BELL_SP = hx("#ffe98a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const concrete = ramp("#959ea8", 0.45);
  const darkMetal = ramp("#333642", 0.55);
  const yellow = ramp("#f5c72c", 0.42);
  const white = ramp("#f2f4f8", 0.34);
  const brass = ramp("#e8b838", 0.4);
  const lampOff = ramp("#6b1b26", 0.55);
  const lampMid = ramp("#c92a2e", 0.42);
  const lampOn = flat("#ff4038");
  const lampCore = flat("#ffd6c8");

  function lampMat(power) {
    if (power > 0.72) return lampOn;
    if (power > 0.32) return lampMid;
    return lampOff;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    // 左右の赤いランプが滑らかな多段階で交互に明滅（2往復/48コマ）
    const waveL = 0.5 + 0.5 * Math.sin(ph * 2);
    const waveR = 0.5 - 0.5 * Math.sin(ph * 2);
    const pL = Math.pow(waveL, 0.8);
    const pR = Math.pow(waveR, 0.8);
    const bellTilt = Math.sin(ph * 4) * 0.14;

    // コンクリート台座
    S.grp(() => {
      S.box(0, 0, -2.2, 8.6, 8.6, 2.4, concrete);
    });

    // 黒と黄色の斜め縞の支柱
    S.grp(() => {
      S.cyl(0, 0, 0.0, 39.5, 2.5, 2.2, yellow, (x, y, z) => {
        const a = Math.atan2(y, x);
        const stripe = Math.sin(z * 0.65 + a * 1.4);
        return stripe > 0 ? yellow : darkMetal;
      });
    });

    // 上部の立体バッテン（X字）白黒警報板
    const faceRot = Rz(-Math.PI * 0.25);
    S.grp(() => {
      for (const s of [-1, 1]) {
        S.rot(mul(faceRot, Ry(s * 0.72)), [0, 0, 32.0]);
        S.box(0, 2.6, 32.0, 12.2, 1.0, 2.4, white, (x, y, z) => {
          if (Math.abs(z - 32.0) > 1.75 || Math.abs(x) > 11.4) return darkMetal;
          return white;
        });
        S.end();
      }
    }, true);

    // 左右へ突き出たランプアームと二つの丸い赤ランプ（カメラ正面向き）
    S.grp(() => {
      S.rot(faceRot, [0, 0, 21.0]);
      // 横クロスバー
      S.box(0, 0, 20.8, 12.0, 1.2, 1.2, darkMetal);
      // 左ランプと右ランプ
      const lamps = [[-11.2, pL], [11.2, pR]];
      for (let i = 0; i < lamps.length; i++) {
        const [lx, pw] = lamps[i];
        // 黒い遮光フード円盤
        S.ell(lx, 1.8, 20.8, 5.4, 2.4, 5.4, darkMetal);
        // 赤い丸レンズ本体
        S.ell(lx, 3.6, 20.8, 3.6, 2.2, 3.6, lampMat(pw), (x, y, z) => {
          if (pw > 0.78 && Math.hypot(x - lx, z - 20.8) < 1.6 && y > 4.2) return lampCore;
          return lampMat(pw);
        });
        // 上の小さな遮光庇
        S.box(lx, 4.4, 24.4, 3.8, 2.0, 0.7, darkMetal);
        if (pw > 0.68) {
          S.star([lx, 6.2, 20.8], pw > 0.88 ? 3 : 2, RED_SP);
        }
      }
      S.end();
    }, true);

    // 頂上の銀／真鍮の警報鐘＋カンカン揺れる打ち子
    S.grp(() => {
      S.rot(mul(faceRot, Ry(bellTilt)), [0, 0, 41.2]);
      S.cyl(0, 0, 39.2, 43.2, 3.8, 2.0, brass);
      S.ell(0, 0, 43.2, 2.0, 2.0, 1.5, brass);
      // 横の打ち子ハンマー
      S.box(4.6, 0, 40.8, 1.8, 0.8, 0.8, darkMetal);
      S.ell(5.9, 0, 40.8, 1.2, 1.2, 1.2, darkMetal);
      S.end();
    }, true);

    if (Math.abs(bellTilt) > 0.1) {
      S.star([4.5, -4.5, 43.8], 2, BELL_SP);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
      if (r <= 0) continue;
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
return railroad_warning_cross_iso;
},
function(){
const newsboy_tweed_vest_iso = (() => {
  // 懐中鎖のツイードチョッキ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.24;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 22, 34], L = [255, 246, 222];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GOLD_SP = hx("#ffe985");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const inv = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      hnx = nx * inv; hny = ny * inv; hnz = nz * inv;
    }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const tweed = ramp("#8c7662", 0.5);
  const tweedDk = ramp("#665445", 0.54);
  const tweedLt = ramp("#a8927c", 0.42);
  const btn = ramp("#4a2d21", 0.55);
  const shirt = ramp("#eef2f6", 0.3);
  const gold = ramp("#f0c048", 0.4);
  const goldHi = ramp("#fff0a8", 0.2);

  function herring(x, y, z) {
    // 灰茶色のヘリンボーン杉綾織りテクスチャ
    const colIdx = Math.floor((x + 40) / 3.4);
    const dir = (colIdx & 1) === 0 ? 1 : -1;
    const v = Math.floor((z * 0.95 + x * 0.65 * dir + 80));
    return (v & 1) === 0 ? tweedLt : ((v & 2) === 0 ? tweed : tweedDk);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.055;
    const bob = Math.sin(ph * 2) * 0.8;
    const glintU = (t % 24) / 24;

    S.grp(() => {
      S.rot(mul(Rz(-Math.PI * 0.25), Ry(sway)), [0, 0, 10], [0, 0, bob]);

      // 内側の白いドレスシャツ襟元（Vネック奥）
      S.box(0, 1.5, 22.0, 7.6, 4.2, 8.8, shirt);

      // 厚みのあるツイードベスト本体（左右前身頃＋背中）
      S.grp(() => {
        S.box(0, -1.2, 10.5, 13.8, 5.8, 13.5, tweed, herring);
        // 左右の肩ストラップ
        S.box(-10.2, 0.2, 26.5, 4.2, 5.6, 6.2, tweed, herring);
        S.box(10.2, 0.2, 26.5, 4.2, 5.6, 6.2, tweed, herring);
        // 胸元V字のラペル合わせ（左・右前身頃の立体感）
        S.box(-6.6, 4.8, 12.2, 6.6, 1.8, 13.2, tweed, (x, y, z) => {
          if (z > 14.5 && x > -5.5 + (z - 14.5) * 0.35) return tweedDk;
          return herring(x, y, z);
        });
        S.box(6.6, 4.8, 12.2, 6.6, 1.8, 13.2, tweed, (x, y, z) => {
          if (z > 14.5 && x < 5.5 - (z - 14.5) * 0.35) return tweedDk;
          return herring(x, y, z);
        });
        // 前裾の紳士的な尖りカット
        S.ell(-6.4, 4.6, -1.6, 6.4, 2.2, 3.2, tweedDk);
        S.ell(6.4, 4.6, -1.6, 6.4, 2.2, 3.2, tweedDk);
      });

      // 胸ポケットの玉縁フラップ
      S.box(7.8, 6.8, 12.6, 4.2, 0.9, 1.3, tweedDk);
      S.box(-7.8, 6.8, 6.2, 4.2, 0.9, 1.1, tweedDk);

      // 中央の5つの丸いダークブラウンボタン
      for (let i = 0; i < 5; i++) {
        S.ell(0, 6.9, 16.5 - i * 4.1, 1.25, 0.9, 1.25, btn);
      }

      // 胸ポケットを渡る細い金の懐中時計鎖（光沢が端から端へちらりと走る）
      S.line_(() => {
        for (let i = 0; i <= 7; i++) {
          const u = i / 7;
          const cx = 0.5 + u * 8.2;
          const cz = 10.6 + u * 2.2 - Math.sin(u * Math.PI) * 3.8;
          const lit = Math.abs(u - glintU) < 0.16;
          S.ell(cx, 7.6, cz, 1.05, 1.05, 1.05, lit ? goldHi : gold);
        }
      });
      // ポケットに差した金時計の丸い縁ちら見せ
      S.ell(9.2, 7.3, 13.8, 1.8, 0.9, 1.3, goldHi);

      // 鎖上を走る黄金色のきらめき星
      if (glintU > 0.1 && glintU < 0.9) {
        const gx = 0.5 + glintU * 8.2;
        const gz = 10.6 + glintU * 2.2 - Math.sin(glintU * Math.PI) * 3.8;
        S.star([gx, 9.2, gz], 2, GOLD_SP);
      }
      S.end();
    });
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    // 胴体背面は常に1回ずつ走査されるよう、前面と分離して高速化
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const pat = p.pat, mat = p.mat, pid = p.id, ps = p.s ? 1 : 0;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        const row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = pat ? pat(hlx, hly, hlz) : mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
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
      if (r <= 0) continue;
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // 行末の参照整合用 helper
  S.line_ = function(fn) { const s = strong; strong = true; fn(); strong = s; };

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return newsboy_tweed_vest_iso;
},
function(){
const origami_fox_familiar_iso = (() => {
  // 和紙で折られた紅白の式神キツネ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 1.2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [44, 24, 52], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), RED_SP = hx("#ff8c7a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function polyPlanes(pts, ax) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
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
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  const washi = ramp("#f7f1e6", 0.32);
  const crease = ramp("#dfd5c3", 0.42);
  const vermil = ramp("#dc3b30", 0.42);
  const eyeInk = flat("#241422");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph * 2) * 2.5; // 宙にふんわり浮く
    const earL = Math.sin(ph * 4) > 0.7 ? 0.22 : 0;
    const earR = Math.sin(ph * 4 + 2.1) > 0.7 ? -0.22 : 0;
    const tailWag = Math.sin(ph * 2) * 0.28;

    S.grp(() => {
      S.rot(Rz(Math.sin(ph) * 0.04), [0, 0, 10], [0, 0, hover]);

      // シャープな折り紙の胴体（前＋後ろ三角面構成）
      S.grp(() => {
        S.ypr(-5.5, 5.5, [
          [-9.5, 2.0], [6.5, 2.0], [9.5, 13.0], [-4.5, 16.5]
        ], washi, (x, y, z) => {
          if (Math.abs(x + z * 0.35 - 3) < 0.7) return crease;
          if (z > 13.5 && z < 15.6) return vermil;
          return washi;
        });
        // 前足（シャープな折り角柱）
        S.box(5.8, -3.5, 1.5, 2.0, 1.8, 4.8, washi);
        S.box(5.8, 3.5, 1.5, 2.0, 1.8, 4.8, washi);
        S.ell(6.2, -3.5, -2.5, 2.0, 1.8, 1.4, vermil);
        S.ell(6.2, 3.5, -2.5, 2.0, 1.8, 1.4, vermil);
      });

      // ふりふり揺れる大きな折り紙の紅白尻尾
      S.grp(() => {
        S.rot(mul(Rz(tailWag), Ry(-0.3)), [-8.5, 0, 6.0], [0, 0, hover]);
        S.ypr(-3.0, 3.0, [
          [-8.5, 5.0], [-19.5, 18.0], [-14.0, 26.5], [-6.5, 14.0]
        ], washi, (x, y, z) => {
          if (z > 19.0) return vermil;
          if (Math.abs(y) < 0.7 && z > 12.0) return crease;
          return washi;
        });
        S.end();
      }, true);

      // シャープな三角キツネ頭部＋紅の隈取り模様
      S.grp(() => {
        S.ypr(-6.8, 6.8, [
          [1.5, 15.5], [14.5, 18.2], [11.5, 25.0], [2.5, 27.0]
        ], washi, (x, y, z) => {
          // 鼻先の黒点
          if (x > 13.0 && Math.abs(y) < 2.2) return eyeInk;
          // 隈取りの朱ライン（頬と目元）
          if (x > 5.0 && x < 10.5 && Math.abs(y) > 6.1 && z > 19.5 && z < 23.0) {
            if (x > 7.5 && z > 20.6 && z < 22.0) return eyeInk;
            return vermil;
          }
          if (Math.abs(z - 22.5) < 0.7 && x > 4.0) return crease;
          return washi;
        });
        // 長く尖った鼻先パーツ
        S.box(15.2, 0, 19.2, 3.2, 2.2, 1.8, washi, (x) => x > 17.2 ? eyeInk : washi);
      }, true);

      // ぴくぴく動く大きなとんがり紅白耳
      for (const [sy, tilt] of [[-1, earL], [1, earR]]) {
        S.grp(() => {
          S.rot(mul(Rx(tilt), Ry(0.08)), [4.5, sy * 4.5, 26.0], [0, 0, hover]);
          S.ypr(sy * 3.0 - 1.5, sy * 3.0 + 1.5, [
            [1.8, 25.5], [7.8, 25.5], [5.8, 36.2]
          ], washi, (x, y, z) => {
            if (z > 31.8) return vermil;
            if (x > 5.5 && sy * y > 2.2) return vermil;
            return washi;
          });
          S.end();
        }, true);
      }
      S.end();
    });

    // 式神の周囲を舞う小さな霊光の星
    const spU = (t % 24) / 24;
    S.star([12 * Math.cos(spU * Math.PI * 2), -10 * Math.sin(spU * Math.PI * 2), 20 + Math.sin(ph * 2) * 3], (t % 12) < 6 ? 2 : 1, RED_SP);
    S.star([-10, 10, 29 - hover * 0.5], (t % 16) < 8 ? 1 : 0, WHITE);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
      if (r <= 0) continue;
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
return origami_fox_familiar_iso;
},
function(){
const wooden_ratchet_noisemaker_iso = (() => {
  // 回すと鳴る木製ラチェット打楽器　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 47, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 32], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), CLICK_SP = hx("#ffe26a");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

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
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; hs = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const darkWood = ramp("#7d4425", 0.52);
  const gearWood = ramp("#a66334", 0.48);
  const lightWood = ramp("#deb276", 0.38);
  const reedWood = ramp("#f0cf92", 0.34);
  const brass = ramp("#dfb243", 0.4);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rotA = ph * 2; // 2回転で歯車フレームがくるくる回る
    const snap = (t % 6) < 2; // 歯が弾ける瞬間

    // 握りやすい木製の持ち手グリップ（固定軸）
    S.grp(() => {
      S.cyl(0, 0, -19.5, 4.0, 3.0, 2.7, darkWood, (x, y, z) => {
        if (Math.abs(z + 18.0) < 1.2 || Math.abs(z + 2.0) < 0.8) return gearWood;
        return darkWood;
      });
      S.ell(0, 0, -19.8, 3.4, 3.4, 2.0, darkWood);
      S.cyl(0, 0, 4.0, 24.0, 2.4, 2.4, gearWood);
      S.ell(0, 0, 24.5, 2.8, 2.8, 1.8, brass);
    });

    // 中央の木製歯車軸（8枚の立体歯）
    S.grp(() => {
      S.cyl(0, 0, 10.5, 17.5, 6.2, 6.2, gearWood);
      for (let i = 0; i < 8; i++) {
        S.rot(Rz((i / 8) * Math.PI * 2), [0, 0, 14.0]);
        S.box(6.8, 0, 14.0, 2.2, 1.5, 3.2, darkWood);
        S.end();
      }
    });

    // 歯車の周りをくるくる回る薄い木板U字フレーム＋カチカチ鳴る舌板
    S.grp(() => {
      S.rot(Rz(rotA), [0, 0, 14.0]);
      // 上下の回転アーム板
      S.box(8.8, 0, 8.2, 11.2, 4.8, 1.3, lightWood, (x, y, z) => {
        return (((Math.floor(y * 1.6 + 10)) & 1) === 0) ? lightWood : gearWood;
      });
      S.box(8.8, 0, 20.0, 11.2, 4.8, 1.3, lightWood, (x, y, z) => {
        return (((Math.floor(y * 1.6 + 10)) & 1) === 0) ? lightWood : gearWood;
      });
      // 外側の連結背板
      S.box(19.2, 0, 14.1, 1.5, 5.2, 6.8, lightWood);
      // 歯に弾かれて振動する薄い舌リード木片
      const bend = snap ? 1.8 : 0;
      S.box(11.6, bend * 0.4, 14.1, 7.6, 0.85, 3.0, reedWood);
      S.end();

      // カチカチと小気味よく跳ねる音光線
      if (snap) {
        S.star([22 * Math.cos(rotA), 22 * Math.sin(rotA), 18], 3, CLICK_SP);
        S.star([16 * Math.cos(rotA + 0.5), 16 * Math.sin(rotA + 0.5), 24], 2, WHITE);
      }
    }, true);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
      if (r <= 0) continue;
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
return wooden_ratchet_noisemaker_iso;
},
function(){
const japanese_serow_fluff_iso = (() => {
  // ふわふわ毛並みのニホンカモシカ　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 49, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [40, 28, 46], L = [255, 250, 240];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
      else {
        if (sb < lo) return false; hs = sb;
        const x = ux + hs * dx, y = uy + hs * dy, r = q[4] + kk * (oz + hs * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  const fur = ramp("#d9d6cf", 0.42);
  const furLt = ramp("#f2efe9", 0.28);
  const furBack = ramp("#9a928a", 0.48);
  const horn = ramp("#38343d", 0.56);
  const hoof = ramp("#2e2933", 0.58);
  const eyeInk = flat("#1e1824");
  const eyeHi = flat("#ffffff");
  const earIn = ramp("#c2a8a4", 0.42);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph * 2) * 0.65;
    const earL = Math.sin(ph * 4) > 0.65 ? 0.2 : 0;
    const earR = Math.sin(ph * 4 + 2.2) > 0.65 ? -0.2 : 0;
    const beardSway = Math.sin(ph * 2) * 0.16;
    const blink = (t % 36) > 33;

    // しっかりした4本の脚と黒い蹄
    for (const [lx, ly] of [[-7.5, -4.8], [-7.5, 4.8], [6.5, -4.6], [6.5, 4.6]]) {
      S.grp(() => {
        S.cyl(lx, ly, -10.5, -7.2, 2.2, 2.5, hoof);
        S.cyl(lx, ly, -7.2, 6.0, 2.7, 3.6, furBack);
      });
    }

    // ふわふわ灰白色の長い毛並み胴体
    S.grp(() => {
      S.rot(Ry(0), [0, 0, 8], [0, 0, breath]);
      S.ell(-1.0, 0, 10.5, 13.8, 9.2, 9.2, fur, (x, y, z) => {
        if (z > 15.8) return furBack;
        if (z < 5.5) return furLt;
        return (((Math.floor(x * 0.8 + z * 0.9) + Math.floor(y)) & 3) === 0) ? furLt : fur;
      });
      // 肩のふっくら毛冠と小さなふわふわしっぽ
      S.ell(5.5, 0, 14.5, 7.6, 8.2, 6.8, furLt);
      S.ell(-14.2, 0, 11.2, 3.4, 3.2, 3.2, furLt);
      S.end();
    });

    // 穏やかな顔立ちの頭部・つぶらな瞳・ふさふさの顎毛
    S.grp(() => {
      S.rot(Ry(Math.sin(ph) * 0.03), [9.0, 0, 17.5], [0, 0, breath]);
      S.ell(10.5, 0, 20.5, 8.8, 7.8, 7.6, fur, (x, y, z) => {
        if (x > 16.5 && z < 20.0 && Math.abs(y) < 3.6) return horn; // 黒い鼻先
        return furLt;
      });
      // マズル（少し長い鼻先）
      S.ell(17.5, 0, 18.2, 4.6, 3.6, 3.2, furBack, (x, y, z) => x > 20.5 ? hoof : furBack);

      // つぶらな瞳（瞬き対応）
      if (!blink) {
        S.ell(14.5, 5.2, 22.0, 1.4, 1.2, 1.4, eyeInk);
        S.ell(14.9, 5.6, 22.4, 0.5, 0.5, 0.5, eyeHi);
        S.ell(14.5, -5.2, 22.0, 1.4, 1.2, 1.4, eyeInk);
      }

      // ふさふさの顎毛（風に揺れる）
      S.grp(() => {
        S.rot(Rx(beardSway), [13.5, 0, 15.0], [0, 0, breath]);
        S.ell(13.5, 0, 11.8, 4.8, 5.6, 4.6, furLt);
        S.ell(15.2, 0, 9.2, 3.2, 3.8, 3.0, furLt);
        S.end();
      });

      // 小さな黒い二本角
      for (const sy of [-1, 1]) {
        S.cyl(8.0, sy * 3.0, 26.2, 33.8, 1.65, 0.65, horn);
      }

      // 長めのぴくぴく動く耳2本
      for (const [sy, tilt] of [[-1, earR], [1, earL]]) {
        S.grp(() => {
          S.rot(Rx(tilt), [6.2, sy * 5.8, 25.0], [0, 0, breath]);
          S.ell(5.5, sy * 8.2, 27.6, 2.5, 4.4, 2.4, fur, (x, y) => x > 6.0 && sy * y > 7.5 ? earIn : fur);
          S.end();
        }, true);
      }
      S.end();
    }, true);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return japanese_serow_fluff_iso;
},
function(){
const bookmark_folder_tree_ui_iso = (() => {
  // 階層しおりを整理する枝分かれUI　12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 49, OY = 46, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [30, 22, 54], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), STAR_SP = hx("#ffe97a"), OK_SP = hx("#75f5a6");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p, v) {
      const m = v || [0, 0, 0]; curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + m[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + m[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + m[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, l) { const g = gid, s = strong; gid = g || ++nid; strong = l || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const folderBack = ramp("#2869cc", 0.48);
  const folderFront = ramp("#4ea1f7", 0.38);
  const paper = ramp("#f5f8fc", 0.28);
  const branch = ramp("#7fa2cc", 0.42);
  const branchLit = ramp("#95f0c2", 0.28);
  const starDim = ramp("#d9a92e", 0.44);
  const starOn = flat("#ffe45c");
  const okMat = ramp("#3ad67e", 0.36);

  function addStarBadge(cx, cy, cz, scale, lit) {
    const m = lit ? starOn : starDim;
    S.grp(() => {
      // 白い小さなカード台座
      S.box(cx, cy, cz - 1.2, 6.2, 5.2, 1.3, paper);
      // 立体的な5芒星しおり（中心球＋5本の角アーム）
      S.ell(cx, cy, cz + 1.4, 2.4 * scale, 2.4 * scale, 1.6 * scale, m);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const sx = cx + Math.cos(a) * 3.1 * scale;
        const sy = cy + Math.sin(a) * 3.1 * scale;
        S.ell(sx, sy, cz + 1.4, 1.4 * scale, 1.4 * scale, 1.2 * scale, m);
      }
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = Math.sin(ph * 2) * 0.08;
    const s1On = t >= 6 && t < 38;
    const s2On = t >= 20 && t < 44;
    const s1Pop = (t >= 6 && t < 12) ? 1.22 : 1.0;
    const s2Pop = (t >= 20 && t < 26) ? 1.22 : 1.0;

    // 左上の青い立体フォルダ記号（背板＋白い中紙＋少し開いた前板）
    S.grp(() => {
      // 背板＋上部の左タブ
      S.box(-10.0, -9.0, 12.0, 10.5, 1.6, 8.2, folderBack);
      S.box(-15.8, -9.0, 21.0, 4.6, 1.6, 2.0, folderBack);
      // フォルダ内の白い書類タブ
      S.box(-9.2, -6.4, 13.8, 8.2, 1.0, 6.2, paper);
      // わずかに開閉する明るい水色の前板
      S.rot(Rx(0.26 + flap), [-10.0, -4.2, 4.5]);
      S.box(-10.0, -4.0, 11.4, 10.6, 1.5, 7.2, folderFront);
      S.end();
    }, true);

    // フォルダから伸びる2本の立体枝分かれパイプ
    S.grp(() => {
      // 幹（フォルダ底→分岐ノード）
      S.box(-10.0, 0.5, 2.2, 1.5, 6.5, 1.5, s1On ? branchLit : branch);
      S.ell(-10.0, 7.0, 2.2, 2.4, 2.4, 2.0, s1On && s2On ? okMat : folderFront);
      // 上枝1（→右手前の星しおり1）
      S.box(-1.5, 7.0, 2.2, 8.8, 1.5, 1.5, s1On ? branchLit : branch);
      // 下枝2（→下奥の星しおり2）
      S.box(-10.0, 12.8, -4.8, 1.5, 6.2, 1.5, s2On ? branchLit : branch);
      S.box(-10.0, 7.0, -1.3, 1.5, 1.5, 4.2, s2On ? branchLit : branch);
      S.box(-1.5, 18.0, -4.8, 8.8, 1.5, 1.5, s2On ? branchLit : branch);
    });

    // 2本の枝先端の黄色い小さな星しおり（順番にぽんと明るく点灯）
    addStarBadge(10.5, 7.0, 2.2 + (s1On ? 1.2 : 0), s1Pop, s1On);
    addStarBadge(10.5, 18.0, -4.8 + (s2On ? 1.2 : 0), s2Pop, s2On);

    // 点灯と完了のきらめき星
    if (t >= 6 && t < 16) S.star([10.5, 7.0, 9.5], [1, 2, 3, 2, 2, 1, 1, 0, 1, 0][t - 6], STAR_SP);
    if (t >= 20 && t < 30) S.star([10.5, 18.0, 3.0], [1, 2, 3, 2, 2, 1, 1, 0, 1, 0][t - 20], STAR_SP);
    if (t >= 28 && t < 40) S.star([-10.0, 7.0, 8.2], (t % 4) < 2 ? 2 : 1, OK_SP);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.mat;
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
      if (r <= 0) continue;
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
return bookmark_folder_tree_ui_iso;
},
function(){
const bamboo_root_bank_step_iso = (() => {
  // 竹の根が組む段差の土手足場　12fps・36コマ（アイソメトリック立体）
  // 赤茶の土の段差を青い竹根が抱き込み、落ち葉と揺れる笹の葉を添える。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 48, MIRROR = false, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 48], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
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
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c || WHITE]); }
  };

  const LX = -0.3, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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

  // 配色：赤茶の土層、青竹の根、落ち葉、若笹
  const soilTop = ramp("#b4653d", 0.48), soilDark = ramp("#813e28", 0.56), soilClay = ramp("#c67b4d", 0.44);
  const moss = ramp("#4f8d4e", 0.52), pebble = ramp("#9a8b7d", 0.48);
  const bamRoot = ramp("#2f8e7e", 0.5), bamNode = ramp("#89d09c", 0.42), bamDark = ramp("#1f5d56", 0.5);
  const leafA = ramp("#e07b2e", 0.46), leafB = ramp("#f0b53e", 0.4), leafC = ramp("#c24a32", 0.5);
  const sasa = ramp("#47b45c", 0.46), sasaTip = ramp("#86dd72", 0.36);

  function earthPat(x, y, z, _i, nz) {
    if (nz > 0.5) {
      const k = ((Math.round(x * 1.6 + 40) * 7 + Math.round(y * 1.6 + 40) * 13) & 31);
      if (k > 27) return moss;
      return k < 4 ? soilDark : (k > 22 ? soilClay : soilTop);
    }
    const band = (Math.floor(z * 1.15 + 40) + ((Math.floor(x + y + 60) >> 3) & 1)) % 5;
    if (band === 0) return soilClay;
    if (band === 3) return soilDark;
    const h = (Math.floor(x * 1.5 + y * 1.8 + 80) * 7 + Math.floor(z * 1.6 + 40) * 13) % 29;
    return h === 0 ? pebble : soilTop;
  }

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    // 下段の土手足場
    S.box(2, 2, 3.0, 17.5, 16.5, 4.2, soilTop, earthPat);
    // 上段の土手足場（奥側を高く段差構成）
    S.grp(() => {
      S.box(-6.0, -5.0, 11.2, 11.5, 11.2, 5.4, soilTop, earthPat);
      S.box(6.0, -7.2, 10.6, 8.2, 8.5, 4.8, soilTop, earthPat);
    });
    // 段差の縁を少し丸める土塊
    S.ell(-13, 3, 14.2, 4.4, 3.8, 2.2, moss, earthPat);
    S.ell(2, -13, 14.4, 5.2, 3.5, 2.2, soilTop, earthPat);

    // 青竹の太い根（段差を抱き込む複数の立体根）
    const rootMat = (_k, j) => (j % 4 === 2 ? bamNode : bamRoot);
    S.line_(() => {
      // 正面左を走る主根
      S.chain([[-14, -4, 16.6], [-8, 0, 16.5], [-3, 5.5, 16.0], [-1, 7.6, 11.2], [1.5, 8.6, 7.4], [7, 11.5, 7.3], [13.5, 13.5, 7.1]], 2.1, 1.5, rootMat, null, 2.9);
      // 右肩から下段へ降りる副根
      S.chain([[1.5, -9, 15.8], [5.8, -4.5, 15.4], [10, 0.5, 14.7], [11.6, 2.6, 10.2], [12.5, 5.8, 7.3], [16.2, 9.0, 6.8]], 1.9, 1.35, rootMat, null, 2.9);
      // 左手前へ垂れる抱き根
      S.chain([[-15, 2, 15.5], [-13.2, 7.5, 13.2], [-10.5, 11.5, 7.5], [-5.2, 15.5, 7.0], [-1.8, 17.5, 4.8]], 1.65, 1.15, rootMat, null, 2.9);
      // 中央の横抱き根（段差の角をロック）
      S.chain([[-8.5, 6.5, 12.2], [-2.5, 7.4, 12.0], [4.5, 6.8, 11.6], [9.5, 4.2, 11.2]], 1.45, 1.2, (_k, j) => (j % 3 === 1 ? bamNode : bamDark), null, 2.7);
      // 手前の土層に食い込む細い小根
      S.chain([[5.5, 15.2, 7.1], [8.8, 17.2, 5.4], [10.4, 18.2, 2.5]], 1.15, 0.85, bamRoot, null, 2.5);
      S.chain([[17.2, 2.0, 7.1], [18.5, 4.6, 5.1], [18.8, 6.0, 2.2]], 1.15, 0.85, bamRoot, null, 2.5);
    });

    // 地面の落ち葉（赤・橙・黄）
    const leaves = [
      [10, 6, 7.4, 0.4, leafA], [4, 12.5, 7.4, -0.6, leafB], [-8, 13, 7.4, 0.9, leafC],
      [-10.5, -2.5, 16.8, 0.25, leafB], [2.5, -9.2, 15.6, -0.45, leafA], [-4, -11, 16.7, 1.1, leafC]
    ];
    for (const [lx, ly, lz, ang, mat] of leaves) {
      S.rot(Rz(ang), [lx, ly, lz]);
      S.ell(lx, ly, lz, 2.6, 1.35, 0.48, mat);
      S.end();
    }

    // 段差の縁から伸びる細い竹茎と、風にさらさら揺れる小さな笹の葉
    const sway1 = Math.sin(a) * 0.16;
    const sway2 = Math.sin(a + 1.1) * 0.2;
    const sway3 = Math.sin(a + 2.2) * 0.15;
    S.line_(() => {
      // 小さな青竹の若茎
      S.rot(Ry(sway1 * 0.45), [-10, -8, 16.5]);
      S.cyl(-10, -8, 16.2, 27.5, 1.05, 0.8, bamRoot, (_x, _y, z) => ((z > 19.6 && z < 20.6) || (z > 23.6 && z < 24.6)) ? bamNode : bamRoot);
      S.end();
      // 3枚の揺れる笹の葉
      const leafSpecs = [
        [[-10, -8, 26.8], -0.45, 0.3 + sway1, 7.4, 2.0, sasaTip],
        [[-10, -8, 25.0], 0.95, 0.52 + sway2, 6.8, 1.85, sasa],
        [[-10, -8, 22.8], 2.2, 0.4 + sway3, 6.2, 1.75, sasa]
      ];
      for (const [pv, rz, ry, lenL, wid, mt] of leafSpecs) {
        S.rot(mul(Rz(rz), Ry(ry)), pv);
        S.ell(pv[0] + lenL * 0.55, pv[1], pv[2] + 0.6, lenL * 0.65, wid, 0.5, mt);
        S.end();
      }

      // 手前右の縁からも一株だけ小さな笹
      S.rot(Ry(sway2 * 0.4), [12.5, 12.2, 7.1]);
      S.cyl(12.5, 12.2, 6.9, 14.5, 0.85, 0.68, bamRoot);
      S.end();
      S.rot(mul(Rz(-0.7), Ry(0.35 + sway2)), [12.5, 12.2, 14.0]);
      S.ell(16.2, 12.2, 14.6, 4.4, 1.5, 0.45, sasaTip);
      S.end();
      S.rot(mul(Rz(0.85), Ry(0.45 + sway3)), [12.5, 12.2, 12.4]);
      S.ell(15.6, 12.2, 12.8, 3.8, 1.4, 0.45, sasa);
      S.end();
    });

    // 葉露のさりげないキラリ光沢
    if (t >= 8 && t <= 16) S.glint([-6, -9, 27.5]);
    if (t >= 24 && t <= 31) S.glint([14.5, 12.5, 15.0]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const q of sparks) { put(q[0], q[1], q[2]); put(q[0] - 1, q[1], q[2]); put(q[0] + 1, q[1], q[2]); put(q[0], q[1] - 1, q[2]); put(q[0], q[1] + 1, q[2]); }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bamboo_root_bank_step_iso;
},
function(){
const shell_game_three_cups_iso = (() => {
  // くるくる入れ替わる三連カップ　12fps・48コマ（アイソメトリック立体）
  // 赤い伏せカップ3つが奥行きを描いて交差・入れ替わり、黄金の玉がちらりと覗く。
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.93;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 48], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#fff2a0")]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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

  const cupRed = ramp("#d93232", 0.52), cupStripe = ramp("#f7c852", 0.36), cupRim = ramp("#a81f29", 0.56);
  const cupHi = flat("#ffd5cb"), cupDark = ramp("#4a1420", 0.45);
  const goldBall = ramp("#f5b92c", 0.42), goldHi = flat("#fff8cf");

  // 3スロットを画面の横方向（x - y 軸）に等間隔配置
  const slots = [[-10.5, 10.5], [0, 0], [10.5, -10.5]];
  function ease(u) { return u < 0 ? 0 : u > 1 ? 1 : (0.5 - 0.5 * Math.cos(u * Math.PI)); }

  function cupPos(t) {
    // 0..10: 中央を持ち上げて金の玉をチラ見せ、10..42: 3回の軽快な交差入れ替え、42..48: もう一度チラ見せしてループ
    const p = [slots[0].slice(), slots[1].slice(), slots[2].slice()];
    let lift = [0, 0, 0], tilt = [0, 0, 0];
    let ballSlot = 1;

    function swap(i, j, u, arc) {
      const e = ease(u), s = Math.sin(e * Math.PI);
      const ax = p[i][0], ay = p[i][1], bx = p[j][0], by = p[j][1];
      p[i] = [ax + (bx - ax) * e + s * arc, ay + (by - ay) * e + s * arc];
      p[j] = [bx + (ax - bx) * e - s * arc, by + (ay - by) * e - s * arc];
    }

    if (t < 10) {
      const s = 0.42 + 0.58 * Math.sin((t / 10) * Math.PI);
      lift[1] = 10.5 * s;
      tilt[1] = -0.28 * s;
    } else if (t < 20) {
      swap(0, 1, (t - 10) / 10, 6.2);
    } else if (t < 30) {
      const b0 = p[0]; p[0] = p[1]; p[1] = b0;
      ballSlot = 0;
      swap(0, 2, (t - 20) / 10, -7.2);
    } else if (t < 40) {
      const b0 = p[0]; p[0] = p[1]; p[1] = b0;
      const b1 = p[0]; p[0] = p[2]; p[2] = b1;
      ballSlot = 2;
      swap(2, 1, (t - 30) / 10, 6.4);
    } else {
      const s = 0.42 + 0.58 * Math.sin(((t - 40) / 8) * Math.PI);
      lift[1] = 10.5 * s;
      tilt[1] = -0.28 * s;
    }
    // 48コマで滑らかに元のスロットへ戻すため、2回目swapで見た目のカップは同色3個なので常時連続
    return { p, lift, tilt, ballSlot, showBall: t < 10 || t >= 40 };
  }

  function drawCup(cx, cy, zBase, tl) {
    const M = mul(Ry(tl), Rx(tl * 0.4));
    S.grp(() => {
      S.rot(M, [cx, cy, zBase + 6]);
      // 下の厚い縁リング
      S.cyl(cx, cy, zBase, zBase + 2.3, 8.8, 8.5, cupRim);
      // 伏せカップ本体（テーパー円錐台＋金の帯と艶縦筋）
      S.cyl(cx, cy, zBase + 1.8, zBase + 16.5, 8.3, 5.4, cupRed, (x, y, z) => {
        if (z > zBase + 11.4 && z < zBase + 13.0) return cupStripe;
        if (x - y < -4.2 && x - y > -6.5 && z > zBase + 3.2 && z < zBase + 14.5) return cupHi;
        return cupRed;
      });
      // 上の丸み蓋とつまみ段
      S.cyl(cx, cy, zBase + 16.2, zBase + 18.0, 5.8, 4.6, cupStripe);
      S.ell(cx, cy, zBase + 17.5, 4.3, 4.3, 1.3, cupDark);
      S.end();
    });
  }

  function build(t, S) {
    const st = cupPos(t);
    S.line_(() => {
      // 黄金の玉（カップが持ち上がった時と、すき間からちらりと覗く位置に配置）
      const bp = st.showBall ? st.p[1] : st.p[st.ballSlot];
      const peekZ = st.showBall ? 4.4 : 3.2;
      if (st.showBall) {
        S.ball([bp[0], bp[1], peekZ], 4.6, goldBall, (x, y, z) => (x - bp[0] < -1.0 && y - bp[1] > 0.4 && z - peekZ > 1.2) ? goldHi : goldBall);
      } else {
        // 交差中も中央カップの隙間下に小さく光る玉の端をのぞかせる
        S.ball([bp[0] - 1.2, bp[1] + 1.8, 2.2], 2.9, goldBall);
      }
      for (let i = 0; i < 3; i++) {
        drawCup(st.p[i][0], st.p[i][1], -5.5 + st.lift[i], st.tilt[i]);
      }
    });
    if (t >= 3 && t <= 7) S.star([st.p[1][0] - 2, st.p[1][1] + 3, 2.5], 2);
    if (t >= 42 && t <= 46) S.star([st.p[1][0] + 1, st.p[1][1] + 2, 1.8], 2);
    if (t === 15 || t === 25 || t === 35) S.star([0, 0, 14], 2, hx("#ffe48f"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shell_game_three_cups_iso;
},
function(){
const wooden_beak_clacker_toy_iso = (() => {
  // くちばし鳴る木製パチパチ鳥玩具　12fps・36コマ（アイソメトリック立体）
  // 明るい緑の木製柄の先で鳥のくちばしがぱくぱく開閉し、音符が弾む。
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 49, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null;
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
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    note(x, y, c) { stamps.push([x, y, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.44 ? 1 : 0; }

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

  const greenWood = ramp("#48b85a", 0.48), greenRing = ramp("#2e8a43", 0.52);
  const beakTop = ramp("#f5a623", 0.44), beakBot = ramp("#eb7524", 0.48), woodPin = ramp("#d99a59", 0.48);
  const eyeCol = ramp("#251728", 0.2), cheek = ramp("#f2798f", 0.3), cream = ramp("#f8efd2", 0.3);
  const noteCol1 = hx("#ffcf4d"), noteCol2 = hx("#5fd8ff");

  function woodPat(base) {
    return (x, _y, z) => (Math.sin(z * 1.4 + x * 0.6) > 0.72 ? greenRing : base);
  }

  function beakAngle(t) {
    // 2回ぱくっと開いてパチン！と勢いよく閉じる
    if (t < 8) return 0.52 * Math.sin((t / 8) * Math.PI * 0.5);
    if (t < 11) return 0.52 * (1 - (t - 8) / 3);
    if (t < 17) return 0;
    if (t < 25) return 0.62 * Math.sin(((t - 17) / 8) * Math.PI * 0.5);
    if (t < 28) return 0.62 * (1 - (t - 25) / 3);
    return 0;
  }

  function build(t, S) {
    const open = beakAngle(t);
    const snap = (t === 11 || t === 12 || t === 28 || t === 29) ? -1.4 : 0;
    const baseRot = mul(Rz(-0.45), Ry(-0.18 + (open > 0.1 ? -0.05 : 0.04)));

    S.line_(() => {
      // 明るい緑の木製柄と丸い玉エンド
      S.grp(() => {
        S.rot(baseRot, [-6, 0, -4], [0, 0, snap]);
        S.cyl(-6, 0, -14.5, 11.5, 3.0, 2.7, greenWood, woodPat(greenWood));
        S.ball([-6, 0, -15.2], 4.2, greenRing);
        // 鳥の首の飾り輪
        S.cyl(-6, 0, 9.8, 12.2, 4.4, 4.0, cream);
        S.cyl(-6, 0, 12.0, 13.4, 4.1, 3.8, woodPin);
        S.end();
      });

      // 愛らしい鳥の頭と冠羽
      S.rot(baseRot, [-6, 0, -4], [0, 0, snap]);
      S.grp(() => {
        S.ell(-6, 0, 19.2, 8.6, 7.6, 7.4, greenWood);
        S.ell(-7.2, 0, 26.8, 2.4, 2.2, 4.2, greenRing);
        S.ell(-10.5, 0, 25.0, 2.0, 1.9, 3.4, greenWood);
        // ほっぺと丸い目・留めピン
        S.ell(-2.5, 7.2, 18.0, 2.1, 1.1, 1.7, cheek);
        S.ball([-2.5, 6.9, 21.0], 1.75, eyeCol);
        S.ball([-1.9, 7.6, 21.6], 0.58, cream);
        S.ball([-2.5, -6.9, 21.0], 1.75, eyeCol);
        // 真鍮っぽい木製ヒンジピン
        S.cyl(-0.8, 0, 15.8, 18.6, 1.9, 1.9, woodPin);
      });
      S.end();

      // くちばし（上下の厚い木板が蝶番でパチンと合わさる）
      const pivot = [0, 0, 18.5];
      S.grp(() => {
        S.rot(mul(baseRot, Ry(-open)), pivot, [0, 0, snap]);
        S.ypr(-5.4, 5.4, [[0.0, 18.6], [19.8, 18.6], [17.8, 22.8], [1.2, 23.8]], beakTop);
        S.end();
      });
      S.grp(() => {
        S.rot(mul(baseRot, Ry(open)), pivot, [0, 0, snap]);
        S.ypr(-5.1, 5.1, [[0.0, 14.5], [17.8, 15.8], [19.2, 18.4], [0.0, 18.4]], beakBot);
        S.end();
      });
    });

    // パチン！の瞬間に跳ねる音符♪
    if (t >= 11 && t <= 19) {
      const k = t - 11;
      S.note(Math.round(58 + k * 0.8), Math.round(19 - k * 1.5), noteCol1);
    }
    if (t >= 28 && t < 36) {
      const k = t - 28;
      S.note(Math.round(61 + k * 0.6), Math.round(22 - k * 1.6), noteCol2);
    }
    if (t >= 13 && t <= 20) {
      const k = t - 13;
      S.note(Math.round(66 - k * 0.4), Math.round(16 - k * 1.1), noteCol2);
    }
  }

  const NOTE_MAP = [
    "...111.",
    "...1.11",
    "...1..1",
    "...1...",
    ".111...",
    "1111...",
    ".11...."
  ];

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const [nx, ny, nc] of stamps) {
      for (let j = 0; j < NOTE_MAP.length; j++) for (let k = 0; k < NOTE_MAP[0].length; k++) {
        if (NOTE_MAP[j][k] !== "1") continue;
        const x = nx + k - 3, y = ny + j - 3;
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 1 && yy >= 1 && xx < size - 1 && yy < size - 1 && !buf[yy * size + xx]) buf[yy * size + xx] = OUT;
        }
      }
      for (let j = 0; j < NOTE_MAP.length; j++) for (let k = 0; k < NOTE_MAP[0].length; k++) {
        if (NOTE_MAP[j][k] === "1") put(nx + k - 3, ny + j - 3, nc);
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
return wooden_beak_clacker_toy_iso;
}
]);
