window.pixelBatch("7421-iso",[
function(){
const thread_spool_spider_iso = (() => {
  // 虹色糸を紡ぐ木製糸巻きグモ 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 38;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 18, 48], L = [255, 248, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#221426"), WHITE = hx("#ffffff"), SILK = hx("#eef4ff");

  let prims = [], stamps = [], sparks = [], lines = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 4), rows, pal]); },
    line(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; stamps = []; sparks = []; lines = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { c = lin[j]; break; }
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
    for (const l of lines) {
      const a = l[0], b = l[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!col[y * size + x]) put(x, y, l[2]);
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

  const wood = ramp("#c69054", 0.5), hole = ramp("#2c1a24", 0.5), leg = ramp("#563022", 0.55);
  const thread = ramp("#dc4248", 0.48), threadDk = ramp("#ab2832", 0.5);
  const rainbowA = ramp("#ffd868", 0.35), rainbowB = ramp("#72e0ff", 0.35);
  const starC = flat("#ffe46b"), starP = flat("#ffa6d6");
  const facePal = { k: hx("#261420"), w: hx("#ffffff"), p: hx("#ff99b8") };
  const faceRows = [
    "kw...kw",
    "kk...kk",
    "p..k..p"
  ];

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 1.6;
    const oz = 10.5 + bob;
    const sw = Math.sin(ph) * 2.8;

    // 糸先から垂れる白い絹糸と小さな光る星
    S.line([0, 0, oz - 11.2], [sw, 0, -23.5], SILK);
    const starCol = (Math.floor(t / 12) & 1) === 0 ? starC : starP;
    S.ball([sw, 0, -24.5], 3.2, starCol);
    S.spark([sw, 0, -24.5], (t % 12 < 6) ? 3 : 2, starCol[0]);

    // 8本の節のある木製の脚（左右4本ずつ、ぴょこぴょこ動く）
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const yOff = -6.0 + i * 4.2;
        const wiggle = Math.sin(ph * 2 + i * 1.4 + (side > 0 ? Math.PI : 0)) * 2.1;
        const zLift = Math.max(0, Math.sin(ph * 2 + i * 1.4 + (side > 0 ? Math.PI : 0))) * 2.8;
        const rBase = [side * 9.5, yOff, oz - 1.5];
        const knee = [side * (16.8 + (i === 1 || i === 2 ? 2.6 : 0)), yOff + (i - 1.5) * 1.4, oz + 5.8 + zLift];
        const tip = [side * (21.5 + (i === 1 || i === 2 ? 3.0 : 0)), yOff + (i - 1.5) * 2.4 + wiggle * 0.4, oz - 7.5 + zLift];
        S.grp(() => {
          S.rod(rBase, knee, 2.2, 1.85, leg);
          S.rod(knee, tip, 1.85, 1.15, leg);
        }, true);
      }
    }

    // 赤い糸（ほのかな虹色の光糸入り）が巻かれた木製ボビン胴体
    S.cyl(0, 0, oz - 12.2, oz - 8.2, 13.8, 12.8, wood);
    S.cyl(0, 0, oz - 8.5, oz + 7.2, 10.6, 10.6, thread, (x, y, z) => {
      const k = Math.floor((z - oz + 9) / 1.85);
      if (k === 5 && ((t >> 2) & 1) === 0) return rainbowA;
      if (k === 3 && ((t >> 2) & 1) === 1) return rainbowB;
      return (k & 1) === 0 ? thread : threadDk;
    });
    S.cyl(0, 0, oz + 6.8, oz + 11.2, 12.8, 13.8, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6 && Math.hypot(x, y) < 4.5) return hole;
      return wood;
    });

    // 愛らしい目の顔スタンプ（前面+Y）
    S.stamp([0, 10.8, oz - 0.2], faceRows, facePal, 4);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return thread_spool_spider_iso;
},
function(){
const leather_falconer_glove_iso = (() => {
  // 鷹が止まる厚革の肘丈手袋 12fps・48コマ（アイソメトリック立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [40, 18, 36], L = [255, 236, 206];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#251420"), WHITE = hx("#ffffff"), SHINE = hx("#ffd6a8");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || SHINE]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const leather = ramp("#8b4a26", 0.54), leatherDk = ramp("#562b1a", 0.56), leatherHi = ramp("#b46c38", 0.44);
  const brass = ramp("#e8be4a", 0.46), tassel = ramp("#d83034", 0.5), tasselHi = ramp("#f45850", 0.42);
  const inside = ramp("#2c1614", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 3.0;
    const sheen = ((t % 48) / 47) * 34 - 4;

    // 深い茶色の厚手なめし革の肘丈ガントレット（左下袖口→右上拳）
    const cuffPat = (lx, ly, lz, nx, ny, nz) => {
      if (lz < 1.5 && ny > 0.3) return inside;
      if (Math.abs(lz - sheen) < 2.4 && nz > 0.35) return leatherHi;
      if (Math.abs(lz - 2.0) < 1.0 || Math.abs(lz - 26.5) < 1.2) return leatherDk;
      return leather;
    };
    S.grp(() => {
      S.rod([-12.5, 16.5, -13.0], [5.5, -4.5, 7.5], 9.4, 7.0, leather, cuffPat);
      S.rod([-13.2, 17.2, -13.8], [-11.5, 15.2, -11.8], 9.8, 9.6, leatherDk);
      // 頑丈な手のひらと親指・4本指
      S.ell(8.2, -7.8, 10.6, 6.8, 6.4, 6.6, leather);
      S.rod([3.8, -5.0, 12.2], [2.5, -8.5, 18.8], 3.1, 2.6, leatherHi);
      S.ball([2.4, -8.8, 19.2], 2.5, leather);
      for (let i = 0; i < 4; i++) {
        const off = (i - 1.5) * 2.5;
        const lenF = i === 1 || i === 2 ? 7.6 : 6.4;
        const f0 = [9.5 + off * 0.45, -8.5 + off * 0.72, 13.0 - Math.abs(i - 1.5) * 0.8];
        const f1 = [f0[0] + lenF * 0.78, f0[1] - lenF * 0.56, f0[2] + lenF * 0.58];
        S.rod(f0, f1, 2.4, 2.0, i % 2 === 0 ? leather : leatherHi);
      }
    });

    // 手首〜前腕側面に並ぶ4つの真鍮の鳩目金具
    for (let i = 0; i < 4; i++) {
      const k = i / 3;
      const gx = -7.0 + k * 9.5 + 3.2;
      const gy = 10.0 - k * 11.2 + 5.8;
      const gz = -7.0 + k * 10.2 - 1.5;
      S.ball([gx, gy, gz], 2.1, brass);
    }

    // ゆらりと揺れる手首の赤い房（真鍮リング＋房紐＋房本体）
    const anchor = [3.2, 4.0, 1.8];
    const knot = [3.2 + sw * 0.35, 4.0 + sw * 0.2, -4.0];
    const tip = [3.2 + sw, 4.0 + sw * 0.5, -14.8];
    S.grp(() => {
      S.ball(anchor, 2.1, brass);
      S.rod(anchor, knot, 1.1, 1.2, brass);
      S.ball(knot, 2.2, tasselHi);
      S.rod(knot, tip, 2.1, 4.6, tassel, (lx, ly, lz) => Math.sin(Math.atan2(ly, lx) * 8) > 0.5 ? tasselHi : tassel);
    }, true);

    if (t >= 10 && t <= 14) S.spark([-2, 2, 7], t === 12 ? 2 : 1, SHINE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return leather_falconer_glove_iso;
},
function(){
const cocoa_nama_chocolate_iso = (() => {
  // ココアを纏う四角い生チョコレート 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [32, 14, 28], L = [255, 240, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#21121e"), WHITE = hx("#ffffff"), SHINE = hx("#ffe2c2");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || SHINE]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const tray = ramp("#30222a", 0.56), trayLip = ramp("#4a3640", 0.5);
  const cocoa = ramp("#663826", 0.52), cocoaHi = ramp("#8b5236", 0.42), powder = ramp("#7a4630", 0.48);
  const silver = ramp("#d2dde8", 0.45), glint = flat("#fff4d8");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 2.2;
    const shine = ((t % 48) / 47) * 44 - 22;

    // 暗いエスプレッソ色の四角いトレイ
    S.box(0, 0, 1.4, 15.2, 15.2, 1.6, tray, (x, y, z, nx, ny, nz) => {
      if (nz > 0.6 && Math.max(Math.abs(x), Math.abs(y)) > 14.0) return trayLip;
      return tray;
    });

    // 3×3に並ぶ9粒の面取り生チョコレート
    const pat = (x, y, z, nx, ny, nz) => {
      if (nz > 0.6 && Math.abs((x + y * 0.7) - shine) < 2.1) return cocoaHi;
      const speck = ((Math.floor((x + 30) * 1.7) * 7 + Math.floor((y + 30) * 2.3) * 11) % 13) === 0;
      return speck ? powder : cocoa;
    };
    for (let ix = -1; ix <= 1; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        const cx = ix * 9.0, cy = iy * 9.0;
        S.grp(() => {
          S.box(cx, cy, 5.4, 3.8, 3.8, 2.8, cocoa, pat);
          S.box(cx, cy, 8.6, 3.25, 3.25, 0.9, cocoaHi, pat);
        }, true);
      }
    }

    // 中央奥の生チョコに刺さった銀のミニピック（そっと揺れる）
    const base = [0.0, -7.8, 9.2];
    const forkMid = [2.2 + sw * 0.3, -9.8, 17.5];
    const pickTop = [5.2 + sw, -12.6, 28.0];
    S.grp(() => {
      S.rod([base[0] - 1.2, base[1] + 0.5, base[2] - 1.0], forkMid, 0.95, 0.95, silver);
      S.rod([base[0] + 1.2, base[1] - 0.5, base[2] - 1.0], forkMid, 0.95, 0.95, silver);
      S.rod(forkMid, pickTop, 1.35, 1.9, silver);
      S.ball(pickTop, 2.1, silver);
    }, true);

    if (t >= 16 && t <= 20) S.spark([-8, 0, 11], t === 18 ? 2 : 1, glint[0]);
    if (t >= 30 && t <= 34) S.spark([pickTop[0] - 2, pickTop[1], pickTop[2] + 2], t === 32 ? 2 : 1, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cocoa_nama_chocolate_iso;
},
function(){
const wooden_clothes_pegs_bag_iso = (() => {
  // 洗濯ばさみが覗く布製ピンチ袋 12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [32, 26, 54], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#1e1a2e"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      if (L < 0.05) return;
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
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

  const navy = ramp("#2f4a7c", 0.52), stripeW = ramp("#eef2f8", 0.34), inside = ramp("#1c243a", 0.52);
  const peg = ramp("#d29e62", 0.48), hook = ramp("#c0cedc", 0.46), cord = ramp("#4a6ca0", 0.44);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sw = (z) => Math.sin(ph) * ((36 - z) / 56) * 4.5;

    // 金属ハンガーフック（支点上部は固定して袋が風で揺れる）
    S.grp(() => {
      const hpts = [
        [sw(22), -3, 21.5], [sw(26), -3, 26.5],
        [-3.5, -2.5, 31.5], [-2.0, -2.0, 35.8],
        [2.8, -2.0, 36.2], [4.8, -2.0, 32.5]
      ];
      for (let i = 0; i < hpts.length - 1; i++) S.rod(hpts[i], hpts[i + 1], 1.75, 1.75, hook);
      S.ball(hpts[hpts.length - 1], 1.75, hook);
    }, true);

    // 後ろ側の紺色ハンガー当て布
    S.ell(sw(17), -6.5, 16.5, 11.2, 3.6, 8.2, navy);

    // 紺色ストライプのふっくらした布袋本体
    const sxB = sw(-4);
    const bagPat = (x, y, z) => {
      if (z > 12.2) return inside;
      const a = Math.atan2(y, x - sxB);
      return (Math.floor((a + Math.PI) / (Math.PI / 6)) & 1) === 0 ? navy : stripeW;
    };
    S.ell(sxB, 0, -4.2, 16.0, 14.2, 17.6, navy, (x, y, z) => {
      if (z > 10.6) return null;
      return bagPat(x, y, z);
    });
    // 袋の口縁・絞り帯（ネイビー）
    const oxM = sw(11);
    S.cyl(oxM, 0, 7.6, 12.0, 14.6, 13.8, navy, (x, y, z, nx, ny, nz) => {
      if (nz > 0.65 && Math.hypot(x - oxM, y) < 10.8) return inside;
      return z < 9.0 ? cord : navy;
    });

    // 口から覗く5本の木製洗濯ばさみ
    const pegs = [
      [-6.8, 1.5, -1.5, 12.0], [-2.2, 3.0, -0.4, 14.2],
      [2.6, 2.0, 0.8, 13.0], [6.6, -1.5, 2.2, 11.5], [-1.0, -3.5, -1.0, 15.6]
    ];
    for (const p of pegs) {
      const bx = oxM + p[0], tx = bx + p[2] * 2.1;
      const by = p[1], ty = by + 1.0;
      S.grp(() => {
        S.rod([bx, by, 7.5], [tx, ty, 7.5 + p[3]], 2.1, 1.85, peg, (lx, ly, lz) => {
          if (Math.abs(lz - 7.5) < 0.8) return hook;
          return peg;
        });
      }, true);
    }

    if (t >= 18 && t <= 22) S.spark([-2, -1, 35], t === 20 ? 1 : 0, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_clothes_pegs_bag_iso;
},
function(){
const guild_bounty_pin_board_iso = (() => {
  // 赤い画びょうの手配書アイコンUI 12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 41;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 42], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#281622"), WHITE = hx("#ffffff"), GOLD = hx("#ffea9e");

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
  function scr(x, y, z) { return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z), x + y + z]; }
  function add(k, o) {
    o.k = k; o.M = o.M || null; o.t = o.t || null; o.id = gid || ++nid; o.s = strong;
    if (!o.bc) o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function polyPlanesY(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ez = q[1] - p[1];
      const l = Math.hypot(ex, ez); ex /= l; ez /= l;
      const a = ez, b = -ex;
      out.push([a, 0, b, a * p[0] + b * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ypr(y0, y1, pts, mat, pat) {
      const cap = [[0, 1, 0, y1], [0, -1, 0, -y0]];
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: polyPlanesY(pts).concat(cap).flat(), c, r, mat, pat });
    },
    rod(a, b, r0, r1, mat) {
      const vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2], L = Math.hypot(vx, vy, vz);
      const ux = vx / L, uy = vy / L, uz = vz / L;
      const hx0 = Math.abs(uz) < 0.9 ? 0 : 1, hz0 = Math.abs(uz) < 0.9 ? 1 : 0;
      let ax = -hz0 * uy, ay = hz0 * ux - hx0 * uz, az = hx0 * uy;
      const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al;
      const bx = uy * az - uz * ay, by = uz * ax - ux * az, bz = ux * ay - uy * ax;
      const M = [ax, bx, ux, ay, by, uy, az, bz, uz];
      add(1, { M, t: a, c: [0, 0, L / 2], bc: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], q: [0, 0, 0, L, r0, (r1 - r0) / L], r: Math.hypot(Math.max(r0, r1), L / 2), mat });
    },
    ball(p, r, mat) { add(2, { c: p, e: [r, r, r], r, mat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || GOLD]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, nx, ny, nz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 5)) { c = lin[j]; break; }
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

  const wood = ramp("#6f442a", 0.54), paper = ramp("#ead4a4", 0.36), paperDk = ramp("#ccb07e", 0.44);
  const ink = ramp("#3a241c", 0.5), portBg = ramp("#d0b480", 0.4);
  const wax = ramp("#c62c2c", 0.52), pin = ramp("#e83834", 0.48), steel = ramp("#c0cad8", 0.45);
  const boardPts = [[-17.2, -20.5], [17.2, -20.5], [17.2, 18.2], [-17.2, 18.2]];
  const sheetPts = [[-14.5, -18.0], [14.5, -18.0], [14.5, 15.6], [-14.5, 15.6]];
  const flapPts = [[5.5, -18.0], [14.5, -18.0], [14.5, -9.0]];

  function silhouette(x, z) {
    // 文字なし：角の生えた手配対象のシルエット
    const dx = Math.abs(x);
    if (dx < 6.4 && z > -2.5 && z < 1.8) return true;
    if (dx < 4.4 && z >= 1.8 && z < 7.8) return true;
    if (dx > 2.2 && dx < 5.6 && z >= 6.8 && z < 10.6 && z < 6.8 + (dx - 1.6) * 1.4) return true;
    return false;
  }

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const flutter = 0.8 + Math.max(0, Math.sin(ph * 2)) * 2.5;
    const pinPop = t < 8 ? Math.sin(t / 8 * Math.PI) * 3.2 : 0;

    // 立体的な木製の掲示ボード台座
    S.ypr(-5.2, 0.4, boardPts, wood);

    // 羊皮紙の手配書（枠・角のあるシルエット・無文字の横棒のみ）
    S.grp(() => {
      S.ypr(0.3, 2.5, sheetPts, paper, (x, y, z) => {
        if (Math.abs(x) > 12.2 || z > 13.4 || z < -15.6) return paperDk;
        if (x > 5.5 && z < -9.0 && (x - z > 23.5)) return paperDk;
        if (x > -9.2 && x < 9.2 && z > -2.8 && z < 11.4) {
          if (Math.abs(x) > 8.1 || z < -1.9 || z > 10.5) return ink;
          return silhouette(x, z) ? ink : portBg;
        }
        // 文字ではない空白の横棒バー（3本）
        if (x > -4.8 && x < 9.2 && (Math.abs(z + 6.4) < 1.0 || Math.abs(z + 10.0) < 1.0 || Math.abs(z + 13.6) < 0.9)) return ink;
        return paper;
      });
    }, true);

    // 風に揺れる右下の紙のめくれ角
    S.grp(() => {
      S.ypr(2.0, 2.8 + flutter, flapPts, paperDk);
    }, true);

    // 左下の丸い赤い封蝋（ワックスシール）
    S.grp(() => {
      S.rod([-9.4, 2.2, -10.8], [-9.4, 4.4, -10.8], 4.2, 3.8, wax);
      S.rod([-9.4, 4.2, -10.8], [-9.4, 5.1, -10.8], 2.4, 2.4, pin);
    }, true);

    // 上部中央に突き刺さってぽんと弾む赤い立体画びょう
    const py = 2.4 + pinPop;
    S.grp(() => {
      S.rod([0, 1.5, 16.0], [0, py + 1.5, 16.0], 0.9, 0.9, steel);
      S.rod([0, py + 0.5, 16.0], [0, py + 2.4, 16.0], 4.6, 4.1, pin);
      S.rod([0, py + 2.2, 16.0], [0, py + 5.6, 16.0], 2.2, 2.2, pin);
      S.ball([0, py + 6.2, 16.0], 3.8, pin);
    }, true);

    if (t >= 2 && t <= 6) S.spark([-2.5, py + 8.5, 18.8], t === 4 ? 2 : 1, WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return guild_bounty_pin_board_iso;
},
function(){
const wooden_rope_fid_spike_iso = (() => {
  // 木製フィド（円錐形の硬木スパイクと太い麻縄）　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 18, 28], L = [255, 244, 200];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#23151e"), WHITE = hx("#fffdf2"), GOLD = hx("#ffe98a");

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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, rad, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(2.2, rad * 0.9), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, rad, rad, rad, mat, pat ? (x, y, z) => pat(x, y, z, j / n) : null);
        }
      }, true);
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || GOLD]);
      }
    }
  };

  const LX = -0.3, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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

  const woodDark = ramp("#6e3317", 0.56), woodMid = ramp("#ab5824", 0.5), woodLight = ramp("#d98038", 0.4);
  const woodHi = ramp("#f7c874", 0.22);
  const brass = ramp("#d9a22e", 0.5), brassHi = ramp("#fff2a8", 0.18);
  const ropeMain = ramp("#b59469", 0.54), ropeLite = ramp("#d8be92", 0.38), ropeDark = ramp("#6e5236", 0.52);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const shift = Math.sin(ph) * 2.0;
    const ropeSway = Math.sin(ph) * 1.1;

    // 画面斜め（左下ハンドル → 右上尖端）に堂々と貫く3D回転行列
    const tilt = mul(Rz(-0.785), mul(Ry(0.84), Rz(0.2)));
    const ropePat = (x, y, z, u) => {
      const tw = Math.sin(u * 26 + x * 0.25 - y * 0.25 + z * 0.3);
      return tw > 0.48 ? ropeLite : tw < -0.5 ? ropeDark : ropeMain;
    };

    // 背面側の太い麻縄（奥を弧を描いて回る）
    S.chain([[-16, -2, 16], [-11, -9, 10 - ropeSway * 0.4], [-3, -12, 2], [7, -9, -7], [15, -2, -13]], 3.8, ropeMain, ropePat, 3.0);

    // 主役：硬木フィド本体（滑らかな先細り円錐スパイク＋真鍮口金）
    S.rot(tilt, [0, 0, 0], [shift * 0.7, -shift * 0.7, shift * 0.5]);
    const spin = ph;
    const woodPat = (x, y, z) => {
      const ang = Math.atan2(y, x) + spin;
      const g1 = Math.sin(z * 0.35 + Math.sin(ang * 2) * 1.2 + ang * 1.4);
      const gloss = Math.cos(ang - 0.6);
      if (gloss > 0.88 && z > -24 && z < 26) return woodHi;
      if (g1 > 0.65) return woodDark;
      if (g1 < -0.58) return woodLight;
      return woodMid;
    };
    const brassPat = (x, y, z) => Math.cos(Math.atan2(y, x) + spin - 0.5) > 0.72 ? brassHi : brass;
    S.grp(() => {
      S.ell(0, 0, -27.5, 6.2, 6.2, 4.4, woodDark, woodPat);
      S.cyl(0, 0, -27.5, -20.5, 6.1, 5.2, woodMid, woodPat);
      S.cyl(0, 0, -20.5, -12.0, 5.2, 6.8, woodMid, woodPat);
      // 輝く真鍮の口金（フェルール）
      S.cyl(0, 0, -12.0, -6.5, 7.6, 7.6, brass, brassPat);
      // 滑らかな硬木円錐スパイク
      S.cyl(0, 0, -6.5, 30.5, 6.9, 0.9, woodMid, woodPat);
      S.ell(0, 0, 30.5, 1.0, 1.0, 1.2, woodHi);
    }, true);
    S.end();

    // 手前側でフィドの胴体を斜めに1本だけ跨ぐ太い麻縄
    S.chain([[-13, 14, 14], [-4, 10, 5 + ropeSway * 0.5], [5, 7, -3 + ropeSway * 0.4], [14, 4, -12]], 3.9, ropeMain, ropePat, 3.0);

    // 尖端と真鍮口金のきらめき
    S.rot(tilt, [0, 0, 0], [shift * 0.7, -shift * 0.7, shift * 0.5]);
    S.tw(t, 6, [0, 0, 29], GOLD);
    S.tw(t, 28, [6, 3, -9], WHITE);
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
return wooden_rope_fid_spike_iso;
},
function(){
const iced_osmanthus_oolong_iso = (() => {
  // 金木犀が浮かぶ黄金の烏龍茶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 42], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231824"), WHITE = hx("#ffffff"), ICEGLOW = hx("#fffbe6"), TEAGLOW = hx("#ffe98a");
  const GL_HI = hx("#eaf7ff"), GL_MD = hx("#b8d9ee"), GL_DK = hx("#6a8ca8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], marks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    flower(x, y, z, sm) {
      const c1 = flat("#cc4308"), c2 = flat("#f56e12"), c3 = flat("#ffb538"), cW = flat("#fff8d6");
      const r = sm ? 1.5 : 2.1;
      S.grp(() => {
        S.ell(x + r * 0.7, y, z, r * 0.7, r * 0.7, 0.9, c2);
        S.ell(x - r * 0.7, y, z, r * 0.7, r * 0.7, 0.9, c1);
        S.ell(x, y + r * 0.7, z, r * 0.7, r * 0.7, 0.9, c3);
        S.ell(x, y - r * 0.7, z, r * 0.7, r * 0.7, 0.9, c2);
        S.ell(x, y, z + 0.5, 0.85, 0.85, 0.65, sm ? c3 : cW);
      }, false);
    },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c]);
      }
    }
  };

  const LX = -0.3, LY = 0.52, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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

  const glassBase = ramp("#b4d5ec", 0.44), glassRim = ramp("#d9f0fc", 0.34), glassWall = ramp("#8bb5d4", 0.48);
  const teaDeep = ramp("#9c4808", 0.48), teaMid = ramp("#d97e12", 0.4), teaTop = ramp("#f0aa22", 0.28), teaBright = flat("#ffe06e");
  const iceMat = ramp("#f5df8c", 0.34), iceEdge = flat("#fffbe6");
  const leafMat = ramp("#4e8738", 0.46), leafDk = ramp("#2e5926", 0.4);
  const osm1 = flat("#cc4308"), osm2 = flat("#f56e12"), osm3 = flat("#ffb538");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.05;

    // 添えた小さな金木犀の葉と落ちた一輪（グラス右前）
    S.grp(() => {
      S.ell(16, 6, 1.4, 5.2, 2.5, 1.2, leafMat, (x, y) => x + y > 24 ? leafDk : leafMat);
      S.ell(19, 1, 1.4, 3.6, 1.9, 1.1, leafMat);
    }, true);
    S.flower(15, 12, 1.8, false);

    // 厚いクリアガラス台座
    S.grp(() => {
      S.cyl(0, 0, 0, 5.5, 14.5, 15.2, glassBase, (x, y, z) => {
        if (z < 1.8) return glassRim;
        if (x - y < -6 && z < 4) return iceEdge;
        return glassBase;
      });
    }, true);

    // グラス本体：上部が開いた透明タンブラーに黄金色の冷たい烏龍茶
    const surfZ = 30.5 + Math.sin(ph) * 0.7;
    S.tube(0, 0, 5.5, 36.5, 15.2, 18.8, 1.9, surfZ, glassRim, (x, y, z, inner, nz) => {
      if (nz > 0.5 && !inner) return glassRim;
      if (inner) {
        // 液面（波打ち＋透明な茶色の輪＋中に浮かぶ氷＆花びら）
        if (z <= surfZ + 0.25) {
          const r = Math.hypot(x, y);
          // 液面直下の小さな浮かぶ花粒と琥珀グラデーション
          if (r > 13.8) return teaDeep;
          if (Math.sin(ph + x * 0.14 - y * 0.1) > 0.65 && r < 11) return teaBright;
          return r > 9.5 ? teaMid : teaTop;
        }
        // 上のグラス内壁（淡い水色ガラス）
        return x - y < -4 ? glassRim : glassWall;
      }
      // 外壁：高さで冷たい黄金の烏龍茶＋ガラス縁＋結露と縦の光沢
      const rNow = 15.2 + (z - 5.5) * (3.6 / 31.0);
      const ang = Math.atan2(y, x);
      const u = (x - y) / (rNow * 1.41);
      if (z < surfZ + tilt * (x - y) * 0.25) {
        // 左側の強い白ガラス光沢筋
        if (u > -0.78 && u < -0.58 && z > 8 && z < 34) return iceEdge;
        // 右側のガラス縁反射
        if (u > 0.72 && u < 0.88) return glassRim;
        if (u < -0.84) return glassRim;
        // 透けて見える浮遊花びら
        const f1x = 12 * Math.cos(ph * 0.5 + 0.8), f1y = 12 * Math.sin(ph * 0.5 + 0.8);
        if (Math.hypot(x - f1x, y - f1y) < 2.2 && Math.abs(z - 15.5) < 2.2) return osm2;
        const f2x = 12 * Math.cos(ph * 0.5 + 3.1), f2y = 12 * Math.sin(ph * 0.5 + 3.1);
        if (Math.hypot(x - f2x, y - f2y) < 2.0 && Math.abs(z - 22.0) < 2.0) return osm3;
        // 透けて見える下の氷の輪郭
        if (Math.abs(u + 0.1) < 0.28 && z > 10 && z < 19 && ang > 0.1 && ang < 2.6) {
          return (Math.abs(z - 14.5) > 3.2 || Math.abs(u + 0.1) > 0.2) ? iceEdge : iceMat;
        }
        // 黄金の烏龍茶グラデーション
        if (z < 11.5) return teaDeep;
        if (z < 20.5) return teaMid;
        return z < 26.5 ? teaTop : teaBright;
      }
      // 液面より上のガラス側面
      if (u > -0.76 && u < -0.56) return iceEdge;
      return glassRim;
    });

    // 液面の上に半分覗いてぷかぷか揺れる氷キューブ3個
    const b1 = Math.sin(ph) * 1.1;
    const b2 = Math.sin(ph + 2.1) * 1.0;
    const b3 = Math.sin(ph + 4.1) * 0.8;
    const icePat = (x, y, z) => (Math.abs(x) > 3.3 || Math.abs(y) > 3.3 || Math.abs(z) > 3.1) ? iceEdge : iceMat;
    S.rot(mul(Rz(0.4 + Math.sin(ph) * 0.12), Rx(0.28)), [-5.5, 4.5, surfZ + 0.5 + b1]);
    S.box(-5.5, 4.5, surfZ + 0.5 + b1, 4.4, 4.4, 3.8, iceMat, icePat);
    S.end();
    S.rot(mul(Rz(-0.5 + Math.cos(ph) * 0.1), Ry(0.32)), [6.2, -2.5, surfZ + 0.4 + b2]);
    S.box(6.2, -2.5, surfZ + 0.4 + b2, 4.2, 4.2, 3.6, iceMat, icePat);
    S.end();
    S.rot(mul(Rz(0.85), Rx(-0.22)), [-1.2, -6.8, surfZ - 0.5 + b3]);
    S.box(-1.2, -6.8, surfZ - 0.5 + b3, 3.6, 3.6, 3.2, iceMat, icePat);
    S.end();

    // 液面をくるりと優しく漂う小さな金木犀の花粒たち
    const orb = [
      [10.2, 0.2, false],
      [7.8, 2.2, true],
      [9.4, 3.8, false],
      [5.5, 5.1, true],
      [11.2, 5.4, true]
    ];
    for (const [rad, a0, sm] of orb) {
      const a = a0 + ph * 0.5;
      S.flower(Math.cos(a) * rad, Math.sin(a) * rad, surfZ + 0.7 + Math.sin(ph + a0) * 0.35, sm);
    }

    // 側面をゆっくり滑り落ちる結露の一滴
    const dropZ = 27 - ((t / N) * 18);
    const sDrop = scr(13.8, 6.2, dropZ);
    marks.push([sDrop[0], sDrop[1], GL_HI], [sDrop[0], sDrop[1] + 1, GL_DK]);

    // 氷と縁のきらめき
    S.tw(t, 8, [-11, 10, 34], TEAGLOW);
    S.tw(t, 30, [9, -3, 36], ICEGLOW);
  }

  function render(t) {
    prims = []; sparks = []; marks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
    for (const m of marks) {
      if (buf[m[1] * size + m[0]] && buf[m[1] * size + m[0]] !== OUT) put(m[0], m[1], m[2]);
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
return iced_osmanthus_oolong_iso;
},
function(){
const vintage_hall_cane_stand_iso = (() => {
  // 銅板飾りの木製ステッキ立て　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 16, 26], L = [255, 240, 206];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.25), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1f131a"), WHITE = hx("#fffdf2"), COPGLOW = hx("#ffebc2");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 9) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 1, 0][t], c]);
      }
    }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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

  const woodDark = ramp("#381d17", 0.56), woodMid = ramp("#663826", 0.5), woodHi = ramp("#965c3e", 0.34);
  const innerDark = flat("#1a0f12");
  const cop0 = ramp("#7d331a", 0.55), cop1 = ramp("#c75e2c", 0.42), cop2 = ramp("#f09d56", 0.3), copHi = flat("#fff0c9");
  const brass = ramp("#d9a436", 0.48), brassHi = flat("#fff09c");

  function copperPanel(u, v, sweep) {
    const au = Math.abs(u), av = Math.abs(v), dist = Math.hypot(u, v);
    let h = 0.28;
    if (au > 9.6 || av > 9.6) h = 0.72;
    else if (au > 8.3 || av > 8.3) h = 0.14;
    const dia = au * 0.92 + av * 1.04;
    if (Math.abs(dia - 8.4) < 1.15) h = 0.82;
    else if (Math.abs(dia - 8.4) < 2.0) h = 0.15;
    const ang = Math.atan2(v, u);
    const petal = Math.cos(ang * 4) * 1.9 + 4.4;
    if (dist < petal && dist > 1.8) h = 0.58 + 0.34 * Math.sin((dist - 1.8) / (petal - 1.8) * Math.PI);
    else if (dist <= 1.8) h = 0.94;
    if (au > 7.9 && au < 9.5 && av > 7.9 && av < 9.5) return copHi;
    const dimp = (Math.floor(u + 20) * 5 + Math.floor(v + 20) * 3) % 7 === 0 ? -0.1 : 0;
    const sheen = Math.exp(-Math.pow((u * 0.85 - v * 0.65 - sweep) / 3.8, 2)) * 0.68;
    const lum = h + dimp + sheen * (0.45 + h * 0.7);
    return lum > 1.0 ? copHi : lum > 0.6 ? cop2 : lum > 0.28 ? cop1 : cop0;
  }

  function build(t) {
    const sweep = -18 + (t / N) * 38;
    const H = 14.5;

    // 1箱で外壁・上枠・四分割十字仕切り・暗い内部空間・下アーチ受け皿を高効率に統合！
    const standPat = (x, y, z) => {
      // 上面：外枠＋四分割の木製十字仕切り＋暗い内部空間
      if (z > 34.4) {
        if (Math.abs(x) > H - 2.3 || Math.abs(y) > H - 2.3) return woodHi;
        if (Math.abs(x) < 1.3 || Math.abs(y) < 1.3) return woodMid;
        return innerDark;
      }
      // 下端の角木脚＋銅受け皿アーチ
      if (z < 3.6) {
        if (Math.abs(x) > H - 4.2 && Math.abs(y) > H - 4.2) return woodDark;
        if (z < 1.2) return null;
        return cop1;
      }
      // 上下の横モールディング帯
      if (z > 32.0 || (z > 3.6 && z < 6.4)) return (z > 33.2 || (z > 5.4 && z < 6.4)) ? woodHi : woodMid;
      // 四隅の太い木柱
      if (Math.abs(x) > H - 3.0 && Math.abs(y) > H - 3.0) return woodDark;
      // 正面左右2面の打ち出し銅板レリーフ
      if (x > H - 0.8 && Math.abs(y) < H - 3.0 && z > 6.6 && z < 31.6) {
        return copperPanel(y, z - 19, sweep);
      }
      if (y > H - 0.8 && Math.abs(x) < H - 3.0 && z > 6.6 && z < 31.6) {
        return copperPanel(x, z - 19, sweep - 4);
      }
      return woodMid;
    };
    S.box(0, 0, 17.5, H, H, 17.5, woodMid, standPat);

    // 四隅の上柱真鍮擬宝珠（フィニアル）
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const px0 = sx * (H - 1.4), py0 = sy * (H - 1.4);
      S.ell(px0, py0, 36.8, 2.2, 2.2, 2.0, brass, (x, y, z) => z > 37.5 ? brassHi : brass);
    }

    // 銅板上のきらめき
    S.tw(t, 16, [0, H + 0.2, 19], COPGLOW);
    S.tw(t, 32, [H + 0.2, 0, 20], WHITE);
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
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
return vintage_hall_cane_stand_iso;
},
function(){
const bioluminescent_tide_bay_iso = (() => {
  // 青白い波が打ち寄せる夜の砂浜（断面層付き3Dアイソメジオラマ台座）　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [6, 10, 26], L = [170, 215, 255];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.22), mix(b, L, 0.45)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#0a0e1d"), WHITE = hx("#ffffff"), STAR1 = hx("#a8c8ff"), STAR2 = hx("#e8f8ff"), CYAN = hx("#8aefff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let prims = [], sparks = [], dots = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      const s = scr(p[0], p[1], p[2]);
      if (t < 8) sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c]);
      else dots.push([s[0], s[1], t % 2 === 0 ? STAR1 : STAR2]);
    }
  };

  const LX = -0.35, LY = 0.5, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.54 ? 3 : l > 0.14 ? 2 : l > -0.36 ? 1 : 0; }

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

  const rock = ramp("#16213d", 0.55), rockHi = ramp("#24365c", 0.35);
  const bed = ramp("#0d1529", 0.55), soil = ramp("#192642", 0.45), sand = ramp("#263554", 0.4);
  const wetGlow = flat("#1e587d"), seaDeep = ramp("#0c244d", 0.45), seaMid = ramp("#113c6e", 0.35);
  const wallSea = ramp("#0f3261", 0.45);
  const bio0 = flat("#0d62a3"), bio1 = flat("#22a8e6"), bio2 = flat("#70e6ff"), bio3 = flat("#e3ffff");
  const moonMat = flat("#dff0ff"), moonCore = flat("#ffffff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const w1 = Math.sin(ph) * 4.2;
    const w2 = Math.sin(ph - 1.9) * 3.4;
    const glow1 = 0.55 + 0.45 * Math.cos(ph - 0.5);
    const glow2 = 0.45 + 0.45 * Math.cos(ph - 2.4);
    const B = 20;

    // 断面層付き 3D アイソメジオラマ台座（岩盤→濡れ砂層→夜海断面＋発光する波縁）
    const basePat = (x, y, z) => {
      // 湾曲した砂浜ライン（x + y*0.45 が小さい側＝奥左が砂浜、大きい側＝手前右が海）
      const curve = x * 0.85 + y * 0.48 + Math.sin(y * 0.14) * 3.2;
      const shoreLine = -1.5;
      if (z > 9.6) {
        // 上面：砂浜と青い光波の打ち寄せ
        const c1 = shoreLine + w1;
        const c2 = shoreLine + 9.2 + w2;
        if (curve < c1 - 1.3) {
          // 濡れた砂浜（波打ち際が青白く照らされる）
          const dist = c1 - curve;
          if (dist < 4.5 && glow1 > 0.38) {
            const d = BAYER[((Math.round(x + 30) & 3) * 4) + (Math.round(y + 30) & 3)] / 16;
            if (d < glow1 * (1 - dist / 5.2)) return wetGlow;
          }
          // 引き波に残る発光プランクトンの粒
          const hsh = (Math.round(x + 40) * 31 + Math.round(y + 40) * 17) % 29;
          if (dist > 1.2 && dist < 8.5 && (hsh === 0 || (hsh === 9 && glow1 < 0.78))) {
            return (t + hsh) % 6 < 3 ? bio2 : bio1;
          }
          return sand;
        }
        if (Math.abs(curve - c1) <= 1.35) {
          // 第一の鮮やかに光る青い波縁
          if (Math.abs(curve - c1) < 0.6) return glow1 > 0.6 ? bio3 : bio2;
          return glow1 > 0.45 ? bio1 : bio0;
        }
        if (curve < c2 - 1.2) {
          // 波間の浅い発光水域
          const d1 = curve - c1;
          if (d1 < 2.2) return bio1;
          if (d1 < 4.4) return bio0;
          return seaMid;
        }
        if (Math.abs(curve - c2) <= 1.25) {
          // 第二の幻想的な青い光波
          if (Math.abs(curve - c2) < 0.55) return glow2 > 0.6 ? bio3 : bio2;
          return bio1;
        }
        // 沖の深い夜海とさざ波・月明かりの道
        const rip = Math.sin(curve * 0.55 - ph * 2 + y * 0.15);
        if (Math.abs(y + 8 + Math.sin(curve * 0.35 + ph) * 1.6) < 3.0) {
          if ((Math.round(x + 30) * 3 + Math.round(y + 30) * 5 + Math.floor(t / 3)) % 4 === 0) return moonMat;
        }
        if (rip > 0.7) return bio0;
        return seaDeep;
      }
      // 断面側面（x=+B 右手前壁、y=+B 左手前壁）：地層＆海の断面！
      if (z < 2.4) return bed; // 最下層の岩盤ベース
      if (curve < shoreLine - 0.5) {
        return z > 6.8 ? sand : soil;
      }
      // 海の水の断面（上の縁に青い光が走る）
      if (z > 8.2 && Math.abs(curve - (shoreLine + w1)) < 2.5) return bio2;
      if (z > 7.6) return bio1;
      if (z > 5.2) return seaMid;
      return wallSea;
    };
    S.box(0, 0, 5.0, B, B, 5.0, seaDeep, basePat);

    // 浜辺の奥角を彩る小さな夜の岬岩（3D立体）
    S.grp(() => {
      S.ell(-14, -14, 13.5, 7.2, 6.2, 6.2, rock, (x, y, z) => z > 17.5 ? rockHi : rock);
      S.ell(-17, -6, 11.8, 4.4, 5.5, 4.2, rock);
      S.ell(-8, -16.5, 11.5, 5.2, 4.0, 3.8, rock);
    }, true);

    // 岬の上の夜空に静かに浮かぶ小さな三日月（立体球の陰影）
    S.ell(-6, -15, 25.5, 3.2, 2.0, 3.2, moonMat, (x, y, z) => {
      if ((x + 4.4) * (x + 4.4) + (z - 26.7) * (z - 26.7) < 5.5) return null;
      return x < -6.5 ? moonCore : moonMat;
    });

    // 浜辺の岩の上に浮かぶ静かな星屑
    S.tw(t, 4, [-16, -12, 24], STAR2);
    S.tw(t, 18, [6, -16, 23], STAR2);
    S.tw(t, 32, [-16, 4, 21], CYAN);
    S.tw(t, 40, [14, -10, 19], STAR1);
  }

  function render(t) {
    prims = []; sparks = []; dots = []; nid = 0; gid = 0; strong = false;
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

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bioluminescent_tide_bay_iso;
},
function(){
const spine_sacrum_tailbone_iso = (() => {
  // 美しい曲線の尾てい骨（仙骨と連なる尾骨）　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 46, 78], L = [255, 253, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.35), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231c2e"), WHITE = hx("#ffffff"), PEARL = hx("#fff2d6");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) {
      const t = (f - at + N) % N;
      if (t < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c]);
      }
    }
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
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bone = ramp("#dcd9ea", 0.48), boneHi = ramp("#f7f4fb", 0.24), boneSh = ramp("#9f9db8", 0.46);
  const hole = flat("#302847");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.06;
    const sheenZ = -18 + (t / N) * 56;
    // 仙骨の広い逆三角形の正面（+X側）を斜めカメラ (+1,+1) に向けて堂々と見せる
    const rotM = mul(Rz(0.66 + sway), Rx(-0.08));

    S.rot(rotM, [0, 0, 2]);
    const bonePat = (x, y, z) => {
      if (Math.abs(z - sheenZ) < 2.2) return boneHi;
      // 融合線の陰影
      if (Math.abs(z - 16.5) < 0.8 || Math.abs(z - 9.5) < 0.8 || Math.abs(z - 3.0) < 0.8) return boneSh;
      // 中央の美しい溝と隆線
      if (Math.abs(y) < 1.9 && x > 1) return boneHi;
      if (Math.abs(Math.abs(y) - 3.8) < 1.2 && x > 1) return boneSh;
      return bone;
    };

    // 逆三角形の滑らかな仙骨シールド（4対のくっきりした仙骨孔＋左右の広い翼）
    S.grp(() => {
      // 上端 S1 椎体と左右の上関節突起
      S.ell(0, 0, 24.5, 5.2, 7.6, 3.8, boneHi, bonePat);
      S.ell(-1.0, 10.6, 27.6, 3.2, 3.8, 4.0, boneHi);
      S.ell(-1.0, -10.6, 27.6, 3.2, 3.8, 4.0, boneHi);

      const shieldPat = (x, y, z) => {
        // 4対のくっきりした仙骨孔（正面 +X 側に彫り込み）
        if (x > 0.8) {
          for (const [hz, hy, hr] of [[19.5, 9.6, 2.5], [12.5, 7.8, 2.2], [6.0, 5.9, 1.9], [0.2, 4.0, 1.5]]) {
            if (Math.hypot((z - hz) * 1.1, Math.abs(y) - hy) < hr) return hole;
          }
        }
        return bonePat(x, y, z);
      };
      // 広い翼を持つ逆三角形の仙骨本体（段差を抑えて滑らかな一体シルエット）
      S.ell(0, 0, 19.5, 5.4, 21.5, 6.2, bone, shieldPat);
      S.ell(0.5, 0, 12.6, 5.1, 17.5, 6.2, bone, shieldPat);
      S.ell(1.4, 0, 6.2, 4.6, 13.4, 5.8, bone, shieldPat);
      S.ell(2.6, 0, 0.2, 4.0, 9.4, 4.8, bone, shieldPat);
    }, true);

    // 下に連なる小さな尾骨4節（個別のパーツ感をはっきり出して微かに揺れる）
    const coc = [
      [-6.8, 4.5, 6.0, 3.1, 2.5],
      [-12.0, 6.6, 4.6, 2.6, 2.2],
      [-16.6, 8.6, 3.4, 2.2, 1.9],
      [-20.6, 10.4, 2.2, 1.8, 1.7]
    ];
    for (let i = 0; i < coc.length; i++) {
      const [z, xOff, w, d, h] = coc[i];
      const sw = Math.sin(ph - i * 0.45) * (0.4 + i * 0.35);
      S.ell(xOff, sw, z, d, w, h, i === 3 ? boneHi : bone, bonePat);
    }
    S.end();

    S.tw(t, 6, [0, 16, 20], PEARL);
    S.tw(t, 30, [3, -10, 6], WHITE);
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 6)) { c = lin[j]; break; }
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
return spine_sacrum_tailbone_iso;
}
]);
