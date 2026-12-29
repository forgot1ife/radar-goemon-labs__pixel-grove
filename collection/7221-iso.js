window.pixelBatch("7221-iso",[
function(){
const glass_herb_keeper_pod_iso = (() => {
  // 葉を新鮮に保つガラスのハーブ容器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 62, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ICE = hx("#dff5fc"), GL_M = hx("#b6deed"), GL_S = hx("#75acc4");
  const WAT_HI = hx("#b3f3fa"), WAT_W = hx("#edfeff");

  let prims = [], sparks = [], glassPass = null;
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.6, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#e8ffbd")]); },
    star(p, r, c) { const s = S.scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; glassPass = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    if (glassPass) glassPass(buf, t);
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

  const lid = ramp("#a6c2c9", 0.45), lidDk = ramp("#769299", 0.52);
  const glassBack = ramp("#c6e9f5", 0.25), water = ramp("#38a8bf", 0.45), watHi = ramp("#b3f3fa", 0.2);
  const leaf = ramp("#4ab03a", 0.5), leafHi = ramp("#8ae053", 0.35), stem = ramp("#2d7a31", 0.45);

  function leafCluster(cx, cy, cz, r, mat) {
    S.grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5 + 0.35;
        S.ell(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, cz + (i % 2) * 0.9, r * 0.65, r * 0.55, r * 0.42, mat);
      }
      S.ell(cx, cy, cz + r * 0.42, r * 0.6, r * 0.58, r * 0.45, mat);
    });
  }

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const sway = Math.sin(ph) * 0.85;
    const R = 12.8;

    // 1. 安定したシリコン製の底台座
    S.cyl(0, 0, 0, 4.6, R + 1.0, R + 0.5, lidDk);

    // 2. 透明円筒ガラスの奥側シルエット壁（内容物より奥に配置）
    S.cyl(0, 0, 4.6, 40.5, R, R, glassBack, (x, y, z, i, nz) => {
      // ガラス内側で手前の水・パセリが見えるよう、手前正面の半分だけくり抜いて奥壁を残す
      if (nz < 0.8 && x + y > 3.5 && z > 13.5) return null;
      if (nz < 0.8 && x + y > 5.0) return null;
      return glassBack;
    });

    // 3. 容器底の少量の水（広がる小さな波紋リング）
    const rip1 = 2.0 + ((t % 24) / 24) * 9.0;
    const rip2 = 2.0 + (((t + 12) % 24) / 24) * 9.0;
    S.line_(() => {
      S.cyl(0, 0, 4.7, 13.8, R - 1.0, R - 1.0, water, (x, y, z, i, nz) => {
        if (nz > 0.5) {
          const d = Math.hypot(x, y);
          if (Math.abs(d - rip1) < 0.9 || Math.abs(d - rip2) < 0.9 || d > R - 1.8) return watHi;
        }
        return water;
      });
    });

    // 4. 水に浸かって元気に立つ3本のパセリ小枝
    S.grp(() => {
      S.chain([[-2.5, 1.8, 5.5], [-5.0 + sway * 0.5, 3.2, 28.0]], 1.35, 0.95, stem, null, 2.0);
      S.chain([[0, 0, 5.2], [0.5 + sway * 0.7, -0.5, 33.5]], 1.4, 1.0, stem, null, 2.0);
      S.chain([[2.6, -2.0, 5.5], [5.0 + sway * 0.5, -3.5, 29.0]], 1.35, 0.95, stem, null, 2.0);
    });

    // みずみずしい立体パセリ葉の房（容器の中でふさっと広がる）
    S.line_(() => {
      leafCluster(-5.2 + sway * 0.7, 3.4, 24.5, 4.6, leaf);
      leafCluster(5.0 + sway * 0.7, -3.2, 25.5, 4.5, leaf);
      leafCluster(-1.2 + sway * 0.8, -3.8, 29.0, 4.5, leafHi);
      leafCluster(2.6 + sway * 0.8, 3.2, 30.0, 4.6, leafHi);
      leafCluster(0.2 + sway, 0.0, 34.5, 4.9, leafHi);
    });

    // 5. 上部のシリコン蓋と丸いつまみ
    S.line_(() => {
      S.cyl(0, 0, 39.8, 43.2, R + 0.8, R + 0.4, lid);
      S.cyl(0, 0, 43.2, 44.8, R - 1.2, R - 2.2, lid);
      S.ell(0, 0, 46.2, 4.2, 4.2, 2.6, lid);
    });

    // 6. 前面ガラスのハイライト光帯（alpha 0/255 を保って透明感を表現）
    glassPass = (b, f) => {
      const scan = Math.round(Math.sin(f * Math.PI / 24) * 1.0);
      // ガラス両端の縦輪郭と内側の白い光帯
      for (let y = 24; y <= 55; y++) {
        const lx = OX - 18 + Math.round(scan * 0.3);
        const rx = OX + 18;
        if (b[y * size + lx]) {
          b[y * size + lx] = GL_S;
          b[y * size + lx + 1] = GL_M;
        }
        if (y > 26 && y < 52) {
          b[y * size + (OX - 13)] = WHITE;
          if (y > 29 && y < 49) b[y * size + (OX - 12)] = ICE;
          b[y * size + (OX + 13)] = ICE;
        }
        if (b[y * size + rx]) b[y * size + rx] = GL_S;
      }
      // ガラス蓋直下の曲面ハイライト弧と水面前縁のツヤ
      for (let dx = -15; dx <= 15; dx++) {
        const dy = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 17.5) ** 2)) * 6.5);
        const topY = 23 + dy;
        if (topY >= 4 && topY < size - 4) {
          b[topY * size + (OX + dx)] = Math.abs(dx) < 10 ? WHITE : ICE;
        }
        const watY = 47 + dy;
        if (watY >= 4 && watY < size - 4 && (dx % 3 !== 0)) {
          b[watY * size + (OX + dx)] = Math.abs(dx) < 8 ? WAT_W : WAT_HI;
        }
      }
    };

    // 葉に宿るみずみずしい露の煌めき
    const u = t % 24;
    if (u < 10) S.star([1.5 + sway, 2.5, 31.5], [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][u], hx("#e8ffbd"));
    const u2 = (t + 24) % 48;
    if (u2 < 8) S.star([-4.2 + sway, 2.5, 25.0], [0, 1, 1, 1, 0, 0, 0, 0][u2], hx("#e8ffbd"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return glass_herb_keeper_pod_iso;
},
function(){
const hanging_macrame_hammock_iso = (() => {
  // フリンジ揺れる吊り編み椅子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 64, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), BREEZE = hx("#d8eaf7");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.6, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 3 : tol]); },
    spark(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr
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
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const cord = ramp("#d9c29e", 0.45), cordDk = ramp("#b5976f", 0.52), wood = ramp("#9e6b3f", 0.5);
  const cush = ramp("#cc745c", 0.48), gold = ramp("#e8b84a", 0.48);
  const cordLine = hx("#ede0c8"), knotCol = hx("#8f6d4a");

  function build(t, S) {
    // ゆったり左右へ振れる振り子運動（支点は上端の真鍮リング）
    const ph = t * Math.PI / 24;
    const sway = Math.sin(ph) * 0.085;
    const lag = Math.sin(ph - 0.85) * 3.8;
    const topZ = 52;

    // そよ風の小さなスジ
    if (Math.sin(ph) > 0.25) {
      S.spark(11, 48, BREEZE); S.spark(12, 48, BREEZE); S.spark(13, 48, BREEZE);
      S.spark(10, 51, BREEZE); S.spark(11, 51, BREEZE);
    } else if (Math.sin(ph) < -0.25) {
      S.spark(66, 47, BREEZE); S.spark(67, 47, BREEZE); S.spark(68, 47, BREEZE);
      S.spark(66, 50, BREEZE); S.spark(67, 50, BREEZE);
    }

    // 上部真鍮リング
    const ringPts = [];
    for (let i = 0; i <= 12; i++) {
      const a = i * Math.PI * 2 / 12;
      ringPts.push([Math.cos(a) * 2.8, Math.sin(a) * 1.4, topZ + 1.5 + Math.sin(a) * 2.2]);
    }
    S.chain(ringPts, 1.0, 1.0, gold, null, 1.5);

    // 椅子全体を頂点からブランコのように揺らす
    const swingM = mul(Ry(sway), Rx(-sway * 0.7));
    S.rot(swingM, [0, 0, topZ]);

    const seatZ = 20;
    const R = 14.5;

    // 上の飾り結び目と4本の吊り縄
    S.ell(0, 0, topZ - 4.5, 2.2, 2.2, 1.8, cord);
    const anchors = [[R * 0.8, R * 0.6], [-R * 0.6, R * 0.8], [-R * 0.85, -R * 0.5], [R * 0.5, -R * 0.85]];
    for (const [ax, ay] of anchors) {
      S.line([0, 0, topZ - 5.2], [ax, ay, seatZ + 0.5], cordLine, 2);
      S.line([ax * 0.05, ay * 0.05, topZ - 5.2], [ax, ay, seatZ + 0.5], knotCol, 1);
    }

    // 背もたれの太いアーチ枠（奥側 -x, -y 半周）
    const backPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * 0.78 + (i / 14) * Math.PI * 0.94;
      const rr = R - 0.5;
      backPts.push([Math.cos(a) * rr, Math.sin(a) * rr, seatZ + Math.sin((i / 14) * Math.PI) * 19.0]);
    }
    S.line_(() => { S.chain(backPts, 2.1, 2.1, cord, null, 2.2); });

    // 背もたれのマクラメ・ダイヤ格子編み
    for (let i = 1; i < 13; i += 2) {
      const pTop = backPts[i];
      const pBotA = [Math.cos(Math.PI * 0.78 + ((i - 1) / 14) * Math.PI * 0.94) * (R - 1), Math.sin(Math.PI * 0.78 + ((i - 1) / 14) * Math.PI * 0.94) * (R - 1), seatZ + 1.5];
      const pBotB = [Math.cos(Math.PI * 0.78 + ((i + 1) / 14) * Math.PI * 0.94) * (R - 1), Math.sin(Math.PI * 0.78 + ((i + 1) / 14) * Math.PI * 0.94) * (R - 1), seatZ + 1.5];
      S.line(pTop, pBotA, cordLine, 2);
      S.line(pTop, pBotB, knotCol, 2);
      const mid = [(pTop[0] + pBotA[0]) * 0.5, (pTop[1] + pBotA[1]) * 0.5, (pTop[2] + pBotA[2]) * 0.5];
      S.ell(mid[0], mid[1], mid[2], 1.1, 1.1, 1.1, wood);
    }

    // 座面の太いロープ丸枠（手前のフープ）
    const hoopPts = [];
    for (let i = 0; i <= 20; i++) {
      const a = i * Math.PI * 2 / 20;
      hoopPts.push([Math.cos(a) * R, Math.sin(a) * R, seatZ]);
    }
    S.line_(() => { S.chain(hoopPts, 2.2, 2.2, cord, null, 2.2); });

    // 座面の中の温かなテラコッタ・クッション
    S.line_(() => {
      S.ell(0, 0, seatZ + 1.4, R - 2.6, R - 2.6, 3.8, cush, (x, y, z) => {
        if (Math.abs(z - (seatZ + 2.0)) < 0.55) return ramp("#f2bfa8", 0.3);
        return cush;
      });
    });

    // 下に長く垂れて風に揺れるフリンジ房飾り（遅れて揺れる）
    const tassels = 9;
    for (let i = 0; i < tassels; i++) {
      const a = -Math.PI * 0.12 + (i / (tassels - 1)) * Math.PI * 0.92;
      const bx = Math.cos(a) * (R - 0.3), by = Math.sin(a) * (R - 0.3);
      const tLen = 10.5 + (i % 2) * 2.5 + Math.sin(i * 0.7) * 1.5;
      const dx = lag * (0.85 + 0.15 * Math.cos(i * 0.9));
      S.ell(bx, by, seatZ - 2.0, 1.25, 1.25, 1.2, wood);
      S.chain([
        [bx, by, seatZ - 2.6],
        [bx + dx * 0.45, by - dx * 0.35, seatZ - 2.6 - tLen * 0.5],
        [bx + dx, by - dx * 0.75, seatZ - 2.6 - tLen]
      ], 0.95, 0.65, i % 2 === 0 ? cord : cordDk, null, 2.0);
    }

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hanging_macrame_hammock_iso;
},
function(){
const kendo_bogu_kote_iso = (() => {
  // 藍染めの堅牢な剣道の小手　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#f2cca0")]); }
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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

  const indigo = ramp("#2e4b8c", 0.56), indigoHi = ramp("#5c84c9", 0.3), stitch = ramp("#7d9fd6", 0.35);
  const leather = ramp("#8c5030", 0.52), leathHi = ramp("#cc9262", 0.3), inner = ramp("#1d2336", 0.6);
  const cord = ramp("#b82b42", 0.48);

  function build(t, S) {
    // 手首が凛々しく返る動きと艶の通り道
    const ph = t * Math.PI / 24;
    const flex = Math.sin(ph) * 0.12;
    const glintZ = ((t % 36) / 36) * 44 - 22;

    // 筒軸を斜めに傾けて手前左に袖口、奥右に拳を配置
    const baseM = mul(Rz(-0.62), Rx(1.22));
    S.rot(baseM, [0, 0, 0], [0, 0, 1]);

    // 藍染刺し子布の筒（中空の袖口が見える立体構造）
    S.line_(() => {
      S.tube(0, 0, -2.0, 21.0, 8.6, 11.4, 2.2, 6.0, indigo, (x, y, z, hin) => {
        if (hin) return inner;
        if (z > 19.2) return leather;
        if (Math.abs(z - glintZ) < 2.2) return indigoHi;
        const a = Math.atan2(y, x);
        if (Math.abs(Math.sin(z * 0.8 + a * 3)) > 0.92 && Math.abs(Math.cos(z * 0.8 - a * 3)) > 0.8) return stitch;
        if (z > 7 && z < 16 && y < -7.5 && Math.abs(Math.sin(z * 1.1)) < 0.35) return cord;
        return indigo;
      });
    });

    // 手首部分の二段ケラ（藍・鹿革の蛇腹クッション）
    S.line_(() => {
      S.cyl(0, 0, -5.2, -1.8, 9.2, 8.8, indigo, (x, y, z) => (Math.abs(z - glintZ) < 2.2) ? indigoHi : indigo);
      S.cyl(0, 0, -8.8, -5.2, 9.6, 9.3, leather, (x, y, z) => (Math.abs(z - glintZ) < 2.2) ? leathHi : leather);
    });

    // 拳を守る小手頭（手首を軸に小さく返る！）
    S.rot(mul(baseM, Ry(flex)), [0, 0, -8.8], [0, 0, 1]);
    S.line_(() => {
      S.ell(0, 0, -16.8, 10.6, 9.8, 11.4, indigo, (x, y, z) => {
        // 甲の鹿革補強ドームパッチ
        if (z < -12.0 && y > -2.5 && Math.hypot(x * 0.9, (y - 3.0) * 0.8) < 8.5) {
          if (Math.abs(z + 18.0) < 0.65) return ramp("#3b1f14", 0.5);
          if (Math.abs(z - glintZ) < 2.4) return leathHi;
          return leather;
        }
        if (Math.abs(z - glintZ) < 2.2) return indigoHi;
        return indigo;
      });
      // ミトン型の親指革
      S.ell(-9.2, 3.2, -14.8, 4.2, 4.0, 5.2, leather, (x, y, z) => (Math.abs(z - glintZ) < 2.2) ? leathHi : leather);
    });

    // 艶が走った瞬間の凛々しいキラリ光
    if (t >= 18 && t <= 26) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][t - 18];
      if (r > 0) S.star([-2.5, 9.2, -17.0], r, hx("#f2cca0"));
    }
    if (t >= 6 && t <= 12) {
      S.star([0, 9.8, 11.0], 0, hx("#cfe2ff"));
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return kendo_bogu_kote_iso;
},
function(){
const raw_ochre_pigment_lump_iso = (() => {
  // 絵の具の原料となる黄土の顔料塊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [];
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    pl(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    dust(x, y, c, r) { sparks.push([Math.round(x), Math.round(y), c, r || 0]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const q of sparks) {
      const r = q[3];
      put(q[0], q[1], q[2]);
      if (r > 0) {
        put(q[0] - 1, q[1], q[2]); put(q[0] + 1, q[1], q[2]);
        put(q[0], q[1] - 1, q[2]); put(q[0], q[1] + 1, q[2]);
        put(q[0], q[1], WHITE);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const ochre = ramp("#d99221", 0.62), ochreLt = ramp("#f5c23b", 0.42), ochreDk = ramp("#9c5612", 0.65);
  const dust = ramp("#e8a82e", 0.48), dustH = hx("#fff0a6"), dustC = hx("#f5bd3d"), dustS = hx("#b86b1d");

  const rockPat = (x, y, z) => {
    const g = (Math.floor(x * 1.4 + 30) * 17 + Math.floor(y * 1.4 + 30) * 29 + Math.floor(z * 1.4) * 41) % 19;
    if (g === 0) return ochreLt;
    if (g === 1 || g === 2) return ochreDk;
    return ochre;
  };
  const dustPat = (x, y) => (((Math.floor(x * 1.8 + 40) * 13 + Math.floor(y * 1.8 + 40) * 23) % 7) === 0) ? ochreLt : dust;

  function build(t, S) {
    // 周囲に柔らかく積もった黄土の細粉山
    S.grp(() => {
      S.ell(0, 0, 1.5, 21.5, 19.5, 3.6, dust, dustPat);
      S.ell(11.5, -5.5, 2.8, 10.5, 9.2, 5.8, dust, dustPat);
      S.ell(-9.5, 7.5, 2.0, 9.5, 8.2, 4.0, dust, dustPat);
    });

    // ごつごつした多面体の黄土鉱物塊（鋭い稜線と段差のある岩面構成！）
    S.line_(() => {
      // 主結晶塊（上を斜めに切り落とした荒々しい鉱物ブロック）
      S.pl([
        [0, 0, -1, 0],
        [0.42, 0.25, 0.87, 24.5],
        [-0.48, 0.22, 0.85, 25.5],
        [0.12, -0.58, 0.80, 21.0],
        [0.92, 0.32, 0.22, 13.0],
        [-0.90, -0.25, 0.35, 13.8],
        [-0.22, 0.94, 0.26, 12.2],
        [0.32, -0.92, 0.22, 11.8]
      ], [-2.5, -1.5, 14.5], 24, ochre, rockPat);

      // 左肩に突き出す明るい割れ岩
      S.pl([
        [0, 0, -1, 0],
        [0.25, 0.48, 0.84, 15.8],
        [0.88, 0.15, 0.45, 5.2],
        [-0.86, 0.12, 0.49, 14.8],
        [0.18, 0.92, 0.35, 13.2],
        [-0.22, -0.90, 0.38, 6.2]
      ], [-10.0, 4.5, 8.2], 14, ochreLt, rockPat);

      // 右前へ鋭く張り出す濃い影の岩角
      S.pl([
        [0, 0, -1, 0],
        [0.35, -0.15, 0.92, 16.5],
        [0.90, -0.28, 0.33, 14.8],
        [-0.82, 0.10, 0.56, 2.5],
        [0.12, 0.94, 0.32, 11.2],
        [-0.18, -0.92, 0.34, 12.8]
      ], [6.5, -3.2, 8.5], 13, ochreDk, rockPat);
    });

    // 手前の小さな割れ欠片チップ
    S.line_(() => {
      S.pl([
        [0, 0, -1, 0],
        [0.2, 0.1, 0.97, 6.2],
        [0.88, 0.35, 0.3, 14.2],
        [-0.85, 0.3, 0.4, -7.8],
        [0.1, 0.92, 0.35, 12.5],
        [-0.15, -0.9, 0.4, -3.5]
      ], [12.5, 6.5, 3.2], 6.5, ochreLt, rockPat);
      S.pl([
        [0, 0, -1, 0],
        [-0.15, 0.25, 0.95, 5.5],
        [0.85, -0.2, 0.45, 2.2],
        [-0.85, 0.2, 0.45, 10.5],
        [0.2, 0.9, 0.35, 16.5],
        [-0.1, -0.9, 0.35, -8.5]
      ], [-4.8, 13.8, 2.6], 5.5, ochreDk, rockPat);
    });

    // さらりと舞う黄金の細粉粒
    const specks = [
      [14, -6, 9, 0], [18, -4, 14, 8], [12, 2, 18, 16], [16, -9, 10, 24],
      [-12, 6, 15, 12], [-5, -5, 28, 30], [6, -12, 16, 38], [2, 9, 12, 42]
    ];
    for (let i = 0; i < specks.length; i++) {
      const [sx, sy, sz, ph] = specks[i];
      const u = (t + ph) % 48;
      if (u >= 34) continue;
      const p = u / 34;
      const pt = S.scr(sx + Math.sin(p * 6.28 + i) * 2.2, sy - p * 3.0, sz + p * 11.0);
      S.dust(pt[0], pt[1], u < 12 ? dustH : u < 24 ? dustC : dustS, 0);
    }

    // 鉱物面の雲母キラリ光
    const tw = t % 24;
    if (tw < 6) {
      const s = S.scr(-3.0, 2.5, 25.5);
      S.dust(s[0], s[1], dustH, (tw > 1 && tw < 4) ? 1 : 0);
    }
    const tw2 = (t + 12) % 24;
    if (tw2 < 6) {
      const s = S.scr(9.5, -2.5, 15.0);
      S.dust(s[0], s[1], dustH, 0);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raw_ochre_pigment_lump_iso;
},
function(){
const sand_hourglass_scarab_iso = (() => {
  // 背に砂時計を乗せた黄金の甲虫　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 52, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SAND_HI = hx("#fff29e"), SAND_C = hx("#ffd147");

  let prims = [], sparks = [], stamps = [];
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.6, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, S.scr(p[0], p[1], p[2]), S.scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    spark(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const shell = ramp("#245ab3", 0.56), shellHi = ramp("#75baff", 0.25);
  const gold = ramp("#e8b638", 0.48), sand = ramp("#f5c238", 0.36), glass = ramp("#c2eef7", 0.3);

  function build(t, S) {
    const ph = t * Math.PI / 6;
    const bob = Math.sin(ph) * 0.85;
    const stepA = Math.sin(ph) * 2.8;
    const stepB = -stepA;
    const shX = ((t * 1.4) % 40) - 20;
    const bz = 10.2 + bob;

    // 6本の黄金脚（とことこ交互歩行）
    const legs = [
      [-9, 10, -14, 16, -15 + stepA, 20],
      [0, 11, -1, 18, 0 + stepB, 22],
      [9, 9, 13, 15, 16 + stepA, 19],
      [-9, -10, -14, -15, -16 + stepB, -19],
      [0, -11, 0, -17, -1 + stepA, -21],
      [9, -9, 13, -15, 16 + stepB, -19]
    ];
    for (const [x0, y0, x1, y1, x2, y2] of legs) {
      S.chain([[x0, y0, bz - 1.5], [x1, y1, bz - 1.8], [x2, y2, 1.5]], 1.7, 1.0, gold, null, 2.2);
    }

    // 輝く青い甲殻の胴体（黄金の縁取り＆煌めきライン）
    S.grp(() => {
      S.ell(-1.0, 0, bz, 15.2, 12.2, 8.8, shell, (x, y, z) => {
        if (Math.abs(z - (bz - 1.2)) < 0.8) return gold;
        if (Math.abs(x - 5.2) < 0.75) return gold;
        if (Math.abs(y) < 0.65 && x < 4.5 && z > bz - 0.5) return gold;
        if (Math.abs(x - shX) < 2.2 && z > bz + 1.0) return shellHi;
        return shell;
      });
    });

    // 頭部・琥珀の瞳・黄金の反り角＆大顎
    S.line_(() => {
      S.ell(13.5, 0, bz - 1.0, 6.2, 6.6, 5.2, shell);
      S.chain([[17.0, 2.8, bz - 0.2], [21.5, 3.2, bz + 3.2], [22.8, 1.8, bz + 6.5]], 1.8, 0.8, gold, null, 1.8);
      S.chain([[17.0, -2.8, bz - 0.2], [21.5, -3.2, bz + 3.2], [22.8, -1.8, bz + 6.5]], 1.8, 0.8, gold, null, 1.8);
      S.ell(16.8, 4.4, bz + 0.5, 1.3, 1.3, 1.3, sand);
      S.ell(16.8, -4.4, bz + 0.5, 1.3, 1.3, 1.3, sand);
    });

    // 背中に載せた神秘的な極小の黄金砂時計
    const hx0 = -1.8, hz0 = bz + 7.2;
    S.line_(() => {
      // 台座・下キャップ
      S.cyl(hx0, 0, hz0, hz0 + 2.8, 8.2, 7.6, gold);
      // 下ガラス球と積もる黄金砂
      S.cyl(hx0, 0, hz0 + 2.8, hz0 + 11.4, 6.4, 2.0, glass, (x, y, z) => {
        const d = Math.hypot(x - hx0, y);
        if (z < hz0 + 8.6 && d < 6.0 - (z - hz0 - 2.8) * 0.72) return sand;
        return glass;
      });
      // 上ガラス球と黄金砂
      S.cyl(hx0, 0, hz0 + 11.4, hz0 + 20.0, 2.0, 6.4, glass, (x, y, z) => {
        if (z > hz0 + 13.0 && z < hz0 + 18.2) return sand;
        return glass;
      });
      // 上キャップ＆青い宝玉飾り
      S.cyl(hx0, 0, hz0 + 20.0, hz0 + 22.8, 7.6, 7.6, gold);
      S.ell(hx0, 0, hz0 + 24.4, 2.0, 2.0, 2.0, shellHi);
    });

    // 両脇の黄金支柱と落ち続ける砂の細い筋
    S.line([hx0 - 5.2, 5.2, hz0 + 2.5], [hx0 - 5.2, 5.2, hz0 + 20.2], hx("#ffd65c"), 6);
    S.line([hx0 + 5.2, -5.2, hz0 + 2.5], [hx0 + 5.2, -5.2, hz0 + 20.2], hx("#ab7016"), 6);
    // 落ち続ける黄金砂（画面中央にきらりと流れる）
    const pTop = S.scr(hx0, 0, hz0 + 13.2), pBot = S.scr(hx0, 0, hz0 + 7.2);
    for (let y = pTop[1]; y <= pBot[1]; y++) {
      S.spark(pTop[0], y, ((y + Math.floor(t / 2)) % 3 === 0) ? WHITE : SAND_C);
    }

    // 舞い散る黄金の魔法砂粒
    const s = t % 16;
    if (s < 10) {
      const a = S.scr(hx0 - 8, 5, hz0 + 14 - s * 0.6);
      const b = S.scr(hx0 + 8, -4, hz0 + 18 - s * 0.5);
      S.spark(a[0], a[1], SAND_HI);
      S.spark(b[0], b[1], SAND_C);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sand_hourglass_scarab_iso;
},
function(){
const bimetallic_bell_circuit_iso = (() => {
  // 鳴り続ける電鈴の振動回路　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const WAV = [hx("#195ca8"), hx("#3b9cf5"), hx("#85d6ff")];
  const SPARK_G = hx("#ffe170");

  let prims = [], sparks = [], stamps = [];
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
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
    line(p, q, c, tol) { stamps.push([1, S.scr(p[0], p[1], p[2]), S.scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9e5a36", 0.54), woodDk = ramp("#783f22", 0.52);
  const silver = ramp("#b0c4d9", 0.48), silverDk = ramp("#7b8fa6", 0.54);
  const coil = ramp("#d13438", 0.52), coilHi = ramp("#f56e5c", 0.35);
  const gold = ramp("#e8b435", 0.46), wireR = hx("#d13438"), wireG = hx("#e8b435");

  function build(t, S) {
    // 6コマ周期でハンマーが鐘を連続で小さく叩く
    const sub = t % 6;
    const hit = sub === 0 || sub === 1;
    const hamOff = hit ? 0 : sub === 2 ? 2.6 : sub === 3 ? 4.2 : sub === 4 ? 3.2 : 1.5;
    const shake = hit ? -0.6 : 0;

    // 木の実験台ボード
    S.box(0, 0, 2.2, 19.5, 13.5, 2.2, wood, (x, y, z, i, nz) => {
      if (nz > 0.5 && (Math.abs(y - 2) < 0.5 || Math.abs(y + 6) < 0.5)) return woodDk;
      return wood;
    });

    // 配線（銅線＆赤エナメル線）
    S.line([-14.5, 9.0, 4.6], [-7.5, 3.0, 4.6], wireG, 6);
    S.line([3.0, 5.5, 4.6], [13.5, 7.5, 4.6], wireR, 6);

    // 真鍮端子ねじ2個
    S.line_(() => {
      for (const [tx, ty] of [[-15.2, 9.2], [14.5, 8.2]]) {
        S.cyl(tx, ty, 4.4, 8.8, 1.8, 1.8, gold);
        S.cyl(tx, ty, 8.2, 9.6, 2.6, 2.6, gold);
      }
    });

    // 銀のドーム鐘（奥側 -x, +y にそびえる主役）
    const bx = -8.5 + shake, by = 1.5;
    S.line_(() => {
      S.cyl(bx, by, 4.4, 15.8, 2.0, 2.0, silverDk);
      S.ell(bx, by, 21.0, 9.8, 9.8, 7.8, silver);
      S.cyl(bx, by, 14.5, 21.0, 10.6, 9.8, silver);
      S.ell(bx, by, 28.8, 2.4, 2.4, 2.0, gold);
    });

    // 右側の赤い電磁石コイル2本（鉄芯＆銀フランジ＆連結金具）
    S.line_(() => {
      S.box(8.8, -2.5, 5.4, 6.4, 3.4, 1.4, silverDk);
      for (const cx of [5.4, 12.2]) {
        const cy = -2.5;
        S.cyl(cx, cy, 6.8, 8.4, 4.0, 4.0, silver);
        S.cyl(cx, cy, 8.4, 22.8, 3.3, 3.3, coil, (x, y, z) => (Math.floor(z * 1.3) % 2 === 0) ? coilHi : coil);
        S.cyl(cx, cy, 22.8, 24.4, 4.0, 4.0, silver);
      }
    });

    // 接点スプリング支柱＆震える細い叩き棒＆真鍮ハンマー球
    S.line_(() => {
      S.box(1.5, 4.2, 9.2, 1.2, 1.2, 4.8, gold);
    });
    const hx0 = 1.8 + hamOff, hy0 = 1.5, hz0 = 19.5;
    S.line([1.5, 4.2, 12.8], [hx0, hy0, hz0], hx("#d4e4f2"), 6);
    S.line_(() => {
      S.ell(hx0, hy0, hz0, 2.6, 2.6, 2.6, gold);
    });

    // 接点スパーク
    if (sub === 2 || sub === 3) {
      const sp = S.scr(1.2, 4.2, 14.0);
      S.dot(sp[0], sp[1], WHITE);
      S.dot(sp[0] + 1, sp[1] - 1, WAV[2]);
    }
    // 鐘に当たる瞬間のインパクト閃光
    if (hit) {
      const imp = S.scr(bx + 10.0, by, 19.5);
      S.dot(imp[0], imp[1], WHITE);
      S.dot(imp[0] + 1, imp[1] - 2, SPARK_G);
      S.dot(imp[0] - 1, imp[1] - 2, SPARK_G);
    }

    // 弾む青い音波アーク（左上へくっきり2重に拡散）
    const bc = S.scr(bx, by, 22.5);
    for (let w = 0; w < 2; w++) {
      const p = ((t + w * 12) % 24) / 24;
      const rad = 13 + p * 7.5;
      if (rad > 20.5) continue;
      const c = p < 0.35 ? WAV[2] : p < 0.7 ? WAV[1] : WAV[0];
      for (let k = -4; k <= 4; k++) {
        const ang = Math.PI * 1.1 + k * 0.16;
        const ax = bc[0] + Math.cos(ang) * rad;
        const ay = bc[1] + Math.sin(ang) * rad;
        S.dot(ax, ay, c);
        if (Math.abs(k) < 3 && p < 0.6) S.dot(ax - 1, ay, WAV[2]);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bimetallic_bell_circuit_iso;
},
function(){
const frog_vocal_sac_iso = (() => {
  // ぷくっと膨れるカエルの鳴嚢　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 55, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");
  const WAV = [hx("#2ea8a0"), hx("#69e0c8"), hx("#c2fff0")];

  let prims = [], sparks = [], stamps = [];
  let nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || 1.8, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = S.scr(p[0], p[1], p[2]); stamps.push([0, s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    dot(x, y, c) { sparks.push([Math.round(x), Math.round(y), c]); },
    scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.93 ? 4 : l > 0.66 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const frog = ramp("#72c433", 0.52), spot = ramp("#2b7826", 0.48), belly = ramp("#dfd66b", 0.35);
  const sac = ramp("#f5ed89", 0.32), sacHi = ramp("#fffee0", 0.2);
  const eyePal = { K: OUT, G: hx("#ffd538"), O: hx("#d99214"), W: WHITE };

  function build(t, S) {
    // 24コマ周期でぽこっと2回大きく膨張＆収縮
    const u = t % 24;
    let puff = 0;
    if (u < 7) puff = Math.sin(u / 7 * Math.PI * 0.5);
    else if (u < 14) puff = 1 + Math.sin((u - 7) * 2.2) * 0.06;
    else if (u < 20) puff = Math.cos((u - 14) / 6 * Math.PI * 0.5);
    else puff = 0.08 * Math.sin((u - 20) / 4 * Math.PI);

    const rise = puff * 2.2;

    // ぷっくりした後ろ脚（左右の太ももと水かき足先）
    for (const side of [-1, 1]) {
      S.grp(() => {
        S.ell(-9.0, side * 9.5, 6.2, 8.6, 5.2, 5.8, frog);
        S.ell(-11.5, side * 12.2, 2.0, 5.2, 3.0, 1.8, frog);
      });
    }

    // 鮮やかな黄緑のカエル胴体＆頭部（+x 向き）
    S.grp(() => {
      S.ell(-2.0, 0, 12.5 + rise * 0.6, 13.5, 11.2, 9.2, frog, (x, y, z) => {
        if (Math.hypot(x + 7.0, y - 4.0) < 3.2 && z > 15.0) return spot;
        if (Math.hypot(x + 1.5, y + 4.5) < 2.6 && z > 16.5) return spot;
        if (z < 8.5 + rise * 0.3 && x > -5.0) return belly;
        return frog;
      });
      S.ell(8.2, 0, 16.2 + rise * 0.9, 8.8, 9.4, 6.4, frog, (x, y, z) => {
        if (z < 13.5 + rise * 0.8 && x > 10.5 && Math.abs(y) < 7.8) return spot;
        return frog;
      });
    });

    // 手前の前足（地面をしっかりと支える）
    for (const side of [-1, 1]) {
      S.line_(() => {
        S.chain([[6.5, side * 8.6, 10.5 + rise * 0.4], [9.5, side * 9.8, 2.2]], 2.9, 2.1, frog, null, 2.0);
        S.ell(11.6, side * 10.2, 1.5, 4.0, 2.8, 1.5, frog);
      });
    }

    // 飛び出した大きな黄金の瞳
    for (const side of [-1, 1]) {
      S.line_(() => {
        S.ell(9.0, side * 5.8, 22.8 + rise, 4.4, 4.0, 4.2, frog);
      });
      S.stamp([11.4, side * 5.8, 23.0 + rise], [
        ".KKK.",
        "KWGGK",
        "KKKKK",
        "KOGOK",
        ".KKK."
      ], eyePal, 9);
    }

    // 主役：顎の下からぷくっと膨らむ淡黄色の鳴嚢（より丸く前に張り出して読みやすく）
    const sx = 14.8 + puff * 4.2, sz = 10.2 - puff * 1.8;
    const rx = 5.4 + puff * 7.4, ry = 6.0 + puff * 7.2, rz = 4.0 + puff * 6.8;
    S.line_(() => {
      S.ell(sx, 0, sz, rx, ry, rz, sac, (x, y, z) => {
        if (puff > 0.3 && x < sx + 1.0 && y > 1.2 && z > sz + 1.0) return sacHi;
        return sac;
      });
    });

    // 膨張に合わせて弾むミント色の音波アーク
    if (u >= 4 && u <= 18) {
      const p = (u - 4) / 14;
      const sc = S.scr(sx + rx * 0.4, 0, sz);
      const rad = 10 + p * 7.5;
      const c = p < 0.35 ? WAV[2] : p < 0.7 ? WAV[1] : WAV[0];
      for (let k = -4; k <= 4; k++) {
        const ang = 0.08 + k * 0.16;
        S.dot(sc[0] + Math.cos(ang) * rad, sc[1] + Math.sin(ang) * rad, c);
        if (p < 0.55 && Math.abs(k) < 3) {
          S.dot(sc[0] + Math.cos(ang) * (rad - 3.5), sc[1] + Math.sin(ang) * (rad - 3.5), WAV[2]);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return frog_vocal_sac_iso;
},
function(){
const feather_cape_pauldron_iso = (() => {
  // 白い羽根が重なる翼の肩鎧　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 38, OY = 46, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 18, 58], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#69bdff")]); }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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

  const steel = ramp("#9db3cc", 0.54), steelHi = ramp("#e3effa", 0.25);
  const feath = ramp("#ebf2fa", 0.36), quill = ramp("#b4c5db", 0.42);
  const gold = ramp("#e8b642", 0.48), gem = ramp("#2e80e6", 0.42), strap = ramp("#663935", 0.54);

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const glintX = ((t % 36) / 36) * 32 - 16;

    // 装着用の革ベルト（下から控えめに覗く）
    S.rot(mul(Rz(-0.35), Ry(0.28)), [-6, 0, 0]);
    S.box(-10.5, 4.5, -10.5, 6.2, 2.2, 1.4, strap);
    S.end();

    // 奥・外側の長い純白羽根（段差をつけて1枚ずつくっきり読ませる）
    const outer = [
      [0, 3, 15.0, 16.5, 0.42],
      [0, 0, 8.2, 17.5, 0.16],
      [0, -2, 1.0, 16.5, -0.10],
      [0, -4, -5.8, 14.0, -0.34],
      [0, -5, -11.8, 11.0, -0.54]
    ];
    for (let i = 0; i < outer.length; i++) {
      const [ox, oy, oz, len, pitch] = outer[i];
      const wave = Math.sin(ph - i * 0.65) * 0.08;
      S.line_(() => {
        S.rot(mul(Rz(-0.26 + wave), Ry(pitch)), [ox, oy, oz]);
        S.ell(ox + len * 0.85, oy, oz, len, 3.6, 1.25, feath, (x, y) => Math.abs(y - oy) < 0.75 ? quill : feath);
        S.end();
      });
    }

    // 中段の重なり白羽根
    const mid = [
      [-1, 5, 10.2, 12.0, 0.36],
      [-1, 3, 3.8, 12.8, 0.12],
      [-1, 1, -2.8, 11.8, -0.14],
      [-1, -1, -8.6, 9.6, -0.38]
    ];
    for (let i = 0; i < mid.length; i++) {
      const [ox, oy, oz, len, pitch] = mid[i];
      const wave = Math.sin(ph - i * 0.65 - 0.5) * 0.05;
      S.line_(() => {
        S.rot(mul(Rz(-0.2 + wave), Ry(pitch)), [ox, oy, oz]);
        S.ell(ox + len * 0.8, oy, oz, len, 3.3, 1.35, feath, (x, y) => Math.abs(y - oy) < 0.65 ? quill : feath);
        S.end();
      });
    }

    // 曲線が美しい銀の下段プレート＆メイン肩鎧ドーム
    S.line_(() => {
      S.rot(mul(Rz(-0.35), Ry(0.28)), [-6, 0, 0]);
      // 下段関節プレート
      S.ell(-9.5, 1.5, -5.8, 10.2, 9.6, 5.4, steel, (x, y, z) => {
        if (z < -8.6) return gold;
        if (Math.abs(x - glintX) < 2.2) return steelHi;
        return steel;
      });
      // 上段メイン肩鎧ドーム
      S.ell(-9.5, 2.0, 4.2, 11.4, 10.8, 9.6, steel, (x, y, z) => {
        if (z < -3.2 || (z > 10.5 && x < -4.0)) return gold;
        if (Math.abs((x + z * 0.3) - glintX) < 2.4) return steelHi;
        return steel;
      });
      // 付け根の黄金枠サファイア宝玉
      S.ell(-1.8, 7.6, 5.6, 3.6, 2.0, 3.6, gold);
      S.ell(-1.2, 8.6, 5.6, 2.3, 1.5, 2.3, gem);
      S.end();
    });

    // 宝玉と羽根先のキラリ光
    const u = t % 24;
    if (u < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][u];
      if (r > 0) S.star([-1.5, 9.0, 5.8], r, hx("#69bdff"));
    }
    if (t >= 24 && t <= 30) {
      S.star([25.0, -4.0, 16.5], 0, WHITE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return feather_cape_pauldron_iso;
},
function(){
const clipboard_diff_check_ui_iso = (() => {
  // 内容一致を確認する二重書類UI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.90;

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0], s[1], s[2] + (tol === undefined ? 8 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#c2ffd0")]); }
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
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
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

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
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
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j;
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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

  const paper = ramp("#edf3fa", 0.34), paperBack = ramp("#cfdbeb", 0.42);
  const line = ramp("#7d93b5", 0.38), bar = ramp("#4177bd", 0.42);
  const scan = flat("#33a3ff"), scanW = flat("#c7edff"), scanHi = flat("#ffffff");
  const ok = ramp("#1ca84e", 0.42), okHi = ramp("#4be070", 0.28);
  const chkPal = { W: WHITE };

  function build(t, S) {
    // 走査線が36コマかけて上から下へ駆け抜け、下端到達で右下の緑バッジが光る
    // Rx(-0.92)では -y 側が画面上向き・+y 側が画面下向き！
    const scanY = t < 36 ? -20 + (t / 35) * 40 : 99;
    const donePulse = t >= 32 && t <= 46 ? Math.sin((t - 32) / 14 * Math.PI) : 0;

    // 立体的に傾けた二枚の書類スラブ
    const tilt = mul(Rz(-0.18), Rx(-0.92));
    S.rot(tilt, [0, 0, 0], [0, 0, 0]);

    // 奥の書類シート（少し左上・奥へずらして配置）
    S.line_(() => {
      S.box(-6.0, -5.5, -5.0, 14.5, 18.0, 1.8, paperBack, (x, y, z, i, nz) => {
        if (nz < 0.5) return paperBack;
        if (y < -15.5 && y > -18.8 && x > -16.5 && x < -1.0) return bar;
        for (let r = 0; r < 5; r++) {
          const ly = -11.2 + r * 5.2;
          if (Math.abs(y - ly) < 1.1 && x > -16.5 && x < (r === 4 ? -3.0 : 3.5)) {
            return (scanY < 30 && Math.abs(ly - scanY) < 2.8) ? scan : line;
          }
        }
        return paperBack;
      });
    });

    // 手前の書類シート（少し右下・手前へ浮き上がり重なる）
    S.line_(() => {
      S.box(4.5, 1.5, 2.2, 15.0, 18.5, 2.0, paper, (x, y, z, i, nz) => {
        if (nz < 0.5) return paperBack;
        // 右上ドッグイヤー折り返し影
        if (x > 13.5 && y < -11.0 && (x - 13.5) + (-11.0 - y) > 6.5) return paperBack;
        // 走査線の淡い通り跡
        if (scanY < 30 && y < scanY && y > scanY - 3.2) return scanW;
        // ヘッダー帯
        if (y < -9.5 && y > -12.8 && x > -6.5 && x < 7.5) return bar;
        // 本文行（通過後は緑・走査中は青）
        const widths = [12, 10, 13, 8.5, 11, 6.5];
        for (let r = 0; r < widths.length; r++) {
          const ly = -4.6 + r * 4.4;
          if (Math.abs(y - ly) < 1.0 && x > -6.5 && x < -6.5 + widths[r] * 1.65) {
            if (scanY < 30 && Math.abs(ly - scanY) < 2.6) return scan;
            return (scanY > ly || t >= 36) ? ok : line;
          }
        }
        return paper;
      });
    });

    // 青い立体スキャンバー
    if (scanY > -21 && scanY < 21) {
      S.line_(() => {
        S.box(1.5, scanY, 5.2, 20.0, 1.0, 1.2, scanHi, (x, y, z, i, nz) => nz > 0.5 ? scanHi : scan);
      });
    }

    // 右下の立体的な緑の完了バッジ
    const badgeR = 6.2 + donePulse * 0.9;
    S.line_(() => {
      S.cyl(16.5, 15.5, 3.0, 7.2, badgeR, badgeR, donePulse > 0.35 ? okHi : ok);
    });
    S.stamp([16.5, 15.5, 7.4], [
      ".....W.",
      "....WW.",
      "W..WW..",
      "WW.W...",
      ".WWW...",
      "..W...."
    ], chkPal, 8);

    // 完了瞬間のキラリ光
    if (donePulse > 0.45) {
      S.star([22.5, 11.5, 8.5], 1, hx("#c2ffd0"));
    }

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return clipboard_diff_check_ui_iso;
},
function(){
const dialogue_skip_fast_ui_iso = (() => {
  // 会話を早送りする二重羽根矢印UI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 0.82;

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

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const v3 = pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1]));
      const [c, r] = bounds(v3);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const v of v3) {
        const w = world(v[0], v[1], v[2]);
        const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
        if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat, bb: [x0 - 1, x1 + 1, y0 - 1, y1 + 1] });
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffeba6")]); }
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
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hs = hi; hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    prims.sort((a, b) => (b.bc[0] + b.bc[1] + b.bc[2] + b.r) - (a.bc[0] + a.bc[1] + a.bc[2] + a.r));
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(p.bb[0])); xb = Math.min(size - 3, Math.ceil(p.bb[1]));
        ya = Math.max(2, Math.floor(p.bb[2])); yb = Math.min(size - 3, Math.ceil(p.bb[3]));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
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

  const org = ramp("#f57c1f", 0.54), orgTop = ramp("#ff9a2e", 0.42), streak = flat("#ffe29e");
  const arr = ramp("#f4f9ff", 0.25);

  function roundedRectPts(hw, hh, r) {
    const pts = [];
    for (const [cx, cy, a0] of [[hw - r, hh - r, 0], [-hw + r, hh - r, Math.PI * 0.5], [-hw + r, -hh + r, Math.PI], [hw - r, -hh + r, Math.PI * 1.5]]) {
      for (let i = 0; i <= 2; i++) {
        const a = a0 + i * Math.PI * 0.25;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    }
    return pts;
  }

  const basePts = roundedRectPts(24.5, 16.5, 6.2);
  const topPts = roundedRectPts(23.5, 15.6, 5.8);
  const orgHi = ramp("#ffdf91", 0.15);

  function addChevron(cx, mat) {
    // 羽根型の右向き矢印を上下2本の凸プリズム(反時計回り CCW in xy)で立体構築
    S.grp(() => {
      S.vpr(4.2, 7.6, [[cx - 8.5, -9.2], [cx - 1.5, -9.2], [cx + 7.2, 0.0], [cx + 0.5, 0.0]], mat);
      S.vpr(4.2, 7.6, [[cx + 0.5, 0.0], [cx + 7.2, 0.0], [cx - 1.5, 9.2], [cx - 8.5, 9.2]], mat);
    });
  }

  function build(t, S) {
    // 2連続で軽快にすっと右へ滑る早送りリズム
    const u = t % 24;
    let slide = 0, showStreak = false, nudge = 0;
    if (u < 6) { slide = u * 0.85; showStreak = u >= 2; nudge = u >= 2 && u <= 4 ? 1.0 : 0; }
    else if (u < 11) { slide = (11 - u) * 0.3; }
    else if (u < 17) { slide = (u - 11) * 1.0; showStreak = u >= 12; nudge = u >= 13 && u <= 15 ? 1.0 : 0; }
    else { slide = Math.max(0, (23 - u) * 0.25); }

    const tilt = mul(Rz(-0.26), Rx(-0.92));
    S.rot(tilt, [0, 0, 0], [nudge, 0, 0]);

    // 橙色の厚い丸角ボタン土台（3Dベベル立体。Rx(-0.92)では -y が上側！）
    S.line_(() => {
      S.vpr(-5.2, 0.4, basePts, org);
      S.vpr(0.4, 4.2, topPts, orgTop, (x, y, z, i, nz) => {
        if (nz > 0.5 && y < -12.2 && Math.abs(x) < 16.5) return orgHi;
        if (showStreak && nz > 0.5 && x > -19 && x < -11 && (Math.abs(y - 5.5) < 1.1 || Math.abs(y + 5.5) < 1.1)) return streak;
        return orgTop;
      });
    });

    // 二重の白い立体羽根矢印
    S.line_(() => {
      addChevron(-7.5 + slide * 0.72, arr);
      addChevron(5.5 + slide, arr);
    });

    // 2発目の早送り時の小さな右端キラリ
    if (u >= 13 && u <= 16) {
      S.star([19.0, -10.5, 5.2], 1, hx("#ffeba6"));
    }

    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dialogue_skip_fast_ui_iso;
}
]);
