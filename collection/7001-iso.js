window.pixelBatch("7001-iso",[
function(){
const train_mirror_safety_panel_iso = (() => {
  // 駅ホームの安全確認ミラー柱　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 56], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#747b91", 0.54), frame = ramp("#343444", 0.6), frameHi = ramp("#585a70", 0.45);
  const yellow = ramp("#f2c138", 0.44), hazard = ramp("#2e2938", 0.6);
  const sky = ramp("#79aee0", 0.35), plat = ramp("#e8c87a", 0.25), rail = ramp("#4e566d", 0.5);
  const shineW = flat("#ffffff"), shineB = flat("#cbe9ff"), redCorner = flat("#d94c4c");

  function build(t, S) {
    // 鏡面を斜めに走る白い光沢
    const sheen = -24 + (t / N) * 52;

    // ベースプレート（ボルト付き）
    S.grp(() => {
      S.box(0, 0, -17, 7.6, 7.6, 2.0, steel);
      for (const [bx, by] of [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]]) {
        S.cyl(bx, by, -15.2, -13.8, 1.1, 1.0, frameHi);
      }
    });

    // 黄色と黒の警戒縞支柱
    const polePat = (x, y, z) => {
      const stripe = Math.floor((z + 20 + x * 0.6 + y * 0.6) / 3.8);
      return (stripe & 1) === 0 ? yellow : hazard;
    };
    S.cyl(0, 0, -15, 4.5, 3.6, 3.2, yellow, polePat);
    S.cyl(0, 0, 4.0, 7.8, 4.4, 4.0, frame);

    // 広角ミラー本体（横長の黒い枠＋庇＋反射鏡面）
    S.line_(() => {
      S.rot(Rz(-0.38), [0, 0, 0]);
      // 背面ハウジング
      S.box(0, -1.6, 15.8, 18.8, 3.4, 9.2, frame, (x, y, z) => z > 23.4 ? frameHi : frame);
      // 上部の雨よけ庇
      S.box(0, 1.4, 24.4, 19.6, 4.6, 1.2, frameHi);
      // 鏡面の反射パネル（ホームの空と黄色い点字ラインが映る＋光沢スライド）
      const mirPat = (x, y, z, nx, ny) => {
        if (ny < 0.5) return frame;
        if (Math.abs(x) > 16.5 || z < 8.4 || z > 22.8) return frameHi;
        const d = x + z * 0.8 - sheen;
        if (d > -2.0 && d < 0.6) return shineW;
        if (d >= 0.6 && d < 2.8) return shineB;
        if (z > 13.0) return sky;
        if (z > 10.6) return plat;
        return rail;
      };
      S.box(0, 2.2, 15.6, 17.6, 1.1, 8.2, sky, mirPat);
      // 枠隅の小さな赤反射鋲
      S.ell(-16.2, 3.4, 22.2, 1.0, 0.7, 1.0, redCorner);
      S.ell(16.2, 3.4, 22.2, 1.0, 0.7, 1.0, redCorner);
      S.end();
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return train_mirror_safety_panel_iso;
},
function(){
const plush_sheep_rattle_iso = (() => {
  // 鈴が鳴るもこもこ羊のぬいぐるみ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fff9dc");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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

  const wool = ramp("#f4ead6", 0.34), brown = ramp("#5b3b2d", 0.56), brownLt = ramp("#7a5340", 0.48);
  const red = ramp("#d93c46", 0.48), gold = ramp("#f2c23a", 0.4), bellSlot = ramp("#543616", 0.6);
  const facePal = { K: hx("#1c121b"), W: hx("#fff6f0"), P: hx("#ef949a") };
  const faceRows = [
    "KW...KW",
    "P..W..P"
  ];

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const rock = Math.sin(ph * 2) * 0.14;
    const bellSwing = Math.sin(ph * 2 - 0.8) * 0.32;

    // 体を左右へコロコロ揺らす
    const bodyM = mul(Ry(rock), Rx(rock * 0.55));
    S.rot(bodyM, [0, 0, -10]);

    // 小さな茶色の足
    S.grp(() => {
      for (const [fx, fy] of [[-5.5, 5.5], [5.5, 5.5], [-5.5, -5.5], [5.5, -5.5]]) {
        S.ell(fx, fy, -9.8, 3.0, 2.8, 2.6, brown);
      }
    });

    // もこもこクリーム羊毛ボディ（重なる球のクラウド）
    S.grp(() => {
      S.ell(0, 0, 2.0, 12.6, 12.2, 11.4, wool);
      const puffs = [
        [-9.2, 6.2, 4.5, 6.6], [9.2, -6.2, 4.5, 6.4],
        [-6.8, -6.8, 6.5, 6.6], [7.2, 7.2, -0.5, 6.4],
        [-9.6, 0.5, -1.8, 6.6], [0.5, 9.6, -1.8, 6.6],
        [0, 0, 11.2, 7.2], [-4.8, 5.2, 10.6, 5.8], [5.2, -4.8, 10.6, 5.8],
        [0.0, 0.0, -5.5, 8.8], [-7.5, 7.0, 9.5, 5.0]
      ];
      for (const [px0, py0, pz0, r] of puffs) {
        S.ball([px0, py0, pz0], r, wool);
      }
    });

    // 茶色い顔と垂れ耳
    S.line_(() => {
      S.ell(7.5, 7.5, 7.8, 7.2, 7.0, 6.6, brown);
      // 垂れ耳（左右）
      S.ell(12.2, 2.0, 8.2, 2.5, 4.8, 2.4, brownLt);
      S.ell(2.0, 12.2, 8.2, 4.8, 2.5, 2.4, brownLt);
      // おでこのもこもこ毛玉
      S.ball([5.2, 5.2, 14.2], 4.0, wool);
      S.ball([8.8, 4.8, 13.4], 3.1, wool);
      S.ball([4.8, 8.8, 13.4], 3.1, wool);
    });
    S.stamp([11.8, 11.8, 7.2], faceRows, facePal, 12);

    // 赤い首輪リボン
    S.cyl(6.2, 6.2, 0.5, 3.0, 6.6, 6.4, red);

    // 首の小さな金色鈴（揺れに合わせてきらり！）
    S.grp(() => {
      S.ball([11.4 + bellSwing * 3.0, 11.4 - bellSwing * 3.0, 0.2], 3.2, gold, (x, y, z) => {
        if (z < -0.6 && z > -1.7 && x > 10.6 && y > 10.6) return bellSlot;
        return gold;
      });
    });

    if (Math.abs(Math.sin(ph * 2)) > 0.78) {
      S.star([13.8, 13.8, 3.2], (t % 4 < 2) ? 3 : 2, hx("#ffe978"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return plush_sheep_rattle_iso;
},
function(){
const botanical_seed_vault_iso = (() => {
  // 雪山に突き出る未来の種子保管庫　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 62], L = [255, 250, 242];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), SNOW = hx("#f4f9ff"), SNOWL = hx("#8fb3db");

  let prims = [], flakes = [];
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
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c;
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    flake(x, y, cross) { flakes.push([Math.round(x), Math.round(y), cross]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; flakes = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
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
    for (const [x, y, cross] of flakes) {
      if (cross) {
        if (!buf[y * size + x]) put(x, y, SNOW);
        put(x - 1, y, SNOWL); put(x + 1, y, SNOWL); put(x, y - 1, SNOWL); put(x, y + 1, SNOWL);
      } else if (!buf[y * size + x]) put(x, y, SNOW);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const snow = ramp("#edf5ff", 0.3), rock = ramp("#5f708d", 0.54);
  const conc = ramp("#8b9ab0", 0.48), concHi = ramp("#b9c8dc", 0.32), door = ramp("#293040", 0.62);
  const cyanOn = flat("#7ff6ff"), cyanMid = flat("#30bce8"), cyanDim = flat("#1e6f99");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const band = pulse > 0.45 ? cyanOn : (pulse > 0.2 ? cyanMid : cyanDim);
    const prismC = pulse > 0.3 ? cyanOn : cyanMid;

    // 雪山のくさび型断面（白い雪斜面＋下層は青灰色の岩肌）
    S.xpr(-16.5, 16.5, [
      [-16, -9],
      [16, -9],
      [16, -4],
      [-16, 14]
    ], snow, (x, y, z, nx, ny, nz) => {
      const snowTop = -4 + (16 - y) * 0.5625;
      if (nz > 0.3 || z > snowTop - 3.6) return snow;
      return rock;
    });

    // 斜面から手前へ突き出す銀灰色の幾何学モノリス入口
    S.line_(() => {
      S.ypr(-12, 12.5, [
        [-8.2, -7.2],
        [8.2, -7.2],
        [8.2, 22.8],
        [-8.2, 27.6]
      ], conc, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return concHi;
        if (ny > 0.5) {
          // 入口正面：暗い扉凹み・青い光帯・上部のプリズム灯
          if (Math.abs(x) < 4.5 && z < 7.0 && z > -7.2) {
            if (Math.abs(x) < 0.45) return conc;
            return door;
          }
          if (Math.abs(x) < 6.4 && z > 10.6 && z < 12.4) return band;
          if (Math.abs(x) < 5.6 && z > 15.0 && z < 23.0) {
            const dx = Math.abs(x), dz = Math.abs(z - 19.0);
            if (dx + dz < 2.2) return cyanOn;
            if (dx + dz < 3.8) return prismC;
            return door;
          }
          if (Math.abs(x) > 7.1) return concHi;
          return (Math.abs(z - 8.2) < 0.6) ? door : conc;
        }
        return (Math.abs((z % 6)) < 0.5) ? door : conc;
      });
      // 上部庇と足元の雪だまり
      S.box(0, 12.8, 7.6, 5.2, 1.2, 0.9, concHi);
      S.ell(-9.5, 11.5, -5.8, 4.2, 3.6, 2.2, snow);
      S.ell(9.0, 11.5, -5.8, 4.0, 3.4, 2.0, snow);
    });

    // 静かに舞う雪粒
    const seeds = [
      [16, 12, 0], [64, 18, 12], [22, 46, 24], [60, 42, 36], [42, 8, 18], [14, 30, 6], [68, 32, 30]
    ];
    for (let i = 0; i < seeds.length; i++) {
      const [bx, by, off] = seeds[i];
      const u = ((t + off) % N) / N;
      const fx = Math.max(4, Math.min(75, bx - Math.sin(u * Math.PI * 2) * 3));
      const fy = 6 + ((by + u * 64) % 64);
      S.flake(fx, fy, i < 2);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return botanical_seed_vault_iso;
},
function(){
const golf_tee_putting_cup_iso = (() => {
  // カップに沈むパターと白球　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 51, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    // 芝円盤（カップ位置に実穴が凹む！）
    greenWithCup(z0, z1, rDisk, hx0, hy0, rCup, mat, pat) {
      add(4, { c: [0, 0, (z0 + z1) / 2], q: [z0, z1, rDisk, hx0, hy0, rCup], r: Math.hypot(rDisk, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    scr
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 4) {
      const [z0, z1, rD, hx0, hy0, rC] = p.q;
      const B = ox + oy, C = ox * ox + oy * oy - rD * rD;
      const D = B * B - 2 * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / 2, sb = (-B + sq) / 2;
      const lo = sa > z0 ? sa : z0;
      if (sb >= z1) {
        if (z1 < lo) return false;
        s = z1; hnx = 0; hny = 0; hnz = 1;
        const vx = ox + s - hx0, vy = oy + s - hy0;
        if (vx * vx + vy * vy < rC * rC) {
          hin = true;
          const Bc = (ox - hx0) + (oy - hy0), Cc = (ox - hx0) * (ox - hx0) + (oy - hy0) * (oy - hy0) - rC * rC;
          const Dc = Bc * Bc - 2 * Cc;
          const wall = Dc > 0 ? (-Bc - Math.sqrt(Dc)) / 2 : -1e9;
          const zBot = z1 - 3.6;
          if (zBot >= wall) { s = zBot; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ox + s - hx0, wy = oy + s - hy0, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.25;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ox + s, y = oy + s, l = Math.hypot(x, y) || 1;
        hnx = x / l; hny = y / l; hnz = 0;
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
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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

  const grass = ramp("#4ea843", 0.44), grassHi = ramp("#72cc58", 0.3), soil = ramp("#6b442a", 0.56);
  const cupRim = ramp("#eef3f9", 0.32), cupDark = flat("#1e1a28");
  const pole = ramp("#c8d2e0", 0.38), flag = ramp("#e63946", 0.42);
  const grip = ramp("#2e2b38", 0.58), steel = ramp("#b4c0d2", 0.4), ballW = ramp("#f7f9fc", 0.25);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const cupX = 6.0, cupY = -4.0;

    // 緑の芝円盤（カップ穴が実際に凹んでいる！）
    S.greenWithCup(-8.5, -2.5, 19.2, cupX, cupY, 3.6, grass, (x, y, z, inn, nz) => {
      if (inn && nz > 0.5) return cupDark;
      if (inn) return cupRim;
      if (nz < 0.5) return z > -4.6 ? grass : soil;
      if (Math.hypot(x - cupX, y - cupY) < 4.5) return cupRim;
      return (Math.floor((x + 30) / 5.5) % 2 === 0) ? grassHi : grass;
    });

    // 旗棒と風にはためく赤い三角形の旗
    S.line_(() => {
      S.cyl(cupX, cupY, -5.8, 25.0, 0.9, 0.8, pole);
      S.grp(() => {
        for (let k = 0; k < 6; k++) {
          const h = (6 - k) * 0.85;
          const wave = Math.sin(ph * 2 - k * 0.65) * k * 0.28;
          S.box(cupX + 1.0 + k * 2.0, cupY + wave, 20.8, 1.35, 0.75, h, flag);
        }
      });
    });

    // パタークラブの打ち込み運動
    const swing = t < 8 ? Math.sin((t / 8) * Math.PI) * 0.32 : 0;
    S.line_(() => {
      S.rot(mul(Rz(-0.22), Ry(0.28 - swing)), [-15, 7, 15]);
      S.chain([[-15, 7, 19], [-12.5, 5.2, 6], [-11.5, 4.4, -0.2]], 1.0, 0.9, pole, null, 1.3);
      S.chain([[-15, 7, 20], [-14.2, 6.4, 14]], 1.45, 1.35, grip, null, 1.3);
      S.box(-10.2, 3.8, -0.4, 3.0, 1.4, 1.4, steel);
      S.end();
    });

    // 白いゴルフ球がころんとカップへ吸い込まれ、星が弾ける！
    let bx = -8.0, by = 3.2, bz = -0.3;
    if (t >= 4 && t < 24) {
      const u = (t - 4) / 20;
      const e = 1 - (1 - u) * (1 - u);
      bx = -8.0 + (cupX - -8.0) * e;
      by = 3.2 + (cupY - 3.2) * e;
    } else if (t >= 24 && t < 31) {
      const u = (t - 24) / 7;
      bx = cupX; by = cupY; bz = -0.3 - u * 4.5;
    } else if (t >= 31) {
      bx = -8.0; by = 3.2; bz = -0.3;
    }
    if (t < 30 || t >= 36) {
      S.ball([bx, by, bz], 2.25, ballW, (x, y, z) => (Math.sin(x * 3) * Math.cos(y * 3) > 0.85 && z < bz + 1.0) ? pole : ballW);
    }

    // カップインの星バースト
    if (t >= 26 && t < 36) {
      const r = [1, 2, 3, 3, 2, 2, 1, 1, 0, 0][t - 26];
      if (r > 0) {
        S.star([cupX - 1.5, cupY + 1.5, 4.5 + (t - 26) * 0.6], r, hx("#ffe866"));
        S.star([cupX + 2.5, cupY - 1.0, 2.5 + (t - 26) * 0.4], Math.max(0, r - 1), hx("#ffffff"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return golf_tee_putting_cup_iso;
},
function(){
const accordion_busker_girl_iso = (() => {
  // 蛇腹を奏でる赤い帽子の楽士　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], notes = [], curM = null, curT = null;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    note(x, y, c) { notes.push([Math.round(x), Math.round(y), c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = 1;
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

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
  function render(t) {
    prims = []; stamps = []; notes = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    LL = Math.hypot(LX, LY, LZ);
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
      }
    }
    // 音符スタンプ（縁取り付きでくっきり）
    const notePts = [[0, 0], [0, -1], [0, -2], [0, -3], [0, -4], [1, -4], [2, -3], [-1, 0], [-2, 0], [-2, -1], [-1, -1]];
    for (const [nx, ny, c] of notes) {
      for (const [dx, dy] of notePts) {
        const x = nx + dx, y = ny + dy;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (!buf[(y + oy) * size + (x + ox)]) put(x + ox, y + oy, OUT);
        }
      }
      for (const [dx, dy] of notePts) put(nx + dx, ny + dy, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const skin = ramp("#f5c2a0", 0.34), hair = ramp("#6b3f24", 0.54), beret = ramp("#df3840", 0.44);
  const coat = ramp("#d94a48", 0.46), shirt = ramp("#f6f2e8", 0.25), skirt = ramp("#3872d9", 0.46), skirtDk = ramp("#234a9c", 0.56);
  const boot = ramp("#593220", 0.56), bell = ramp("#f7efdc", 0.28), bellDk = ramp("#9d8882", 0.48), accRed = ramp("#c93038", 0.46);
  const facePal = { K: hx("#26161f"), P: hx("#f08d92"), M: hx("#c94a52") };
  const faceRows = [
    "K...K",
    "P.M.P"
  ];
  const noteColors = [hx("#ffd84f"), hx("#58a8ff"), hx("#ff789e")];

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const squeeze = 1.0 + Math.sin(ph * 2) * 0.36; // 蛇腹の伸縮！
    const bob = Math.sin(ph * 2) * 0.9;
    const sway = Math.sin(ph) * 0.08;
    const baseM = Rz(sway);

    S.rot(baseM, [0, 0, 0], [0, 0, bob * 0.3]);

    // 脚と濃い茶色のブーツ
    S.grp(() => {
      S.ell(-2.4, 3.0, -14.2, 3.2, 4.0, 2.6, boot);
      S.ell(3.0, -2.4, -14.2, 4.0, 3.2, 2.6, boot);
      S.cyl(-2.4, 2.4, -12.0, -6.5, 2.2, 2.2, skin);
      S.cyl(2.4, -2.4, -12.0, -6.5, 2.2, 2.2, skin);
    });

    // 青いプリーツスカート
    S.cyl(0, 0, -8.5, 0.2, 9.6, 5.8, skirt, (x, y) => {
      const ang = Math.atan2(y, x);
      return Math.sin(ang * 8) > 0.2 ? skirt : skirtDk;
    });

    // 赤い上着と白い襟
    S.grp(() => {
      S.box(0, 0, 4.5, 5.6, 5.4, 4.8, coat);
      S.cyl(0, 0, 8.6, 10.6, 4.2, 3.4, shirt);
    });

    // 胸元で伸縮する本物の3Dアコーディオンと両手
    S.line_(() => {
      const half = 4.6 * squeeze;
      const pv = [6.2, 6.2, 5.0];
      S.rot(mul(baseM, Rz(0.78)), pv, [0, 0, bob * 0.3]);
      // 伸縮する蛇腹（アイボリーの波打ちプリーツ）
      S.box(pv[0], pv[1], pv[2], half, 3.2, 3.4, bell, (x) => {
        const rib = Math.floor(((x - pv[0]) / Math.max(0.6, squeeze)) * 1.6);
        return (rib & 1) === 0 ? bell : bellDk;
      });
      // 左右の赤い木製ケースと鍵盤
      S.box(pv[0] - half - 1.7, pv[1], pv[2], 1.7, 3.5, 3.8, accRed);
      S.box(pv[0] + half + 1.7, pv[1], pv[2], 1.7, 3.5, 3.8, accRed, (x, y, z) => (y > pv[1] + 2.6 && Math.abs(Math.round(z)) % 2 === 0) ? bell : accRed);
      // 両手が蛇腹と一緒に開閉
      S.ball([pv[0] - half - 3.0, pv[1] + 0.6, pv[2] + 0.2], 2.0, skin);
      S.ball([pv[0] + half + 3.0, pv[1] + 0.6, pv[2] + 0.2], 2.0, skin);
      S.rot(baseM, [0, 0, 0], [0, 0, bob * 0.3]);
    });

    // 可愛い頭部・ボブヘア・赤いベレー帽
    S.line_(() => {
      const headM = mul(baseM, mul(Ry(Math.sin(ph) * 0.08), Rx(-0.04)));
      S.rot(headM, [0, 0, 10], [0, 0, bob * 0.3]);
      S.ell(0, 0, 15.6, 8.6, 8.6, 8.2, skin);
      // 茶色いボブヘア（後ろ髪＋左右の房＋前髪）
      S.ell(-2.0, -2.0, 17.5, 9.2, 9.2, 7.6, hair);
      S.ell(-5.5, 5.5, 13.6, 3.4, 3.4, 5.2, hair);
      S.ell(5.5, -5.5, 13.6, 3.4, 3.4, 5.2, hair);
      S.ell(4.5, 4.5, 20.6, 6.4, 6.4, 2.8, hair);
      // 明るい笑顔スタンプ
      S.stamp([6.6, 6.6, 15.6], faceRows, facePal, 14);
      // 赤いベレー帽（斜めかぶり＋てっぺんのつまみ）
      S.rot(mul(headM, mul(Rx(0.28), Ry(-0.22))), [0, 0, 22], [0, 0, bob * 0.3]);
      S.ell(-0.8, -0.8, 22.8, 10.6, 10.4, 4.0, beret);
      S.cyl(-0.8, -0.8, 25.8, 28.4, 1.3, 1.1, beret);
      S.end();
    });

    S.end();

    // 蛇腹が伸び縮みするたびに浮かぶ音符
    const slots = [
      [18, 30, 0], [60, 24, 16], [62, 42, 32]
    ];
    for (let i = 0; i < 3; i++) {
      const [bx, by, off] = slots[i];
      const u = ((t + off) % N) / N;
      if (u < 0.78) {
        const ny = by - u * 18;
        const nx = bx + Math.sin(u * Math.PI * 2 + i) * 3;
        S.note(nx, ny, noteColors[i]);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return accordion_busker_girl_iso;
},
function(){
const braided_copper_strap_iso = (() => {
  // 編み込み銅線の平たい金属帯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 16, 46], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff8e0");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe88a")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][d], c); } }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0, rx, ry, rz, rdx, rdy, rdz) {
    const M = p.M;
    const ox = M ? rx + M[0] * X0 + M[3] * Y0 : X0;
    const oy = M ? ry + M[1] * X0 + M[4] * Y0 : Y0;
    const oz = M ? rz + M[2] * X0 + M[5] * Y0 : 0;
    const dx = rdx, dy = rdy, dz = rdz;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl, nP = P.length;
      for (let i = 0; i < nP; i += 4) {
        const a = P[i], b = P[i + 1], c = P[i + 2];
        const den = a * dx + b * dy + c * dz;
        const num = P[i + 3] - (a * ox + b * oy + c * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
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
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }

  const copperDark = ramp("#8c3e1b", 0.56);
  const copperMid = ramp("#c66228", 0.48);
  const copperLit = ramp("#ea883a", 0.42);
  const copperShine = ramp("#ffbb5c", 0.3);
  const copperHot = flat("#fff2b0");
  const brass = ramp("#d9a93c", 0.48);
  const brassRim = ramp("#e8c35c", 0.4);
  const holeDark = flat("#2c1926");
  const edgeTrim = ramp("#a54a1e", 0.52);

  // Smooth 3D S-curve centerline for the braided copper strap
  function spine(u) {
    const x = -22 + u * 44;
    const y = Math.sin((u - 0.5) * Math.PI * 1.15) * 6.5;
    const z = Math.sin((u - 0.5) * Math.PI * 1.6) * 5.2 + Math.cos((u - 0.5) * Math.PI) * 2.2;
    return [x, y, z];
  }

  // Precompute static true-3D raycasted G-buffer (depth, object id, shading, local braid params)
  const gIdx = [], gShade = new Uint8Array(len), gKind = new Uint8Array(len);
  const gU = new Float32Array(len), gLy = new Float32Array(len), gLz = new Float32Array(len);
  const gHalfW = new Float32Array(len), gHalfT = new Float32Array(len), gEdge = new Uint8Array(len);
  const gHole = new Uint8Array(len), gCollar = new Uint8Array(len), gIsSeam = new Uint8Array(len);
  const baseBuf = new Uint32Array(len);

  function buildStatic() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const SEGS = 16;
    S.grp(() => {
      for (let i = 0; i < SEGS; i++) {
        const u0 = i / SEGS, u1 = (i + 1) / SEGS, um = (u0 + u1) * 0.5;
        const p0 = spine(u0), p1 = spine(u1), pm = spine(um);
        const tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
        const segLen = Math.hypot(tx, ty, tz);
        const yaw = Math.atan2(ty, tx);
        const pitch = -Math.asin(Math.max(-0.99, Math.min(0.99, tz / segLen)));
        const M = mul(Rz(yaw), Ry(pitch));
        const halfW = 7.4 - 0.8 * Math.pow(Math.abs(um - 0.5) * 2, 4);
        const halfT = 2.0;
        S.rot(M, [0, 0, 0], pm);
        S.box(0, 0, 0, segLen * 0.65, halfW, halfT, copperMid, { kind: 1, um, halfW, halfT });
        S.end();
      }
    });
    for (const end of [-1, 1]) {
      const uA = end < 0 ? 0.0 : 1.0;
      const uB = end < 0 ? 0.06 : 0.94;
      const pA = spine(uA), pB = spine(uB);
      const tx = pA[0] - pB[0], ty = pA[1] - pB[1], tz = pA[2] - pB[2];
      const lenAB = Math.hypot(tx, ty, tz) || 1;
      const yaw = Math.atan2(ty, tx);
      const pitch = -Math.asin(Math.max(-0.99, Math.min(0.99, tz / lenAB)));
      const M = mul(Rz(yaw), Ry(pitch));
      S.rot(M, [0, 0, 0], pA);
      S.grp(() => {
        S.box(-1.6, 0, 0, 2.2, 7.6, 2.75, brassRim, { kind: 2, um: uA });
        const lugPts = [[0.2, -5.6], [4.6, -5.6], [6.6, -3.5], [6.6, 3.5], [4.6, 5.6], [0.2, 5.6]];
        S.vpr(-1.55, 1.55, lugPts, brass, { kind: 3, um: uA });
        S.cyl(-1.6, -4.2, 2.4, 3.1, 0.9, 0.7, brassRim, { kind: 4, um: uA });
        S.cyl(-1.6, 4.2, 2.4, 3.1, 0.9, 0.7, brassRim, { kind: 4, um: uA });
      }, true);
      S.end();
    }

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); baseBuf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      let rx0 = 0, ry0 = 0, rz0 = 0, rdx = 1, rdy = 1, rdz = 1;
      if (M) {
        const t = p.t, tx = -t[0], ty = -t[1], tz = -t[2];
        rx0 = M[0] * tx + M[3] * ty + M[6] * tz;
        ry0 = M[1] * tx + M[4] * ty + M[7] * tz;
        rz0 = M[2] * tx + M[5] * ty + M[8] * tz;
        rdx = M[0] + M[3] + M[6]; rdy = M[1] + M[4] + M[7]; rdz = M[2] + M[5] + M[8];
      }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0, rx0, ry0, rz0, rdx, rdy, rdz)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
          const info = p.pat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; col[i] = 1;
          gShade[i] = sh; gKind[i] = info.kind;
          gU[i] = info.kind === 1 ? info.um + hlx * 0.0227 : info.um;
          gLy[i] = hly; gLz[i] = hlz;
          gHalfW[i] = info.halfW || 0; gHalfT[i] = info.halfT || 0;
          gEdge[i] = info.kind === 1 && hlz < (info.halfT || 0) - 0.45 && Math.abs(hly) > (info.halfW || 0) - 0.55 ? 1 : 0;
          gHole[i] = info.kind === 3 ? (Math.hypot(hlx - 3.3, hly) < 2.1 ? 1 : (Math.hypot(hlx - 3.3, hly) < 2.95 && hlz > 1.0 ? 2 : 0)) : 0;
          gCollar[i] = info.kind === 2 && Math.abs(hlx + 1.6) < 0.6 ? 1 : 0;
          lin[i] = info.kind === 1 ? copperDark[0] : brass[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
          continue;
        }
        let seam = 0;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { seam = 1; break; }
        }
        gIsSeam[i] = seam;
        if (seam) baseBuf[i] = lin[i];
        else gIdx.push(i);
      }
    }
  }
  buildStatic();

  function render(t) {
    sparks = [];
    buf.set(baseBuf);
    const wavePos = (t / N) * 1.55 - 0.25;
    for (let idx = 0; idx < gIdx.length; idx++) {
      const i = gIdx[idx];
      const u = gU[i];
      const dist1 = Math.abs(((u - wavePos) % 1.55 + 1.55) % 1.55);
      const dist2 = Math.abs(((u - (wavePos - 0.65)) % 1.55 + 1.55) % 1.55);
      const shw = Math.max(dist1 < 0.075 ? 2 : (dist1 < 0.19 ? 1 : 0), dist2 < 0.08 ? 1 : 0);
      const k = gKind[i];
      let r = copperMid;
      if (k === 1) {
        const ly = gLy[i], lz = gLz[i], hw = gHalfW[i];
        if (gEdge[i]) {
          const sideStrand = Math.sin((u * 44 + lz * 1.4) * 1.15);
          r = sideStrand > 0.35 ? (shw ? copperShine : copperLit) : (sideStrand < -0.35 ? copperDark : edgeTrim);
        } else if (Math.abs(ly) > hw - 1.0) {
          r = Math.sin(u * 62 + (ly > 0 ? 0.5 : 2.1)) > 0.15 ? (shw ? copperShine : copperLit) : copperDark;
        } else {
          const u52 = u * 52, ly9 = ly * 0.92;
          const sA = Math.sin(u52 + ly9), sB = Math.sin(u52 - ly9);
          const over = sA > sB, crest = over ? sA : sB, trough = over ? sB : sA;
          if (crest > 0.55 && trough < 0.25) r = shw === 2 ? copperHot : (shw === 1 ? copperShine : (over ? copperLit : copperMid));
          else if (crest > -0.05) r = shw === 2 ? copperShine : (over ? copperMid : copperDark);
          else r = copperDark;
        }
      } else if (k === 2) {
        r = gCollar[i] ? brass : (shw ? copperShine : brassRim);
      } else if (k === 3) {
        const h = gHole[i];
        r = h === 1 ? holeDark : (h === 2 ? brassRim : (shw ? copperShine : brass));
      } else {
        r = brassRim;
      }
      buf[i] = r[gShade[i]];
    }
    if (wavePos > 0.02 && wavePos < 0.96) {
      const sp = spine(wavePos + 0.02);
      S.tw(t, t, [sp[0], sp[1] - 2.2, sp[2] + 3.2], hx("#ffe88a"));
    }
    S.tw(t, 12, [-16, -2, 3.5], hx("#fff3c2"));
    S.tw(t, 34, [15, 2, 1.2], hx("#ffe37e"));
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
return braided_copper_strap_iso;
},
function(){
const garden_bulb_planter_iso = (() => {
  // 球根を植える円筒形の穴掘り器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 61, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 56], L = [252, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#dff4ff")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][d], c); } }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) {
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        const rx = ux + zb * dx, ry = uy + zb * dy, rcap = q[4] + kk * ((dz > 0 ? q[3] : q[2]) - q[2]);
        if (rx * rx + ry * ry > rcap * rcap) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * C;
        if (D < 0) return false;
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

  const green = ramp("#55a94c", 0.52);
  const greenDark = ramp("#337636", 0.52);
  const greenCap = ramp("#72c45e", 0.44);
  const steel = ramp("#b4c0cf", 0.5);
  const steelHi = ramp("#dde7f2", 0.35);
  const steelDk = ramp("#7a8699", 0.55);
  const tickInk = flat("#2c2538");
  const red = ramp("#d13d3a", 0.48);
  const innerCav = flat("#2c2432");
  const seamSteel = ramp("#8b99ab", 0.5);

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const twist = Math.sin(phase) * 0.62;
    const bob = Math.sin(phase * 2) * 2.2;
    const baseM = Rz(twist - 0.35);

    S.rot(baseM, [0, 0, 0], [0, 0, 3 + bob]);

    // 1. Hollow lower dark shadow core inside serrated cutting mouth
    S.cyl(0, 0, 1.5, 6.2, 10.2, 10.6, innerCav);

    // 2. Main steel tapered cylindrical corer barrel with serrated bottom teeth cut out cleanly!
    const barrelPat = (x, y, z) => {
      const ang = Math.atan2(y, x);
      // Serrated sharp saw-teeth around the bottom edge (z < 6.4)
      if (z < 6.4) {
        const tooth = ((ang / (Math.PI * 2) * 14) % 1 + 1) % 1;
        const tri = 1 - Math.abs(tooth * 2 - 1);
        const cutZ = 6.2 - tri * 5.0;
        if (z < cutZ) return null;
        return z < cutZ + 1.0 ? steelHi : steel;
      }
      // Subtle top & bottom rolled metal crimp ridges
      if (z > 27.6) return steelDk;
      if (z > 26.2) return steelHi;
      // Vertical steel seam rib on the back side
      if (Math.abs(ang + 1.8) < 0.08) return seamSteel;
      // Depth-gauge ruler markings on the front face (around ang = 0.55)
      if (ang > 0.25 && ang < 0.85 && z > 9 && z < 23.5) {
        const rel = z - 9.5;
        const isTick = (rel % 3.4) < 0.85;
        const isSpine = Math.abs(ang - 0.55) < 0.055;
        if (isSpine && rel < 13) return tickInk;
        if (isTick && ang > 0.36 && ang < 0.74) {
          const longTick = ((Math.round(rel / 3.4) % 2) === 0);
          if (longTick || (ang > 0.42 && ang < 0.68)) return tickInk;
        }
      }
      // Crisp vertical brushed metallic reflection stripe
      if (ang > 1.7 && ang < 2.15) return steelHi;
      if (ang > -0.6 && ang < -0.15) return steelDk;
      return steel;
    };
    S.cyl(0, 0, 1.0, 29.0, 11.4, 12.6, steel, barrelPat);

    // 3. Red spring-release button & side bracket lever (attached to the barrel)
    S.line_(() => {
      S.grp(() => {
        S.box(12.8, -1.6, 23.2, 2.2, 2.4, 3.6, steelDk);
        S.box(14.6, -1.6, 24.4, 2.1, 2.3, 2.5, red);
        S.cyl(15.6, -1.6, 23.2, 26.2, 1.5, 1.3, red);
      });
    });

    // 4. Stepped upper steel dome flange collar
    S.cyl(0, 0, 28.8, 30.8, 13.0, 11.8, steelDk);
    S.cyl(0, 0, 30.6, 32.0, 10.2, 6.2, steelHi);

    // 5. Sturdy green stem connecting dome collar to ergonomic T-handle
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 31.4, 35.0, 4.8, 3.6, greenDark);
        S.cyl(0, 0, 34.4, 41.2, 3.1, 3.4, green);
        S.box(0, 0, 40.4, 4.6, 4.1, 2.6, greenDark);
      });
    });

    // 6. Ergonomic green horizontal T-handle bar (cylinder aligned along X axis)
    const gripM = mul(baseM, Ry(Math.PI * 0.5));
    S.line_(() => {
      S.grp(() => {
        S.rot(gripM, [0, 0, 0], [0, 0, 44.5 + bob]);
        S.cyl(0, 0, -16.8, 16.8, 4.1, 4.1, green, (lx, ly, lz) => {
          const band = Math.abs(lz);
          if (band > 13.8) return greenCap;
          if (band < 3.6) return greenDark;
          return ((Math.sin(lz * 1.15) > 0.65) ? greenDark : green);
        });
        S.ell(0, 0, -16.8, 4.1, 4.1, 2.3, greenCap);
        S.ell(0, 0, 16.8, 4.1, 4.1, 2.3, greenCap);
      });
    });

    S.rot(baseM, [0, 0, 0], [0, 0, 3 + bob]);
    S.tw(t, 10, [-9.5, 6.5, 16.5], hx("#e8f8ff"));
    S.tw(t, 34, [4.5, 10.5, 8.0], hx("#d6f0ff"));
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return garden_bulb_planter_iso;
},
function(){
const dental_explorer_probe_iso = (() => {
  // 歯間を整える歯科用探針　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 26, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n, j) : mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#bceeff")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][d], c); } }
  };

  const LX = -0.35, LY = 0.56, LZ = 0.75, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) {
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
        else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  const silver = ramp("#b4c6dc", 0.5);
  const silverHi = ramp("#e0eefc", 0.34);
  const silverDk = ramp("#7d90aa", 0.55);
  const teal = ramp("#4ba69e", 0.48);
  const tealHi = ramp("#7ad4ca", 0.36);
  const sheen = flat("#f6fdff");

  // Octagonal cross-section profile for precision surgical handle
  const octPts = [];
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4 + Math.PI / 8;
    octPts.push([Math.cos(a) * 3.7, Math.sin(a) * 3.7]);
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const sweepZ = -34 + ((t / N) * 1.45) * 68;
    // Gentle rocking tilt in 3D as the clean gleam glides across the metal
    const tilt = Math.sin(phase) * 0.09;
    const roll = Math.sin(phase) * 0.25;
    // Orient diagonally across the iso plane from lower-left to upper-right
    const M = mul(Rz(-0.76), mul(Ry(0.86 + tilt), Rz(roll)));

    S.rot(M, [0, 0, 0], [0, 0, 0]);

    // 1. Octagonal stainless-steel grip handle with diamond knurling and teal center band
    const handlePat = (lx, ly, lz) => {
      const ds = Math.abs(lz - sweepZ);
      if (ds < 3.4) return sheen;
      if (ds < 6.5) return silverHi;
      // Anodized teal identification ring in the middle
      if (Math.abs(lz) < 4.8) return ds < 9 ? tealHi : teal;
      if (Math.abs(lz) < 5.7) return silverDk;
      // Textured diamond knurled grip zones flanking the center band
      if (Math.abs(lz) > 6.5 && Math.abs(lz) < 17.5) {
        const ang = Math.atan2(ly, lx);
        const hatch = Math.sin(lz * 2.1 + ang * 4.0) * Math.sin(lz * 2.1 - ang * 4.0);
        if (hatch > 0.25) return silverHi;
        if (hatch < -0.25) return silverDk;
      }
      return silver;
    };
    S.vpr(-19.5, 19.5, octPts, silver, handlePat);

    // 2. Smooth tapered necks extending from both ends of the grip handle
    const neckPat = (zOffset) => (lx, ly, lz) => {
      const ds = Math.abs(lz + zOffset - sweepZ);
      return ds < 3.8 ? sheen : (ds < 7.0 ? silverHi : silver);
    };
    S.grp(() => {
      S.cyl(0, 0, 19.0, 26.8, 3.1, 1.85, silver, neckPat(0));
      S.cyl(0, 0, -26.8, -19.0, 1.85, 3.1, silver, neckPat(0));
    });

    // 3. Upper curved shepherd-hook explorer tip (z > 26.8)
    const hookMat = (u) => {
      const zApprox = 26.8 + u * 9;
      const ds = Math.abs(zApprox - sweepZ);
      if (ds < 4.5) return sheen;
      if (ds < 8.0) return silverHi;
      return silver;
    };
    S.chain([
      [0, 0, 26.4],
      [-0.8, 2.2, 29.8],
      [-0.2, 5.2, 32.0],
      [1.8, 7.6, 30.8],
      [2.6, 7.2, 27.6]
    ], 1.75, 0.72, hookMat, null, 0.7);

    // 4. Lower curved explorer tip (z < -26.8), curving counter-side for balanced silhouette
    const hookMatLow = (u) => {
      const zApprox = -26.8 - u * 9;
      const ds = Math.abs(zApprox - sweepZ);
      if (ds < 4.5) return sheen;
      if (ds < 8.0) return silverHi;
      return silver;
    };
    S.chain([
      [0, 0, -26.4],
      [1.0, -2.0, -29.8],
      [0.6, -5.0, -32.2],
      [-1.4, -7.2, -30.5],
      [-2.0, -6.2, -27.5]
    ], 1.75, 0.72, hookMatLow, null, 0.7);

    // Crisp sparkle bursts as the light sweep reaches each delicate tip
    S.tw(t, 4, [-2.0, -6.2, -27.5], hx("#d0f4ff"));
    S.tw(t, 36, [2.6, 7.2, 27.6], hx("#d0f4ff"));
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return dental_explorer_probe_iso;
},
function(){
const banksia_cone_blossom_iso = (() => {
  // 黄金のブラシ花咲くバンクシア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 18, 48], L = [255, 248, 210];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff9dc");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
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
  const leafPlanesCache = polyPlanes([
    [1.5, -2.5], [13.5, -6.8], [22.6, -3.5], [27.5, 0.0],
    [22.6, 3.5], [13.5, 6.8], [1.5, 2.5]
  ]).concat([[0, 0, 1, 0.9], [0, 0, -1, -0.9]]).flat();
  const [leafC, leafR] = [[14.5, 0, 0], 14.2];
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
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe670")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][d], c); } }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0, rx0, ry0, rz0, rdx, rdy, rdz) {
    const M = p.M;
    const ox = M ? rx0 + M[0] * X0 + M[3] * Y0 : X0;
    const oy = M ? ry0 + M[1] * X0 + M[4] * Y0 : Y0;
    const oz = M ? rz0 + M[2] * X0 + M[5] * Y0 : 0;
    const dx = rdx, dy = rdy, dz = rdz;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl, nP = P.length;
      for (let i = 0; i < nP; i += 4) {
        const a = P[i], b = P[i + 1], c = P[i + 2];
        const den = a * dx + b * dy + c * dz;
        const num = P[i + 3] - (a * ox + b * oy + c * oz);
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

  const leafDark = ramp("#2b6e35", 0.54);
  const leafMid = ramp("#418e3b", 0.48);
  const leafVein = ramp("#6db34a", 0.42);
  const stem = ramp("#6b4c2d", 0.56);
  const coneBase = ramp("#b46b1a", 0.54);
  const gold = ramp("#e8a828", 0.46);
  const goldLit = ramp("#ffd448", 0.34);
  const goldHot = flat("#fff2a2");

  // Bold serrated saw-tooth emerald leaves framing the golden cone collar
  const leafPts = [
    [1.5, -2.5], [6.5, -6.0], [8.8, -3.7], [13.5, -6.8], [15.8, -4.2],
    [20.2, -5.8], [22.6, -3.5], [27.5, -0.3], [27.5, 0.3],
    [22.6, 3.5], [20.2, 5.8], [15.8, 4.2], [13.5, 6.8], [8.8, 3.7], [6.5, 6.0], [1.5, 2.5]
  ];
  const leafAngles = [0.22, 1.1, 2.02, 2.95, 3.92, 4.88, 5.68];

  // Precompute static true-3D raycasted leaves + cone geometry; shimmer wave & gentle sway stay razor-fast
  const gIdx = [], gShade = new Uint8Array(len), gKind = new Uint8Array(len);
  const gZ = new Float32Array(len), gAng = new Float32Array(len);
  const gHelix = new Float32Array(len), gBristle = new Float32Array(len);
  const baseBuf = new Uint32Array(len);

  function buildStatic() {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    S.cyl(0, 0, -2.5, 11.5, 3.4, 2.9, stem, { kind: 0 });
    S.grp(() => {
      for (let i = 0; i < leafAngles.length; i++) {
        const ang = leafAngles[i];
        const tilt = 0.36 + (i % 2) * 0.22;
        const mLeaf = mul(Rz(ang), Ry(tilt));
        const lMat = i % 2 === 0 ? leafMid : leafDark;
        S.rot(mLeaf, [0, 0, 0], [0, 0, 8.2 + (i % 2) * 2.0]);
        add(0, { pl: leafPlanesCache, c: leafC, r: leafR, mat: lMat, pat: { kind: 1, lMat } });
      }
    });
    S.end();
    S.grp(() => {
      S.cyl(0, 0, 9.8, 37.8, 9.2, 8.9, gold, { kind: 2 });
      S.ell(0, 0, 37.8, 8.9, 8.9, 5.8, gold, { kind: 2 });
      S.ell(0, 0, 9.8, 9.2, 9.2, 4.0, coneBase, { kind: 2 });
    });
    S.grp(() => {
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        S.ell(Math.cos(a) * 4.2, Math.sin(a) * 4.2, 43.0, 1.35, 1.35, 1.6, goldLit, { kind: 3, k });
      }
    });
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); baseBuf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      let rx0 = 0, ry0 = 0, rz0 = 0, rdx = 1, rdy = 1, rdz = 1;
      if (M) {
        const t = p.t, tx = -t[0], ty = -t[1], tz = -t[2];
        rx0 = M[0] * tx + M[3] * ty + M[6] * tz;
        ry0 = M[1] * tx + M[4] * ty + M[7] * tz;
        rz0 = M[2] * tx + M[5] * ty + M[8] * tz;
        rdx = M[0] + M[3] + M[6]; rdy = M[1] + M[4] + M[7]; rdz = M[2] + M[5] + M[8];
      }
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0, rx0, ry0, rz0, rdx, rdy, rdz)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const info = p.pat;
          let mat = p.mat;
          if (info.kind === 1) {
            const ay = Math.abs(hly);
            if (hlx > 5.0 && hlx < 24.5) {
              const tooth = ((hlx - 5.0) % 6.2 + 6.2) % 6.2;
              const maxW = hlx < 14.0 ? (2.5 + (hlx - 5.0) * 0.45) : (6.6 - (hlx - 14.0) * 0.32);
              const cut = maxW - (tooth < 2.2 ? tooth * 1.15 : (tooth < 4.4 ? (4.4 - tooth) * 1.15 : 0));
              if (ay > cut) continue;
              if (ay > cut - 1.1) mat = leafDark;
            }
            if (ay < 0.8) mat = leafVein;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          const sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; col[i] = mat[sh]; lin[i] = mat[0];
          gShade[i] = sh; gKind[i] = info.kind;
          if (info.kind === 2) {
            const a = Math.atan2(hly, hlx);
            gZ[i] = hlz; gAng[i] = a;
            gHelix[i] = Math.sin(hlz * 2.4 + a * 7.0) * Math.sin(hlz * 2.1 - a * 5.0);
            gBristle[i] = Math.sin(a * 16.0 + hlz * 1.4);
          } else if (info.kind === 3) gZ[i] = info.k;
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) baseBuf[i] = OUT;
          continue;
        }
        let seam = 0;
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 6.0) { seam = 1; break; }
        }
        baseBuf[i] = seam ? lin[i] : col[i];
        if (!seam && gKind[i] >= 2) gIdx.push(i);
      }
    }
  }
  buildStatic();

  function render(t) {
    sparks = [];
    buf.set(baseBuf);
    const phase = (t / N) * Math.PI * 2;
    const sunZ = 10 + ((t / N) * 1.4) * 32;
    const sunA = phase;
    for (let idx = 0; idx < gIdx.length; idx++) {
      const i = gIdx[idx];
      if (gKind[i] === 2) {
        const nearSun = Math.abs(gZ[i] - sunZ) < 5.0 && Math.cos(gAng[i] - sunA) > 0.15;
        const h = gHelix[i], b = gBristle[i];
        const r = (nearSun && (h > 0.1 || b > 0.55)) ? goldHot : ((h > 0.32 || b > 0.68) ? goldLit : (h > -0.18 ? gold : coneBase));
        buf[i] = r[gShade[i]];
      } else {
        buf[i] = ((t + gZ[i] * 12) % 48 < 12 ? goldHot : goldLit)[gShade[i]];
      }
    }
    S.tw(t, 4, [-5.5, 6.2, 36.0], hx("#fff3a0"));
    S.tw(t, 16, [5.8, 7.2, 26.5], hx("#ffe466"));
    S.tw(t, 28, [-6.0, 7.0, 17.5], hx("#fff3a0"));
    S.tw(t, 40, [1.5, 9.2, 32.0], hx("#ffe466"));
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
return banksia_cone_blossom_iso;
},
function(){
const magnet_table_hockey_iso = (() => {
  // 磁石で弾く卓上ミニ対戦盤　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 45, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 18, 56], L = [252, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function world(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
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
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff0a8")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 6) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 0][d], c); } }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  const woodBlue = ramp("#3165b5", 0.54);
  const woodBlueTrim = ramp("#4f87d8", 0.45);
  const ice = ramp("#dcecf8", 0.28);
  const iceLine = ramp("#5790d6", 0.35);
  const goalRed = ramp("#cf3e44", 0.46);
  const slotDark = flat("#1e1a2b");
  const striker = ramp("#3a3a4a", 0.56);
  const strikerKnob = ramp("#565a6e", 0.48);
  const ballWhite = ramp("#f7faff", 0.24);
  const ledWhite = flat("#f5fcff");
  const ledRed = ramp("#e8494c", 0.42);
  const footDark = ramp("#28304a", 0.56);

  // Smooth ping-pong ball rally synced with sliding striker paddles
  function rally(t) {
    const u = (t % N) / N;
    let bx, by, p1x, p2x, hitAt = -1;
    if (u < 0.5) {
      // Ball travels from back-left paddle (y = -11) to front-right paddle (y = +11)
      const k = u / 0.5;
      by = -11 + k * 22;
      // Bounces crisply off right wall mid-flight
      bx = k < 0.48 ? (-6 + (k / 0.48) * 18.5) : (12.5 - ((k - 0.48) / 0.52) * 15.5);
      p1x = -6 + Math.sin(k * Math.PI * 1.4) * 5.0;
      p2x = -3 + Math.cos(k * Math.PI) * 5.5;
      if (t === 0) hitAt = 0;
    } else {
      // Ball travels back from front-right paddle (y = +11) to back-left paddle (y = -11)
      const k = (u - 0.5) / 0.5;
      by = 11 - k * 22;
      // Bounces crisply off left wall mid-flight
      bx = k < 0.52 ? (-3 - (k / 0.52) * 9.5) : (-12.5 + ((k - 0.52) / 0.48) * 6.5);
      p2x = -3 - Math.sin(k * Math.PI * 1.3) * 4.2;
      p1x = -6 + Math.cos(k * Math.PI) * 6.0;
      if (t === 24) hitAt = 1;
    }
    return { bx, by, p1x, p2x, hitAt };
  }

  function build(t) {
    const W = 18.5, L = 21.5;
    const { bx, by, p1x, p2x } = rally(t);

    // 1. Sturdy dark corner feet underneath the blue wooden cabinet
    S.grp(() => {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        S.box(sx * (W - 3.2), sy * (L - 3.2), 1.4, 2.8, 2.8, 1.4, footDark);
      }
    });

    // 2. Main blue wooden cabinet plinth with crisp ice-white playing surface & painted rink lines
    const fieldPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // Red goal slots recessed near both ends
        if (Math.abs(y) > L - 4.2 && Math.abs(x) < 5.0) return slotDark;
        // Red semicircular goal creases
        const dA = Math.hypot(x, y + (L - 3.5));
        const dB = Math.hypot(x, y - (L - 3.5));
        if ((dA > 5.0 && dA < 6.4 && y < -L + 9.8) || (dB > 5.0 && dB < 6.4 && y > L - 9.8)) return goalRed;
        // Blue center line and center face-off circle
        if (Math.abs(y) < 0.75) return iceLine;
        const dc = Math.hypot(x, y);
        if (dc > 5.0 && dc < 6.3) return iceLine;
        if (dc < 1.3) return iceLine;
        return ice;
      }
      // Side bevel trim & front mini scoreboard strip
      if (z < 4.0) return woodBlue;
      if (y > L - 0.5) {
        // Front scoreboard pips & red reset button
        if (Math.abs(z - 5.6) < 1.3) {
          if (Math.abs(x + 9.5) < 1.2 || Math.abs(x + 6.0) < 1.2) return ledWhite;
          if (Math.abs(x - 8.5) < 1.8) return ledRed;
        }
      }
      // Subtle wood grain lines on side rails
      return (Math.abs(z - 4.4) < 0.55) ? woodBlueTrim : woodBlue;
    };
    S.box(0, 0, 5.2, W, L, 3.0, woodBlue, fieldPat);

    // 3. Raised blue wooden cabinet rails framing the rink
    S.grp(() => {
      const railPat = (x, y, z, nz) => {
        if (nz > 0.5) return (Math.abs(x) > W - 1.5 || Math.abs(y) > L - 1.5) ? woodBlue : woodBlueTrim;
        if (y > L - 0.5 && Math.abs(z - 5.6) < 1.3) {
          if (Math.abs(x + 9.5) < 1.2 || Math.abs(x + 6.0) < 1.2) return ledWhite;
          if (Math.abs(x - 8.5) < 1.8) return ledRed;
        }
        return woodBlue;
      };
      // Left & right long side rails
      S.box(-W + 1.5, 0, 9.2, 1.5, L, 2.2, woodBlue, railPat);
      S.box(W - 1.5, 0, 9.2, 1.5, L, 2.2, woodBlue, railPat);
      // Far & near goal end rails (with subtle recessed slot dip)
      S.box(0, -L + 1.5, 9.2, W - 3.0, 1.5, 2.2, woodBlue, (x, y, z, nz) => {
        if (nz < 0.5 && Math.abs(x) < 4.5 && z < 9.5) return slotDark;
        return railPat(x, y, z, nz);
      });
      S.box(0, L - 1.5, 9.2, W - 3.0, 1.5, 2.2, woodBlue, (x, y, z, nz) => {
        if (nz < 0.5 && Math.abs(x) < 4.5 && z < 9.5) return slotDark;
        return railPat(x, y, z, nz);
      });
      // Bright recessed LED score pips protruding subtly on front-left & reset button on right
      S.box(-9.5, L + 0.1, 6.2, 0.9, 0.4, 1.1, ledWhite);
      S.box(-6.0, L + 0.1, 6.2, 0.9, 0.4, 1.1, ledWhite);
      S.box(8.5, L + 0.1, 6.2, 1.2, 0.45, 1.1, ledRed);
    });

    // 4. Two chunky black magnetic striker paddles sliding swiftly left-right
    S.line_(() => {
      for (const [px, py] of [[p1x, -13.0], [p2x, 13.0]]) {
        S.grp(() => {
          S.cyl(px, py, 8.2, 10.2, 4.1, 3.8, striker);
          S.cyl(px, py, 10.1, 13.0, 1.9, 1.6, strikerKnob);
          S.ell(px, py, 13.0, 2.0, 2.0, 1.1, strikerKnob);
        });
      }
    });

    // 5. White glossy game ball bouncing briskly across the ice
    S.line_(() => {
      S.ell(bx, by, 10.6, 2.55, 2.55, 2.55, ballWhite);
    });

    // Impact sparks right when paddles strike the white ball!
    S.tw(t, 0, [p1x + 0.5, -10.5, 12.2], hx("#ffe885"));
    S.tw(t, 24, [p2x - 0.5, 10.5, 12.2], hx("#ffe885"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
return magnet_table_hockey_iso;
}
]);
