window.pixelBatch("9341-iso",[
function(){
const deco_ribbon_bow_pink_iso = (() => {
  // ピンクのリボン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 37;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [62, 14, 52], L = [255, 240, 248];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fff9fc")), GOLD = pack(rgb("#ffd6ea"));
  const pink = ramp("#f05494", 0.56);
  const pinkLt = ramp("#ff84b8", 0.50);
  const pinkDp = ramp("#9e2258", 0.64);
  const silkHi = [pink[3], pink[4], WHITE, WHITE, WHITE];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function satinLoop(side, t, M) {
    const breath = 0.03 * Math.sin((t / N) * Math.PI * 2 + side * 0.7);
    const loopMat = mul(M, mul(Rz(side * -0.18), Ry(side * (0.24 + breath))));
    S.grp(() => {
      S.rot(loopMat, [side * 4, 0, 8]);
      // 上アーチ（つややかなサテン山）
      S.ell(side * 12.2, 0, 11.2, 10.6, 4.3, 6.2, pinkLt, (x, y, z, _i, nz) => {
        if (nz > 0.35 && z > 12.6 && Math.abs(x) > 7.5 && Math.abs(x) < 16.5) return silkHi;
        if (y > 2.2 && Math.abs(z - 8.8) < 2.2 && Math.abs(x) > 9 && Math.abs(x) < 16) return pinkDp;
        return z > 10.8 ? pinkLt : pink;
      });
      // 下アーチ（折り返し面）
      S.ell(side * 12.6, 0.4, 5.8, 9.8, 3.8, 4.5, pink, (x, y, z) => (z < 3.4 ? pinkDp : pink));
      // 外側の丸み折り返し
      S.ell(side * 18.2, -0.4, 8.6, 5.2, 4.2, 7.2, pinkLt, (x, _y, z) => (z > 12.0 && Math.abs(x - side * 18.2) < 2.2) ? silkHi : pink);
      // ループ中央の深いしわ・影ポケット
      S.ell(side * 12.5, 2.3, 8.2, 6.0, 2.5, 2.3, pinkDp);
      S.end();
    });
  }

  function build(t) {
    const face = Rz(-0.36);
    const waveA = Math.sin((t / N) * Math.PI * 2);
    const waveB = Math.sin((t / N) * Math.PI * 2 + 1.3);

    // 左右にひらりと垂れるサテンテール（滑らか1枚帯＋V字フォーク先端）
    for (const side of [-1, 1]) {
      const sway = (side < 0 ? waveA : waveB) * 0.08;
      const tailMat = mul(face, mul(Ry(side * -0.46 + sway), Rz(side * 0.08)));
      S.grp(() => {
        S.rot(tailMat, [side * 4.5, 2.2, 2.0]);
        S.box(side * 5.2, 2.2, -9.2, 4.4, 1.5, 11.2, pink, (x, _y, z) => {
          // V字フォークの切り込み
          if (z < -16.8 && Math.abs(x - side * 5.2) < ((-16.8 - z) * 0.92)) return null;
          if (Math.abs(x - side * 5.2) > 3.5) return pinkLt;
          return (z > -2.5) ? pinkDp : pink;
        });
        S.end();
      });
    }

    satinLoop(-1, t, face);
    satinLoop(1, t, face);

    // ぷっくり丸い中央の結び目
    S.grp(() => {
      S.rot(face, [0, 0, 8.2]);
      S.ell(0, 1.2, 8.2, 6.2, 5.0, 5.6, pinkLt, (x, y, z) => {
        if (z > 11.2 && x < 1.6 && y > 0.6) return silkHi;
        if (Math.abs(z - 7.4) < 0.85 && Math.abs(x) < 5.4) return pinkDp;
        return z > 9.4 ? pinkLt : pink;
      });
      S.end();
    });

    S.tw(t, 4, [-16, -2, 18], WHITE);
    S.tw(t, 20, [16, 2, 17], GOLD);
    S.tw(t, 34, [-11, 5, -18], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.28, ly = 0.56, lz = 0.78, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return deco_ribbon_bow_pink_iso;
},
function(){
const deco_ceramic_cat_iso = (() => {
  // 白い猫の置物　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 41, OY = 50;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.46, D = [82, 92, 134], L = [255, 255, 255]) {
    const b = rgb(h);
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), GOLD = pack(rgb("#ffe670")), EYES = pack(rgb("#362640"));
  const cer = ramp("#eef2fb", 0.46, [96, 108, 154], [255, 255, 255]);
  const cerHi = [cer[3], cer[4], WHITE, WHITE, WHITE];
  const earPk = ramp("#f694b0", 0.36, [130, 56, 86], [255, 228, 236]);
  const collar = ramp("#dc2e44", 0.56, [72, 16, 36], [255, 198, 204]);
  const bell = ramp("#f23846", 0.52, [84, 18, 32], [255, 224, 150]);
  const bellRim = ramp("#ffd04c", 0.48, [108, 56, 18], [255, 252, 220]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  // ポリゴンの重心から必ず外向きの法線を作る
  function earPlanes(pts, cy, d) {
    const cu = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
    const cv = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez) || 1; ex /= l; ez /= l;
      let a = ez, b = -ex, dist = a * p[0] + b * p[1];
      if (a * cu + b * cv > dist) { a = -a; b = -b; dist = -dist; }
      out.push(a, 0, b, dist);
    }
    out.push(0, 1, 0, cy + d, 0, -1, 0, -(cy - d));
    return out;
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ear(cx, cy, cz, w, h, d, mat, pat) {
      const pts = [[cx - w, cz], [cx + w, cz], [cx, cz + h]];
      const [c, r] = bounds(pts.map(p => [p[0], cy - d, p[1]]).concat(pts.map(p => [p[0], cy + d, p[1]])));
      add(0, { pl: earPlanes(pts, cy, d), c, r, mat, pat });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    const sweep = (t / N) * 58 - 29;
    const glaze = (x, y, _z, _i, nz) => {
      const d = Math.abs((x * 0.72 + y * 0.56) - sweep);
      return (nz > 0.28 && d < 2.1) ? cerHi : cer;
    };

    // 丸く丸まった白磁の胴体と滑らかな巻き尾
    S.grp(() => {
      S.ell(4, -3, 10.0, 18.0, 13.8, 10.8, cer, glaze);
      S.ell(11, -7, 9.0, 11.5, 10.5, 9.4, cer, glaze);
    });
    // 滑らかに沿うしっぽ（密に並べて雲っぽくならない曲線に）
    S.grp(() => {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = -0.9 + u * 2.25;
        const tx = 5.5 + Math.cos(a) * 16.5;
        const ty = -0.5 + Math.sin(a) * 13.2;
        const r = 4.5 - u * 0.6;
        S.ell(tx, ty, 5.2, r, r, r * 0.85, cer, glaze);
      }
    });

    // ちょこんと揃えた前足
    S.ell(-9.5, 10.5, 4.2, 5.6, 4.8, 4.0, cer, glaze);
    S.ell(1.0, 13.0, 4.2, 5.4, 4.5, 3.8, cer, glaze);

    // 赤い首輪
    S.ell(-4.5, 6.0, 13.0, 10.8, 9.2, 2.8, collar);

    // 丸い猫の頭
    S.grp(() => {
      S.ell(-5.5, 6.2, 21.8, 13.0, 11.2, 10.5, cer, glaze);
      S.ell(-12.2, 8.8, 19.0, 5.6, 5.2, 5.0, cer, glaze);
      S.ell(1.2, 11.2, 19.2, 5.6, 5.0, 4.8, cer, glaze);
    });

    // しっかり外向き法線で作る三角の猫耳＋ピンクの内耳
    S.rot(Rz(0.28), [-11.5, 2.0, 29.5]);
    S.ear(-11.5, 2.0, 27.6, 5.2, 12.2, 2.8, cer, (x, y, z) => (y > 2.2 && z > 29.2 && z < 35.8 && Math.abs(x + 11.5) < 2.6 - (z - 29.2) * 0.25) ? earPk : cer);
    S.end();
    S.rot(Rz(-0.24), [2.5, 2.0, 29.5]);
    S.ear(2.5, 2.0, 27.6, 5.4, 12.5, 2.8, cer, (x, y, z) => (y > 2.2 && z > 29.2 && z < 36.0 && Math.abs(x - 2.5) < 2.6 - (z - 29.2) * 0.25) ? earPk : cer);
    S.end();

    // 首元の赤い小さな鈴（金帯＆割れ目）
    S.ell(-5.0, 15.2, 10.5, 4.2, 3.8, 4.0, bell, (x, _y, z) => {
      if (Math.abs(z - 10.5) < 0.85) return bellRim;
      if (z < 8.8 && Math.abs(x + 5.0) < 0.85) return [OUT, OUT, OUT, OUT, OUT];
      return bell;
    });

    // すやすや眠る顔（閉じた曲線まつ毛・小さな鼻・ほっぺ）
    const fPal = { k: EYES, p: pack(rgb("#f49cb2")) };
    S.stamp([-5.5, 16.0, 22.0], [
      "k...k........k...k",
      ".kkk..........kkk.",
      ".................. ",
      "pp.....p..p.....pp",
      "........pp........"
    ].map(r => r.replace(/ /g, ".")), fPal, 11);

    // きらり輝く赤い鈴＆耳の光沢スパークル
    S.tw(t, 4, [-5.0, 18.2, 12.0], GOLD);
    S.tw(t, 26, [-4.0, 17.6, 11.2], WHITE);
    S.tw(t, 16, [-10.0, 3.0, 36.5], WHITE);
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 4.0) { c = lin[j]; break; }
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
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return deco_ceramic_cat_iso;
},
function(){
const deco_framed_art_iso = (() => {
  // 小さな絵画額縁　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [62, 24, 30], L = [255, 246, 200];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const gold = ramp("#e8b238", 0.58);
  const goldHi = ramp("#ffd96a", 0.48);
  const woodBk = ramp("#663c28", 0.55);
  const sky1 = flat("#2c2552"), sky2 = flat("#4e3470"), sky3 = flat("#8a4674"), sky4 = flat("#cf696c"), sky5 = flat("#f29d60");
  const mt1 = flat("#473568"), mt2 = flat("#2a1e47");
  const moonC = flat("#ffe868"), moonHi = flat("#fff8c4"), sheenC = flat("#fff4d8");

  let prims = [], sparks = [], nid = 0, gid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || pack(rgb("#ffe868"))]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // 額縁の寸法（左前向き壁面：y=+4 に絵画、厚みあり）
    const W = 21, H = 20, F = 4.2, D = 3.6;

    // 吊り下げ用の金具リング＆斜め紐（上中央）
    S.grp(() => {
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        S.box(-10 + u * 10, -0.5, H + 0.8 + u * 8.5, 1.0, 1.0, 1.1, gold);
        S.box(u * 10, -0.5, H + 9.3 - u * 8.5, 1.0, 1.0, 1.1, gold);
      }
      S.ell(0, -0.2, H + 9.2, 2.5, 1.8, 2.5, goldHi);
    });

    // 裏板（奥行き感を作る木板）
    S.box(0, -1.6, 0, W, D * 0.72, H, woodBk);

    // 絵画キャンバス（夕暮れの空・山・三日月・星＋淡いガラス光沢）
    const sheenPos = (t / N) * 86 - 43;
    const artPat = (x, _y, z) => {
      // ガラス面の静かな反射スジ
      if (Math.abs((x + z * 0.7) - sheenPos) < 1.2 && ((Math.floor(x) + Math.floor(z)) & 1) === 0) return sheenC;

      // 遠景の山・近景の山
      const farMt = -1.5 + 8.5 * Math.exp(-Math.pow((x + 6.5) / 7.5, 2)) + 5.2 * Math.exp(-Math.pow((x - 9) / 8.5, 2));
      const nearMt = -7.2 + 9.0 * Math.exp(-Math.pow((x - 3.5) / 7.0, 2)) + 4.8 * Math.exp(-Math.pow((x + 13) / 6.5, 2));
      if (z < nearMt) return mt2;
      if (z < farMt) return mt1;

      // 三日月（絵画の中にくっきり収まる）
      const mx = x - 4.0, mz = z - 6.8;
      if (mx * mx + mz * mz < 26 && (mx - 3.2) * (mx - 3.2) + (mz - 1.2) * (mz - 1.2) > 19) {
        return (t % 24 < 7 && mx > -1) ? moonHi : moonC;
      }

      // 瞬く小さな星
      const tw1 = (t + 4) % 24 < 10, tw2 = (t + 16) % 24 < 10;
      if (Math.abs(x + 9.2) < 0.9 && Math.abs(z - 9.8) < 0.9) return tw1 ? WHITE : moonC;
      if (Math.abs(x + 3.2) < 0.85 && Math.abs(z - 11.4) < 0.85) return tw2 ? WHITE : moonHi;
      if (Math.abs(x + 4.8) < 0.85 && Math.abs(z - 4.8) < 0.85) return tw1 ? moonHi : sky4;

      // 夕焼けグラデーション
      if (z > 10) return sky1;
      if (z > 5.5) return sky2;
      if (z > 1.5) return sky3;
      if (z > -2.5) return sky4;
      return sky5;
    };
    S.box(0, 1.4, 0, W - F + 0.6, 0.8, H - F + 0.6, sky1, artPat);

    // 立体装飾の金額縁（上下左右4本＋段差飾り＋四隅の丸飾り）
    const beadPat = (x, _y, z) => (Math.sin(x * 0.95) * Math.sin(z * 0.95) > 0.35 ? goldHi : gold);
    S.grp(() => {
      S.box(0, 1.8, H - F * 0.5, W, D, F * 0.5, gold, beadPat);          // 上辺
      S.box(0, 1.8, -(H - F * 0.5), W, D, F * 0.5, gold, beadPat);       // 下辺
      S.box(-(W - F * 0.5), 1.8, 0, F * 0.5, D, H, gold, beadPat);       // 左辺
      S.box(W - F * 0.5, 1.8, 0, F * 0.5, D, H, gold, beadPat);          // 右辺
      // 四隅の装飾ボス
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        S.box(sx * (W - 2.0), 2.5, sz * (H - 2.0), 3.1, 3.2, 3.1, goldHi);
      }
    });

    // きらめく三日月と額縁角の星光
    S.tw(t, 2, [4.6, 3.0, 8.2], WHITE);
    S.tw(t, 16, [W - 1.5, 5.2, H - 1.5], pack(rgb("#fff3a0")));
    S.tw(t, 30, [-(W - 1.5), 5.2, H - 1.5], WHITE);
    S.tw(t, 40, [W - 1.5, 5.2, -(H - 1.5)], pack(rgb("#ffe66d")));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return deco_framed_art_iso;
},
function(){
const deco_potpourri_bowl_iso = (() => {
  // 花びらポプリ鉢　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 53;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.48, D = [68, 76, 120], L = [255, 255, 255]) {
    const b = rgb(h);
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const bowlMat = ramp("#dde8f8", 0.48, [72, 84, 128], [255, 255, 255]);
  const bowlRim = ramp("#eef5ff", 0.35, [92, 108, 152], [255, 255, 255]);
  const petalP = ramp("#f472aa", 0.48, [96, 26, 72], [255, 224, 240]);
  const petalV = ramp("#b478e8", 0.48, [58, 28, 102], [240, 224, 255]);
  const petalR = ramp("#ff9cc2", 0.42, [118, 38, 76], [255, 240, 248]);
  const petalM = ramp("#c83d78", 0.52, [68, 14, 46], [255, 194, 222]);
  const berry = ramp("#d6284a", 0.54, [72, 14, 34], [255, 180, 194]);
  const leaf = ramp("#52a452", 0.52, [24, 58, 36], [194, 244, 178]);
  const aromaP = pack(rgb("#ffb4d8")), aromaV = pack(rgb("#d5b6ff"));

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], motes = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.2; }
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function build(t) {
    // 浅い白いガラスボウルの高台・丸み胴・ふち
    S.grp(() => {
      S.cyl(0, 0, 0, 3.6, 11.2, 13.4, bowlMat);
      S.tube(0, 0, 3.2, 16.5, 13.0, 23.8, 2.2, 11.5, bowlMat, (x, y, z, inn, nz) => {
        if (nz > 0.7 && !inn) return bowlRim;
        if (z > 14.5) return bowlRim;
        return (!inn && x < -7 && y > 4 && z > 6 && z < 13) ? bowlRim : bowlMat;
      });
    });

    // 中のドライフラワー花びらベース（ピンク・ラベンダー・ローズが彩りよく重なる）
    const petalMats = [petalP, petalV, petalR, petalM];
    S.ell(0, 0, 14.2, 20.6, 20.6, 5.8, petalP, (x, y) => {
      const idx = Math.abs(Math.floor(Math.sin(x * 0.45) * 3 + Math.cos(y * 0.48) * 3)) % 4;
      return petalMats[idx];
    });

    // 立体花びら（薄く反ったドライフラワー片）・葉・丸い実を彩りよく配置
    const petals = [
      [-11, 8, 17.0, 6.2, 3.4, 0.5, petalR],
      [10, 9, 17.3, 6.4, 3.2, -0.6, petalP],
      [-2, 12, 17.0, 6.0, 3.2, 0.25, petalV],
      [-13, -4, 17.3, 5.8, 3.3, 0.9, petalV],
      [12, -5, 17.5, 6.0, 3.4, -0.75, petalR],
      [-4, -10, 18.6, 6.4, 3.4, 0.35, petalP],
      [6, -2, 19.6, 5.8, 3.1, -0.35, petalV],
      [-5, 2, 19.8, 6.2, 3.2, 0.55, petalR],
      [0, -4, 20.8, 5.6, 3.0, -0.2, petalM]
    ];
    for (const [px0, py0, pz0, rx, ry, ang, m] of petals) {
      S.rot(Rz(ang), [px0, py0, pz0]);
      S.ell(px0, py0, pz0, rx, ry, 1.5, m);
      S.end();
    }
    // 緑の小葉と赤い丸い実
    for (const [lx, ly, lz, a] of [[-16, 4, 16.6, 0.6], [16, -2, 16.8, -0.5], [2, -14, 17.6, 0.1]]) {
      S.rot(Rz(a), [lx, ly, lz]);
      S.ell(lx, ly, lz, 4.8, 2.8, 1.8, leaf);
      S.end();
    }
    for (const [bx, by, bz] of [[-7, 6, 20.4], [8, 4, 20.6], [-2, -6, 22.8], [3, 9, 19.8]]) {
      S.ell(bx, by, bz, 2.7, 2.7, 2.6, berry);
    }

    // 淡い香りの光粒がふわっと昇る
    const seeds = [[-9, 3, 0, aromaP, 0], [8, 1, 12, aromaV, 1], [-1, -2, 24, WHITE, 2], [4, 7, 36, aromaP, 3], [-5, -5, 18, aromaV, 4]];
    for (const [sx, sy, ph, c, idx] of seeds) {
      const u = ((t + ph) % N) / N;
      const sway = Math.sin(u * Math.PI * 2 + idx) * 3.0;
      const s = scr(sx + sway, sy, 23 + u * 23);
      const r = u < 0.15 || u > 0.85 ? 0 : u < 0.55 ? 2 : 1;
      motes.push([s[0], s[1], r, c]);
    }
  }

  function render(t) {
    prims = []; motes = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.55, lz = 0.77, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.2) { c = lin[j]; break; }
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
    for (const q of motes) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return deco_potpourri_bowl_iso;
},
function(){
const mat_wood_plank_stack_iso = (() => {
  // 木の板材束　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [64, 30, 26], L = [255, 240, 200];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fff9ec"));
  const oak = ramp("#c68646", 0.58);
  const oakLt = ramp("#df9f5d", 0.52);
  const grain = ramp("#965b2b", 0.62);
  const endGrain = ramp("#b47439", 0.54);
  const sheen = [oakLt[3], oakLt[4], WHITE, WHITE, WHITE];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + (w[0] - w[1])), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || pack(rgb("#ffe885"))]); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) S.star(p, [0, 1, 2, 3, 2, 1, 0, 0][t], c); }
  };

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function woodPat(cx, cy, cz, a, b, c, sweep, knot) {
    return (x, y, z, _i, nz) => {
      const nx = x - cx, ny = y - cy, dz = z - cz;
      // 斜めに滑る木の光沢バンド
      if (Math.abs((x + y * 0.85) - sweep) < 1.9 && nz > 0.5) return sheen;
      if (Math.abs(nx) > a - 0.5) {
        // 小口（年輪カーブ）
        const r = Math.hypot((ny + 2.5) * 0.7, dz * 1.4);
        return (Math.floor(r * 0.9) % 2 === 0) ? grain : endGrain;
      }
      if (nz > 0.5) {
        if (knot) {
          const kd = Math.hypot(nx - knot[0], (ny - knot[1]) * 1.5);
          if (kd < 2.1) return grain;
          if (kd < 3.4 && kd > 2.6) return grain;
        }
        const g = Math.sin(ny * 0.92 + Math.sin(nx * 0.16) * 1.4);
        if (g > 0.66) return grain;
        if (ny < -b + 1.2 || nx < -a + 1.2) return oakLt;
        return g < -0.55 ? oakLt : oak;
      }
      return (Math.sin(dz * 1.45 + nx * 0.15) > 0.5) ? grain : oak;
    };
  }

  function build(t) {
    const sweep = (t / N) * 86 - 43;
    const planks = [
      { x: 0, y: 0, z: 4.0, a: 21, b: 10.5, c: 3.6, ang: 0.08, k: null },
      { x: -1, y: 1, z: 11.4, a: 21, b: 10.5, c: 3.6, ang: -0.22, k: null },
      { x: 1, y: -1, z: 18.8, a: 20.5, b: 10.2, c: 3.6, ang: 0.18, k: [7, 1.5] }
    ];
    for (const p of planks) {
      S.rot(Rz(p.ang), [p.x, p.y, p.z]);
      S.box(p.x, p.y, p.z, p.a, p.b, p.c, oak, woodPat(p.x, p.y, p.z, p.a, p.b, p.c, sweep, p.k));
      S.end();
    }
    S.tw(t, 12, [-14, 0, 23.2], WHITE);
    S.tw(t, 34, [11, -4, 23.2], pack(rgb("#ffe682")));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.55, lz = 0.77, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat(hlx, hly, hlz, false, hnz);
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_wood_plank_stack_iso;
},
function(){
const mat_gold_nugget_iso = (() => {
  // 自然金の塊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.62) {
    const b = rgb(h), D = [78, 32, 22], L = [255, 252, 210];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.36), mix(b, L, 0.80)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fffef0")), SPARK = pack(rgb("#ffe868"));
  const gold = ramp("#f0b422", 0.62);
  const goldBr = ramp("#ffd038", 0.54);
  const goldHi = [gold[3], goldBr[4], WHITE, WHITE, WHITE];

  // 外向き半空間の凸多面体（ゴツゴツした鉱物ファセットを作る）
  function nuggetRock(cx, cy, cz, rx, ry, rz, dirs) {
    const pl = [];
    for (const [nx, ny, nz, d] of dirs) {
      const l = Math.hypot(nx, ny, nz) || 1;
      const ux = nx / l, uy = ny / l, uz = nz / l;
      const dist = ux * cx + uy * cy + uz * cz + d * Math.hypot(ux * rx, uy * ry, uz * rz);
      pl.push(ux, uy, uz, dist);
    }
    return { k: 0, pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz) * 1.15 };
  }

  const dirsA = [
    [1, 0, 0, 0.92], [-1, 0, 0, 0.9], [0, 1, 0, 0.92], [0, -1, 0, 0.88],
    [0, 0, 1, 0.9], [0, 0, -1, 0.78],
    [0.8, 0.6, 0.7, 0.84], [-0.7, 0.7, 0.6, 0.86], [0.6, -0.7, 0.8, 0.82],
    [-0.8, -0.5, 0.7, 0.8], [0.7, 0.5, -0.5, 0.85], [-0.6, 0.8, -0.4, 0.82]
  ];
  const dirsB = [
    [1, 0, 0.3, 0.9], [-1, 0.2, 0.4, 0.86], [0.2, 1, 0.3, 0.9], [-0.3, -1, 0.2, 0.86],
    [0.3, 0.2, 1, 0.88], [0, 0, -1, 0.72],
    [0.9, -0.6, 0.5, 0.82], [-0.7, -0.6, 0.7, 0.8], [0.5, 0.8, -0.5, 0.84]
  ];

  let prims = [], sparks = [];
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function tw(f, at, p, c) {
    const t = (f - at + N) % N;
    if (t < 9) {
      const s = scr(p[0], p[1], p[2]);
      sparks.push([s[0], s[1], [0, 1, 2, 3, 4, 3, 2, 1, 0][t], c || SPARK]);
    }
  }

  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const pulse = (t / N) * 58 - 29;
    const pat = (x, _y, z) => (Math.abs((x * 0.8 + z * 0.6) - pulse) < 2.2 && z > 8 ? goldHi : (z > 13 ? goldBr : gold));
    const rocks = [
      { o: nuggetRock(-1, -1, 12.0, 14.0, 12.5, 13.0, dirsA), id: 1, m: goldBr, pat },
      { o: nuggetRock(-9.5, 4.5, 8.0, 9.0, 8.2, 8.2, dirsB), id: 2, m: gold, pat },
      { o: nuggetRock(9.5, -4.5, 9.5, 9.6, 8.6, 9.8, dirsB), id: 3, m: goldBr, pat },
      { o: nuggetRock(4.2, 7.0, 7.2, 8.8, 8.0, 7.0, dirsA), id: 4, m: gold, pat },
      { o: nuggetRock(-2.5, -8.0, 15.8, 7.8, 7.4, 9.8, dirsB), id: 5, m: goldBr, pat }
    ];
    for (const r of rocks) { r.o.id = r.id; r.o.mat = r.m; r.o.pat = r.pat; prims.push(r.o); }
    // 金色の星光が鋭い角から次々と瞬く
    tw(t, 0, [-3, -9, 25], WHITE);
    tw(t, 12, [-12, 8, 14], SPARK);
    tw(t, 24, [13, -5, 18], WHITE);
    tw(t, 36, [5, 10, 12], SPARK);
  }

  function render(t) {
    prims = []; sparks = [];
    build(t);
    const lx = -0.34, ly = 0.56, lz = 0.75, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat(hlx, hly, hlz);
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.2) { c = lin[j]; break; }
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
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_gold_nugget_iso;
},
function(){
const mat_silver_ore_iso = (() => {
  // 銀鉱石の原石　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 49;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk, D, L) {
    const b = rgb(h);
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff")), GLOW = pack(rgb("#cfe6ff"));
  const rock = ramp("#52586a", 0.56, [28, 28, 44], [148, 158, 186]);
  const silver = ramp("#b8cce4", 0.48, [68, 80, 112], [255, 255, 255]);
  const silverHi = [silver[3], silver[4], WHITE, WHITE, WHITE];

  function rockPoly(cx, cy, cz, rx, ry, rz, dirs, id, mat, pat) {
    const pl = [];
    for (const [nx, ny, nz, d] of dirs) {
      const l = Math.hypot(nx, ny, nz) || 1;
      const ux = nx / l, uy = ny / l, uz = nz / l;
      pl.push(ux, uy, uz, ux * cx + uy * cy + uz * cz + d * Math.hypot(ux * rx, uy * ry, uz * rz));
    }
    return { k: 0, pl, c: [cx, cy, cz], r: Math.max(rx, ry, rz) * 1.15, id, mat, pat };
  }
  const baseDirs = [
    [1, 0, 0, 0.94], [-1, 0, 0, 0.92], [0, 1, 0, 0.94], [0, -1, 0, 0.9],
    [0, 0, 1, 0.88], [0, 0, -1, 0.78],
    [0.7, 0.6, 0.65, 0.82], [-0.7, 0.6, 0.65, 0.86], [0.6, -0.7, 0.75, 0.84], [-0.8, -0.5, 0.7, 0.82]
  ];
  const gemDirs = [
    [1, 0, 0.2, 0.88], [-1, 0, 0.2, 0.88], [0, 1, 0.2, 0.88], [0, -1, 0.2, 0.88],
    [0.5, 0.5, 1, 0.84], [-0.5, -0.5, 1, 0.84], [0, 0, -1, 0.8]
  ];

  let prims = [], sparks = [];
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function tw(f, at, p) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t]]); }
  }
  function shade(l) { return l > 0.86 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const glintPos = (t / N) * 56 - 28;
    // 母岩にくっきり走る銀鉱脈（波打つスジ状）
    const rockPat = (x, y, z) => {
      const v1 = Math.abs(z - 12 - Math.sin(x * 0.25 + y * 0.15) * 4.5);
      const v2 = Math.abs((x - y * 0.65) - Math.sin(z * 0.3) * 3.0);
      if (v1 < 1.3 || (v2 < 1.2 && z > 6 && z < 20)) {
        return Math.abs(x - glintPos) < 4.5 ? silverHi : silver;
      }
      return rock;
    };
    prims.push(rockPoly(0, 0, 11.5, 17.5, 15.0, 13.5, baseDirs, 1, rock, rockPat));
    prims.push(rockPoly(-9.5, 4.5, 8.2, 9.2, 8.8, 8.2, baseDirs, 1, rock, rockPat));
    prims.push(rockPoly(9.0, -4.5, 9.2, 10.0, 8.6, 9.5, baseDirs, 1, rock, rockPat));

    // 母岩から突き出す輝く銀の鉱石ノード群
    const nodes = [
      [-8, 8.5, 13.8, 5.8, 5.4, 5.4, 0],
      [2, 10.5, 12.0, 6.2, 5.4, 5.0, 12],
      [11, 2.5, 14.2, 5.6, 5.0, 5.6, 24],
      [-3.5, -1.5, 22.0, 6.6, 5.8, 5.5, 36]
    ];
    nodes.forEach(([x, y, z, rx, ry, rz, ph], idx) => {
      const isLit = ((t - ph + N) % N) < 10;
      prims.push(rockPoly(x, y, z, rx, ry, rz, gemDirs, 2 + idx, isLit ? silverHi : silver));
      tw(t, ph, [x, y + 2, z + rz * 0.8]);
    });
  }

  function render(t) {
    prims = []; sparks = [];
    build(t);
    const lx = -0.34, ly = 0.56, lz = 0.75, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.4) { c = lin[j]; break; }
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
        const c = k === r ? GLOW : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_silver_ore_iso;
},
function(){
const mat_red_brick_stack_iso = (() => {
  // 赤レンガの束　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 47;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.58) {
    const b = rgb(h), D = [62, 22, 34], L = [255, 222, 198];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#fff5ec")), GLOW = pack(rgb("#ffd4b4"));
  const clay = ramp("#c6503a", 0.58);
  const clayDk = ramp("#9a3428", 0.64);
  const clayLt = ramp("#df7252", 0.48);
  const sheen = [clayLt[3], clayLt[4], WHITE, WHITE, WHITE];

  let prims = [], sparks = [], nid = 0;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)]; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function tw(f, at, p) {
    const t = (f - at + N) % N;
    if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t]]); }
  }
  function brick(cx, cy, cz, a, b, c, sweep) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const pat = (x, y, z, _i, nz) => {
      const lx = x - cx, ly = y - cy;
      if (nz > 0.5) {
        if (Math.abs((x + y) - sweep) < 1.8) return sheen;
        // 上面の3つの凹み穴
        for (const hx of [-7.5, 0, 7.5]) {
          if (Math.hypot((lx - hx) * 1.1, ly * 1.1) < 2.2) return clayDk;
        }
        // 素焼きの微細な砂目と明るい縁
        if (Math.abs(lx) > a - 1.2 || Math.abs(ly) > b - 1.2) return clayLt;
        const grain = (Math.floor(x * 3.1 + y * 5.7) & 7);
        return grain === 0 ? clayDk : grain === 3 ? clayLt : clay;
      }
      const speck = (Math.floor(x * 2.7 + y * 3.3 + z * 4.1) & 11) === 0;
      return speck ? clayDk : clay;
    };
    prims.push({ pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), id: ++nid, mat: clay, pat });
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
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
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function build(t) {
    const sweep = (t / N) * 86 - 43;
    // 下段2つ並べて上段に1つ互い違いに積んだ赤レンガ
    brick(-1, -10.5, 5.2, 15.2, 7.6, 5.2, sweep);
    brick(1, 7.5, 5.2, 15.2, 7.6, 5.2, sweep);
    brick(0, -1.5, 15.8, 15.0, 7.6, 5.2, sweep);

    tw(t, 6, [-14, -8, 21.5]);
    tw(t, 28, [14, 14, 10.6]);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0;
    build(t);
    const lx = -0.32, ly = 0.55, lz = 0.77, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.c[0] - p.c[1]), by = OY + (p.c[0] + p.c[1]) * 0.5 - p.c[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat(hlx, hly, hlz, false, hnz);
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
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
        const c = k === r ? GLOW : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c);
        put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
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
return mat_red_brick_stack_iso;
},
function(){
const mat_white_cloth_roll_iso = (() => {
  // 白い布ロール　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk, D, L) {
    const b = rgb(h);
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.75)].map(pack);
  }
  const OUT = pack(rgb("#251728")), WHITE = pack(rgb("#ffffff"));
  const cloth = ramp("#edf1f9", 0.45, [96, 108, 146], [255, 255, 255]);
  const clothLine = ramp("#c6cee4", 0.48, [78, 88, 128], [244, 246, 255]);
  const wood = ramp("#a86532", 0.56, [54, 24, 22], [238, 186, 132]);

  let prims = [], nid = 0, gid = 0;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    // x軸に横たわる円柱（布ロール本体と木の芯）
    hcyl(x0, x1, cy, cz, r, mat, pat) {
      add(1, { c: [(x0 + x1) / 2, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot((x1 - x0) / 2, r), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      // x軸方向円柱 (y - cy)^2 + (z - cz)^2 = r^2
      const q = p.q, x0 = q[0], x1 = q[1], cy = q[2], cz = q[3], r = q[4];
      const uy = Y0 - cy, uz = -cz;
      const A = 2, B = uy + uz, C = uy * uy + uz * uz - r * r;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const xa = x0 - X0, xb = x1 - X0;
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = 1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb;
        const wy = uy + s, wz = uz + s, l = Math.hypot(wy, wz) || 1;
        hnx = 0; hny = wy / l; hnz = wz / l;
      }
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function build(t) {
    // 木の芯の棒（ロールの両端からしっかり突き出る）
    S.hcyl(-22, 22, -2, 10, 3.6, wood, (x, y, z) => (Math.abs(x) > 21.3 && Math.hypot(y + 2, z - 10) < 1.6) ? clothLine : wood);

    // 綿布ロール本体（断面の渦巻き模様付き）
    S.hcyl(-15.5, 15.5, -2, 10, 10.6, cloth, (x, y, z) => {
      if (Math.abs(x) > 15.1) {
        const dy = y + 2, dz = z - 10;
        const rr = Math.hypot(dy, dz);
        const ang = Math.atan2(dz, dy);
        return (Math.sin(rr * 2.3 + ang * 0.4) > 0.6) ? clothLine : cloth;
      }
      // 表面の布のふんわり横しわ
      return (Math.sin(x * 0.55) > 0.85 && z < 8) ? clothLine : cloth;
    });

    // 手前にふわりと垂れる白い布シート（そよ風に揺れる滑らかな波形）
    S.grp(() => {
      const ph = (t / N) * Math.PI * 2;
      for (let i = 0; i < 13; i++) {
        const u = i / 12;
        const wave = Math.sin(ph - u * 2.1) * u * 3.2;
        const cz = 3.5 - u * 22.0;
        const cy = 8.4 + wave + u * 1.8;
        const pat = (x) => {
          // 端のステッチ折り目ライン
          if (Math.abs(x) > 13.8 || i === 12) return clothLine;
          return cloth;
        };
        S.box(0, cy, cz, 15.0, 1.35, 1.5, cloth, pat);
      }
    });
  }

  function render(t) {
    prims = []; nid = 0; gid = 0;
    build(t);
    const lx = -0.32, ly = 0.56, lz = 0.76, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.45 + 1, ry = p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((hnx * lx + hny * ly + hnz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.8) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mat_white_cloth_roll_iso;
},
function(){
const mat_rope_yarn_blue_iso = (() => {
  // 青い毛糸玉　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, len = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 39, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function ramp(h, dk = 0.56) {
    const b = rgb(h), D = [22, 34, 86], L = [220, 246, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = pack(rgb("#251728"));
  const sky = ramp("#4ea4ee", 0.56);
  const skyLt = ramp("#78c4ff", 0.48);
  const skyDp = ramp("#276ab4", 0.62);

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  function shade(l) { return l > 0.86 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }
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
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const rock = Math.sin(ph) * 0.14;
    const shiftX = Math.sin(ph) * 1.4;

    // 巻かれた毛糸バンド模様（球面上で3方向の束が交差してふわふわ感を表現）
    const yarnPat = (x, y, z) => {
      const rx = x - (-2 + shiftX), ry = y, rz = z - 8;
      // 3つの異なる傾きで巻いた毛糸束
      const b1 = Math.sin((rz * 0.85 + rx * 0.5) * 1.05);
      const b2 = Math.sin((rx * 0.8 - ry * 0.6) * 1.1 + 1.2);
      const b3 = Math.sin((ry * 0.9 + rz * 0.45) * 1.05 + 2.4);
      const pick = (rx + rz > 4) ? b1 : (ry - rx > 2 ? b2 : b3);
      if (pick < -0.68) return skyDp;
      if (pick > 0.62) return skyLt;
      // 細かい毛糸のより模様
      const twist = Math.sin((rx + ry + rz) * 2.1);
      return twist > 0.5 ? skyLt : sky;
    };

    S.rot(Ry(rock), [-2 + shiftX, 0, 8]);
    S.ell(-2 + shiftX, 0, 8, 19.0, 18.6, 18.4, sky, yarnPat);
    S.end();

    // 毛糸玉からしっかり繋がって踊る端糸
    S.grp(() => {
      const steps = 18;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const dance = Math.sin(ph * 2 - u * 3.0) * u * 2.4;
        const tx = 8.5 + shiftX * 0.4 + u * 14.5;
        const ty = 4.2 + Math.sin(u * 4.0) * 3.2 + dance * 0.5;
        const tz = -6.8 + Math.sin(u * 3.2) * 3.8 + Math.abs(dance) * 0.5;
        S.ell(tx, ty, tz, 2.3, 2.2, 2.1, i % 3 === 0 ? skyLt : sky);
      }
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    build(t);
    const lx = -0.34, ly = 0.56, lz = 0.75, ll = Math.hypot(lx, ly, lz);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 1, ry = p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * lx + ny * ly + nz * lz) / ll)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mat_rope_yarn_blue_iso;
}
]);
