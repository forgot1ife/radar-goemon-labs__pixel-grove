window.pixelBatch("7431-iso",[
function(){
const enamel_badge_compass_rose_iso = (() => {
  // 八芒星が輝く七宝羅針盤バッジ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#171426"), WHITE = hx("#ffffff"), GOLDGLOW = hx("#fff09c");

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
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push([a, b, 0, d]);
    }
    return out;
  }
  const S = {
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      let ax = 0, ay = 0, r = 0;
      for (const p of pts) { ax += p[0]; ay += p[1]; }
      ax /= pts.length; ay /= pts.length;
      for (const p of pts) r = Math.max(r, Math.hypot(p[0] - ax, p[1] - ay));
      add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [ax, ay, (z0 + z1) / 2], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.3, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const gold = ramp("#d9a230", 0.54), goldHi = flat("#fff09c"), goldDk = flat("#6e4612");
  const navy0 = flat("#0a1433"), navy1 = flat("#13285e"), navy2 = flat("#214185"), navy3 = flat("#4270bd");
  const enamelW = ramp("#e8edf8", 0.34), enamelN = ramp("#284c96", 0.45);
  const redEnamel = ramp("#cc3242", 0.45);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = -32 + (t / N) * 64;
    // アイソメ空間でカメラ(+1,+1,+1)側へ正面を向けた厚みのある円形七宝バッジ
    const tilt = mul(Rz(-0.785), Rx(-0.72));
    S.rot(tilt, [0, 0, 0]);

    // 金の刻みベゼル＆紺/白七宝盤面（八芒星レリーフも上面パターンで超高速＆くっきり切子表現！）
    const na = Math.PI / 2 + Math.sin(ph) * 0.28 + Math.sin(ph * 3) * 0.05;
    const ndx = Math.cos(na), ndy = Math.sin(na), npx = -ndy, npy = ndx;
    S.cyl(0, 0, -4.5, 2.2, 26.5, 26.5, gold, (x, y, z) => {
      const d = Math.hypot(x, y);
      const ang = Math.atan2(y, x);
      if (z < 1.9) {
        return Math.sin(ang * 24) > 0.2 ? gold : goldDk;
      }
      if (d > 23.0) {
        if (d > 25.4) return goldDk;
        return Math.sin(ang * 24) > 0.25 ? goldHi : gold;
      }
      if (d > 21.8) return goldDk;
      if (d > 19.3) {
        // 北の赤い三角七宝マーク & 方位丸玉
        if (y > 19.3 && Math.abs(x) < (22.8 - y) * 0.9) return redEnamel;
        if (Math.hypot(x - 20.8, y) < 1.7 || Math.hypot(x, y + 20.8) < 1.7 || Math.hypot(x + 20.8, y) < 1.7) return goldHi;
        if (Math.abs(Math.sin(ang * 2)) < 0.08) return gold;
        if (Math.abs(Math.sin(ang * 8)) < 0.12) return navy1;
        return enamelW;
      }
      if (d > 18.2) return gold;
      // 八芒星4本の大星（N, E, S, W）＋4本の斜め小星（NE, SE, SW, NW）を正確に判定
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 2 + i * Math.PI / 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = x * ca + y * sa, v = -x * sa + y * ca;
        if (u >= 0 && u <= 18.2 && Math.abs(v) <= (1 - u / 18.2) * 4.9) {
          return v < 0 ? enamelW : enamelN;
        }
      }
      for (let i = 0; i < 4; i++) {
        const a = Math.PI / 4 + i * Math.PI / 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        const u = x * ca + y * sa, v = -x * sa + y * ca;
        if (u >= 0 && u <= 14.5 && Math.abs(v) <= (1 - u / 14.5) * 3.8) {
          return v < 0 ? goldHi : gold;
        }
      }
      // 深い紺色の七宝盤面＋流れる斜め艶
      if (Math.abs(d - 14.0) < 0.55) return gold;
      const diag = x * 0.72 + y * 0.65;
      const gloss = Math.exp(-Math.pow((diag - sweep) / 3.8, 2));
      if (gloss > 0.65) return navy3;
      if (gloss > 0.28 || d < 8) return navy2;
      return d > 15 ? navy0 : navy1;
    });

    // 中央の立体金の羅針盤針（左右にわずかに振れる）
    S.grp(() => {
      S.vpr(2.2, 4.0, [[0, 0], [ndx * 16.5, ndy * 16.5], [npx * 2.8, npy * 2.8]], redEnamel);
      S.vpr(2.2, 4.0, [[0, 0], [-npx * 2.8, -npy * 2.8], [ndx * 16.5, ndy * 16.5]], goldHi);
      S.vpr(2.2, 4.0, [[0, 0], [-ndx * 14.5, -ndy * 14.5], [-npx * 2.6, -npy * 2.6]], gold);
      S.vpr(2.2, 4.0, [[0, 0], [npx * 2.6, npy * 2.6], [-ndx * 14.5, -ndy * 14.5]], goldDk);
    }, true);

    // 中央ドーム金鋲ピン
    S.ell(0, 0, 4.4, 3.2, 3.2, 2.2, gold, (x, y, z) => z > 5.6 ? goldHi : gold);

    // 八芒星の先端が順番にきらめく
    const active = Math.floor(t / 6) % 8;
    const sub = t % 6;
    const sr = [0, 2, 3, 2, 1, 0][sub];
    if (sr > 0) {
      const a = Math.PI / 2 + active * Math.PI / 4;
      const dist = active % 2 === 0 ? 18.2 : 14.5;
      S.star([Math.cos(a) * dist, Math.sin(a) * dist, 4.4], sr, GOLDGLOW);
    }
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6)) { c = lin[j]; break; }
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
return enamel_badge_compass_rose_iso;
},
function(){
const harbor_net_mending_loft_iso = (() => {
  // 漁網が干された港の赤い網小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [30, 18, 36], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f1521");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) {
      let ax = 0, az = 0, r = 0;
      for (const p of pts) { ax += p[0]; az += p[1]; }
      ax /= pts.length; az /= pts.length;
      for (const p of pts) r = Math.max(r, Math.hypot(p[0] - ax, p[1] - az));
      add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c: [ax, (y0 + y1) / 2, az], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  const redWall = ramp("#b03230", 0.5), redDark = ramp("#7d2124", 0.5), trim = ramp("#dce3f0", 0.34);
  const slate = ramp("#384461", 0.52), slateDk = ramp("#242c42", 0.5);
  const wood = ramp("#784f34", 0.5), woodHi = ramp("#a3704b", 0.4), woodDk = ramp("#4a2f20", 0.5);
  const lamp = flat("#f5c24a"), lampHi = flat("#ffea98");
  const netMat = ramp("#2a8762", 0.46), netHi = flat("#73d99f"), netDk = flat("#144233");
  const cork = ramp("#eb8d3b", 0.4), rope = ramp("#d9bc86", 0.38), flagRed = flat("#ea5648");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;

    // 桟橋デッキと木杭（土台）
    S.grp(() => {
      S.box(2, 1, 5.2, 19.5, 13.5, 1.4, wood, (x, y, z) => (z > 6.2 && Math.round(x + 30) % 3 === 0) ? woodDk : wood);
      for (const px0 of [-14, -4, 6, 16]) {
        for (const py0 of [-9, 10]) {
          S.cyl(px0, py0, -1.5, 4.4, 1.6, 1.6, woodDk);
        }
      }
    }, true);

    // 赤い木造2階建ての港小屋（左側：x∈[-14, 4], y∈[-9, 10]）
    const housePat = (x, y, z) => {
      // 白いコーナー柱・1〜2階の横帯トリム
      if (Math.abs(x + 5) > 7.6 && Math.abs(y - 0.5) > 8.1) return trim;
      if (z > 18.6 && z < 20.6) return trim;
      // 左手前面（y = +10）の扉と灯り窓
      if (y > 9.4) {
        if (x > -11.5 && x < -4.5 && z > 6.6 && z < 16.5) {
          if (x < -10.5 || x > -5.5 || z > 15.5) return trim;
          return Math.abs(x + 8) < 0.5 ? woodDk : wood;
        }
        if (x > -3 && x < 2.2 && z > 10.5 && z < 16) {
          if (x < -2.2 || x > 1.4 || z < 11.3 || z > 15.2) return trim;
          return (Math.abs(x + 0.4) < 0.45 || Math.abs(z - 13.3) < 0.45) ? trim : (x < -0.5 ? lampHi : lamp);
        }
        // 2階積み出し灯り窓
        if (x > -8.5 && x < -1.5 && z > 22.8 && z < 30.2) {
          if (x < -7.5 || x > -2.5 || z < 23.6 || z > 29.4) return trim;
          return (Math.abs(x + 5) < 0.45 || Math.abs(z - 26.5) < 0.45) ? trim : (z > 26.5 ? lampHi : lamp);
        }
      }
      // 右手前面（x = +4）の小さな丸/四角窓
      if (x > 3.5 && y > -2 && y < 3 && z > 22 && z < 26.5) return lamp;
      // 板壁の縦溝
      if (Math.round((x + y) * 0.9 + 50) % 3 === 0) return redDark;
      return redWall;
    };
    S.grp(() => {
      S.box(-5, 0.5, 19.6, 9.2, 9.8, 13.0, redWall, housePat);
      // 切妻三角壁
      S.ypr(-9.3, 10.3, [[-14.2, 32.2], [-5, 42.5], [4.2, 32.2]], redWall, (x, y, z) => {
        if (Math.round(x + 30) % 3 === 0) return redDark;
        return redWall;
      });
    }, true);

    // 暗いスレート切妻屋根＋白い破風板
    S.grp(() => {
      const roofPat = (x, y, z) => (Math.round(z * 1.1) % 3 === 0) ? slateDk : slate;
      S.ypr(-10.8, 11.8, [[-16.2, 31.0], [-5, 44.2], [-5, 41.2], [-14.0, 29.5]], slate, roofPat);
      S.ypr(-10.8, 11.8, [[-5, 44.2], [6.2, 31.0], [4.0, 29.5], [-5, 41.2]], slate, roofPat);
      // 屋根の旗竿と赤い風向旗
      S.cyl(0.5, -5.5, 39.5, 47.0, 0.55, 0.55, woodHi);
      const fl = Math.sin(ph * 2) * 1.2;
      S.box(2.8, -5.5 + fl * 0.4, 45.6, 2.2, 0.45, 1.1, flagRed);
    }, true);

    // 小屋の軒先の滑車と巻きロープ
    S.cyl(-12.2, 7.2, 6.6, 9.8, 2.2, 2.2, rope);

    // 右側の漁網干し木枠（x: 4..20, y: 4.5）
    S.grp(() => {
      S.box(11.8, 4.5, 26.8, 8.2, 1.0, 1.0, woodHi);
      S.box(19.0, 4.5, 16.8, 1.0, 1.0, 10.6, wood);
    }, true);

    // 海風に吹かれて大きくふわりと揺れ動く緑の漁網！
    S.grp(() => {
      const billow = Math.sin(ph) * 3.8 + 1.8;
      // 波打つ薄いメッシュ板を3D空間で5段構成し、下ほど大きくふわりと膨らませる
      for (let i = 0; i < 5; i++) {
        const k = (i + 0.5) / 5;
        const zMid = 25.0 - i * 3.8;
        const yOff = 4.6 + Math.sin(ph - k * 2.1) * (1.2 + k * 4.5) + k * billow * 0.45;
        const netPat = (x, y, z) => {
          const u = Math.round(x * 1.1 + z * 1.0 + 40) % 3;
          const v = Math.round(x * 1.1 - z * 1.0 + 40) % 3;
          if (i === 0 && z > 25.8) return rope;
          if (u === 0 && v === 0) return netHi;
          if (u === 0 || v === 0) return netMat;
          return (i % 2 === 0 && u === 1) ? netDk : netMat;
        };
        S.box(11.5, yOff, zMid, 6.8 - k * 0.6, 1.1, 2.2, netMat, netPat);
      }
      // 上の横ロープのオレンジ色の浮きコルク4個
      for (const fx of [6.5, 10.0, 13.5, 16.8]) {
        S.ell(fx, 4.8 + Math.sin(ph + fx * 0.4) * 0.3, 26.8, 1.3, 1.3, 1.2, cork);
      }
    }, true);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
return harbor_net_mending_loft_iso;
},
function(){
const domino_bridge_cascade_iso = (() => {
  // アーチ橋を渡る虹色ドミノ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 20, 44], L = [255, 250, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#211624"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const stone = ramp("#7d839e", 0.5), wood = ramp("#9e5c30", 0.52), woodHi = ramp("#dc9b5c", 0.35), woodDk = ramp("#5e341d", 0.52);
  const RB = [
    [ramp("#e0384b", 0.48), hx("#ff858c")],
    [ramp("#f07622", 0.48), hx("#ffba6b")],
    [ramp("#f2c422", 0.45), hx("#fff085")],
    [ramp("#36b554", 0.48), hx("#8af09a")],
    [ramp("#1da4cf", 0.48), hx("#82e4ff")],
    [ramp("#385ee0", 0.48), hx("#8cb0ff")],
    [ramp("#8b42de", 0.48), hx("#cb94ff")]
  ];
  const whiteMat = flat("#ffffff");

  function deckZ(x) {
    const u = x / 22;
    return 11.5 - u * u * 7.8; // 中央が高く両端が下がる美しいアーチ曲線
  }
  function easeOutCubic(u) {
    const v = 1 - Math.max(0, Math.min(1, u));
    return 1 - v * v * v;
  }

  function build(t) {
    // 両端の石台橋脚（x軸方向にアーチが渡る）
    S.grp(() => {
      S.box(-22.5, 0, -2.5, 4.5, 9.5, 6.2, stone);
      S.box(22.5, 0, -2.5, 4.5, 9.5, 6.2, stone);
    }, true);

    // 木製アーチ橋のデッキと側面の桁・擬宝珠ポスト
    S.grp(() => {
      for (let i = -8; i <= 8; i++) {
        const x = i * 2.5;
        const zTop = deckZ(x);
        const thick = Math.abs(i) >= 6 ? 3.8 : 2.1;
        S.box(x, 0, zTop - thick * 0.5, 1.45, 8.8, thick * 0.5, wood, (px0, py0, pz0) => {
          if (pz0 > zTop - 0.5 && Math.round(px0 + 40) % 3 === 0) return woodDk;
          if (pz0 > zTop - 0.5) return woodHi;
          return wood;
        });
        // 側面の小さな縦格子支柱
        if (Math.abs(i) % 3 === 0 && Math.abs(i) <= 6) {
          S.box(x, 8.0, zTop - thick - 1.4, 0.85, 0.85, 1.6, woodDk);
        }
      }
      // 四隅の小さな擬宝珠ポスト
      for (const sx of [-20.5, 20.5]) {
        const z0 = deckZ(sx);
        for (const sy of [-7.8, 7.8]) {
          S.box(sx, sy, z0 + 2.4, 1.1, 1.1, 2.5, wood);
          S.ell(sx, sy, z0 + 5.6, 1.2, 1.2, 1.1, woodHi);
        }
      }
    }, true);

    // アーチ橋の上へ連なる7枚の虹色3Dドミノ牌
    for (let i = 0; i < 7; i++) {
      const dx = -16.8 + i * 5.6;
      const bz = deckZ(dx);
      const slope = -(-2 * dx / (22 * 22) * 7.8);
      const fallStart = i * 3.1;
      const riseStart = 30 + i * 1.9;
      let tilt = 0, glow = 0;
      if (t >= fallStart && t < riseStart) {
        const k = (t - fallStart) / 6.0;
        tilt = easeOutCubic(k) * 0.96;
        if (k < 1.2) glow = 1 - Math.abs(k - 0.5) / 0.7;
      } else if (t >= riseStart) {
        const k = (t - riseStart) / 5.0;
        tilt = (1 - easeOutCubic(k)) * 0.96;
      }
      if (i === 6 && tilt > 0.85) tilt = 1.05;

      const mat = RB[i][0];
      S.rot(Ry(slope * 0.45 + tilt), [dx, 0, bz]);
      const domPat = (x, y, z) => {
        if (glow > 0.4 && z > bz + 12.2) return whiteMat;
        // 牌の正面に白い仕切り線とピップの目
        if (Math.abs(x - dx) < 1.5 && Math.abs(y) < 1.4 && Math.abs(z - (bz + 7.2)) < 0.7) return whiteMat;
        if (y > 4.2 && Math.abs(x - dx) < 0.8) {
          if (Math.abs(z - (bz + 10.6)) < 1.0 || Math.abs(z - (bz + 3.8)) < 1.0) return whiteMat;
        }
        return mat;
      };
      S.box(dx, 0, bz + 7.2, 1.5, 5.2, 7.2, mat, domPat);
      if (glow > 0.22) S.star([dx, 0, bz + 16.5], glow > 0.55 ? 2 : 1, RB[i][1]);
      S.end();
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.9 : 6)) { c = lin[j]; break; }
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
return domino_bridge_cascade_iso;
},
function(){
const optical_fiber_bend_lab_iso = (() => {
  // 曲がった管を光が進む全反射実験　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 22, 42], L = [245, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#161524"), WHITE = hx("#ffffff");
  const R_GLOW = hx("#ff8594"), R_CORE = hx("#ff3b58"), R_HOT = hx("#ffe0e3");

  let prims = [], beams = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const metal = ramp("#525d7d", 0.52), metalHi = ramp("#8994b8", 0.4), basePlate = ramp("#3b425c", 0.5);
  const acrylic = ramp("#7eb1d9", 0.45), acrylicHi = flat("#e8f8ff"), acrylicRim = flat("#a8d6f5");
  const redLit = flat("#ff3b58"), redHot = flat("#ffe0e3"), redDim = flat("#8a142c");

  // 管内壁をジグザグ全反射する折れ線経路（左→右、x-z平面の3Dアーチ内）
  const bouncePts = [
    [-19.5, 0, 9.5],
    [-22.2, 0, 20.5],
    [-11.8, 0, 19.2],
    [-10.2, 0, 32.0],
    [0.0, 0, 24.5],
    [10.2, 0, 32.0],
    [11.8, 0, 19.2],
    [22.2, 0, 20.5],
    [19.5, 0, 9.5]
  ];
  const segLens = [];
  let totalLen = 0;
  for (let i = 0; i < bouncePts.length - 1; i++) {
    const a = bouncePts[i], b = bouncePts[i + 1];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    segLens.push(L); totalLen += L;
  }
  function samplePath(s) {
    let rem = s;
    for (let i = 0; i < segLens.length; i++) {
      if (rem <= segLens[i] || i === segLens.length - 1) {
        const k = Math.max(0, Math.min(1, rem / segLens[i]));
        return [
          bouncePts[i][0] + (bouncePts[i + 1][0] - bouncePts[i][0]) * k,
          0,
          bouncePts[i][2] + (bouncePts[i + 1][2] - bouncePts[i][2]) * k
        ];
      }
      rem -= segLens[i];
    }
    return bouncePts[0];
  }

  function build(t) {
    const prog = (t / N) * (totalLen + 18);

    // 実験台の金属スレートプレート
    S.box(0, 0, 1.8, 25, 11, 2.0, basePlate);

    // 左の発光レーザー光源ボックス＆右の受光センサーボックス
    S.grp(() => {
      S.box(-19.5, 0, 6.8, 5.4, 6.2, 3.4, metal, (x, y, z) => {
        if (y > 5.8 && Math.abs(x + 19.5) < 1.8 && Math.abs(z - 6.8) < 1.4) return redLit;
        if (y > 5.8 && Math.abs(x + 19.5) > 2.2 && z > 6 && z < 8) return metalHi;
        return metal;
      });
      S.box(19.5, 0, 6.8, 5.4, 6.2, 3.4, metal, (x, y, z) => {
        if (y > 5.8 && Math.abs(x - 19.5) < 2.2 && Math.abs(z - 6.8) < 1.2) {
          return prog > totalLen - 6 ? redLit : redDim;
        }
        return metal;
      });
    }, true);

    // 大きく弧を描く透明アクリル管（3Dアーチ。y=0平面に沿う太いガラス環）
    const R_MID = 19.2, R_THICK = 4.6;
    S.grp(() => {
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const ang = Math.PI - (i / steps) * Math.PI;
        const cx = Math.cos(ang) * R_MID;
        const cz = 10.0 + Math.sin(ang) * R_MID;
        const isClamp = (i === 5 || i === 21);
        S.ell(cx, 0, cz, R_THICK, R_THICK, R_THICK, isClamp ? metalHi : acrylic, (x, y, z) => {
          if (isClamp) return metalHi;
          const d = Math.hypot(x, z - 10.0);
          if (d > R_MID + 2.6 || d < R_MID - 2.6) return acrylicRim;
          if (z > 20 && y < 0.8 && d > R_MID + 1.0) return acrylicHi;
          return acrylic;
        });
      }
    }, true);

    // 管の中を走る常時赤い全反射ジグザグ光線
    for (let i = 0; i < bouncePts.length - 1; i++) {
      beams.push([scr(...bouncePts[i]), scr(...bouncePts[i + 1]), R_CORE, 1]);
    }
    // 駆け抜ける明るい光の粒（先頭コア＋尾を引くトレイル）
    for (let k = 0; k < 20; k++) {
      const sp = prog - k * 1.1;
      if (sp < 0 || sp > totalLen) continue;
      const p = scr(...samplePath(sp));
      if (k < 3) beams.push([p, p, WHITE, 2]);
      else if (k < 9) beams.push([p, p, R_HOT, 1]);
      else beams.push([p, p, R_GLOW, 0]);
    }
    // 反射点でのフラッシュ
    let acc = 0;
    for (let i = 1; i < bouncePts.length - 1; i++) {
      acc += segLens[i - 1];
      if (Math.abs(prog - acc) < 6) {
        S.star(bouncePts[i], Math.abs(prog - acc) < 3 ? 2 : 1, R_HOT);
      }
    }
    if (prog > totalLen - 4 && prog < totalLen + 12) {
      S.star(bouncePts[bouncePts.length - 1], 2, R_GLOW);
    }
  }

  function render(t) {
    prims = []; beams = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
    // 透き通って見える赤い全反射光線と光粒をアクリル管の前面に合成（管の外枠内に収める）
    for (const [a, b, c, w] of beams) {
      const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= steps; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / steps);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / steps);
        if (!col[y * size + x]) continue;
        put(x, y, c);
        if (w >= 1) {
          if (col[y * size + x + 1]) put(x + 1, y, c === WHITE ? R_HOT : c);
          if (col[(y + 1) * size + x]) put(x, y + 1, c === WHITE ? R_HOT : c);
        }
        if (w >= 2) {
          if (col[y * size + x - 1]) put(x - 1, y, R_HOT);
          if (col[(y - 1) * size + x]) put(x, y - 1, R_HOT);
        }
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
return optical_fiber_bend_lab_iso;
},
function(){
const lighthouse_lens_polisher_iso = (() => {
  // 水晶レンズを磨く白服の灯台技師　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [30, 26, 48], L = [255, 253, 245];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1d192b"), WHITE = hx("#ffffff"), GOLDGLOW = hx("#ffe885"), CYAN = hx("#d4f5ff");

  let prims = [], sparks = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.5));
          for (let j = 0; j <= n; j++) {
            const k = j / n;
            S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
          }
        }
      }, true);
    },
    stamp(p, rows, pal) { stamps.push([scr(p[0], p[1], p[2]), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const crys = ramp("#6bc0e8", 0.45), crysHi = flat("#fffdf0"), crysRing = flat("#c7f2ff");
  const brass = ramp("#c9942a", 0.52), brassHi = flat("#ffe885");
  const whiteUni = ramp("#e8eef8", 0.36), navy = ramp("#233766", 0.5), skin = ramp("#f5c4aa", 0.35);
  const cloth = ramp("#72c0ec", 0.4), hair = ramp("#4a3228", 0.45), shoe = ramp("#262230", 0.5);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rub = Math.sin(ph * 2);
    const clothZ = 25 + rub * 6.5;
    const blink = (t >= 38 && t <= 41);

    // 右側：大きな段々水晶フレネルレンズ＋真鍮回転台座
    S.grp(() => {
      S.cyl(10, -3, 0, 5.5, 11.8, 10.6, brass);
      S.cyl(10, -3, 5.5, 9.2, 9.2, 9.8, brassHi);
      // 段々水晶プリズム胴
      S.ell(10, -3, 25.5, 10.5, 10.5, 17.2, crys, (x, y, z) => {
        const dx = x - 10, dy = y + 3, ang = Math.atan2(dy, dx);
        // 縦の真鍮支柱フレーム
        if (Math.abs(Math.sin(ang * 2)) < 0.08) return brass;
        // 磨き布の近くがまぶしく輝く！
        if (Math.abs(z - clothZ) < 3.6 && dx < 2.5) return crysHi;
        // 中央のブルズアイ円環レンズ
        if (Math.hypot(dx + 7, dy - 7, z - 25.5) < 5.2) return Math.abs(z - clothZ) < 6 ? crysHi : crysRing;
        // 鋸歯の段々プリズム縞
        return Math.round(z) % 4 === 0 ? crysRing : crys;
      });
      // 上の真鍮冠
      S.cyl(10, -3, 41.5, 44.5, 6.2, 4.8, brass);
      S.ell(10, -3, 46.2, 1.8, 1.8, 2.0, brassHi);
    }, true);

    // 左側：白服の灯台技師（制服帽・紺ズボン・金ボタン）
    const lean = rub * 0.6;
    S.grp(() => {
      // 紺ズボンと靴
      S.cyl(-11, 5.5, 2.5, 12.5, 2.6, 2.8, navy);
      S.cyl(-7, 9.5, 2.5, 12.5, 2.6, 2.8, navy);
      S.ell(-10, 6.5, 1.8, 3.2, 2.2, 1.8, shoe);
      S.ell(-6, 10.5, 1.8, 3.2, 2.2, 1.8, shoe);
      // 白い制服ジャケット
      S.cyl(-9 + lean * 0.5, 7.5, 12.0, 26.8, 6.2, 6.8, whiteUni, (x, y, z) => {
        // 紺の肩章
        if (z > 24.5 && Math.abs(x + 9) > 3.2) return navy;
        // 金ボタン3つ
        if (x > -5.5 && y > 8 && Math.abs(z - 16) < 1.0) return brassHi;
        if (x > -5.5 && y > 8 && Math.abs(z - 20) < 1.0) return brassHi;
        if (x > -5.5 && y > 8 && Math.abs(z - 24) < 1.0) return brassHi;
        return whiteUni;
      });
      // 頭と茶髪
      S.ell(-9 + lean, 7.5, 32.5, 5.8, 5.8, 5.8, skin, (x, y, z) => (x < -11.5 && y < 7.5 && z < 34) ? hair : skin);
      // 白い制帽＋紺の帯・つば・金章
      S.cyl(-9 + lean, 7.5, 35.8, 38.2, 6.6, 6.4, navy, (x, y, z) => (z < 36.8 && x > -5 && y > 8) ? brassHi : navy);
      S.ell(-9 + lean, 7.5, 39.2, 7.6, 7.6, 2.8, whiteUni);
      S.ell(-4.8 + lean, 5.2, 35.8, 4.4, 3.2, 1.1, navy);
    }, true);

    // 顔スタンプ（つぶらな目・まばたき・ほっぺ）
    S.stamp([-3.8 + lean, 10.6, 31.8], blink ? ["---."] : ["#.#.", "p..p"], { "#": OUT, "-": OUT, "p": hx("#f58b99") });

    // 伸びる腕と柔らかな水色の磨き布
    S.chain([[-6 + lean * 0.5, 5.5, 23.0], [1.2, 2.8, clothZ]], 2.4, whiteUni);
    S.grp(() => {
      S.ell(2.0, 2.2, clothZ, 2.8, 2.6, 2.4, skin);
      S.ell(4.0, 1.2, clothZ, 3.6, 3.2, 3.2, cloth);
    }, true);

    // 磨いた水晶の段がまぶしくきらりと輝く
    const s1 = (t + 4) % 24;
    if (s1 < 9) S.star([4, -1, clothZ + 3], [0, 1, 2, 3, 2, 2, 1, 0, 0][s1], GOLDGLOW);
    const s2 = (t + 16) % 24;
    if (s2 < 8) S.star([16, -6, 32], [0, 1, 2, 2, 1, 1, 0, 0][s2], CYAN);
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
    for (const [s, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j;
        put(x, y, pal[ch]);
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
return lighthouse_lens_polisher_iso;
},
function(){
const sailor_peacoat_double_iso = (() => {
  // 金ボタン二列の紺色ピーコート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [14, 14, 30], L = [235, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.2), mix(b, L, 0.44)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#10101e"), WHITE = hx("#ffffff"), GOLDGLOW = hx("#fff09c");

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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const navy = ramp("#293f75", 0.5), navyHi = ramp("#3b5a9e", 0.36), navyDk = ramp("#131d3d", 0.5);
  const lining = flat("#242236"), shirt = ramp("#eef2fa", 0.3);
  const gold = ramp("#d9a22e", 0.5), goldHi = flat("#fff8cf");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.04;
    const sheenY = -18 + (t / N) * 36;
    const baseM = Rz(-0.26 + sway);
    S.rot(baseM, [0, 0, 8]);

    // 胴体（厚手の濃紺ウール。裾が少し広がり肩幅は凛々しく広い）
    const bodyPat = (x, y, z) => {
      // 首元の裏地と白いシャツのV覗き
      if (x > 3 && z > 20 && Math.abs(y) < (z - 19) * 0.72) {
        return Math.abs(y) < (z - 22.5) * 0.65 ? shirt : lining;
      }
      // 前合わせの縦線とポケットスリット
      if (x > 6.5 && Math.abs(y) < 0.7 && z < 16) return navyDk;
      if (x > 4.5 && Math.abs(Math.abs(y) - 9.2) < 0.9 && z > -2 && z < 7) return navyDk;
      // ゆっくり流れるウール光沢の斜め帯
      if (Math.abs(y - sheenY) < 3.4) return navyHi;
      // 繊細な織り目
      if ((Math.round(x + 30) + Math.round(y + 30) + Math.round(z + 30)) % 5 === 0) return navyDk;
      return navy;
    };
    S.grp(() => {
      // 身頃（前後・上下が綺麗に揃う台形風シルエット）
      S.box(0, 0, -4.0, 7.6, 12.6, 9.8, navy, bodyPat);
      S.box(0, 0, 14.2, 7.6, 13.0, 10.6, navy, bodyPat);
      // 立ち襟（後ろ首元を包む凛々しいカラー）
      S.box(-2.8, 0, 26.8, 4.4, 8.6, 3.0, navyHi);
      S.ell(0, 0, 24.4, 6.2, 8.2, 2.0, lining);
    }, true);

    // 大きく凛々しいピークドラペル（左右の尖り襟）
    S.grp(() => {
      S.rot(mul(baseM, Rx(0.28)), [5, 7, 22]);
      S.box(8.0, 6.8, 20.5, 1.3, 4.6, 6.2, navyHi);
      S.rot(mul(baseM, Rx(-0.28)), [5, -7, 22]);
      S.box(8.0, -6.8, 20.5, 1.3, 4.6, 6.2, navyHi);
      S.rot(baseM, [0, 0, 8]);
    }, true);

    // 左右の厚手ウール袖（肩から少し外に垂れる）＋カフスと金飾りボタン
    S.grp(() => {
      S.rot(mul(baseM, Rx(-0.22)), [0, -13.5, 22]);
      S.cyl(0, -15.8, -3.5, 22.8, 4.6, 5.2, navy, (x, y, z) => z < 0.2 ? navyHi : navy);
      S.ell(0, -15.8, 22.8, 5.2, 5.2, 3.8, navyHi);
      S.ell(4.5, -17.5, -0.5, 1.4, 1.4, 1.4, gold);
      S.rot(mul(baseM, Rx(0.22)), [0, 13.5, 22]);
      S.cyl(0, 15.8, -3.5, 22.8, 4.6, 5.2, navy, (x, y, z) => z < 0.2 ? navyHi : navy);
      S.ell(0, 15.8, 22.8, 5.2, 5.2, 3.8, navyHi);
      S.ell(4.5, 17.5, -0.5, 1.4, 1.4, 1.4, gold);
      S.rot(baseM, [0, 0, 8]);
    }, true);

    // 二列に並ぶ黄金の錨ボタン（胸板の前面にピシッと一直線で2列×4段＝8個！）
    const active = Math.floor((t / N) * 8) % 8;
    const btnZs = [12.0, 5.0, -2.0, -9.0];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        const idx = r * 2 + c;
        const by = c === 0 ? 4.4 : -4.4;
        const bz = btnZs[r];
        const bx = 8.4;
        const isLit = (idx === active);
        S.ell(bx, by, bz, 1.4, 2.0, 2.0, isLit ? goldHi : gold);
        if (isLit && t % 6 < 5) S.star([bx + 2.0, by, bz + 1.5], [1, 2, 3, 2, 1][t % 6], GOLDGLOW);
      }
    }
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
return sailor_peacoat_double_iso;
},
function(){
const spanish_bandurria_lute_iso = (() => {
  // 十二弦の洋梨型バンドゥリア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 40, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 18, 28], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#21141c"), WHITE = hx("#ffffff"), GOLDGLOW = hx("#f5cf5b");
  const STR0 = hx("#cfd6e6"), STR1 = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    line(p, q, c) { lines.push([scr(...p), scr(...q), c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const spruce = ramp("#e09943", 0.45), spruceLine = ramp("#b56c2c", 0.45);
  const rose = ramp("#5c281c", 0.55), ebony = ramp("#2e1819", 0.52);
  const hole = flat("#14080a"), bind = flat("#fff2cc");
  const rs1 = flat("#d93d38"), rs2 = flat("#f5ca4a"), rs3 = flat("#2aa89b");
  const gold = ramp("#f5cf5b", 0.42), goldHi = flat("#fff5b8");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const vib = Math.sin(ph * 6);
    // アイソメ空間でカメラ(+1,+1,+1)へ表板(+Z)を向け、左下胴体から右上ネックへ伸びる洋梨型バンドゥリア
    const tilt = mul(Rz(-0.785), mul(Rx(-0.72), Rz(2.59)));
    S.rot(tilt, [0, 0, 0]);

    // 1) ふっくらした洋梨・涙型の木胴（側板ローズウッド＋表板スプルース）
    const bodyPat = (x, y, z) => {
      if (z < 1.9) return rose; // 深い木胴サイド
      const rEdge = Math.hypot(x, y + 8);
      // 宝石モザイクのロゼッタ円環と深い円孔
      const dHole = Math.hypot(x, y + 2);
      if (dHole < 4.5) return hole;
      if (dHole < 5.3) return bind;
      if (dHole < 7.2) {
        const seg = Math.floor(((Math.atan2(y + 2, x) + Math.PI) / (Math.PI * 2)) * 12);
        return seg % 3 === 0 ? rs1 : seg % 3 === 1 ? rs2 : rs3;
      }
      if (rEdge > 14.5 && y < -8) return bind;
      return Math.round(x * 1.4 + 30) % 4 === 0 ? spruceLine : spruce;
    };
    S.grp(() => {
      // ふくよかな下腹（丸みのある涙型下部）
      S.cyl(0, -10.0, -4.5, 2.5, 16.0, 16.0, rose, bodyPat);
      // 胴の上部へとすぼまる丸み
      S.ell(0, 1.0, -1.0, 11.2, 13.5, 3.6, rose, bodyPat);
    }, true);

    // 装飾ブリッジ＆弦止め
    S.box(0, -15.5, 3.0, 6.8, 1.4, 0.9, ebony, (x, y, z) => z > 3.5 ? bind : ebony);

    // 2) 短い黒檀ネック＋真鍮フレット
    S.box(0, 15.5, 2.2, 3.5, 11.5, 1.3, ebony, (x, y, z) => {
      if (z > 3.1 && y > 8 && y < 26 && Math.round(y) % 3 === 0) return gold;
      return ebony;
    });

    // 3) 広めのヘッドストック＋両側6本ずつ＝12本の真鍮糸巻き
    S.grp(() => {
      S.box(0, 31.0, 1.8, 5.2, 6.2, 1.5, rose, (x, y, z) => Math.abs(x) > 4.2 ? spruce : rose);
      for (let i = 0; i < 6; i++) {
        const py = 26.2 + i * 1.9;
        for (const sx of [-1, 1]) {
          S.ell(sx * 6.8, py, 2.0, 1.3, 0.85, 0.85, i % 2 === 0 ? goldHi : gold);
        }
      }
    }, true);

    // 4) 十二本の繊細な複弦（円孔の周りで一斉にきらりと震える！）
    for (let c = 0; c < 4; c++) {
      const x0 = -3.0 + c * 2.0;
      const x1 = -2.1 + c * 1.4;
      const dx = ((t + c) % 2 === 0 ? 1 : -1) * (Math.abs(vib) > 0.35 ? 0.6 : 0);
      const colS = Math.sin(ph * 4 - c * 0.6) > 0.4 ? STR1 : STR0;
      S.line([x0, -15.5, 4.0], [(x0 + x1) * 0.5 + dx, -2.0, 4.1], colS);
      S.line([(x0 + x1) * 0.5 + dx, -2.0, 4.1], [x1, 26.5, 3.8], colS);
    }

    // 音のきらめき（円孔脇・ヘッド脇）
    const s1 = (t + 4) % 24;
    if (s1 < 8) S.star([-10, -2, 4.5], [0, 1, 2, 3, 2, 1, 0, 0][s1], GOLDGLOW);
    const s2 = (t + 16) % 24;
    if (s2 < 8) S.star([8, 30, 3.8], [0, 1, 2, 2, 1, 0, 0, 0][s2], WHITE);
    S.end();
  }

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
    for (const [a, b, c] of lines) {
      const steps = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= steps; k++) {
        put(Math.round(a[0] + (b[0] - a[0]) * k / steps), Math.round(a[1] + (b[1] - a[1]) * k / steps), c);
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
return spanish_bandurria_lute_iso;
},
function(){
const patagonian_mara_rest_iso = (() => {
  // 長い耳と脚の草原のマーラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 34], L = [255, 245, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231720"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal) { stamps.push([scr(p[0], p[1], p[2]), rows, pal]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const fur = ramp("#96623d", 0.5), furHi = ramp("#bd8557", 0.35), rumpDk = ramp("#3a231a", 0.5);
  const whiteFur = ramp("#eceef5", 0.32), earIn = ramp("#e09992", 0.38);
  const nose = flat("#231720"), grass = ramp("#639c44", 0.45);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const breath = Math.sin(ph) * 0.7;
    const earL = -0.22 + Math.pow(Math.max(0, Math.sin(ph)), 2) * 0.35;
    const earR = 0.08 + Math.pow(Math.max(0, Math.sin(ph + Math.PI)), 2) * 0.32;
    const blink = (t >= 34 && t <= 36);
    const noseTw = (t >= 18 && t <= 21) ? 0.6 : 0;

    // マーラの体（右手前 +X 向きで愛らしくくつろぐ）
    S.grp(() => {
      // 胴体（濃いお尻帯と白いお腹＆お尻）
      S.ell(-5.5, 0, 12.2 + breath * 0.4, 15.2, 9.6, 10.6, fur, (x, y, z) => {
        if (x < -14 && z < 13) return whiteFur;
        if (x < -11 && z > 8 && z < 15.5) return rumpDk;
        if (z < 8.5) return whiteFur;
        return fur;
      });
      // 白いちょぼ尾
      S.ell(-20.2, 0, 10.2 + breath * 0.4, 2.6, 2.5, 2.2, whiteFur);
      // 首と白い胸
      S.ell(6.5, 0, 17.5 + breath * 0.3, 7.6, 7.0, 9.2, fur, (x, y, z) => (x > 9 && z < 18) ? whiteFur : fur);
      // 鹿とウサギを合わせた愛らしい頭部
      S.ell(11.5, 0, 25.0 + breath * 0.3, 8.2, 6.2, 6.4, furHi, (x, y, z) => z < 21.5 ? whiteFur : furHi);
      // 長めのマズルと鼻先
      S.ell(19.0, 0, 23.0 + breath * 0.3 + noseTw * 0.5, 5.2, 4.0, 3.8, fur, (x, y, z) => z < 21 ? whiteFur : fur);
      S.ell(23.2, 0, 24.4 + breath * 0.3 + noseTw, 1.5, 1.6, 1.3, nose);
    }, true);

    // 折りたたんだ長い後ろ脚（左右）
    S.grp(() => {
      S.ell(-9.5, 8.5, 7.8, 8.6, 4.0, 5.8, furHi);
      S.cyl(-11.0, 9.5, 2.5, 5.2, 3.2, 2.8, fur);
      S.ell(-1.0, 9.5, 2.5, 7.2, 3.0, 2.2, fur);
      S.ell(-9.5, -8.5, 7.8, 8.6, 4.0, 5.8, fur);
    }, true);

    // すらっと長い前脚（左右）
    S.grp(() => {
      S.cyl(6.2, 6.2, 1.5, 15.8, 2.4, 3.1, furHi);
      S.ell(8.2, 6.2, 1.6, 3.2, 2.5, 1.8, fur);
      S.cyl(6.2, -6.2, 1.5, 15.8, 2.4, 3.1, fur);
      S.ell(8.2, -6.2, 1.6, 3.2, 2.5, 1.8, fur);
    }, true);

    // ぴんと立って交互に揺れる長い耳（左・右）
    S.rot(Ry(earL), [7.5, 4.2, 28.5]);
    S.ell(7.5, 4.2, 36.8, 2.6, 3.6, 9.8, furHi, (x, y, z) => (x > 8.2 && z > 31 && z < 43) ? earIn : furHi);
    S.end();
    S.rot(Ry(earR), [7.5, -4.2, 28.5]);
    S.ell(7.5, -4.2, 36.8, 2.6, 3.6, 9.8, fur, (x, y, z) => (x > 8.2 && z > 31 && z < 43) ? earIn : fur);
    S.end();

    // つぶらな瞳スタンプ
    S.stamp([14.2, 6.2, 26.2 + breath * 0.3], blink ? ["---"] : ["#W", "##"], { "#": OUT, "-": OUT, "W": WHITE });

    // 足元の小さな草原の芽
    const sw = Math.sin(ph) * 0.6;
    S.ell(16, 8, 2.2, 1.4, 1.4, 2.8, grass);
    S.ell(18 + sw, 6, 3.0, 1.2, 1.2, 3.6, grass);
    S.ell(-16, 12, 2.0, 1.4, 1.4, 2.8, grass);
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
    for (const [s, rows, pal] of stamps) {
      const w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        put(s[0] - (w >> 1) + k, s[1] - (h >> 1) + j, pal[ch]);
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
return patagonian_mara_rest_iso;
},
function(){
const wax_crayons_melting_tin_iso = (() => {
  // 再生クレヨンの星型シリコン型　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.83;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [28, 28, 44], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f1a29"), WHITE = hx("#ffffff");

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
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      let ax = 0, ay = 0, r = 0;
      for (const p of pts) { ax += p[0]; ay += p[1]; }
      ax /= pts.length; ay /= pts.length;
      for (const p of pts) r = Math.max(r, Math.hypot(p[0] - ax, p[1] - ay));
      add(0, { pl: polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [ax, ay, (z0 + z1) / 2], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
    },
    // 凸の5つのひし形翼で3Dの5角星プリズムを正確に構成
    star3D(cx, cy, z0, z1, rOut, rIn, mat, pat) {
      S.grp(() => {
        for (let i = 0; i < 5; i++) {
          const a0 = i * Math.PI * 2 / 5 - Math.PI / 2;
          const al = a0 - Math.PI / 5, ar = a0 + Math.PI / 5;
          S.vpr(z0, z1, [
            [cx, cy],
            [cx + Math.cos(al) * rIn, cy + Math.sin(al) * rIn],
            [cx + Math.cos(a0) * rOut, cy + Math.sin(a0) * rOut],
            [cx + Math.cos(ar) * rIn, cy + Math.sin(ar) * rIn]
          ], mat, pat);
        }
      }, true);
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const sil = ramp("#8b92a8", 0.5), cav = flat("#232736");
  const RB = [
    ramp("#e63950", 0.44), ramp("#f78328", 0.44), ramp("#ffd93b", 0.36),
    ramp("#38c768", 0.44), ramp("#2ca6e8", 0.44), ramp("#8f4ee6", 0.44)
  ];
  const RB_HI = [hx("#ff8a98"), hx("#ffc080"), hx("#fff49c"), hx("#94f2b0"), hx("#91e0ff"), hx("#cfa8ff")];
  const whiteMat = flat("#ffffff");

  function inStar(dx, dy, rOut, rIn) {
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    const sector = Math.PI / 5;
    const u = Math.abs((((ang % (2 * sector)) + 2 * sector) % (2 * sector)) - sector) / sector;
    const lim = rOut + (rIn - rOut) * u;
    return Math.hypot(dx, dy) <= lim;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lift = (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(ph - 0.8))) * 15.0;
    const glowIdx = Math.floor(t / 4) % 6;

    const slots = [
      [-9.8, -9.8, 0],
      [-9.8, 9.8, 2],
      [9.8, -9.8, 4],
      [9.8, 9.8, 1] // 手前の星（ぽんと浮いて七色に輝く）
    ];

    // 灰色のシリコン型プレート（上面に4つの星型くぼみ穴！）
    const trayPat = (x, y, z) => {
      if (z > 6.8) {
        for (const [sx, sy] of slots) {
          if (inStar(x - sx, y - sy, 8.6, 4.1)) return cav;
        }
      }
      return sil;
    };
    S.box(0, 0, 3.6, 20.5, 20.5, 3.6, sil, trayPat);

    const marblePat = (sx, sy, seed, lifted) => (x, y, z) => {
      const swirl = (x - sx) * 0.28 + (y - sy) * 0.34 + Math.sin((x - sx) * 0.24 + seed) * 1.1;
      const idx = ((Math.floor((swirl + 20) / 3.2) + seed) % 6 + 6) % 6;
      if (lifted && idx === glowIdx && z > 10) return whiteMat;
      return RB[idx];
    };

    // 型に収まった3個の虹色マーブル星形クレヨン
    for (let i = 0; i < 3; i++) {
      const [sx, sy, seed] = slots[i];
      S.star3D(sx, sy, 6.2, 10.6, 7.2, 3.4, RB[seed], marblePat(sx, sy, seed, false));
    }

    // ぽんと浮いて七色に輝く中央手前の星形クレヨン！
    const [fx, fy] = slots[3];
    const spin = Math.sin(ph) * 0.22;
    S.rot(Rz(spin), [fx, fy, 8], [0, 0, lift]);
    S.star3D(fx, fy, 6.8, 12.2, 8.2, 3.9, RB[1], marblePat(fx, fy, 3, lift > 3));
    S.end();

    // 浮かぶ星のまわりの七色きらめき
    if (lift > 2.5) {
      const r1 = [0, 1, 2, 3, 2, 1, 0, 1, 2, 1, 0, 0][t % 12];
      if (r1 > 0) S.spark([fx - 9, fy + 2, 13 + lift], r1, RB_HI[glowIdx]);
      const r2 = [0, 1, 2, 2, 1, 0, 0, 1, 2, 1, 0, 0][(t + 6) % 12];
      if (r2 > 0) S.spark([fx + 9, fy - 2, 11 + lift], r2, RB_HI[(glowIdx + 3) % 6]);
    }
    const rt = [0, 1, 2, 2, 1, 1, 0, 0, 0][(t + 3) % 24] || 0;
    if (rt > 0) S.spark([0, -14, 15], rt, RB_HI[(glowIdx + 1) % 6]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
return wax_crayons_melting_tin_iso;
},
function(){
const geothermal_sulfur_vent_iso = (() => {
  // 黄色い硫黄が結晶する噴気岩　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 28, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c1924"), WHITE = hx("#ffffff"), SULF_GLOW = hx("#ffffa6");
  const MIST = hx("#f7fbff"), MIST_L = hx("#9eb0c9"), MIST_SH = hx("#d4e1f0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot) {
      const p = pivot;
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(x, y, r) { mist.push([x, y, r]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.52 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const rock = ramp("#4f5469", 0.56), rockHi = ramp("#6c728a", 0.42), rockDk = flat("#232530");
  const sulfur = ramp("#edd11f", 0.48), sulfurHi = flat("#ffffa6");
  const ventDark = flat("#170d10"), ventHot = flat("#e69b1a");

  function crystal(bx, by, bz, ax, ay, h, r, glow) {
    S.rot(mul(Rx(ax), Ry(ay)), [bx, by, bz]);
    S.cyl(bx, by, bz, bz + h, r, 0.5, glow ? sulfurHi : sulfur);
    S.end();
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);

    // 噴気孔から真っ白な湯気がもくもくと立ち昇り続ける
    for (let i = 0; i < 9; i++) {
      const life = ((t / N) + i / 9) % 1;
      const pz = 20 + life * 26.0;
      const drift = Math.sin(life * 4.2 - ph) * (1.8 + life * 2.8) + life * 2.2;
      const rad = life < 0.72 ? Math.round(3.5 + life * 4.5) : Math.max(2, Math.round(7.0 * (1 - (life - 0.72) * 2.4)));
      const s = scr(drift, -drift * 0.25, pz);
      S.puff(s[0], s[1], rad);
    }

    // 暗い灰色の火山噴気岩（割れ目＋中央の細い噴気孔）
    const rockPat = (x, y, z) => {
      const d = Math.hypot(x, y);
      if (z > 16.5 && d < 5.2) return d < 2.8 && heat > 0.4 ? ventHot : ventDark;
      // 岩の割れ目と硫黄の縁取り
      if (z > 14.5 && d < 9.2) return sulfur;
      if (Math.abs(Math.sin(Math.atan2(y, x) * 3)) < 0.1 && z < 16) return rockDk;
      return (Math.round(x + 30) * 3 + Math.round(z + 30) * 5) % 9 === 0 ? rockHi : rock;
    };
    S.grp(() => {
      S.cyl(0, 0, -2.0, 18.0, 21.5, 11.2, rock, rockPat);
      S.ell(-11, 5, 4.5, 8.2, 7.6, 7.2, rockHi);
      S.ell(10, -4, 4.2, 8.0, 6.8, 6.8, rock);
      S.ell(3, 12, 3.8, 7.4, 5.8, 6.0, rock);
    }, true);

    // 岩の割れ目と手前斜面を大胆に彩る鮮やかな檸檬色の硫黄結晶クラスター！
    crystal(-10.5, 10.5, 7.5, 0.52, -0.45, 16.5, 4.2, heat > 0.55);
    crystal(5.5, 13.0, 6.5, 0.65, 0.3, 15.0, 4.0, false);
    crystal(13.2, 6.5, 5.5, 0.35, 0.68, 15.5, 4.2, heat > 0.4);
    crystal(-14.5, 5.5, 5.5, 0.25, -0.78, 13.5, 3.6, false);
    crystal(14.5, -3.5, 5.0, -0.25, 0.78, 14.0, 3.8, true);
    crystal(-5.5, -9.5, 12.0, -0.55, -0.35, 12.5, 3.5, heat > 0.6);
    crystal(6.5, -8.5, 12.0, -0.58, 0.35, 12.5, 3.4, false);
    crystal(0.5, 10.5, 13.0, 0.7, 0.05, 13.5, 3.6, true);

    // 結晶先端のきらめき
    const gl = t % 24;
    if (gl < 8) S.star(t < 24 ? [-10, -4, 21] : [13, 0, 16], [0, 1, 2, 2, 1, 1, 0, 0][gl], SULF_GLOW);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 2, ry = K * p.r * 1.23 + 2;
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
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 岩を先に描画し、その後に背景側へ湯気を描き足す
    const near = [-1, 1, -size, size];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 6)) { c = lin[j]; break; }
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
    // 湯気のもくもく雲（岩とぶつからない箇所へ、青灰エッジ付きのふんわり白雲を描画）
    for (const [mx, my, r] of mist) {
      for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 1 && d > r) {
          const x = mx + dx, y = my + dy;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MIST_L;
        }
      }
    }
    for (const [mx, my, r] of mist) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.hypot(dx, dy) <= r) {
          const x = mx + dx, y = my + dy;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[y * size + x] || y < 38)) {
            buf[y * size + x] = dy > r * 0.35 ? MIST_SH : MIST;
          }
        }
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
return geothermal_sulfur_vent_iso;
}
]);
