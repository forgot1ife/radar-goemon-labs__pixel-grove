window.pixelBatch("7261-iso",[
function(){
const folder_color_tab_clip_iso = (() => {
  // 見出し色分けの矢印クリップ束　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 20, 56], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null;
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  let rdx = 1, rdy = 1, rdz = 1, pP = null;
  function hitBox(ox, oy, oz, P, den) {
    let lo = -1e9, hi = 1e9, bi = -1;
    const n = den.length;
    for (let k = 0; k < n; k++) {
      const i = k * 4, d = den[k];
      const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
      if (d > 1e-9) { const v = num / d; if (v < hi) { hi = v; bi = i; } }
      else if (d < -1e-9) { const v = num / d; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    hlx = ox + hi * rdx; hly = oy + hi * rdy; hlz = oz + hi * rdz;
    return true;
  }
  function hitEll(p, ox, oy, oz) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = rdx / rx, ey = rdy / ry, ez = rdz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const invK = 1 / K;
    for (const p of prims) {
      const bc = p.bc;
      const bx = OX + K * (bc[0] - bc[1]), by = OY + K * ((bc[0] + bc[1]) * 0.5 - bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const M = p.M, tv = p.t, far = bc[0] + bc[1] + bc[2] + p.r * 1.75;
      const m0 = M[0], m1 = M[1], m2 = M[2], m3 = M[3], m4 = M[4], m5 = M[5], m6 = M[6], m7 = M[7], m8 = M[8];
      const tx = tv[0], ty = tv[1], tz = tv[2];
      rdx = m0 + m3 + m6; rdy = m1 + m4 + m7; rdz = m2 + m5 + m8;
      pP = p.pl;
      const isBox = p.k === 0, mat = p.mat, pat = p.pat, pid = p.id, ps = p.s ? 1 : 0;
      const den = isBox ? new Array(pP.length >> 2) : null;
      if (isBox) {
        for (let k = 0; k < den.length; k++) {
          const i = k * 4;
          den[k] = pP[i] * rdx + pP[i + 1] * rdy + pP[i + 2] * rdz;
        }
      }
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) * invK, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) * invK;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const ax = X0 - tx, ay = Y0 - ty, az = -tz;
          const ox = m0 * ax + m3 * ay + m6 * az, oy = m1 * ax + m4 * ay + m7 * az, oz = m2 * ax + m5 * ay + m8 * az;
          if (!(isBox ? hitBox(ox, oy, oz, pP, den) : hitEll(p, ox, oy, oz))) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = m0 * hnx + m1 * hny + m2 * hnz;
          const ny = m3 * hnx + m4 * hny + m5 * hnz;
          const nz = m6 * hnx + m7 * hny + m8 * hnz;
          const r = pat ? pat(hlx, hly, hlz, hnz) : mat;
          if (!r) continue;
          dep[i] = dv; oid[i] = pid; hard[i] = ps;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  OY = 50; OX = 39; K = 0.92;
  const folder = ramp("#b88958", 0.50);
  const folderDk = ramp("#8f6438", 0.52);
  const paper = ramp("#ece6d8", 0.28);
  const paperLn = ramp("#c2b8a8", 0.35);
  const metal = ramp("#96a6c4", 0.52);
  const brass = ramp("#f0c236", 0.48);
  const clipShadow = ramp("#827468", 0.25);
  const CLIPS = [
    { x: -16.5, mat: ramp("#ea464d", 0.52), sp: hx("#ff9990") },
    { x: -5.5,  mat: ramp("#f2c330", 0.46), sp: hx("#fff298") },
    { x: 5.5,   mat: ramp("#3eb364", 0.50), sp: hx("#96f0a2") },
    { x: 16.5,  mat: ramp("#4d92ed", 0.52), sp: hx("#9cd4ff") }
  ];
  const M_TURN = mul(Rz(-0.22), Rx(-0.08));

  function build(t, S) {
    const segLen = 12;
    const active = Math.floor(t / segLen);
    const local = t % segLen;

    // Slight upright kraft folder sleeve standing along x axis (tilted slightly for crisp 3D depth)
    S.rot(M_TURN, [0, 0, 0], [0, 0, 0]);

    // Draw frontmost parts first (clips, rivets, front pocket, cards, then back board) for fast early depth rejection
    for (const rx of [-19.5, 19.5]) S.ell(rx, 6.1, -0.5, 1.5, 0.9, 1.5, brass);

    for (let i = 0; i < 4; i++) {
      const info = CLIPS[i];
      let hop = 0, spark = 0;
      if (i === active) {
        const u = local / segLen;
        hop = Math.sin(u * Math.PI) * 8.0;
        if (local >= 3 && local <= 8) spark = [1, 2, 3, 2, 1, 0][local - 3];
      }
      const cx = info.x;
      const z0 = 11.5 + hop;

      if (hop > 0.6) {
        S.box(cx, 0.2, 15.85, Math.max(1.2, 3.2 - hop * 0.18), 1.3, 0.3, clipShadow);
      }

      S.grp(() => {
        S.box(cx, 3.6, z0 + 1.5, 2.3, 0.85, 3.4, metal);
        S.box(cx, 0.4, z0 + 4.8, 3.1, 4.0, 0.85, metal);
      }, true);

      S.grp(() => {
        S.box(cx, 0.4, z0 + 10.0, 2.65, 1.75, 5.2, info.mat, (x, y, z) => {
          if (Math.abs(x - cx) < 0.95 && z > z0 + 7.2 && z < z0 + 12.2 && y > 1.7) return metal;
          return info.mat;
        });
        S.ypr(-1.35, 2.15, [
          [cx, z0 + 23.8],
          [cx - 5.5, z0 + 14.8],
          [cx + 5.5, z0 + 14.8]
        ], info.mat);
      }, true);

      if (spark > 0) {
        S.star([cx + 2.5, 2.2, z0 + 24.5], spark, info.sp);
      }
    }

    // Folder walls with pre-projected tighter primitives
    S.grp(() => {
      S.box(0, 4.6, 3.0, 24.5, 1.5, 7.2, folder, (x, y, z) => (z > 9.0 ? paper : folder));
      S.box(0, 0, -4.8, 24.5, 6.2, 1.8, folderDk);
      S.box(-23.2, 0, 2.2, 1.4, 5.8, 6.5, folderDk);
      S.box(23.2, 0, 2.2, 1.4, 5.8, 6.5, folderDk);
      S.box(0, -4.6, 5.5, 24.5, 1.4, 9.5, folderDk, (x, y, z) => (z > 13.5 ? folder : folderDk));
    }, true);

    S.box(0, 0.0, 7.2, 22.4, 3.2, 8.6, paper, (x, y, z, nz) => {
      if (nz > 0.7) return Math.abs(y * 2) % 2 < 0.7 ? paperLn : paper;
      if (y > 2.8) {
        if (z > 10.6 && z < 12.6) {
          for (const c of CLIPS) if (Math.abs(x - c.x) < 3.0) return c.mat;
        }
        if (z > 13.4 && z < 14.0) return paperLn;
        if (Math.abs(x + 11) < 0.5 || Math.abs(x) < 0.5 || Math.abs(x - 11) < 0.5) return paperLn;
      }
      return paper;
    });
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return folder_color_tab_clip_iso;
},
function(){
const pinecone_hedgehog_kin_iso = (() => {
  // 松ぼっくりの鱗を纏う森の小獣　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 41, OY = 46, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 18, 48], L = [255, 246, 220];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function prism(ax, u0, u1, pts, mat) {
    const cap = ax === 0 ? [[0, 0, 1, u1], [0, 0, -1, -u0]] : ax === 1 ? [[0, 1, 0, u1], [0, -1, 0, -u0]] : [[1, 0, 0, u1], [-1, 0, 0, -u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat });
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
    vpr(z0, z1, pts, mat) { prism(0, z0, z1, pts, mat); },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const rows = s[4], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k];
        if (ch === ".") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 46; OX = 42; K = 0.86;
  const bark = ramp("#8a4629", 0.56);
  const barkLt = ramp("#b86b3a", 0.50);
  const barkDk = ramp("#5b2c1d", 0.54);
  const skin = ramp("#e3ba98", 0.36);
  const noseMat = ramp("#3b2024", 0.50);
  const leaf = ramp("#52b850", 0.50);
  const leafLt = ramp("#7ee068", 0.44);
  const cheek = ramp("#e88882", 0.25);
  const eyePal = { K: OUT, W: WHITE, S: hx("#5a4d66") };
  const noseGl = hx("#ffdcd4");

  // Precompute 3D pinecone scale placements around the tilted ovoid shell
  const SCALES = [];
  const rows = [
    { phi: 0.92, n: 5, r: 10.5, sz: 4.5, up: 0.35 },
    { phi: 0.48, n: 7, r: 14.5, sz: 5.2, up: 0.15 },
    { phi: 0.05, n: 8, r: 16.0, sz: 5.6, up: -0.05 },
    { phi: -0.38, n: 7, r: 14.0, sz: 5.2, up: -0.25 }
  ];
  rows.forEach((rw, ri) => {
    for (let i = 0; i < rw.n; i++) {
      const a = (i / rw.n) * Math.PI * 2 + ri * 0.48;
      // Leave clean cavity on front-left (-x, +y side) for face to peek out!
      const dx = Math.cos(a), dy = Math.sin(a);
      if (rw.phi < 0.38 && dx < -0.18 && dy > 0.22) continue;
      SCALES.push({ a, phi: rw.phi, r: rw.r, sz: rw.sz, up: rw.up, lt: (i + ri) % 2 === 0 });
    }
  });

  function drawLeaf(S, base, yaw, pitch, len, w, sway, mat) {
    const M = mul(Rz(yaw), mul(Ry(pitch + sway), Rx(0.18)));
    S.rot(M, [0, 0, 0], base);
    S.line_(() => {
      S.vpr(-0.65, 0.65, [
        [0, 0],
        [len * 0.42, -w],
        [len, 0],
        [len * 0.42, w]
      ], mat);
    });
    S.end();
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.85;
    const sway1 = Math.sin(ph) * 0.18;
    const sway2 = Math.sin(ph + 1.5) * 0.18;
    const blink = (t === 22 || t === 23);
    let nOff = 0, nZ = 0;
    if (t === 7 || t === 10 || t === 31 || t === 34) nZ = 1.05;
    if (t === 8 || t === 32) nOff = -0.8;

    // 4 cute little paws tucked underneath the pinecone shell
    S.line_(() => {
      S.ell(-9, 12, -10.5, 4.2, 5.2, 2.8, skin); // front-left peeking paw
      S.ell(2, 13, -10.5, 3.6, 4.0, 2.6, skin);  // front-right paw
      S.ell(10, 4, -10.5, 3.8, 3.8, 2.8, skin);  // hind paw
      S.ell(-4, -8, -10.5, 3.8, 3.8, 2.8, skin); // back paw
    });

    // Core dark-bark pinecone body shifted slightly back-right (+x, -y)
    S.rot(Ry(-0.22), [4, -3, 2], [0, 0, bob]);
    S.ell(4, -3, 2, 15.5, 14.5, 14.2, barkDk);
    // Little curled pine tip knob at rear (+x, -y)
    S.ell(18.5, -10.5, 5.0, 3.4, 3.2, 3.2, barkLt);

    // Layered overlapping 3D woody pinecone scales covering back & crown
    for (const sc of SCALES) {
      const x = 4 + Math.cos(sc.a) * sc.r * Math.cos(sc.phi);
      const y = -3 + Math.sin(sc.a) * sc.r * Math.cos(sc.phi);
      const z = 2 + Math.sin(sc.phi) * 12.2;
      const M = mul(Rz(sc.a), Ry(-sc.phi * 0.7 - 0.35));
      S.rot(M, [0, 0, 0], [x, y, z + bob]);
      S.ell(1.4, 0, 0, sc.sz * 0.92, sc.sz * 0.78, 2.4, sc.lt ? barkLt : bark);
    }
    S.end();

    // Sprouting young green leaves popping from pinecone scale gaps!
    drawLeaf(S, [1, -4, 15.5 + bob], 2.45, -0.92, 13.5, 4.2, sway1, leafLt);
    drawLeaf(S, [6, -6, 15.8 + bob], -0.45, -0.98, 14.5, 4.5, sway2, leaf);
    drawLeaf(S, [16, -2, 6.5 + bob], 0.15, -0.25, 11.5, 3.6, sway1 * 0.9, leafLt);
    drawLeaf(S, [-5, -11, 7.5 + bob], -2.35, -0.35, 10.5, 3.3, -sway2 * 0.8, leaf);

    // Peeking cream forest-sprite face & snout facing front-left (-x, +y)!
    S.line_(() => {
      S.grp(() => {
        S.ell(-7.5, 7.5, -2.2 + bob, 9.2, 8.8, 7.8, skin);
        // Rounded tapered snout pointing down-left (-x, +y)
        S.ell(-13.8 + nOff, 13.0, -3.5 + bob + nZ * 0.6, 5.4, 5.0, 4.2, skin);
        // Rosy blush patch on left cheek
        S.ell(-7.2, 13.6, -4.0 + bob, 2.6, 2.2, 1.6, cheek);
      }, true);
      // Button nose tip twitching up & down
      S.ell(-17.8 + nOff, 15.8, -3.2 + bob + nZ, 2.5, 2.4, 2.2, noseMat);
    });
    S.glint([-19.2 + nOff, 15.2, -1.6 + bob + nZ], noseGl);

    // Crisp dark bright eye / blink stamp on peeking face
    if (blink) {
      S.stamp([-11.5, 13.8, 0.2 + bob], ["KKK"], eyePal, 10);
    } else {
      S.stamp([-11.5, 13.8, 0.6 + bob], ["WK", "KK", "KS"], eyePal, 10);
    }

    // Drifting forest pollen motes rising softly above the leaves
    const m1 = t % 24;
    if (m1 < 20) S.glint([-12 + Math.sin(t * 0.4) * 2.5, 4, 10 + m1 * 0.7], m1 > 15 ? hx("#9ee874") : hx("#fff7b8"));
    const m2 = (t + 12) % 24;
    if (m2 < 20) S.glint([14 + Math.cos(t * 0.35) * 2.5, -6, 12 + m2 * 0.65], m2 > 15 ? hx("#9ee874") : hx("#fff7b8"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return pinecone_hedgehog_kin_iso;
},
function(){
const hot_lemon_black_tea_cup_iso = (() => {
  // 輪切りレモン入りのガラス紅茶杯　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 37, OY = 54, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 22, 54], L = [255, 252, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd"), MIST = hx("#f5f8ff"), MISTL = hx("#8e96b8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], mist = [], curM = null, curT = null;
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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const r = r0 + (r1 - r0) * i / Math.max(1, pts.length - 1);
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat);
        }
      });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
        mist.push([x, s[1] - k]);
        if (k < h - 4) mist.push([x + 1, s[1] - k]);
      }
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
    prims = []; sparks = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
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

  OY = 55; OX = 36; K = 0.98;
  const glass = ramp("#b4d8f2", 0.44);
  const glassRim = ramp("#e0f4ff", 0.30);
  const glassHi = ramp("#ffffff", 0.14);
  const teaDeep = ramp("#82250b", 0.56);
  const teaLow = ramp("#aa3a12", 0.52);
  const teaMid = ramp("#cf5818", 0.45);
  const teaHi = ramp("#ea7d24", 0.38);
  const teaTop = ramp("#f59c36", 0.32);
  const teaGlow = ramp("#ffd068", 0.24);
  const rind = ramp("#f5d220", 0.44);
  const pith = ramp("#fff2b0", 0.22);
  const pulp = ramp("#ffe13b", 0.30);
  const lemRef = ramp("#e89a1c", 0.35);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const wave = Math.sin(ph) * 0.08;
    const bob = Math.sin(ph) * 0.85;
    const glassShineZ = (t >= 10 && t <= 22) ? 20 - (t - 10) * 1.15 : -99;

    // Thick clear rounded glass base pedestal ring
    S.grp(() => {
      S.cyl(0, 0, -2.5, 1.5, 13.8, 14.5, glass, (x, y, z, i, nz) => z < -1.0 ? glass : glassRim);
    });

    // Clear heatproof glass mug wall with copper-amber tea clearly visible through wall!
    S.tube(0, 0, 1.0, 26.5, 14.5, 17.8, 2.3, 20.5, glass, (x, y, z, inside, nz) => {
      if (inside) {
        if (nz > 0.5) {
          // Gently rippling tea meniscus top surface
          const r = Math.hypot(x, y);
          const rip = Math.sin(r * 0.7 - ph * 2) * 0.5;
          if (r > 13.6) return teaGlow;
          return rip > 0.2 ? teaGlow : teaTop;
        }
        return glassRim;
      }
      if (z > 25.4) return glassRim;
      // Front-left vertical crisp glass highlight reflection
      const ang = Math.atan2(y, x); // screen-left front is near ang = 2.0..2.5 rad
      if (z > 4.2 && z < 24.5 && ang > 1.75 && ang < 2.08) return glassHi;
      if (z > 5.0 && z < 23.0 && ang > 2.08 && ang < 2.30) return glassRim;
      // Subtle warm back-right highlight stripe
      if (z > 6.5 && z < 22.0 && ang > 0.15 && ang < 0.35) return glassRim;
      // Glass thick bottom refraction line
      if (z < 3.6) return glassRim;
      // Seen-through copper-amber black tea body inside the clear glass!
      if (z <= 20.5 + (y - x) * wave * 0.5) {
        // Refracted golden lemon band peeking through front tea!
        const dl = Math.hypot(x - 1.5, y - 3.5);
        if (z > 14.2 && z < 19.2 && ang > 0.9 && ang < 2.1 && dl > 4) return lemRef;
        if (z < 6.5) return teaDeep;
        if (z < 9.5) return teaLow;
        if (z < 13.0) return teaMid;
        if (z < 16.5) return teaHi;
        return teaTop;
      }
      return glass;
    });

    // Curved 3D heatproof glass handle on the right-front (+x, -y) side!
    const hPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -1.25 + (i / 14) * 2.50;
      const d = 16.5 + Math.cos(a) * 10.2;
      const z = 14.0 + Math.sin(a) * 9.8;
      hPts.push([d * 0.78, -d * 0.62, z]);
    }
    S.line_(() => {
      S.chain(hPts, 2.25, 2.25, glassRim);
    });

    // 3D floating round yellow lemon wheel resting & bobbing gently on the tea surface!
    const M_LEM = mul(Rz(0.45), mul(Rx(0.24 + wave), Ry(0.18 + Math.cos(ph) * 0.05)));
    S.rot(M_LEM, [0, 0, 0], [-0.5, 0.8, 21.0 + bob]);
    S.line_(() => {
      S.cyl(0, 0, -1.1, 1.15, 11.2, 11.2, rind, (x, y, z, i, nz) => {
        const r = Math.hypot(x, y);
        if (r > 9.4) return rind;
        if (r > 8.1) return pith;
        if (nz > 0.5) {
          if (r < 1.2) return pith;
          const a = Math.atan2(y, x);
          const spoke = Math.abs((((a + Math.PI * 2) % (Math.PI / 4)) - Math.PI / 8));
          if (spoke > 0.34) return pith;
          return pulp;
        }
        return rind;
      });
    });
    S.end();

    // Silky rising white warm steam wisps above the hot lemon tea
    S.steam([-5, -2, 29], 16, t, 0);
    S.steam([1, -1, 30], 19, t, 2);
    S.steam([6, 1, 29], 15, t, 4);

    // Subtle travelling shimmer star on the clear glass wall
    if (glassShineZ > 0) {
      S.spark([-6, 15.5, glassShineZ], (t >= 13 && t <= 18) ? 2 : 1, hx("#e8f8ff"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_lemon_black_tea_cup_iso;
},
function(){
const amethyst_rune_orbit_fx_iso = (() => {
  // 紫の結晶片が周回する守護軌道　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [44, 14, 66], L = [255, 240, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  // Exact 3D bipyramidal diamond octahedron planes
  function makeDiamond(w, h) {
    const pl = [];
    for (const sz of [-1, 1]) {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          // Plane through (sx*w,0,0), (0,sy*w,0), (0,0,sz*h) -> sx*x/w + sy*y/w + sz*z/h = 1
          const nx = sx / w, ny = sy / w, nz = sz / h;
          const l = Math.hypot(nx, ny, nz);
          pl.push(nx / l, ny / l, nz / l, 1 / l);
        }
      }
    }
    return pl;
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
    diamond(w, h, mat) { add(0, { pl: makeDiamond(w, h), c: [0, 0, 0], r: Math.max(w, h), mat }); },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], 0, c]); }
  };

  const LX = -0.28, LY = 0.45, LZ = 0.85, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.35 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          const r = p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  OY = 41; OX = 40; K = 0.83;
  const gemFront = ramp("#c05cf2", 0.56);
  const gemBack = ramp("#8b42c4", 0.58);
  const gemFlash = flat("#fff2ff");
  const ringDark = ramp("#6f32a8", 0.48);
  const ringLt = ramp("#d99cff", 0.25);
  const coreMat = ramp("#ebd0ff", 0.25);
  // Tilted diagonal orbital plane opening wide toward iso camera (1,1,1)!
  const M_TILT = mul(Ry(0.24), Rx(-0.34));

  function tPt(M, x, y, z) {
    return [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
  }

  function build(t, S) {
    const rot = (t / N) * Math.PI * 2;
    const R = 22.5, R_IN = 15.2;

    // Floating central faceted crystal core hovering inside the protective orbit
    const pulse = 1 + Math.sin(rot * 2) * 0.14;
    S.rot(Rz(rot * 2), [0, 0, 0], [0, 0, 0]);
    S.line_(() => {
      S.diamond(4.2 * pulse, 6.2 * pulse, coreMat);
    });
    S.end();
    S.star([0, 0, 0], 2, hx("#f0c6ff"));

    // Continuous 3D tilted purple orbital track built from bead segments
    S.grp(() => {
      const segs = 36;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const p = tPt(M_TILT, Math.cos(a) * R, Math.sin(a) * R, 0);
        const lit = ((i + t) % 9) < 3;
        S.ell(p[0], p[1], p[2], lit ? 1.55 : 1.15, lit ? 1.55 : 1.15, lit ? 1.55 : 1.15, lit ? ringLt : ringDark);
      }
      // Subtle inner concentric dotted rune ring
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + rot * 0.5;
        const p = tPt(M_TILT, Math.cos(a) * R_IN, Math.sin(a) * R_IN, 0);
        S.ell(p[0], p[1], p[2], 1.15, 1.15, 1.15, i % 2 === 0 ? ringDark : ringLt);
      }
    });

    // 6 sculpted 3D bipyramidal amethyst shards orbiting smoothly around the tilted ring!
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const pos = tPt(M_TILT, Math.cos(a) * R, Math.sin(a) * R, 0);
      // Highest screen point (pos[2] - 0.5*(pos[0]+pos[1])) gets crisp luminous apex flash!
      const apexScore = pos[2] - 0.45 * (pos[0] + pos[1]);
      const apexNorm = Math.max(0, (apexScore - 5.5) / 10.5);
      const flash = Math.min(1, apexNorm * apexNorm);
      const front = (pos[0] + pos[1]) > 0;
      const spinM = mul(M_TILT, Rz(a + rot));
      const sc = front ? 1.10 : 0.96 + flash * 0.22;

      S.rot(spinM, [0, 0, 0], pos);
      S.line_(() => {
        S.diamond(4.2 * sc, 7.0 * sc, flash > 0.55 ? gemFlash : (front ? gemFront : gemBack));
      });
      S.end();

      // Luminous trailing dust dot behind each crystal shard
      const tr = tPt(M_TILT, Math.cos(a - 0.16) * R, Math.sin(a - 0.16) * R, 0);
      S.dot(tr, front ? hx("#f0b8ff") : hx("#d496f5"));

      // Bright star flash when crossing the upper apex!
      if (flash > 0.28) {
        S.star(pos, Math.min(5, Math.round(2 + flash * 3.5)), hx("#f2c6ff"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return amethyst_rune_orbit_fx_iso;
},
function(){
const cliffside_white_village_iso = (() => {
  // 青い海を見下ろす白い段々街　12fps・48コマ（2:1アイソメトリック立体ジオラマ）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [40, 26, 56], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.22), mix(b, L, 0.50)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    glint(x, y, z, c) {
      sparks.push([Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), c]);
    }
  };

  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 51; OX = 40; K = 0.72;
  const sky0 = flat("#2e7bd1"), sky1 = flat("#53a7e8"), sky2 = flat("#88d0f8"), sky3 = flat("#c7efff");
  const cloud = ramp("#ffffff", 0.16);
  const sea = ramp("#1b6bc2", 0.42);
  const seaDk = ramp("#0f3f85", 0.42);
  const foam = flat("#e6f9ff");
  const cliff = ramp("#a86e52", 0.54);
  const cliffDk = ramp("#754638", 0.55);
  const whiteW = ramp("#edf2fb", 0.34);
  const domeBlue = ramp("#2b6fd4", 0.52);
  const winBlue = flat("#183e88");
  const stairBlue = ramp("#4a95eb", 0.38);
  const gold = flat("#ffd95e");
  const flower = ramp("#e83c8a", 0.38);
  const tree = ramp("#337a43", 0.48);
  const boatHull = ramp("#5c362c", 0.45);
  const glA = hx("#ffffff"), glB = hx("#9be4ff");

  function drawHouse(S, cx, cy, z0, w, d, h) {
    S.grp(() => {
      S.box(cx, cy, z0 + h / 2, w, d, h / 2, whiteW, (x, y, z, nx, ny, nz) => {
        if (nz > 0.6) return whiteW;
        // Parapet roof trim slightly brighter
        if (z > z0 + h - 1.1) return whiteW;
        // Deep blue Mediterranean windows on front faces (+x and +y)
        if (nx > 0.6 && Math.abs(y - cy) < w * 0.45 && z > z0 + h * 0.25 && z < z0 + h * 0.72) {
          if (Math.abs((y - cy)) < 1.3 && Math.abs(z - (z0 + h * 0.5)) < 1.5) return winBlue;
        }
        if (ny > 0.6 && Math.abs(x - cx) < w * 0.55 && z > z0 + h * 0.25 && z < z0 + h * 0.72) {
          if (Math.abs((x - cx)) < 1.3 && Math.abs(z - (z0 + h * 0.5)) < 1.5) return winBlue;
        }
        return whiteW;
      });
    }, true);
  }

  function build(t, S) {
    const H = 22.0;

    // Thick azure sky backdrop corner L-walls framing the diorama cleanly
    const skyPat = (x, y, z) => z > 32 ? sky0 : z > 22 ? sky1 : z > 12 ? sky2 : sky3;
    S.grp(() => {
      S.box(0, -H + 0.8, 17.5, H, 0.9, 17.5, sky1, skyPat);
      S.box(-H + 0.8, 0, 17.5, 0.9, H, 17.5, sky1, skyPat);
    });

    // Gently drifting fluffy white clouds across the upper sky backdrop
    const cOff = Math.sin((t / N) * Math.PI * 2) * 3.5;
    S.grp(() => {
      S.ell(-6 + cOff, -H + 2.2, 31.5, 5.2, 1.4, 2.5, cloud);
      S.ell(-2 + cOff, -H + 2.2, 30.8, 3.6, 1.3, 2.1, cloud);
      S.ell(-H + 2.2, -5 - cOff * 0.7, 29.0, 1.4, 5.0, 2.3, cloud);
    });

    // Deep sapphire Mediterranean sea diorama slab with continuous sparkling glints!
    S.box(0, 0, -2.5, H, H, 4.5, seaDk, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6) {
        // Sea-foam crest hugging the diagonal cliff edge (x+y ~ -2)
        const dCoast = (x + y) + Math.sin(x * 0.3) * 1.4;
        if (dCoast > -2.8 && dCoast < -0.5) return ((t + Math.floor(x)) % 10 < 5) ? foam : sea;
        // Rolling subtle wave highlight dashes
        const wy = Math.sin(y * 0.55 + (t / N) * Math.PI * 4 + x * 0.15);
        if (wy > 0.86) return sea;
        return ((x + y * 0.6) < 8) ? sea : seaDk;
      }
      return z < -3 ? seaDk : sea;
    });

    // Terraced warm terracotta sandstone cliff sweeping across the upper-left corner
    S.grp(() => {
      S.box(-11.5, -10.0, 6.0, 10.5, 11.8, 6.5, cliff);
      S.box(-12.5, 4.0, 4.2, 8.8, 6.8, 4.2, cliffDk);
      S.box(2.5, -11.5, 4.4, 7.8, 8.8, 4.4, cliff);
      S.box(-4.0, -3.5, 3.2, 9.5, 9.0, 3.2, cliffDk);
      // Lower rock apron dipping into the sapphire water
      S.box(-2.0, 6.0, 2.2, 6.5, 4.8, 1.6, cliffDk);
      S.box(8.0, -4.0, 2.2, 4.5, 5.2, 1.6, cliff);
    });

    // Iconic whitewashed village houses stacked across cliffside terraces
    drawHouse(S, -14.0, -14.0, 12.2, 6.2, 5.8, 9.8); // Upper church base
    drawHouse(S, -3.5, -14.0, 8.5, 5.2, 4.8, 7.6);
    drawHouse(S, -14.5, -3.5, 8.5, 5.0, 5.0, 7.5);
    drawHouse(S, -5.5, -5.5, 6.2, 5.0, 4.5, 7.0);
    drawHouse(S, 3.2, -10.5, 5.8, 4.6, 4.2, 6.4);
    drawHouse(S, -11.5, 5.0, 5.6, 4.8, 4.4, 6.5);
    drawHouse(S, -1.5, 3.0, 3.6, 4.5, 4.0, 5.8);

    // Cobalt-blue Santorini dome + golden cross crowning the top church!
    S.line_(() => {
      S.ell(-14.0, -14.0, 23.0, 5.2, 5.2, 5.0, domeBlue);
      S.box(-14.0, -14.0, 29.2, 0.7, 0.7, 2.0, gold);
      S.box(-14.0, -14.0, 29.8, 1.8, 0.65, 0.55, gold);
    });

    // Sky-blue zigzagging stone staircases linking white terraces toward the sea!
    S.line_(() => {
      for (let i = 0; i < 6; i++) {
        S.box(-8.5 + i * 1.4, -0.5 + i * 1.1, 7.2 - i * 0.9, 1.8, 1.3, 0.7, stairBlue);
      }
      for (let i = 0; i < 5; i++) {
        S.box(-2.0 + i * 1.2, -6.5 + i * 1.4, 6.4 - i * 0.85, 1.5, 1.4, 0.65, stairBlue);
      }
    });

    // Vibrant magenta bougainvillea blossoms spilling over terrace edges + olive cypress
    S.line_(() => {
      const flSway = Math.sin((t / N) * Math.PI * 4) * 0.3;
      S.ell(-10.5 + flSway, -8.5, 13.0, 2.2, 2.0, 1.8, flower);
      S.ell(-16.0, 1.0 + flSway, 11.2, 1.8, 2.0, 1.6, flower);
      S.ell(0.5, -2.5, 7.6, 1.8, 1.6, 1.5, flower);
      S.ell(-16.5, 8.2, 9.2, 1.8, 1.8, 3.6, tree);
    });

    // Tiny white sailboat bobbing softly on the open foreground sea!
    const bob = Math.sin((t / N) * Math.PI * 2) * 0.55;
    S.line_(() => {
      S.box(12.5, 12.5, 2.5 + bob, 2.8, 1.2, 0.9, boatHull);
      S.box(12.2, 12.5, 5.2 + bob, 1.1, 0.6, 2.4, cloud);
    });

    // Endless sparkling white sunlight glints dancing over the deep blue sea!
    for (let i = 0; i < 24; i++) {
      const gx = 3 + ((i * 7 + 3) % 17);
      const gy = 2 + ((i * 5 + 9) % 18);
      if (gx + gy < 10) continue;
      const ph = (t + i * 4) % 16;
      if (ph < 5) S.glint(gx, gy, 2.4, ph < 3 ? glA : glB);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cliffside_white_village_iso;
},
function(){
const magnetic_grapple_anchor_iso = (() => {
  // 四本爪が開く銀の投げ鉤錨　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [38, 22, 50], L = [245, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    chain(pts, r0, r1, matFn) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const u = i / Math.max(1, pts.length - 1);
          const r = r0 + (r1 - r0) * u;
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, typeof matFn === "function" ? matFn(u, i) : matFn);
        }
      });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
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
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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

  OY = 41; OX = 42; K = 0.99;
  const rope = ramp("#c2864a", 0.50);
  const ropeDk = ramp("#8e5832", 0.52);
  const steel = ramp("#9cb0ce", 0.56);
  const steelDk = ramp("#66789c", 0.56);
  const sheen = flat("#e8fbff");
  const mag = ramp("#3d82de", 0.45);
  const magLit = flat("#b8f0ff");

  function build(t, S) {
    // Frame 0 starts ~65% open so thumbnail immediately reveals all 4 silver grappling claws!
    const ts = (t + 4) % N;
    let openT = 0;
    if (ts < 8) {
      openT = 1 - Math.pow(1 - ts / 7, 3);
      if (ts === 7) openT = 1.05;
    } else if (ts < 28) openT = 1;
    else if (ts < 36) openT = Math.pow(1 - (ts - 28) / 7, 2);
    else openT = 0;
    const sheenZ = (ts >= 11 && ts <= 25) ? -14 + (ts - 11) * 2.2 : -99;
    const magPulse = openT > 0.8 && (t % 6 < 3);

    // Coiled climbing rope loop hanging down from top-left cleanly into knot
    const coilPts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      coilPts.push([-13 + Math.cos(a) * 5.2, Math.sin(a) * 4.2, 23.5 + Math.cos(a) * 2.0]);
    }
    S.line_(() => {
      S.chain(coilPts, 1.8, 1.8, (u, i) => (i % 2 === 0 ? rope : ropeDk));
      const lead = [];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        lead.push([-10 + u * 10, 0, 22.8 - u * 4.5 + Math.sin(u * Math.PI) * 1.8]);
      }
      S.chain(lead, 1.85, 1.85, (u, i) => (i % 2 === 0 ? rope : ropeDk));
    });

    // Rope knot gripping forged steel eye-ring
    S.line_(() => {
      S.ell(0, 0, 18.2, 3.6, 3.4, 2.8, rope);
    });

    // Hollow forged steel hanging eye-ring
    const ringPts = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ringPts.push([Math.cos(a) * 4.0, Math.cos(a) * 2.0, 12.8 + Math.sin(a) * 3.8]);
    }
    S.line_(() => {
      S.chain(ringPts, 1.45, 1.45, steel);
    });

    // Central forged steel shaft + glowing blue magnetic collar band + bolted hinge hub
    S.line_(() => {
      S.cyl(0, 0, -18.5, 9.5, 3.6, 3.4, steel, (x, y, z) => {
        if (z > -2.5 && z < 2.5) return magPulse ? magLit : mag;
        if (sheenZ > -50 && Math.abs(z - sheenZ) < 2.0) return sheen;
        return steel;
      });
      S.cyl(0, 0, -3.5, 3.2, 5.2, 5.2, steel, (x, y, z) => (z > -1.4 && z < 1.4 ? (magPulse ? magLit : mag) : steel));
      // Heavy bolted hinge hub housing all 4 claws
      S.ell(0, 0, -17.5, 6.2, 6.2, 4.5, steel);
      S.cyl(0, 0, -23.0, -19.0, 3.0, 3.8, steelDk);
    });

    // Four curved silver grappling claws spaced at 90 degrees around the hinge hub!
    const yaws = [0.22, 0.22 + Math.PI / 2, 0.22 + Math.PI, 0.22 + Math.PI * 1.5];
    const reach = 7.5 + openT * 13.8;
    const rise = 15.5 - openT * 1.5;

    for (let ci = 0; ci < 4; ci++) {
      const yw = yaws[ci];
      const back = Math.sin(yw) < 0 && Math.cos(yw) < 0;
      S.rot(Rz(yw), [0, 0, -17.5], [0, 0, 0]);
      S.line_(() => {
        const pts = [];
        const p0x = 3.8, p0z = -17.5;
        const p1x = reach * 0.92, p1z = -22.0 + openT * 1.8;
        const p2x = reach + 2.5, p2z = -17.5 + rise;
        for (let i = 0; i <= 10; i++) {
          const u = i / 10, iu = 1 - u;
          const x = iu * iu * p0x + 2 * iu * u * p1x + u * u * p2x;
          const z = iu * iu * p0z + 2 * iu * u * p1z + u * u * p2z;
          pts.push([x, 0, z]);
        }
        // Inward sharp hook barb at claw tip!
        pts.push([p2x - 2.6, 0, p2z - 2.8]);
        S.chain(pts, 2.55, 0.95, (u) => {
          const zAt = p0z + u * rise;
          if (sheenZ > -50 && Math.abs(zAt - sheenZ) < 3.0) return sheen;
          return back ? steelDk : steel;
        });
      });
      S.end();
    }

    if (ts === 7 || ts === 8) S.star([4, 4, -17.5], ts === 8 ? 3 : 2, hx("#86d0ff"));
    if (ts >= 16 && ts <= 20) S.star([19, 3, -5], [1, 2, 3, 2, 1][ts - 16], hx("#a8e6ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return magnetic_grapple_anchor_iso;
},
function(){
const dried_lavender_wreath_iso = (() => {
  // 紫が香るドライラベンダーの輪　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 38, K = 1.03;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 22, 54], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          const r = p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 34; OX = 40; K = 0.90;
  const sage = ramp("#719884", 0.48);
  const sageLt = ramp("#a6c9b4", 0.42);
  const twig = ramp("#755138", 0.50);
  const lav = ramp("#9562ba", 0.52);
  const lavLt = ramp("#c698ea", 0.42);
  const lavDk = ramp("#663987", 0.52);
  const linen = ramp("#d0b088", 0.46);
  const linenLt = ramp("#ebd5b2", 0.36);

  // Tilt the vertical wreath cleanly at a true 3/4 isometric wall-hanging angle!
  const M_WALL = mul(Rz(-0.56), Rx(-0.78));

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph);
    const sway2 = Math.sin(ph - 0.85);

    S.rot(M_WALL, [0, 0, 0], [0, 0, 0]);

    // Hanging twine loop at top center (local -y maps UP under Rx(-0.78))
    S.grp(() => {
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        S.ell((u - 0.5) * 6.5, -19.5 - Math.sin(u * Math.PI) * 5.2, -0.5, 1.3, 1.3, 1.3, linen);
      }
    });

    // Chunky woven silver-sage stem & rustic twig torus ring (radius 16.5)
    S.grp(() => {
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2;
        const r = 16.2 + Math.sin(a * 5) * 0.7;
        const mat = i % 3 === 0 ? sage : i % 3 === 1 ? sageLt : twig;
        S.ell(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a * 3) * 0.8, 3.9, 3.9, 3.4, mat);
      }
    });

    // Layered 3D purple dried lavender flower spikes fanning around the wreath ring!
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const sx = Math.cos(a) * 16.0;
      const sy = Math.sin(a) * 16.0;
      const dirA = a + 1.15 + ((i % 3) - 1) * 0.14;
      const lenS = 7.6 + (i % 2) * 2.2;
      const mat = i % 3 === 0 ? lavLt : i % 3 === 1 ? lav : lavDk;
      const zOff = 2.6 + (i % 2) * 1.1;
      S.grp(() => {
        for (let b = 0; b < 3; b++) {
          const u = 0.25 + b * 0.34;
          const bx = sx + Math.cos(dirA) * lenS * u;
          const by = sy + Math.sin(dirA) * lenS * u;
          const r = b === 2 ? 1.85 : 2.35;
          S.ell(bx, by, zOff + b * 0.45, r, r, r * 0.9, b === 2 ? lavLt : mat);
        }
      });
    }

    // Tied natural-linen bow perched at bottom front of wreath (local +y maps DOWN under Rx(-0.78)!)
    S.line_(() => {
      // Fluttering left swallowtail ribbon tail
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const fl = Math.sin(u * 2.4) * sway * 2.6 + sway2 * u * 1.2;
        const tx = -3.4 - u * 7.8 + fl;
        const ty = 17.8 + u * 11.8;
        const tz = 4.6 + Math.sin(u * 2.0) * sway * 2.0;
        S.ell(tx, ty, tz, 2.2 + u * 0.4, 2.1, 1.35, linen);
      }
      // Fluttering right swallowtail ribbon tail
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const fl = Math.sin(u * 2.4 - 0.9) * sway2 * 2.6 + sway * u * 1.3;
        const tx = 3.4 + u * 7.8 + fl;
        const ty = 17.8 + u * 11.8;
        const tz = 4.6 + Math.sin(u * 2.0 - 0.9) * sway2 * 2.0;
        S.ell(tx, ty, tz, 2.2 + u * 0.4, 2.1, 1.35, linen);
      }
      // Left & right puffy tied linen bow loops + central knot
      S.ell(-6.6 + sway * 0.5, 16.2, 5.2, 5.4, 3.6, 2.6, linenLt);
      S.ell(6.6 + sway * 0.5, 16.2, 5.2, 5.4, 3.6, 2.6, linen);
      S.ell(0, 16.2, 6.2, 3.4, 3.1, 2.8, linenLt);
    });
    S.end();

    // Soft floating lilac scent motes around the wreath
    const motes = [[-16, 8, 12, 0], [16, -6, 6, 16], [-8, -10, 18, 32]];
    for (const [mx, my, mz, off] of motes) {
      const k = (t + off) % N;
      if (k < 20) {
        S.dot([mx + Math.sin(k * 0.45) * 2.2, my, mz + k * 0.35], k < 6 || k > 14 ? hx("#c89aee") : hx("#f0d8ff"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dried_lavender_wreath_iso;
},
function(){
const cordless_ice_shaver_hand_iso = (() => {
  // 手持ち式のコードレス氷削り器　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 26, 54], L = [245, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SNOW_L = hx("#7da2c8"), SNOW_W = hx("#e8f7ff");

  let prims = [], sparks = [], snow = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) { return [x, y, z]; }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    flake(x, y, z, r, c) { const s = scr(x, y, z); snow.push([s[0], s[1], r, c]); },
    dot(x, y, z, c) { const s = scr(x, y, z); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false; s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz, ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function put(x, y, c) { if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; snow = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    // Draw feathery snow-ice stream with gentle sky-blue outline so it reads softly & crisply
    for (const fl of snow) {
      const r = fl[2];
      for (let dy = -r - 1; dy <= r + 1; dy++) {
        for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d === r + 1) {
            const x = fl[0] + dx, y = fl[1] + dy;
            if (x >= 3 && y >= 3 && x < size - 3 && y < size - 3 && !buf[y * size + x]) put(x, y, SNOW_L);
          }
        }
      }
    }
    for (const fl of snow) {
      const r = fl[2];
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= r) put(fl[0] + dx, fl[1] + dy, fl[3]);
        }
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 42; OX = 39; K = 0.94;
  const body = ramp("#7bc2ed", 0.50);
  const bodyDk = ramp("#4c8ec2", 0.50);
  const silver = ramp("#a8bad4", 0.52);
  const ice = ramp("#a8dff8", 0.34);
  const iceCube = flat("#e6f8ff");
  const iceGlare = flat("#ffffff");
  const btn = ramp("#2d82e6", 0.45);
  const btnGlow = flat("#7ef0ff");
  const ledOn = flat("#6bffb8");
  const ledOff = flat("#1e6e4f");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const lit = 0.55 + 0.45 * Math.sin(ph * 2);
    const jx = (t % 6 < 3) ? 0 : 0.9;

    // Silver rotary blade discharge nozzle ring at bottom of body
    S.line_(() => {
      S.cyl(0, 0, -4.5, 0.2, 8.2, 9.2, silver);
    });

    // Translucent clear lower ice chamber showing chunky frosty cubes rotating inside!
    S.cyl(0, 0, -0.2, 11.2, 9.8, 10.6, ice, (x, y, z) => {
      const ang = Math.atan2(y, x);
      if (ang > 1.75 && ang < 2.02 && z > 1.0 && z < 9.5) return iceGlare;
      if (z > 9.8 || z < 1.2) return silver;
      // Chunky ice blocks seen inside the front chamber pane
      if (ang > 0.2 && ang < 1.65) {
        if (Math.abs(z - 4.2) < 2.2 && Math.abs(x - jx - 2.2) < 3.0) return iceCube;
        if (Math.abs(z - 7.5) < 2.2 && Math.abs(y - 3.0 + jx) < 2.8) return iceCube;
      }
      return ice;
    });

    // Metallic divider collar ring separating upper motor housing & lower ice chamber
    S.line_(() => {
      S.cyl(0, 0, 10.6, 13.0, 11.2, 11.2, silver);
    });

    // Slim vertical pastel sky-blue cordless motor body
    S.cyl(0, 0, 12.6, 26.8, 10.8, 9.8, body, (x, y, z) => {
      const ang = Math.atan2(y, x);
      // Crisp white vertical accent inlay along front-left side
      if (ang > 1.78 && ang < 2.05 && z > 14.5 && z < 25.0) return iceGlare;
      // Ergonomic side grip ridges on right-front flank
      if (ang > -0.4 && ang < 0.2 && (Math.abs(z - 17) < 0.6 || Math.abs(z - 20) < 0.6 || Math.abs(z - 23) < 0.6)) return bodyDk;
      return body;
    });

    // Ergonomic rear-right grip thumb-fin handle
    S.line_(() => {
      S.box(10.2, -4.5, 19.8, 2.2, 2.6, 6.2, bodyDk);
    });

    // Smooth dome top cap
    S.ell(0, 0, 26.5, 9.8, 9.8, 4.8, body);

    // Prominent glowing blue power button mounted on the upper front face & crown LED!
    S.line_(() => {
      S.ell(3.5, 8.8, 22.8, 3.6, 2.4, 3.6, lit > 0.68 ? btnGlow : btn);
      S.ell(3.8, 9.6, 23.0, 1.8, 1.4, 1.8, lit > 0.68 ? iceGlare : btnGlow);
      S.ell(4.5, 3.8, 30.8, 1.4, 1.4, 0.9, (t % 16 < 12) ? ledOn : ledOff);
    });

    // Glowing cyan blink rays radiating softly from upper lit button
    if (lit > 0.66) {
      S.dot(4, 13.5, 27.5, hx("#7ef0ff"));
      S.dot(-1, 13.0, 24.5, hx("#d8ffff"));
      if (lit > 0.86) S.dot(5, 14.8, 29.8, hx("#7ef0ff"));
    }

    // Feathery white powdery snow-ice cascading smoothly from the silver nozzle!
    for (let k = 0; k < 10; k++) {
      const cyc = (t + k * 5) % 24;
      const u = cyc / 24;
      const z = -5.5 - u * 18.0;
      const spread = 1.5 + u * 8.5;
      const ang = k * 2.1 + u * 2.5;
      const fx = Math.cos(ang) * spread;
      const fy = Math.sin(ang) * spread;
      const r = u < 0.35 ? 2 : (u < 0.72 ? 1 : 0);
      S.flake(fx, fy, z, r, u < 0.45 ? WHITE : SNOW_W);
    }
    // Dense center powdery core right under the nozzle
    for (let j = 0; j < 4; j++) {
      const off = ((t * 0.65 + j * 1.5) % 6) - 0.5;
      const sway = Math.sin((t + j * 3) * 0.4) * 1.4;
      S.flake(sway, -sway * 0.4, -5.8 - off * 2.2, j < 2 ? 2 : 1, j === 0 ? WHITE : SNOW_W);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cordless_ice_shaver_hand_iso;
},
function(){
const bolero_cropped_jacket_iso = (() => {
  // 金縁飾りの赤い短丈ボレロ　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [42, 10, 32], L = [255, 240, 212];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, matFn) {
      S.grp(() => {
        for (let i = 0; i < pts.length; i++) {
          const u = i / Math.max(1, pts.length - 1);
          const r = r0 + (r1 - r0) * u;
          S.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, typeof matFn === "function" ? matFn(u, i) : matFn);
        }
      });
    },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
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
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 41; OX = 40; K = 0.94;
  const red = ramp("#c4233b", 0.56);
  const redLt = ramp("#dc3a52", 0.50);
  const lining = ramp("#4d1022", 0.45);
  const gold = ramp("#f0b636", 0.46);
  const M_POSE = Rz(-0.46);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.2;
    const flare = (Math.sin(ph * 2 - 0.5) + 1) * 0.5 * 0.38;

    S.rot(M_POSE, [0, 0, 0], [0, 0, bob]);

    // Back velvet shell & dark wine-red inner lining peeking through the open cropped chest
    S.grp(() => {
      S.box(0, -4.2, 1.5, 11.8, 2.2, 11.2, lining, (x, y, z) => (z < -8.0 && Math.abs(x) < 10 ? gold : lining));
      S.box(0, -2.0, 10.2, 3.2, 0.7, 1.0, gold);
    });

    // High curved crimson standing collar with gleaming gold top braiding!
    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i <= 12; i++) {
          const a = Math.PI * 0.08 + (i / 12) * Math.PI * 0.84;
          const cx = Math.cos(a) * 8.4;
          const cy = -Math.sin(a) * 4.5 + 0.8;
          S.ell(cx, cy, 14.0, 2.0, 1.8, 2.6, (i % 2 === 0 ? red : redLt));
          S.ell(cx, cy, 16.0, 1.8, 1.5, 1.1, gold);
        }
      }, true);
    });

    // Smooth continuous velvet sleeves with puffed shoulders & double-band gold cuffs!
    for (const dir of [-1, 1]) {
      const shPts = [];
      for (let i = 0; i <= 13; i++) {
        const u = i / 13;
        const sx = dir * (11.8 + Math.sin(u * 1.35) * (6.2 + flare * 3.0));
        const sy = -1.0 + u * 3.6;
        const sz = 9.2 - u * 21.5;
        shPts.push([sx, sy, sz]);
      }
      S.line_(() => {
        S.ell(dir * 12.2, -0.5, 9.6, 4.9, 4.6, 4.4, redLt);
        S.ell(dir * 12.8, -0.5, 13.4, 3.8, 2.6, 1.2, gold);
        S.chain(shPts, 4.2, 3.6, (u) => (u > 0.76 ? gold : red));
      });
    }

    // Left & right dancing open cropped front panels flaring gracefully open & closed!
    for (const dir of [-1, 1]) {
      const hingeX = dir * 10.6;
      const swing = Rz(-dir * (0.20 + flare));
      const M_PAN = mul(M_POSE, mul(Ry(dir * 0.06), swing));
      S.rot(M_PAN, [hingeX, 3.8, 2.0], [0, 0, bob]);
      S.line_(() => {
        S.box(hingeX - dir * 5.0, 4.0, 1.5, 5.1, 1.6, 11.0, red, (x, y, z) => {
          const distEdge = Math.abs(x - (hingeX - dir * 10.1));
          if (distEdge < 1.75 || z < -7.8 || z > 10.8) return gold;
          if (y > 4.9 && (Math.abs(z - 5.2) < 0.9 || Math.abs(z - 0.5) < 0.9 || Math.abs(z + 4.2) < 0.9)) {
            if (distEdge < 4.8) return gold;
          }
          return redLt;
        });
      });
      S.end();
    }

    S.rot(M_POSE, [0, 0, 0], [0, 0, bob]);
    if (flare > 0.28) {
      S.dot([-10, 8.5, -7], WHITE);
      S.dot([10, 8.5, -7], WHITE);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bolero_cropped_jacket_iso;
},
function(){
const stealth_sound_ripple_ui_iso = (() => {
  // 足音の大きさを示す靴音波紋UI　12fps・48コマ（2:1アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [22, 18, 42], L = [232, 246, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#181629");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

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
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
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
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (sb < lo) return false; s = sb;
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
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  OY = 41; OX = 39; K = 0.85;
  const bezel = ramp("#5670a6", 0.54);
  const dial0 = flat("#0e1730");
  const dial1 = flat("#18284a");
  const dial2 = flat("#233a69");
  const tick = flat("#cfe5ff");
  const rCyan = [flat("#1b58ab"), flat("#2d92e0"), flat("#64d8ff"), flat("#d4faff")];
  const foot = ramp("#e8f2ff", 0.28);

  // Tilt circular medallion cleanly toward camera at a genuine 3/4 isometric angle showing rim depth!
  const M_DIAL = mul(Rz(-0.785), Rx(-0.56));

  function build(t, S) {
    // Gentle sinking footprint cadence synchronized with two quiet outward sound-wave ripples
    let sink = 0;
    if (t >= 4 && t < 16) sink = Math.sin(((t - 4) / 12) * Math.PI) * 2.2;
    else if (t >= 28 && t < 40) sink = Math.sin(((t - 28) / 12) * Math.PI) * 1.4;
    const r1 = ((t - 6 + N) % N) / N;
    const r2 = ((t - 30 + N) % N) / N;
    const rad1 = r1 < 0.82 ? 5.5 + (r1 / 0.82) * 16.0 : -99;
    const rad2 = r2 < 0.82 ? 5.5 + (r2 / 0.82) * 16.0 : -99;
    const c1 = r1 < 0.18 ? rCyan[3] : r1 < 0.42 ? rCyan[2] : r1 < 0.65 ? rCyan[1] : rCyan[0];
    const c2 = r2 < 0.18 ? rCyan[3] : r2 < 0.42 ? rCyan[2] : r2 < 0.65 ? rCyan[1] : rCyan[0];

    S.rot(M_DIAL, [0, 0, 0], [0, 0, 0]);

    // Thick beveled gunmetal-indigo circular UI medallion housing
    S.cyl(0, 0, -4.5, 2.2, 26.2, 27.2, bezel, (x, y, z, nz) => {
      if (nz < 0.5) return bezel;
      const r = Math.hypot(x, y);
      if (r > 23.0) return bezel;
      // N/E/S/W crisp compass ticks on inner recessed dial rim
      if (r > 20.5 && r < 22.8 && (Math.abs(x) < 1.2 || Math.abs(y) < 1.2)) return tick;
      // Subtle static crosshair guide lines
      if (r > 10 && r < 20 && (Math.abs(x) < 0.55 || Math.abs(y) < 0.55) && Math.floor(r) % 3 === 0) return dial0;
      // Expanding cyan sound-wave ripples dissolving outward!
      const dr = Math.hypot(x, y + 1.5);
      const ang = Math.atan2(y + 1.5, x);
      const gap = Math.abs(Math.sin(ang * 6)) > 0.35;
      if (rad1 > 0 && Math.abs(dr - rad1) < 1.15 && (r1 < 0.48 || gap)) return c1;
      if (rad2 > 0 && Math.abs(dr - rad2) < 1.15 && (r2 < 0.48 || gap)) return c2;
      // Recessed midnight-navy radial stealth dial gradient
      return r < 9.5 ? dial2 : r < 16.5 ? dial1 : dial0;
    });

    // Embossed 3D white right footprint icon gently sinking into dial (local -y maps UP under Rx(-0.56)!)
    const fz = 3.6 - sink;
    S.line_(() => {
      S.grp(() => {
        // Ball of foot (upper)
        S.ell(0.6, -2.8, fz, 5.8, 4.7, 1.8, foot);
        // Curved outer arch bridge
        S.ell(2.6, 2.8, fz, 2.7, 4.0, 1.6, foot);
        // Tapered heel pad (lower)
        S.ell(-0.6, 8.5, fz, 3.8, 4.1, 1.8, foot);
        // 5 distinct graduated toes curving cleanly at top (big toe on left!)
        const toes = [
          [-5.0, -10.8, 2.1],
          [-0.9, -12.0, 1.65],
          [2.4, -11.2, 1.5],
          [5.1, -9.5, 1.4],
          [7.4, -7.1, 1.25]
        ];
        for (const [tx, ty, tr] of toes) {
          S.ell(tx, ty, fz, tr, tr * 1.15, 1.55, foot);
        }
      }, true);
    });
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return stealth_sound_ripple_ui_iso;
}
]);
