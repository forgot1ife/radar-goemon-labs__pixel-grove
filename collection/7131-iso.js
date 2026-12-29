window.pixelBatch("7131-iso",[
function(){
const ceramic_sleeping_cat_pot_iso = (() => {
  // 眠る白猫型の小さな多肉鉢飾り　12fps・48コマ（真の2:1アイソメ立体）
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
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [62, 56, 86], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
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
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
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
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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
  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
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

  const cer = ramp("#e6ecf5", 0.48), earPink = ramp("#ebadba", 0.32);
  const soil = ramp("#523226", 0.52), soilD = ramp("#3a2219", 0.5);
  const leafA = ramp("#50a35d", 0.48), leafB = ramp("#3e947e", 0.48), tipP = ramp("#efa0b2", 0.32);
  const facePal = { e: hx("#3d344a"), n: hx("#e87f98"), c: hx("#f7beca"), w: hx("#ffffff") };

  function leaf(bx, by, bz, yaw, tilt, len, wid, mat) {
    S.line_(() => {
      S.rot(mul(Rz(yaw), Rx(tilt)), [bx, by, bz]);
      const cx = bx, cy = by + len * 0.45, cz = bz;
      S.ell(cx, cy, cz, wid, len * 0.65, 1.5, mat, (x, y) => (y - by > len * 0.98) ? tipP : mat);
      S.end();
    });
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const br = Math.sin(ph);

    // 1. 白磁の丸い猫鉢ボディ（右側〜奥に丸く伏せる）
    S.grp(() => {
      S.ell(4.0, -1.5, 8.8, 15.8, 12.2, 9.6, cer);
      S.cyl(4.0, -1.5, 0.5, 6.2, 13.8, 15.2, cer);
      // 背中上部の鉢の口リムと培養土
      S.tube(4.0, -1.5, 14.5, 18.8, 11.4, 11.8, 2.0, 16.5, cer, (x, y, z, i, nz) => {
        if (i && nz > 0.5) return ((Math.round(x * 7 + y * 13) % 5) === 0) ? soilD : soil;
        return cer;
      });
    });

    // 2. 背中の穴から茂る小さな緑の多肉（呼吸するようにふわり揺れる）
    const sw = br * 0.08, lift = br * 0.55;
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + 0.25 + sw * (i % 2 ? 1 : -1);
      leaf(4.0 + Math.cos(a) * 2.2, -1.5 + Math.sin(a) * 2.2, 18.0 + lift * 0.3, a - Math.PI * 0.5, 0.42 + br * 0.05, 10.5, 3.6, i % 2 ? leafA : leafB);
    }
    for (let i = 0; i < 5; i++) {
      const a = i * (Math.PI * 2 / 5) + 0.5 - sw * 0.8;
      leaf(4.0 + Math.cos(a) * 1.4, -1.5 + Math.sin(a) * 1.4, 20.6 + lift * 0.6, a - Math.PI * 0.5, 0.72 + br * 0.05, 8.2, 2.9, i % 2 ? leafB : leafA);
    }
    S.ell(4.0, -1.5, 22.8 + lift * 0.8, 2.8, 2.8, 2.8, leafA);

    // 3. くるりと巻いたしっぽ（右奥から右手前へ）
    S.line_(() => {
      S.chain([
        [18.0, -3.0, 5.2], [20.5, 2.5, 4.2], [17.0, 9.2, 3.8], [10.0, 11.2, 3.6]
      ], 2.9, 2.5, cer, 1.3);
    });

    // 4. 眠る白猫の頭（左手前にちょこん）＋三角の耳＋閉じた目と桃色の鼻
    S.line_(() => {
      S.grp(() => {
        S.ell(-9.5, 9.2, 11.2, 9.6, 8.8, 8.6, cer);
        // 左耳・右耳
        S.rot(mul(Rz(-0.4), Ry(-0.35)), [-14.2, 6.2, 17.6]);
        S.cyl(-14.2, 6.2, 16.0, 24.5, 3.8, 0.6, cer, (x, y, z) => (y > 6.5 && z < 22.0) ? earPink : cer);
        S.end();
        S.rot(mul(Rz(0.4), Rx(0.32)), [-5.5, 4.8, 17.6]);
        S.cyl(-5.5, 4.8, 16.0, 24.2, 3.6, 0.6, cer, (x, y, z) => (y > 5.2 && z < 21.8) ? earPink : cer);
        S.end();
      });
    });

    // 眠っている愛らしい表情スタンプ（左前面を向く）
    S.stamp([-10.2, 17.2, 10.6], [
      "e...e...e...e",
      ".eee.....eee.",
      "c.....n.....c",
      ".....e.e....."
    ], facePal, 10);

    // 5. 丸くしまった前足
    S.line_(() => {
      S.ell(-6.8, 16.2, 3.0, 3.2, 3.6, 2.8, cer);
      S.ell(-0.8, 14.5, 3.0, 3.0, 3.4, 2.7, cer);
    });

    // 6. 葉の上の露きらめき＋白磁の艶きらり
    const d1 = t % N;
    if (d1 >= 8 && d1 < 16) S.spark([1.5, 4.5, 25.0 + lift], [0, 1, 2, 2, 1, 1, 0, 0][d1 - 8], hx("#d9ffe0"));
    const d2 = (t + 24) % N;
    if (d2 >= 4 && d2 < 12) S.spark([-12.5, 9.2, 18.2], [0, 1, 2, 2, 1, 1, 0, 0][d2 - 4], hx("#e8f0ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ceramic_sleeping_cat_pot_iso;
},
function(){
const beekeeping_hive_tool_iso = (() => {
  // 巣枠を起こす赤い養蜂用金属へら　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [44, 18, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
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
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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

  const red = ramp("#d43335", 0.5), stl = ramp("#9eadc2", 0.48), shine = flat("#ffffff");
  const wax = ramp("#e8ad2a", 0.45), waxHi = flat("#ffe982"), darkHole = flat("#2b1929");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const lever = Math.sin(ph) * 0.16;
    const shinePos = (t % 24) / 24 * 16.0 - 2.0;

    // 養蜂用金属へら：てこのように上下へ小さく傾く
    S.rot(mul(Rz(-0.22), Ry(lever)), [0, 0, 2]);

    S.grp(() => {
      // 平たい赤い塗装鋼鉄ボディ（吊り穴・縁のリベット風凹凸つき）
      S.box(2.0, 0, 2.0, 12.6, 5.4, 1.85, red, (x, y, z) => {
        if (Math.hypot(x - 5.6, y) < 2.1) return darkHole;
        if ((Math.abs(x + 5.4) < 0.8 || Math.abs(x) < 0.8) && Math.abs(y) > 3.0) return stl;
        return red;
      });
      // 手前（-x）の平たい銀刃スクレーパー（蜜蝋の艶と光沢帯）
      S.box(-16.2, 0, 1.5, 6.2, 6.3, 1.25, stl, (x, y, z) => {
        const d = Math.abs((x + 22.0) - shinePos);
        if (d < 1.5) return shine;
        if (z > 2.2 && x < -16.0 && y > -3.5 && y < 3.5) {
          if (Math.hypot(x + 18.8, y + 0.5) < 2.3) return wax;
          if (Math.hypot(x + 17.4, y - 2.3) < 1.7) return wax;
        }
        return stl;
      });
      // 蜜蝋の立体だまり＆小さな雫
      S.line_(() => {
        S.ell(-18.6, -0.4, 3.0, 2.5, 2.2, 1.25, wax, (x, y, z) => z > 3.6 ? waxHi : wax);
        S.ell(-17.0, 2.4, 2.8, 1.8, 1.7, 1.0, wax);
        S.ell(-22.8, 1.2, 1.8, 1.1, 1.0, 0.9, waxHi);
      });
      // 右奥（+x）の大きく曲がったJ字フック（巣枠を起こす銀鉤）
      S.box(16.8, 0, 2.0, 3.0, 5.2, 1.85, stl);
      S.box(19.0, 0, -4.4, 1.55, 5.2, 7.8, stl);
      S.box(18.2, 0, -11.6, 2.3, 5.2, 1.4, stl);
    });

    // きらめき星
    const k1 = t % N;
    if (k1 >= 4 && k1 < 14) S.spark([-21.5, -3.5, 4.2], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][k1 - 4], hx("#d4eaff"));
    const k2 = (t + 22) % N;
    if (k2 >= 2 && k2 < 12) S.spark([-18.4, 0.0, 4.5], [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][k2 - 2], hx("#fff29e"));
    const k3 = (t + 36) % N;
    if (k3 < 8) S.spark([20.6, 0.0, -11.4], [0, 1, 2, 2, 1, 1, 0, 0][k3], WHITE);

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beekeeping_hive_tool_iso;
},
function(){
const embroidered_obi_sash_iso = (() => {
  // 金糸の丸帯と赤い帯締め　12fps・48コマ（ふっくら折り返し立体帯・真の2:1アイソメ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 16, 40], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    // 楕円筒（厚みのある中空帯：innerW）
    ovalTube(cx, cy, z0, z1, rx, ry, w, mat, pat) {
      add(4, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, rx, ry, w], r: Math.hypot(Math.max(rx, ry), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.65), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, ox, oy) {
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 4) {
      // 中空楕円筒（外側＆内壁）
      const q = p.q, ux = ox - q[0], uy = oy - q[1], rx = q[4], ry = q[5], w = q[6];
      const ex = 1 / rx, ey = 1 / ry, px0 = ux / rx, py0 = uy / ry;
      const A = ex * ex + ey * ey, B = px0 * ex + py0 * ey, C = px0 * px0 + py0 * py0 - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3];
        const ix = (ux + s) / (rx - w), iy = (uy + s) / (ry - w);
        if (ix * ix + iy * iy < 1) {
          hin = true;
          const ei = 1 / (rx - w), ej = 1 / (ry - w);
          const Ai = ei * ei + ej * ej, Bi = (ux * ei * ei + uy * ej * ej), Ci = (ux * ei) ** 2 + (uy * ej) ** 2 - 1;
          const Di = Bi * Bi - Ai * Ci;
          if (Di < 0) return false;
          const sw = (-Bi + Math.sqrt(Di)) / Ai;
          if (sw < q[2]) return false;
          s = sw;
          const wx = ux + s, wy = uy + s, l = Math.hypot(wx * ei * ei, wy * ej * ej) || 1;
          hnx = -wx * ei * ei / l; hny = -wy * ej * ej / l; hnz = 0.1;
        } else { hnx = 0; hny = 0; hnz = 1; }
      } else {
        if (sb < lo) return false;
        s = sb;
        const wx = ux + s, wy = uy + s, l = Math.hypot(wx * ex * ex, wy * ey * ey) || 1;
        hnx = wx * ex * ex / l; hny = wy * ey * ey / l; hnz = 0;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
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

  const verm = ramp("#d63b2d", 0.48), lining = ramp("#911824", 0.55);
  const gold = ramp("#f0be40", 0.44), goldHi = flat("#fff4a8");
  const cord = ramp("#c92438", 0.5), obiage = ramp("#f4b6c2", 0.3);

  // 青海波（同心半円の金糸織り模様）
  function seigaiha(u, v) {
    const rw = 12, rh = 6;
    for (let row = 5; row >= 0; row--) {
      const cy = row * rh;
      const off = (row % 2) * (rw / 2);
      for (let ci = -6; ci <= 6; ci++) {
        const cx = off + ci * rw;
        const dx = u - cx, dy = v - cy;
        if (dy < 0) continue;
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) return (Math.abs(d - 5.6) < 0.72 || Math.abs(d - 3.6) < 0.65 || Math.abs(d - 1.7) < 0.6);
      }
    }
    return false;
  }

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const waveX = (t / N) * 56.0 - 28.0;
    const sway = Math.sin(ph) * 1.1;

    // 1. 帯揚げ（帯の上縁にふんわり覗く淡桃色の絹）
    S.ovalTube(0, 0, 21.0, 24.5, 19.8, 12.2, 2.2, obiage);

    // 2. ふっくら折り重なった丸帯本体（朱色の絹地＋金糸の青海波）
    S.grp(() => {
      S.ovalTube(0, 0, -4.0, 22.0, 22.2, 13.8, 3.6, verm, (x, y, z, i, nz) => {
        if (i) return lining;
        if (nz > 0.5) return lining;
        const ang = Math.atan2(y / 13.8, x / 22.2);
        const u = ang * 18.0;
        const shine = Math.sin((u - waveX) * 0.25);
        // 上下の金縁パイピング
        if (z < -2.2 || z > 20.2) return shine > 0.55 ? goldHi : gold;
        if (seigaiha(u, z + 3.0)) return shine > 0.4 ? goldHi : gold;
        return verm;
      });
    });

    // 3. 中央を締める立体的な赤い組紐の帯締め
    S.line_(() => {
      S.ovalTube(0, 0, 6.2, 10.6, 23.4, 15.0, 1.5, cord, (x, y, z) => {
        if (((Math.round(x * 0.8 + y * 0.8 + z * 1.4)) & 3) === 0) return lining;
        return cord;
      });
      // 正面中央の平打ち結び（左前面 +x/+y 側）
      S.ell(8.2, 13.5, 8.6, 4.4, 2.8, 3.8, cord);
      S.ell(5.5, 14.0, 8.6, 1.0, 2.6, 3.4, gold);
      S.ell(10.8, 12.6, 8.6, 1.0, 2.6, 3.4, gold);
    });

    // 4. 左右に揺れる金留めの赤い房（帯の下へ垂れる）
    S.line_(() => {
      S.chain([[1.5, 14.4, 6.8], [0.2 + sway * 0.6, 15.6, -2.5], [-1.0 + sway, 16.0, -9.8]], 1.4, 2.0, (u) => u < 0.2 ? gold : cord, 1.4);
      S.chain([[14.6, 10.5, 6.8], [16.2 + sway * 0.6, 11.4, -2.5], [17.4 + sway, 11.6, -9.8]], 1.4, 2.0, (u) => u < 0.2 ? gold : cord, 1.4);
    });

    // 5. 金糸の上を左→右へ走るきらめき星
    const spots = [[-10, 13.2, 15], [4, 14.2, 3], [16, 10.5, 17], [-2, 14.4, 17], [18, 8.2, 4]];
    for (let i = 0; i < spots.length; i++) {
      const k = (t - i * 9 + N) % N;
      if (k < 8) S.spark(spots[i], [0, 1, 2, 3, 2, 1, 1, 0][k], hx("#fff08c"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return embroidered_obi_sash_iso;
},
function(){
const fortune_stick_shaker_play_iso = (() => {
  // シャカシャカ振る六角おみくじ遊び　12fps・48コマ（真の2:1アイソメ立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [32, 16, 40], L = [255, 246, 214];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], lines = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function hexPlanes(R, z0, z1) {
    const out = [];
    for (let i = 0; i < 6; i++) {
      const a0 = i * Math.PI / 3, a1 = (i + 1) * Math.PI / 3;
      const mx = (Math.cos(a0) + Math.cos(a1)) * 0.5, my = (Math.sin(a0) + Math.sin(a1)) * 0.5;
      const l = Math.hypot(mx, my);
      out.push(mx / l, my / l, 0, R * 0.866025);
    }
    out.push(0, 0, 1, z1, 0, 0, -1, -z0);
    return out;
  }
  const S = {
    rot(M, p, mv) {
      const v = mv || [0, 0, 0];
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
    hex(R, z0, z1, mat, pat) {
      add(0, { pl: hexPlanes(R, z0, z1), c: [0, 0, (z0 + z1) / 2], r: Math.hypot(R, (z1 - z0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    arc(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const ln of lines) {
      const a = ln[0], b = ln[1], c = ln[2];
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c);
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

  const verm = ramp("#d93832", 0.5), blk = ramp("#2c2438", 0.5), gold = ramp("#f0c243", 0.44);
  const bamb = ramp("#ecc46d", 0.42), hole = flat("#0f0a14");

  function build(t, S) {
    let tilt = -0.34, mvZ = 0, mvX = 0, stickOut = 8.0, showLines = false;
    if (t < 24) {
      const s = Math.sin(t / 4 * Math.PI);
      tilt = -0.34 + s * 0.14;
      mvX = s * 1.4;
      mvZ = Math.sin(t / 4 * Math.PI * 2) * 2.5;
      stickOut = 8.0 + Math.max(0, Math.sin(t / 4 * Math.PI * 2)) * 1.4;
      showLines = Math.abs(Math.cos(t / 4 * Math.PI)) > 0.35;
    } else if (t < 31) {
      const p = (t - 24) / 7, ease = 1 - (1 - p) * (1 - p);
      tilt = -0.34 - ease * 0.18;
      mvZ = ease * 1.2;
      stickOut = 8.0 + ease * 8.0;
    } else if (t < 41) {
      tilt = -0.52; mvZ = 1.2; stickOut = 16.0;
    } else {
      const p = (t - 41) / 7;
      tilt = -0.52 + p * 0.18;
      mvZ = 1.2 * (1 - p);
      stickOut = 16.0 - p * 8.0;
    }

    S.rot(mul(Ry(tilt), Rz(0.52)), [0, 0, 0], [mvX, 0, mvZ - 2.0]);

    // 1. 飛び出す細い竹の棒（赤の先端＋金帯・文字なし）
    S.line_(() => {
      S.cyl(0, 0, 14.0, 16.5 + stickOut, 1.5, 1.5, bamb, (x, y, z) => {
        if (z > 13.0 + stickOut) return verm;
        if (z > 12.1 + stickOut) return gold;
        return bamb;
      });
    });

    // 2. 六角おみくじ木筒（朱色と黒漆の交互面＋金の口金帯＋花菱紋様）
    S.grp(() => {
      S.hex(13.2, -16.5, 16.5, verm, (x, y, z, nz) => {
        if (nz > 0.6) {
          const r = Math.hypot(x, y);
          if (r < 2.6) return hole;
          if (r < 3.7) return gold;
          return blk;
        }
        if (z > 12.8 || z < -12.8) return blk;
        if (Math.abs(z - 12.0) < 0.9 || Math.abs(z + 12.0) < 0.9) return gold;
        const a = Math.atan2(y, x);
        const seg = ((Math.floor((a + Math.PI) / (Math.PI / 3))) % 2);
        // 六角形の各辺付近の縦金縁
        const mod = Math.abs((((a + Math.PI) % (Math.PI / 3)) - Math.PI / 6));
        if (mod > Math.PI / 6 - 0.08) return gold;
        if (seg === 1) {
          // 黒漆面＋金の菱形紋（文字なし）
          const u = mod * 11.5;
          if (Math.abs(u + Math.abs(z) * 0.45 - 3.6) < 0.7 || (u < 0.9 && Math.abs(z) < 1.2)) return gold;
          return blk;
        }
        return verm;
      });
    });

    // 3. シャカシャカ音・振りの動き線
    if (showLines) {
      S.arc([-16, 4, -5], [-16, 4, 6], hx("#fff0b0"));
      S.arc([16, -4, -3], [16, -4, 8], hx("#fff0b0"));
      S.arc([-19, 4, -1], [-19, 4, 4], hx("#f2c646"));
    }

    // 4. 棒が飛び出した瞬間の金色きらめき
    if (t >= 29 && t < 41) {
      const k = t - 29;
      S.spark([4.5, 0, 17.5 + stickOut], [0, 1, 2, 3, 2, 1, 1, 2, 2, 1, 0, 0][k], hx("#ffeb85"));
    }

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return fortune_stick_shaker_play_iso;
},
function(){
const beetle_rhinoceros_horn_iso = (() => {
  // 光沢のあるカブトの頭角　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [20, 11, 18], L = [225, 168, 134];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#140b14"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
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
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.6), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0; }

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
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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

  const shell = ramp("#613226", 0.62), rim = flat("#78568a");
  const shine = flat("#ffffff"), warm = flat("#ffe4ba");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.1;
    const sweepZ = -12.0 + (Math.sin(ph - 0.5) * 0.5 + 0.5) * 38.0;

    S.rot(mul(Rz(-0.62), Rx(tilt)), [0, 0, -8]);

    const pat = (x, y, z, nx, ny) => {
      if (nx > 0.58 && ny < -0.1) return rim;
      // 稜線光沢は左上手前側の曲面に鋭く細く沿わせる
      if (z > -10 && z < 26 && ny > 0.3 && nx < 0.08) {
        const d = Math.abs(z - sweepZ);
        if (ny > 0.56 && d < 5.0) return d < 2.2 ? shine : warm;
        if (ny > 0.68 && z < 20) return warm;
      }
      return shell;
    };

    S.grp(() => {
      // 1. 頭殻の頑丈な付け根パーツ
      S.chain([[-5.5, 0, -18], [0, -1, -17], [5.5, 0, -18]], 5.6, 5.8, shell, null, 3.6);
      S.ell(0, -0.5, -17.5, 8.0, 6.6, 5.0, shell, null);
      // 2. 太い主幹（力強く反り上がる）
      S.chain([[0, -1, -16], [0, 1, -6], [0, 4, 3], [0, 6, 11]], 6.5, 3.9, shell, pat, 2.7);
      // 3. 中腹の小さな突起（兜の棘）
      S.chain([[1.5, 4.5, 1.0], [5.5, 7.5, 3.8]], 2.6, 1.3, shell, pat, 2.1);
      // 4. Y字左枝（鋭く湾曲）＋内小爪
      S.chain([[0, 6, 10], [-8, 8, 17], [-15, 9, 24], [-18, 9, 28]], 3.7, 1.3, shell, pat, 2.5);
      S.chain([[-11, 8.5, 20], [-7, 9, 26]], 2.0, 1.0, shell, pat, 2.2);
      // 5. Y字右枝（鋭く湾曲）＋内小爪
      S.chain([[0, 6, 10], [8, 8, 17], [15, 9, 24], [18, 9, 28]], 3.7, 1.3, shell, pat, 2.5);
      S.chain([[11, 8.5, 20], [7, 9, 26]], 2.0, 1.0, shell, pat, 2.2);
    });

    // きらめき星
    const k1 = t % N;
    if (k1 >= 6 && k1 < 16) S.spark([-16, 9, 26], [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][k1 - 6], hx("#ffe8c2"));
    const k2 = (t + 22) % N;
    if (k2 >= 4 && k2 < 14) S.spark([16, 9, 26], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][k2 - 4], hx("#e0c8ff"));
    const k3 = (t + 36) % N;
    if (k3 < 10) S.spark([0, 5.5, 5], [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][k3], WHITE);

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beetle_rhinoceros_horn_iso;
},
function(){
const sleigh_bells_leather_strap_iso = (() => {
  // 革帯に並ぶ冬のそり鈴打楽器　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 16, 36], L = [255, 248, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], arcs = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.0, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    arc(p, q, c) { arcs.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
  function render(t) {
    prims = []; sparks = []; arcs = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const ln of arcs) {
      const a = ln[0], b = ln[1], c = ln[2];
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c);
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

  const lth = ramp("#c4303a", 0.5), gold = ramp("#ebb134", 0.48), goldHi = ramp("#ffe875", 0.25);
  const met = ramp("#939eb3", 0.42), slit = flat("#3b2007"), stitch = flat("#ffe6c4");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.13;
    S.rot(mul(Rz(-0.42), Ry(swing)), [0, 0, 16]);

    // 1. 赤い革ハンドルループ（すっきり整った上部の丸アーチ）
    const hPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = i / 14 * Math.PI * 2;
      hPts.push([Math.cos(a) * 10.2, 0, 12.2 + Math.sin(a) * 5.6]);
    }
    S.line_(() => {
      S.chain(hPts, 1.9, 1.9, lth, (x, y, z) => (Math.floor(x + z) % 5 === 0 && Math.abs(y) > 1.0) ? stitch : lth, 1.8);
    });

    // 2. 横並びの赤い革帯＋縦留め革ベルト＋真鍮金具
    S.grp(() => {
      const sPts = [];
      for (let i = -4; i <= 4; i++) {
        const u = i / 4;
        sPts.push([i * 4.2, (1 - u * u) * 3.2, 2.5 - (1 - u * u) * 2.4]);
      }
      S.chain(sPts, 3.6, 3.6, lth, (x, y, z) => {
        if (Math.abs(z - 1.2) > 2.0 && Math.round(x + 30) % 4 === 0 && y > 0.4) return stitch;
        return lth;
      }, 2.1);
      S.box(0, 3.4, 3.8, 2.8, 1.4, 4.6, lth);
      S.ell(0, 4.8, 6.2, 1.2, 0.8, 1.2, goldHi);
      S.ell(0, 4.8, 1.8, 1.2, 0.8, 1.2, goldHi);
    });

    // 3. 整然と並ぶ5つの黄金色の丸鈴（左→右に金色きらめき）
    const bellXs = [-15.2, -7.6, 0, 7.6, 15.2];
    const wavePos = (t / N) * 10;
    for (let i = 0; i < 5; i++) {
      const bx = bellXs[i];
      const u = bx / 17.6;
      const by = (1 - u * u) * 3.2 + Math.sin(ph * 2 - i * 0.3) * 0.6;
      const bz = -5.2 - (1 - u * u) * 3.5;
      const r = i === 2 ? 4.6 : (i === 1 || i === 3 ? 4.3 : 4.0);
      const gl = Math.abs((wavePos % 5) - i) < 0.75;
      S.line_(() => {
        S.ell(bx, by, bz + r - 0.3, 1.2, 1.1, 1.3, met);
        S.ell(bx, by, bz, r, r, r, gl ? goldHi : gold, (x, y, z) => {
          const dz = z - bz, dx = x - bx;
          if (Math.abs(dz + 0.6) < 0.6 && Math.abs(dx) < 2.2 && y > by + 1.0) return slit;
          if (Math.abs(dx) < 0.8 && Math.abs(dz + 0.6) < 1.35 && y > by + 1.2) return slit;
          return gl ? goldHi : gold;
        });
      });
    }

    // 4. きらめき星＆シャランと鳴る音弧線
    for (let i = 0; i < 5; i++) {
      const k = (t - i * 9 + N) % N;
      if (k < 8) {
        const bx = bellXs[i], u = bx / 17.6;
        S.spark([bx - 0.8, (1 - u * u) * 3.2 + 4.2, -4.5 - (1 - u * u) * 3.5], [0, 1, 2, 3, 2, 1, 1, 0][k], hx("#ffe875"));
      }
    }
    const spd = Math.abs(Math.cos(ph * 2));
    if (spd > 0.58) {
      const dir = Math.cos(ph * 2) > 0 ? 1 : -1;
      S.arc([dir * 20.5, 1.5, -2.0], [dir * 21.5, 1.5, -8.5], hx("#fff0b0"));
    }

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sleigh_bells_leather_strap_iso;
},
function(){
const peat_bog_hummock_isle_iso = (() => {
  // 水苔が盛り上がる湿原の小島　12fps・48コマ（水断面付きの湿原マウンド立体島・真の2:1アイソメ）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 34], L = [248, 250, 210];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], lines = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + x - y), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    stem(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, ox, oy) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2], num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; lines = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const ln of lines) {
      const a = ln[0], b = ln[1], c = ln[2];
      const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let k = 0; k <= n; k++) put(Math.round(a[0] + (b[0] - a[0]) * k / n), Math.round(a[1] + (b[1] - a[1]) * k / n), c);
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

  const bog = ramp("#663c26", 0.54), bogDeep = ramp("#3b2016", 0.5), bogRim = flat("#b58052");
  const peat = ramp("#4d2f22", 0.52), mossG = ramp("#82ad40", 0.48), mossHi = flat("#d8f084");
  const mossR = ramp("#ab4d31", 0.48), berry = ramp("#d62e42", 0.35), cotton = ramp("#f0f5ea", 0.25);

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 0.75;
    const sw = Math.sin(ph) * 1.8;

    // 1. 深い茶色の湿原水面（断面付き立体プール台）
    S.box(0, 0, -2.8, 16.2, 16.2, 2.8, bog, (x, y, z, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        const rip = Math.sin(r * 0.9 - ph * 2);
        if (rip > 0.74 && r > 9.0) return bogRim;
        if (Math.abs(y - 11) < 0.7 && Math.abs(x + Math.sin(ph) * 2) < 4.5) return bogRim;
        return bog;
      }
      if (z > -1.0) return bogRim;
      if (z < -4.2) return bogDeep;
      return bog;
    });

    // 2. 泥炭の湿った土台
    S.ell(0, 0, 0.8 + bob, 11.4, 10.6, 2.6, peat);

    // 3. ふっくらと盛り上がる水苔マウンド（黄緑と赤茶の重なり）
    const gPat = (x, y, z) => {
      if (x > 2.2 && y > -1.0 && z < 8.5) return mossR;
      const m = ((Math.round(x * 7 + y * 11 + z * 5) % 13) === 0);
      if (m) return mossHi;
      return mossG;
    };
    S.grp(() => {
      S.ell(-5.5, -3.5, 4.5 + bob, 6.2, 5.5, 4.4, mossR);
      S.ell(5.5, -3.2, 4.2 + bob, 6.0, 5.4, 4.2, mossR);
      S.ell(-6.2, 3.8, 3.8 + bob, 5.4, 4.8, 3.8, mossG, gPat);
      S.ell(6.0, 4.0, 3.6 + bob, 5.2, 4.6, 3.6, mossR);
      S.ell(-1.8, 5.0, 3.6 + bob, 4.8, 4.4, 3.4, mossR);
      S.ell(2.6, 4.8, 3.4 + bob, 4.6, 4.2, 3.2, mossG, gPat);
      S.ell(0.0, 0.2, 7.6 + bob, 8.6, 7.6, 6.2, mossG, gPat);
    });

    // 赤いツルコケモモの実
    S.line_(() => {
      S.ell(-4.0, 5.2, 7.0 + bob, 1.3, 1.3, 1.2, berry);
      S.ell(3.5, 4.5, 7.2 + bob, 1.2, 1.2, 1.1, berry);
      S.ell(6.8, 0.6, 6.6 + bob, 1.2, 1.2, 1.1, berry);
    });

    // 4. そよぐ白いワタスゲ2本と細い湿原草
    const stemC = hx("#4b7530"), bladeC = hx("#7ba63e");
    S.stem([-2.5, -1.5, 12.2 + bob], [-4.5 + sw * 0.6, -2.5, 20.5 + bob], stemC);
    S.stem([2.5, -0.5, 12.0 + bob], [5.5 + sw * 0.6, -1.5, 19.2 + bob], stemC);
    S.stem([-5.5, 1.5, 9.0 + bob], [-9.0 + sw * 0.5, 2.0, 14.5 + bob], bladeC);
    S.stem([5.5, 1.5, 8.5 + bob], [9.5 + sw * 0.5, 2.0, 13.5 + bob], bladeC);
    S.line_(() => {
      S.ell(-4.5 + sw * 0.6, -2.5, 21.4 + bob, 2.3, 1.8, 1.8, cotton);
      S.ell(5.5 + sw * 0.6, -1.5, 20.1 + bob, 2.0, 1.6, 1.6, cotton);
    });

    // 5. 水苔の露きらめき
    const dews = [[-3, 3, 12.8], [2, -2, 13.5], [5.5, 3.8, 7.5], [-6.0, 4.0, 7.4]];
    for (let i = 0; i < dews.length; i++) {
      const k = (t + i * 11) % N;
      if (k < 8) S.spark([dews[i][0], dews[i][1], dews[i][2] + bob], [0, 1, 2, 2, 1, 1, 0, 0][k], hx("#e8fff0"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return peat_bog_hummock_isle_iso;
},
function(){
const foam_glider_shark_iso = (() => {
  // 手投げで飛ぶサメ型の軽飛行機　12fps・48コマ（真の2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 43;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [30, 32, 62], L = [248, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], stamps = [], sparks = [], dots = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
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
      out.push(ax === 0 ? [a, b, 0, d] : [0, a, b, d]);
    }
    return out;
  }
  const S = {
    rot(M, p, mv) {
      const v = mv || [0, 0, 0];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    // z方向平らな翼（xy多角形）
    wing(z0, z1, pts, mat, pat) {
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat();
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      add(0, { pl, c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    // x方向平らな尾びれ・背びれ（yz多角形）
    fin(x0, x1, pts, mat, pat) {
      const pl = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat();
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      add(0, { pl, c: [(x0 + x1) / 2, (a + d) / 2, (b + e) / 2], r: Math.hypot(x1 - x0, d - a, e - b) / 2, mat, pat });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
  function render(t) {
    prims = []; stamps = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) put(d[0], d[1], d[2]);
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

  const blu = ramp("#388ce0", 0.48), bluD = ramp("#235da6", 0.5), wht = ramp("#eef4fb", 0.34);
  const gill = flat("#1e4885");
  const facePal = { k: hx("#251728"), w: hx("#ffffff"), r: hx("#d95770") };

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const zWave = Math.sin(ph) * 4.0;
    const pitch = Math.cos(ph) * 0.14;
    const bank = Math.sin(ph) * 0.12;

    S.rot(mul(Ry(bank), Rx(pitch)), [0, 0, 0], [0, 0, zWave]);

    // 1. 滑空する後ろの気流トレイル（白い風ドット）
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.5 + i * 2) % 6;
      const y = -22.0 - k * 1.4;
      S.dot([0, y, Math.sin(ph - i * 0.3) * 2.0], i < 3 ? WHITE : hx("#cce8ff"));
    }

    // 2. 主翼（青と白の発泡ボード・ワイドに張り出して occ≈82%）
    S.line_(() => {
      const wingPat = (x, y) => (y > 0.5 && y < 5.0 && Math.abs(x) > 7.5) ? wht : blu;
      S.wing(-1.1, 1.1, [[3, 10], [26, -5], [26, -12], [3, -7]], blu, wingPat);
      S.wing(-1.1, 1.1, [[-3, -7], [-26, -12], [-26, -5], [-3, 10]], blu, wingPat);
    });

    // 3. サメ型の背びれ（前寄り中央）
    S.line_(() => {
      S.fin(-1.2, 1.2, [[10, 4.5], [0, 17.5], [-6, 15], [-3.5, 3.5]], blu, (x, y, z) => z < 7.2 ? wht : blu);
    });

    // 4. 尾びれ（三日月型の発泡フィン）
    S.line_(() => {
      S.fin(-1.1, 1.1, [[-16, 1], [-26, 12], [-23.5, 1], [-26, -7], [-17, -1]], blu, (x, y, z) => z > 5.8 ? wht : blu);
    });

    // 5. サメ顔の軽飛行機ボディ（上：青フォーム、腹：白フォーム、保護鼻キャップ、エラ線）
    S.grp(() => {
      const bodyPat = (x, y, z) => {
        if (y > 22.2) return wht;
        if (z < (y > 10 ? -1.5 : -0.4 + (10 - y) * 0.04)) return wht;
        if (x > 4.6 && y > 2.0 && y < 10.0 && Math.abs(z) < 2.5) {
          if (Math.abs(y - 3.0) < 0.55 || Math.abs(y - 6.0) < 0.55 || Math.abs(y - 9.0) < 0.55) return gill;
        }
        return blu;
      };
      S.ell(0, 7.0, 0.0, 6.8, 16.8, 7.2, blu, bodyPat);
      S.ell(0, -7.5, 0.2, 5.0, 13.0, 5.0, blu, bodyPat);
      // 鼻先の白い発泡クッション保護キャップ
      S.ell(0, 22.8, -0.2, 3.2, 3.0, 3.2, wht);
    });

    // 可愛いサメ目＋にっこり開いた口＆歯（右前面＋x側の側面スタンプ）
    S.stamp([6.6, 14.5, 2.3], [
      "wk",
      "kk"
    ], facePal, 14);
    S.stamp([6.0, 15.8, -2.4], [
      "w.w.w",
      "rrrrr"
    ], facePal, 14);

    // 鼻先のきらめき
    if (t % 24 < 6) S.spark([0, 23.8, 3.4], t % 6 < 3 ? 1 : 0, hx("#cceeff"));

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return foam_glider_shark_iso;
},
function(){
const calligraphy_dip_nib_set_iso = (() => {
  // 交換用の真鍮ペン先丸缶　12fps・48コマ（真の2:1アイソメ立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [22, 20, 34], L = [255, 250, 222];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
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
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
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
    rot(M, p) {
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]),
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]),
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    // ペン先プレート（xy多角形）
    nib(z0, z1, pts, mat, pat) {
      const pl = polyPlanes(pts).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat();
      let a = 1e9, b = 1e9, d = -1e9, e = -1e9;
      for (const p of pts) { if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0]; if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1]; }
      add(0, { pl, c: [(a + d) / 2, (b + e) / 2, (z0 + z1) / 2], r: Math.hypot(d - a, e - b, z1 - z0) / 2, mat, pat });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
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
            hnx = -wx / l; hny = -wy / l; hnz = 0.15;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6.0)) { c = lin[j]; break; }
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

  const tin = ramp("#42475e", 0.54), tinGlint = flat("#c7d1eb"), vel = ramp("#1e1a29", 0.45);
  const brass = ramp("#dfb03c", 0.46), brassHi = flat("#fff5b5"), slit = flat("#2c190a");

  function build(t, S) {
    const shineIdx = ((t % 36) / 36) * 6.0 - 0.5;
    const gx = ((t * 0.8) % 36) - 18.0;

    // 1. 黒い丸缶（低めの見やすいリム縁＋ビロード敷きクッション）
    S.grp(() => {
      S.tube(0, 0, 0, 8.6, 23.0, 23.0, 2.2, 5.2, tin, (x, y, z, i, nz) => {
        if (i) return vel;
        if (nz > 0.5) return tin;
        if (Math.abs((x - y) - gx) < 2.2 && z > 1.8 && z < 6.8) return tinGlint;
        return tin;
      });
    });

    // 2. 扇状に大きく並ぶ5本の黄金色つけペン先（Gペン型・丸穴・繊細な切り込み）
    const angles = [-0.95, -0.48, 0.0, 0.48, 0.95];
    const pts = [
      [-2.6, -12.0], [2.6, -12.0], [2.2, -2.5], [4.9, 3.8],
      [0.0, 18.0], [-4.9, 3.8], [-2.2, -2.5]
    ];
    for (let i = 0; i < 5; i++) {
      const ang = angles[i];
      const bright = Math.abs(shineIdx - i) < 0.72;
      const nPat = (x, y) => {
        if (Math.hypot(x, y - 3.2) < 1.5) return slit;
        if (y > 4.4 && y < 17.0 && Math.abs(x) < 0.6) return slit;
        if (bright && Math.abs(y - 8.5) < 2.6) return brassHi;
        return brass;
      };
      S.line_(() => {
        S.rot(mul(Rz(-0.78 + ang), Rx(0.24)), [0, 0, 6.2]);
        S.nib(8.0 + i * 0.35, 9.8 + i * 0.35, pts, brass, nPat);
        S.end();
      });
    }

    // 3. 左から右へ走るきらめき星（各ペン先の上）
    for (let i = 0; i < 5; i++) {
      const k = (t - i * 7 + N) % N;
      if (k < 8) {
        const a = -0.78 + angles[i];
        S.spark([-Math.sin(a) * 13.5, Math.cos(a) * 13.5, 15.0], [0, 1, 2, 3, 2, 1, 1, 0][k], hx("#ffe87a"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return calligraphy_dip_nib_set_iso;
},
function(){
const swim_pull_buoy_foam_iso = (() => {
  // 泳ぎを鍛える青白プルブイ　12fps・48コマ（真の2:1アイソメ立体）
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [20, 42, 74], L = [248, 253, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    }
    return o;
  }

  let prims = [], sparks = [], dots = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2]), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, mv) {
      const v = mv || [0, 0, 0];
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
    // y軸向き円柱（ひょうたん型の上・下フォーム用）
    cylY(cx, y0, y1, cz, r, mat, pat) {
      add(4, { c: [cx, (y0 + y1) / 2, cz], q: [cx, cz, y0, y1, r], r: Math.hypot(r, (y1 - y0) / 2), mat, pat });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); dots.push([s[0], s[1], c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.44 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 4) {
      const q = p.q, ux = ox - q[0], uz = oz - q[1], r = q[4];
      const A = dx * dx + dz * dz, B = ux * dx + uz * dz, C = ux * ux + uz * uz - r * r, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let ya = (q[2] - oy) / dy, yb = (q[3] - oy) / dy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = sa > ya ? sa : ya;
      if (sb >= yb) { if (yb < lo) return false; s = yb; hnx = 0; hny = dy > 0 ? 1 : -1; hnz = 0; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s * dx, z = uz + s * dz, l = Math.hypot(x, z) || 1;
        hnx = x / l; hny = 0; hnz = z / l;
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
  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + p.bc[0] - p.bc[1], by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.4143 + 1, ry = p.r * 1.2248 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.7 : 6.0)) { c = lin[j]; break; }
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
    for (const d of dots) put(d[0], d[1], d[2]);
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

  const blu = ramp("#2578de", 0.48), wht = ramp("#eef4fb", 0.34), seam = flat("#1e3a6e");
  const wat = ramp("#2d94cc", 0.46), foam = flat("#e0f8ff");

  function build(t, S) {
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    const tilt = Math.sin(ph - 0.5) * 0.08;
    const rip = (t % 24) / 24;

    // 1. プール水面の丸い波紋ベース
    S.cyl(0, 0, -2.6, 0.8, 22.8, 22.8, wat, (x, y, z, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (Math.abs(r - (15.5 + rip * 6.5)) < 1.1) return foam;
        if (Math.abs(r - 21.8) < 0.8) return foam;
        return wat;
      }
      return z > 0.0 ? foam : wat;
    });

    // 2. ひょうたん型断面の青白二層フォーム製プルブイ（ぷかぷか揺れる）
    S.rot(mul(Rz(-0.18), Rx(tilt)), [0, 0, 12.0], [0, 0, 11.5 + bob]);
    S.grp(() => {
      const fPat = (x, y, z) => {
        if (Math.abs(z) < 1.0) return seam;
        if (z >= 0) return blu;
        return wht;
      };
      // 下層：清潔な白フォーム
      S.cylY(0, -13.5, 13.5, -7.8, 7.6, wht, fPat);
      // 中間のくびれブリッジ
      S.box(0, 0, 0, 4.6, 13.4, 7.2, blu, fPat);
      // 上層：鮮やかなコバルトブルーフォーム
      S.cylY(0, -13.5, 13.5, 7.8, 8.2, blu, fPat);
    });
    S.end();

    // 3. 手前の小さな水しぶき・波頭（白フォーム断面がくっきり見える位置に配置）
    const wo = Math.sin(ph * 2) * 1.2;
    S.line_(() => {
      S.ell(-14.5 + wo * 0.4, 10.5, 1.3, 3.2, 2.2, 1.4, foam);
      S.ell(14.5 - wo * 0.4, 8.5, 1.2, 3.2, 2.2, 1.4, foam);
    });

    // 4. ぴょんと弾ける小さな水しぶき粒
    const drops = [[-14, 9, -4, 10, 0], [-10, 14, -2, 11, 12], [12, -10, 4, 10, 20], [15, -7, 3, 8, 34]];
    for (const d of drops) {
      const u = ((t + d[4]) % 24) / 24;
      if (u < 0.72) {
        const p = u / 0.72;
        S.dot([d[0] + d[2] * p, d[1], 2.0 + d[3] * p - 12.0 * p * p], WHITE);
      }
    }

    // 5. 青フォームのきらめき
    const sp = t % 36;
    if (sp < 8) S.spark([-2.5, 11.0, 25.0 + bob], [0, 1, 2, 2, 1, 1, 0, 0][sp], hx("#c4ebff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return swim_pull_buoy_foam_iso;
}
]);
