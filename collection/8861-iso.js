window.pixelBatch("8861-iso",[
function(){
const mon_ghost_lantern_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 22, 54], L = [255, 250, 236];
    const t = lt === undefined ? 0.5 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.85, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    torusArc(cx, cy, cz, R, r, n, ax, mat) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = Math.PI * i / n;
        if (ax === "arch") pts.push([cx + Math.cos(a) * R, cy - Math.cos(a) * R * 0.15, cz + Math.sin(a) * R]);
        else pts.push([cx + Math.cos(a * 2) * R, cy + Math.sin(a * 2) * R, cz]);
      }
      S.chain(pts, r, r, mat, null, Math.max(0.9, r * 0.75));
    },
    stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol === undefined ? 5 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe66d")]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); }
  };

  const LX = -0.28, LY = 0.48, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const paper = ramp("#efe8da", 0.42, 0.55);
  const paperRib = ramp("#c2b2a4", 0.46, 0.25);
  const paperGlow = ramp("#ffe9cc", 0.28, 0.6);
  const wood = ramp("#8b562e", 0.58, 0.35);
  const gold = ramp("#d99c3c", 0.5, 0.52);
  const mouthDark = ramp("#4a1324", 0.68, 0.1);
  const tongue = ramp("#e83d4c", 0.52, 0.42);
  const tassel = ramp("#d93640", 0.58, 0.38);
  const sclera = ramp("#fff9ee", 0.28, 0.45);
  const iris = ramp("#e89a2c", 0.46, 0.48);
  const wisp = ramp("#ffcf5e", 0.25, 0.72);
  const eyePal = { K: hx("#251728"), W: WHITE, I: hx("#e39522"), R: hx("#b5431e"), Y: hx("#ffe478") };
  const eyeOpen = [
    "..KKKKK..",
    ".KIIIIKK.",
    "KIKKKKIIK",
    "KIWKKKIIK",
    "KIRKKKYIK",
    ".KIIIIKK.",
    "..KKKKK.."
  ];
  const eyeBlink = [
    ".........",
    ".........",
    ".K.....K.",
    "KKK...KKK",
    ".KKKKKKK.",
    "..KKKKK..",
    "........."
  ];
  const blush = hx("#ff9aa2");

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.4;
    const tilt = Math.sin(ph) * 0.08;
    const mouthOpen = 0.55 + Math.sin(ph * 2) * 0.22;

    const M = mul(Rz(Math.sin(ph) * 0.04), Rx(tilt));
    S.rot(M, [0, 0, 2], [0, 0, bob]);

    // Upper wooden frame + arched handle
    S.grp(() => {
      S.cyl(0, 0, 17, 21.5, 10.5, 9.8, wood, (x, y, z) => (z > 20.1 ? gold : wood));
      S.torusArc(0, 0, 21.2, 6.8, 1.35, 10, "arch", gold);
    }, true);

    // Lower wooden frame
    S.grp(() => {
      S.cyl(0, 0, -17.5, -13.2, 9.2, 10.6, wood, (x, y, z) => (z < -16.1 ? gold : wood));
    }, true);

    // Upper paper lantern hemisphere with horizontal bamboo ribs and carved mouth cavity
    const lanternPat = (x, y, z) => {
      const front = (x > -2 && y > -2);
      const rib = Math.abs(((z + 20) % 4.6) - 2.3) < 0.42;
      if (front && z < 4.8 && z > -6.5) {
        const dy = Math.abs(x - y) * 0.055;
        const h = (mouthOpen * 3.8 + 3.2) * Math.max(0, 1 - dy * dy);
        if (Math.abs(z + 0.8) < h) return null;
        if (Math.abs(z + 0.8) < h + 1.0 && dy < 1.0) return paperGlow;
      }
      if (Math.abs(z) > 12.2) return paperRib;
      return rib ? paperRib : paper;
    };

    // Dark mouth interior core behind the hollowed paper shell
    S.ell(1.5, 1.5, -1.2, 13.8, 13.8, 10.6, mouthDark);

    // Outer white paper lantern body
    S.ell(0, 0, 1.8, 18.8, 18.8, 16.5, paper, lanternPat);

    // Raised upper and lower lips curving gently around the open mouth
    S.grp(() => {
      const ptsU = [], ptsL = [];
      for (let i = -3; i <= 3; i++) {
        const a = Math.PI * 0.25 + i * 0.22;
        const r = 18.6;
        const f = Math.max(0, 1 - (i / 3.4) ** 2);
        ptsU.push([Math.cos(a) * r, Math.sin(a) * r, 0.8 + f * 3.0]);
        ptsL.push([Math.cos(a) * r, Math.sin(a) * r, -3.2 - f * 2.2]);
      }
      S.chain(ptsU, 1.25, 1.25, paperGlow, null, 2.2);
      S.chain(ptsL, 1.25, 1.25, paperRib, null, 2.2);
    }, true);

    // Hanging red tongue waving out of the mouth
    S.line_(() => {
      const wave = Math.sin(ph * 2) * 3.0;
      const tPts = [
        [7.8, 7.8, -2.0],
        [12.5 + wave * 0.25, 12.2 - wave * 0.25, -5.0],
        [16.2 + wave * 0.65, 15.6 - wave * 0.65, -9.8 + Math.sin(ph) * 1.1],
        [17.6 + wave, 16.8 - wave, -14.5 + Math.cos(ph * 2) * 1.3]
      ];
      S.chain(tPts, 4.3, 2.8, (u) => (u > 0.65 ? ramp("#ff5c6a", 0.45, 0.48) : tongue), null, 2.6);
    });

    // Cute hanging tassel underneath bottom wood cap
    S.line_(() => {
      const sw = Math.sin(ph - 0.8) * 2.2;
      S.chain([[0, 0, -17.5], [sw * 0.4, -sw * 0.4, -21.2], [sw, -sw, -25.4]], 1.4, 2.6, tassel, null, 2.0);
      S.ball([sw, -sw, -20.5], 2.0, gold);
    });

    // Giant expressive single eye protruding slightly above the mouth
    const ePos = [12.8, 12.8, 8.8];
    S.line_(() => {
      S.ell(ePos[0], ePos[1], ePos[2], 4.9, 4.9, 4.9, sclera);
    });
    const blinking = (t >= 21 && t <= 23);
    S.stamp([14.5, 14.5, 9.0], blinking ? eyeBlink : eyeOpen, eyePal, 8);
    // Rosy cheek blushes
    const cL = scr(3.8, 18.6, 4.2), cR = scr(18.6, 3.8, 4.2);
    stamps.push([0, cL[0], cL[1], cL[2] + 6, [".."], { ".": blush }]);
    stamps.push([0, cR[0], cR[1], cR[2] + 6, [".."], { ".": blush }]);

    // Tiny floating spirit wisp off to the left
    const wA = ph + 0.5;
    S.end();
    const wx = -20.5 + Math.cos(wA) * 3.0, wy = 14 + Math.sin(wA * 2) * 2.0, wz = 4 + Math.sin(wA) * 4.5;
    S.ball([wx, wy, wz], 2.2, wisp);
    S.star([wx, wy, wz + 4.5], (t % 24 < 6) ? 2 : 1, hx("#f2b632"));
    if (t % 16 < 6) S.star([19, -12, 16 + bob * 0.5], 2, hx("#f2c85c"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = Math.max(2, K * p.r * 1.38 + 1), ry = Math.max(2, K * p.r * 1.2 + 1);
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.5)) { c = lin[j]; break; }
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
        if (ch === " ") continue;
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && s[5][ch] && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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
return mon_ghost_lantern_iso;
},
function(){
const mon_crystal_crab_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.73;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [36, 20, 56], L = [245, 250, 255];
    const t = lt === undefined ? 0.52 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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
  function spire(cx, cy, z0, h, r, sides, mat, pat) {
    // Hexagonal crystal prism capped with a sharp faceted pyramid
    const pl = [], tipZ = z0 + h, shoulderZ = z0 + h * 0.66;
    for (let i = 0; i < sides; i++) {
      const a = i * Math.PI * 2 / sides;
      const na = (i + 1) * Math.PI * 2 / sides;
      const mx = Math.cos((a + na) * 0.5), my = Math.sin((a + na) * 0.5);
      pl.push(mx, my, 0, mx * cx + my * cy + r * Math.cos(Math.PI / sides));
      const slope = (r * Math.cos(Math.PI / sides)) / (tipZ - shoulderZ);
      const nx = mx, ny = my, nz = slope, nl = Math.hypot(nx, ny, nz);
      pl.push(nx / nl, ny / nl, nz / nl, (nx * cx + ny * cy + nz * tipZ) / nl);
    }
    pl.push(0, 0, -1, -z0);
    add(0, { pl, c: [cx, cy, z0 + h * 0.48], r: Math.hypot(r, h * 0.52), mat, pat });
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
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.0, Math.min(r0, r1) * 0.78), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    spire,
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0], s[1], s[2] + (tol === undefined ? 6 : tol), rows, pal]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || WHITE]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], r, c); }
  };

  const LX = -0.32, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const shell = ramp("#3c8ed8", 0.56, 0.45);
  const shellDark = ramp("#245a9e", 0.6, 0.35);
  const belly = ramp("#7fd0f8", 0.36, 0.52);
  const crysMain = ramp("#a55bf2", 0.46, 0.68);
  const crysLight = ramp("#c68dff", 0.38, 0.72);
  const crysDark = ramp("#7b3cc9", 0.52, 0.55);
  const eyePal = { K: hx("#251728"), W: WHITE, G: hx("#78f2ff"), D: hx("#314266") };
  const eyeRows = [
    ".KK.",
    "KWWK",
    "KDGK",
    ".KK."
  ];
  const mouthPal = { K: hx("#251728"), D: hx("#1c4a82") };

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const snapL = Math.max(0, Math.sin(ph * 2)) ** 2 * 0.45;
    const snapR = Math.max(0, Math.sin(ph * 2 - 1.5)) ** 2 * 0.45;

    // Crab legs (3 pairs) grounded on the isometric plane
    const legSpecs = [
      // Left side (+Y)
      { side: 1, off: -4.0, len: 12.5, k: 0 },
      { side: 1, off: 2.0, len: 11.5, k: 1 },
      { side: 1, off: -10.5, len: 10.5, k: 2 },
      // Right side (+X)
      { side: -1, off: -4.0, len: 12.5, k: 0 },
      { side: -1, off: 2.0, len: 11.5, k: 1 },
      { side: -1, off: -10.5, len: 10.5, k: 2 }
    ];
    for (const lg of legSpecs) {
      const step = Math.sin(ph * 2 + lg.k * 2.1 + lg.side) * 1.2;
      const sx = lg.side > 0 ? lg.off - 9.5 : 9.5 + lg.off * 0.4;
      const sy = lg.side > 0 ? 11.5 + lg.off * 0.4 : lg.off - 9.5;
      const ox = lg.side > 0 ? -lg.len * 0.8 : lg.len * 0.9;
      const oy = lg.side > 0 ? lg.len * 0.9 : -lg.len * 0.8;
      S.chain([
        [sx, sy, 2.5 + bob],
        [sx + ox * 0.65, sy + oy * 0.65, 5.2 + bob * 0.5 + step * 0.4],
        [sx + ox * 1.05, sy + oy * 1.05, -7.2 + Math.max(0, step)]
      ], 2.9, 1.4, shellDark, 2.1);
    }

    // Main blue carapace dome with subtle belly highlight
    S.grp(() => {
      S.ell(0, 0, 2.8 + bob, 16.5, 16.5, 10.2, shell, (x, y, z) => {
        if (x + y > 13.5 && z < 4.5 + bob) return belly;
        if (z < -1.5 + bob) return shellDark;
        return shell;
      });
    }, true);

    // Front brow ridges and cute eyes
    S.line_(() => {
      S.ball([7.2, 13.6, 5.8 + bob], 3.1, shell);
      S.ball([13.6, 7.2, 5.8 + bob], 3.1, shell);
    });
    S.stamp([8.8, 15.2, 6.2 + bob], eyeRows, eyePal, 8);
    S.stamp([15.2, 8.8, 6.2 + bob], eyeRows, eyePal, 8);
    S.stamp([12.2, 12.2, 2.2 + bob], ["K...K", ".KKK."], mouthPal, 8);

    // Cluster of translucent amethyst crystal spires growing out of the back carapace
    const crystals = [
      { p: [-2.2, -2.2, 8.8 + bob], h: 21.0, r: 5.8, rx: 0.06, ry: -0.05, rz: 0.2, m: crysMain },
      { p: [-9.5, 1.8, 7.6 + bob], h: 16.5, r: 4.5, rx: 0.36, ry: -0.22, rz: 0.5, m: crysLight },
      { p: [1.8, -9.5, 7.6 + bob], h: 16.8, r: 4.5, rx: -0.22, ry: 0.36, rz: 0.1, m: crysDark },
      { p: [-9.2, -9.0, 7.0 + bob], h: 13.8, r: 3.8, rx: -0.32, ry: -0.32, rz: 0.7, m: crysLight },
      { p: [4.2, -2.2, 8.0 + bob], h: 12.2, r: 3.4, rx: 0.14, ry: 0.42, rz: 0.3, m: crysMain },
      { p: [-2.2, 4.2, 8.0 + bob], h: 11.6, r: 3.2, rx: 0.42, ry: 0.14, rz: 0.9, m: crysLight }
    ];
    const sweep = (t % 24) / 24;
    for (const c of crystals) {
      S.rot(mul(Rz(c.rz), mul(Ry(c.ry), Rx(c.rx))), c.p, [0, 0, 0]);
      S.line_(() => {
        S.spire(c.p[0], c.p[1], c.p[2] - 2.0, c.h, c.r, 6, c.m, (x, y, z) => {
          const tip = (z - c.p[2]) / c.h;
          const glint = Math.abs(tip - sweep) < 0.08;
          if (glint || tip > 0.84) return crysLight;
          return c.m;
        });
      });
      S.end();
    }

    // Left big pincer claw (+Y foreground left)
    S.line_(() => {
      S.chain([[-2, 14, 2 + bob], [-3, 21, 3 + bob], [5, 22, 4 + bob]], 3.2, 4.2, shellDark, 2.2);
      S.rot(Rz(0.25 - snapL * 0.42), [6, 22, 4 + bob], [0, 0, 0]);
      S.ell(10.8, 22.0, 5.8 + bob + snapL * 2.5, 5.8, 3.8, 3.2, shell);
      S.end();
      S.rot(Rz(0.25 + snapL * 0.42), [6, 22, 4 + bob], [0, 0, 0]);
      S.ell(10.2, 22.2, 1.5 + bob - snapL * 1.5, 5.0, 3.1, 2.2, belly);
      S.end();
    });

    // Right big pincer claw (+X foreground right)
    S.line_(() => {
      S.chain([[14, -2, 2 + bob], [21, -3, 3 + bob], [22, 5, 4 + bob]], 3.2, 4.2, shellDark, 2.2);
      S.rot(Rz(-0.25 + snapR * 0.42), [22, 6, 4 + bob], [0, 0, 0]);
      S.ell(22.0, 10.8, 5.8 + bob + snapR * 2.5, 3.8, 5.8, 3.2, shell);
      S.end();
      S.rot(Rz(-0.25 - snapR * 0.42), [22, 6, 4 + bob], [0, 0, 0]);
      S.ell(22.2, 10.2, 1.5 + bob - snapR * 1.5, 3.1, 5.0, 2.2, belly);
      S.end();
    });

    // Sparkles on crystal tips
    const sp1 = t % 24, sp2 = (t + 12) % 24;
    if (sp1 < 8) S.star([-5, -2, 25.5 + bob], [1, 2, 3, 3, 2, 1, 1, 0][sp1], WHITE);
    if (sp2 < 8) S.star([4, -10, 21.5 + bob], [0, 1, 2, 2, 1, 1, 0, 0][sp2], hx("#e8ccff"));
    if (snapL > 0.36) S.star([13, 24, 6 + bob], 2, WHITE);
    if (snapR > 0.36) S.star([24, 13, 6 + bob], 2, WHITE);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.4 : 6.0)) { c = lin[j]; break; }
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
        const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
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
return mon_crystal_crab_iso;
},
function(){
const mon_cloud_spirit_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 38, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dCol, lCol, dk, lt) {
    const b = rgb(h);
    return [mix(b, dCol, dk), mix(b, dCol, dk * 0.45), b, mix(b, lCol, lt * 0.55), mix(b, lCol, lt)].map(pack);
  }
  const OUT = hx("#2d3358"), WHITE = hx("#ffffff");

  let prims = [], stamps = [], sparks = [];
  let nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 10 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.32, LY = 0.44, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.5 ? 3 : l > 0.12 ? 2 : l > -0.38 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const cloud = ramp("#eef4ff", [122, 150, 206], [255, 255, 255], 0.72, 1.0);
  const cloudHand = ramp("#e6efff", [112, 140, 198], [255, 255, 255], 0.72, 0.96);
  const dropMat = ramp("#42adff", [30, 82, 178], [225, 250, 255], 0.56, 0.78);
  const eyePal = { K: hx("#292b4c"), W: WHITE, P: hx("#ff9db5") };
  const eyeRows = [
    ".KK.",
    "KWKK",
    "KKKK",
    ".KK."
  ];
  const smileRows = [
    "K...K",
    ".KKK."
  ];

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.8;
    const breath = 1 + Math.sin(ph * 2) * 0.03;
    const armWave = Math.sin(ph * 2) * 2.2;

    // Unified fluffy cloud spirit body composed of sculpted overlapping puffs
    S.grp(() => {
      // Lower flat-bottomed belly puffs
      S.ell(0, 0, -4.2 + bob, 16.5 * breath, 16.5 * breath, 9.2, cloud);
      S.ell(-9.5, 4.5, -3.5 + bob, 9.8, 9.2, 8.2, cloud);
      S.ell(4.5, -9.5, -3.5 + bob, 9.2, 9.8, 8.2, cloud);
      S.ell(9.5, 4.2, -3.5 + bob, 9.6, 9.0, 8.0, cloud);
      S.ell(4.2, 9.5, -3.5 + bob, 9.0, 9.6, 8.0, cloud);
      S.ell(-8.2, -8.2, -2.5 + bob, 10.5, 10.5, 9.0, cloud);
      // Mid fluffy shoulders
      S.ell(-5.5, 7.5, 3.8 + bob, 10.8, 9.5, 10.2, cloud);
      S.ell(7.5, -5.5, 3.8 + bob, 9.5, 10.8, 10.2, cloud);
      S.ell(0, 0, 4.5 + bob, 13.8 * breath, 13.8 * breath, 11.4, cloud);
      // Crown top puff and back curl
      S.ell(-1.5, -1.5, 11.8 + bob, 10.8, 10.8, 8.8, cloud);
      S.ell(-6.2, -5.2, 9.2 + bob, 8.2, 8.2, 7.5, cloud);
      // Smooth front face cushion
      S.ell(5.5, 5.5, 2.2 + bob, 11.2, 11.2, 10.0, cloud);
    }, false);

    // Cute waving cloud hands with clear outline separation
    S.grp(() => {
      S.ell(-13.8, 14.5, -0.5 + bob + armWave, 5.2, 4.8, 4.2, cloudHand);
    }, true);
    S.grp(() => {
      S.ell(14.5, -13.8, -0.5 + bob - armWave, 4.8, 5.2, 4.2, cloudHand);
    }, true);

    // Gentle round eyes, rosy cheeks, and tiny smile on isometric front
    const blinking = (t >= 31 && t <= 33);
    const eRow = blinking ? ["....", "KKKK"] : eyeRows;
    S.stamp([9.2, 15.6, 5.0 + bob], eRow, eyePal, 12);
    S.stamp([15.6, 9.2, 5.0 + bob], eRow, eyePal, 12);
    S.stamp([6.6, 17.6, 2.2 + bob], ["PP", "PP"], eyePal, 12);
    S.stamp([17.6, 6.6, 2.2 + bob], ["PP", "PP"], eyePal, 12);
    S.stamp([13.2, 13.2, 2.5 + bob], smileRows, eyePal, 12);

    // Falling shimmering raindrop loop underneath cloud
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 24 + 14) % N) / N;
      if (u > 0.78) continue;
      const p = u / 0.78;
      const dz = -9.5 + bob * 0.4 - p * p * 18.0;
      const dx = j === 0 ? 7.5 : -5.5;
      const dy = j === 0 ? 2.5 : 8.5;
      const sc = p < 0.2 ? 0.6 + p * 2.0 : 1 - (p > 0.8 ? (p - 0.8) * 2.2 : 0);
      S.grp(() => {
        S.ell(dx, dy, dz, 3.2 * sc, 3.2 * sc, 3.6 * sc, dropMat);
        S.ell(dx, dy, dz + 2.9 * sc, 1.6 * sc, 1.6 * sc, 2.5 * sc, dropMat);
      }, true);
    }

    // Occasional sparkle around the spirit
    const s1 = t % 24;
    if (s1 < 7) S.star([-15, -6, 14 + bob], [1, 2, 2, 1, 1, 0, 0][s1], WHITE);
    const s2 = (t + 10) % 24;
    if (s2 < 7) S.star([16, -2, -14 + bob * 0.3], [0, 1, 2, 2, 1, 0, 0][s2], hx("#a8e8ff"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 9.0)) { c = lin[j]; break; }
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
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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
return mon_cloud_spirit_iso;
},
function(){
const mon_clockwork_knight_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 36, OY = 49, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 22, 54], L = [255, 252, 240];
    const t = lt === undefined ? 0.55 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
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
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    ring(cx, cy, cz, R, r, n, mat) {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2;
        pts.push([cx + Math.cos(a) * R, cy, cz + Math.sin(a) * R]);
      }
      S.chain(pts, r, r, mat, Math.max(1.2, r * 0.92));
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol === undefined ? 8 : tol), rows, pal]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || hx("#ffe87a")]); }
  };

  const LX = -0.3, LY = 0.5, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const steel = ramp("#9db0cc", 0.56, 0.58);
  const brass = ramp("#f0b844", 0.52, 0.58);
  const darkMetal = ramp("#414968", 0.65, 0.25);
  const plume = ramp("#dc3444", 0.55, 0.42);
  const visorPal = { K: hx("#1c1c36"), G: hx("#76f0ff"), W: WHITE };
  const visorOpen = [
    ".KKKKKKKK.",
    "KGGGGGGGGK",
    "KGGWGGWGGK",
    "KGGKGGKGGK",
    "KGGGGGGGGK",
    ".KKKKKKKK."
  ];
  const visorAlt = [
    ".KKKKKKKK.",
    "KGGGGGGGGK",
    "KGGKGGKGGK",
    "KGGGGGGGGK",
    ".KKKKKKKK."
  ];

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const walk = Math.sin(ph * 2);
    const bounce = Math.abs(walk) * 2.2;
    const keyAng = ph * 2 + 0.52;

    // Legs marching in place
    S.line_(() => {
      const lStep = walk * 3.8, rStep = -walk * 3.8;
      S.grp(() => {
        S.cyl(-4.5, 4.5 + lStep * 0.4, -7.2 + Math.max(0, lStep * 0.45), 2.5 + bounce, 3.6, 3.2, steel);
        S.ell(-3.0, 6.2 + lStep * 0.45, -7.2 + Math.max(0, lStep * 0.45), 4.6, 5.2, 3.0, brass);
      });
      S.grp(() => {
        S.cyl(4.5, -4.5 + rStep * 0.4, -7.2 + Math.max(0, rStep * 0.45), 2.5 + bounce, 3.6, 3.2, steel);
        S.ell(6.0, -2.8 + rStep * 0.45, -7.2 + Math.max(0, rStep * 0.45), 4.6, 5.2, 3.0, brass);
      });
    });

    // Chubby rounded knight torso with brass trim and chest bolt
    S.line_(() => {
      S.cyl(0, 0, -0.5 + bounce, 11.2 + bounce, 9.8, 10.6, steel, (x, y, z) => {
        if (z < 2.2 + bounce && z > -0.5 + bounce) return brass;
        if (Math.abs(x - y) < 1.8 && z > 3 + bounce && z < 8.8 + bounce && x + y > 8) return brass;
        return steel;
      });
      S.ell(0, 0, 10.2 + bounce, 10.2, 10.2, 4.5, brass);
    });

    // Cute swinging arms with rounded pauldrons
    S.line_(() => {
      const aL = -walk * 2.5, aR = walk * 2.5;
      S.grp(() => {
        S.ball([-10.5, 6.5, 9.8 + bounce], 4.2, brass);
        S.cyl(-11.5, 8.2 + aL * 0.4, 2.5 + bounce, 8.8 + bounce, 2.8, 3.2, steel);
        S.ball([-11.2, 9.8 + aL * 0.5, 2.2 + bounce], 3.1, brass);
      });
      S.grp(() => {
        S.ball([10.5, -6.5, 9.8 + bounce], 4.2, brass);
        S.cyl(11.5, -8.2 + aR * 0.4, 2.5 + bounce, 8.8 + bounce, 2.8, 3.2, steel);
        S.ball([11.2, -9.8 + aR * 0.5, 2.2 + bounce], 3.1, brass);
      });
    });

    // Round steel helmet with dark visor opening, glowing cyan eyes, and red plume
    S.line_(() => {
      S.ell(0, 0, 19.8 + bounce, 11.4, 11.4, 10.6, steel, (x, y, z) => {
        if (z > 13.5 + bounce && z < 15.8 + bounce) return brass;
        if (x + y > 10.5 && z > 15.2 + bounce && z < 21.8 + bounce && Math.abs(x - y) < 8.2) return darkMetal;
        return steel;
      });
      // Helmet crest and fluffy red plume sweeping back
      S.chain([
        [0, 0, 30.2 + bounce],
        [-3.5, -3.5, 31.8 + bounce + Math.sin(ph * 2) * 0.7],
        [-8.0, -8.0, 29.5 + bounce + Math.cos(ph * 2) * 0.9],
        [-10.5, -10.5, 25.0 + bounce]
      ], 3.2, 2.1, plume, 1.3);
      // Small brass rivets on sides
      S.ball([-9.2, 6.2, 18.2 + bounce], 1.8, brass);
      S.ball([6.2, -9.2, 18.2 + bounce], 1.8, brass);
    });

    S.stamp([7.5, 7.5, 18.6 + bounce], (t % 24 >= 18) ? visorAlt : visorOpen, visorPal, 11);

    // Big golden wind-up key protruding from the back, rotating smoothly in 3D
    const keyBase = [9.5, -9.5, 8.2 + bounce];
    const orient = mul(Rz(-Math.PI * 0.25), Rx(keyAng));
    S.rot(orient, keyBase, [0, 0, 0]);
    S.line_(() => {
      S.box(keyBase[0] + 4.8, keyBase[1], keyBase[2], 5.8, 1.7, 1.7, brass);
      S.ring(keyBase[0] + 13.8, keyBase[1], keyBase[2] + 5.6, 4.9, 1.7, 10, brass);
      S.ring(keyBase[0] + 13.8, keyBase[1], keyBase[2] - 5.6, 4.9, 1.7, 10, brass);
      S.ball([keyBase[0] + 10.6, keyBase[1], keyBase[2]], 2.3, brass);
    });
    S.end();

    // Brass gleam sparkle on the turning key
    const sp = t % 24;
    if (sp < 7) S.star([19, -18, 16 + bounce], [1, 2, 3, 2, 1, 1, 0][sp], WHITE);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.2 : 6.0)) { c = lin[j]; break; }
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
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) put(x, y, s[4][ch]);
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
return mon_clockwork_knight_iso;
},
function(){
const equip_bronze_sword_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 41, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [46, 20, 44], L = [255, 248, 224];
    const t = lt === undefined ? 0.56 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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
  function quadPlane(a, b, c, cx, cy, cz) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (nx * (cx - a[0]) + ny * (cy - a[1]) + nz * (cz - a[2]) > 0) { nx = -nx; ny = -ny; nz = -nz; }
    return [nx, ny, nz, nx * a[0] + ny * a[1] + nz * a[2]];
  }
  function bladeSeg(z0, z1, w0, w1, th0, th1, mat, pat) {
    const cz = (z0 + z1) * 0.5;
    const a0 = [[w0, 0, z0], [0, th0, z0], [-w0, 0, z0], [0, -th0, z0]];
    const a1 = [[w1, 0, z1], [0, th1, z1], [-w1, 0, z1], [0, -th1, z1]];
    const pl = [];
    for (let i = 0; i < 4; i++) {
      const ni = (i + 1) % 4;
      const q = quadPlane(a0[i], a0[ni], a1[ni], 0, 0, cz);
      pl.push(q[0], q[1], q[2], q[3]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [0, 0, cz], r: Math.hypot(Math.max(w0, w1), Math.max(th0, th1), (z1 - z0) * 0.5), mat, pat });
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.08 ? 2 : l > -0.4 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const bronze = ramp("#d98a3c", 0.56, 0.62);
  const bronzeEdge = ramp("#f7c268", 0.34, 0.72);
  const glint = [WHITE, WHITE, WHITE, WHITE, WHITE];
  const guardMat = ramp("#b86b28", 0.58, 0.54);
  const leather = ramp("#7a4424", 0.6, 0.32);
  const leatherDark = ramp("#4f2a18", 0.65, 0.2);

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const glintZ = -10 + ((t % 32) / 32) * 46;

    // Hero diagonal isometric floating pose (bottom-left grip -> top-right blade tip)
    const M = mul(Rz(-Math.PI * 0.25 + Math.sin(ph) * 0.04), mul(Ry(0.62 + Math.cos(ph) * 0.03), Rx(-0.18)));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // Leather-wrapped hilt with raised spiral grip bands
    S.line_(() => {
      S.cyl(0, 0, -25.5, -10.5, 3.0, 2.8, leather, (x, y, z) => {
        const band = ((z + 40) % 4.0) < 1.25;
        return band ? leatherDark : leather;
      });
      // Rounded bronze pommel cap
      S.ell(0, 0, -26.8, 4.6, 4.6, 3.8, guardMat);
      S.ell(0, 0, -29.2, 2.5, 2.5, 1.8, bronzeEdge);
    });

    // Sturdy beveled bronze crossguard
    S.line_(() => {
      S.box(0, 0, -9.2, 12.2, 3.1, 2.6, guardMat, (x, y, z) => (Math.abs(x) < 3.0 ? bronzeEdge : guardMat));
      S.ell(-12.5, 0, -8.5, 3.0, 3.3, 3.2, bronzeEdge);
      S.ell(12.5, 0, -8.5, 3.0, 3.3, 3.2, bronzeEdge);
    });

    // Thick diamond-section bronze blade with central ridge and sweeping white gleam
    S.line_(() => {
      const bPat = (x, y, z) => {
        if (Math.abs(z - glintZ) < 1.9 && x < 0.8) return glint;
        if (Math.abs(x) < 1.1 && z < 23) return bronzeEdge;
        if (Math.abs(x) > 4.6 - (z + 8) * 0.05) return bronzeEdge;
        return bronze;
      };
      bladeSeg(-7.0, 19.5, 6.2, 4.9, 2.8, 2.2, bronze, bPat);
      bladeSeg(19.5, 33.5, 4.9, 0.2, 2.2, 0.2, bronze, bPat);
    });

    // Crisp sparkle traveling off the blade tip
    const sp = t % 32;
    if (sp >= 19 && sp <= 27) S.star([0, 0, 31.0], [1, 2, 3, 4, 3, 2, 2, 1, 0][sp - 19], hx("#fff2a8"));
    if (t % 24 < 6) S.star([-9, 2, -6], [1, 2, 2, 1, 1, 0][t % 24], hx("#ffd97d"));

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
return equip_bronze_sword_iso;
},
function(){
const equip_steel_dagger_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [36, 32, 62], L = [248, 252, 255];
    const t = lt === undefined ? 0.65 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#221a30"), WHITE = hx("#ffffff");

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
  function quadPlane(a, b, c, cx, cy, cz) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    if (nx * (cx - a[0]) + ny * (cy - a[1]) + nz * (cz - a[2]) > 0) { nx = -nx; ny = -ny; nz = -nz; }
    return [nx, ny, nz, nx * a[0] + ny * a[1] + nz * a[2]];
  }
  function bladeSeg(z0, z1, w0, w1, th0, th1, mat, pat) {
    const cz = (z0 + z1) * 0.5;
    const a0 = [[w0, 0, z0], [0, th0, z0], [-w0, 0, z0], [0, -th0, z0]];
    const a1 = [[w1, 0, z1], [0, th1, z1], [-w1, 0, z1], [0, -th1, z1]];
    const pl = [];
    for (let i = 0; i < 4; i++) {
      const ni = (i + 1) % 4;
      const q = quadPlane(a0[i], a0[ni], a1[ni], 0, 0, cz);
      pl.push(q[0], q[1], q[2], q[3]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    add(0, { pl, c: [0, 0, cz], r: Math.hypot(Math.max(w0, w1), Math.max(th0, th1), (z1 - z0) * 0.5), mat, pat });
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.08 ? 2 : l > -0.4 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const steel = ramp("#b4c4dc", 0.56, 0.72);
  const steelDark = ramp("#5d6e8c", 0.62, 0.42);
  const gleam = [WHITE, WHITE, WHITE, WHITE, WHITE];
  const grip = ramp("#3c3d52", 0.62, 0.25);
  const gripRing = ramp("#a3b4cf", 0.48, 0.65);

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const tilt = Math.sin(ph * 2) * 0.05;
    const sweep = -6 + ((t % 24) / 24) * 38;

    // Angled compact dagger pose (pointed up-right with thicker triangular silhouette)
    const M = mul(Rz(-Math.PI * 0.26 + tilt), mul(Ry(0.68), Rx(0.22)));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // Black wrapped grip with silver reinforcement rings and round pommel
    S.line_(() => {
      S.cyl(0, 0, -23.5, -8.5, 3.6, 3.3, grip, (x, y, z) => {
        if (Math.abs(z + 16.0) < 1.1 || z < -21.8 || z > -10.5) return gripRing;
        return grip;
      });
      S.ell(0, 0, -25.8, 5.2, 5.2, 4.6, steel);
    });

    // Short swept steel crossguard
    S.line_(() => {
      S.box(0, 0, -7.2, 10.6, 3.2, 2.4, steelDark, (x, y, z) => (Math.abs(x) < 2.8 ? steel : steelDark));
      S.ell(-10.8, 0, -6.2, 2.6, 2.9, 2.8, steel);
      S.ell(10.8, 0, -6.2, 2.6, 2.9, 2.8, steel);
    });

    // Broad razor-sharp double-edged steel dagger blade with dark fuller groove
    S.line_(() => {
      const dPat = (x, y, z) => {
        if (Math.abs(z - sweep) < 1.8 && x <= 1.2) return gleam;
        if (Math.abs(x) < 1.35 && z > -2 && z < 11.5) return steelDark;
        if (Math.abs(x) > 5.0 - (z + 6) * 0.16) return [steel[2], steel[3], steel[4], WHITE, WHITE];
        return steel;
      };
      bladeSeg(-5.2, 11.0, 7.6, 5.0, 3.0, 2.3, steel, dPat);
      bladeSeg(11.0, 28.5, 5.0, 0.25, 2.3, 0.25, steel, dPat);
    });

    // Crisp bright flashes at the dagger point (twice per loop)
    const f1 = t % 24;
    if (f1 >= 12 && f1 <= 19) S.star([0, 0, 28.0], [1, 2, 4, 5, 4, 2, 1, 0][f1 - 12], hx("#9ee8ff"));
    const f2 = (t + 8) % 24;
    if (f2 < 5) S.star([-3.5, 2.2, 12.0], [1, 2, 3, 2, 1][f2], WHITE);

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
return equip_steel_dagger_iso;
},
function(){
const equip_oak_staff_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 41, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.58 : dk, D = [40, 22, 34], L = [255, 250, 232];
    const t = lt === undefined ? 0.52 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))]; }
  function add(o) { o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(1.2, Math.min(r0, r1) * 0.78), n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.54 ? 3 : l > 0.12 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const oak = ramp("#8b572e", 0.58, 0.36);
  const oakDark = ramp("#5b341c", 0.62, 0.2);
  const leaf = ramp("#66be3c", 0.52, 0.48);
  const gemLo = ramp("#287ee8", 0.45, 0.72);
  const gemHi = ramp("#5cc8ff", 0.22, 0.92);
  const wrap = ramp("#c29356", 0.52, 0.4);

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 2.0;
    const pulse = 0.5 + Math.sin(ph * 2) * 0.5;
    const leafW = Math.sin(ph * 2 - 0.5) * 1.1;

    // Knotted wooden oak staff extending diagonally from bottom-left to top-right
    const staffPts = [
      [-13.5, 13.5, -24.0 + bob],
      [-7.2, 8.2, -13.0 + bob],
      [-1.0, 2.0, -2.5 + bob],
      [4.2, -3.5, 7.5 + bob],
      [10.2, -8.8, 16.5 + bob]
    ];
    S.line_(() => {
      S.chain(staffPts, 3.6, 4.4, oak, (x, y, z) => {
        const bark = ((Math.round(z * 0.6 + x * 0.3)) % 5 === 0);
        return bark ? oakDark : oak;
      }, 2.4);
      // Wood knot bump mid-shaft
      S.ball([-1.8, 3.8, -1.5 + bob], 3.8, oakDark);
      // Twin fresh green oak leaves sprouting from the mid knot
      S.grp(() => {
        S.ell(-6.8, 5.2, 3.5 + bob + leafW * 0.4, 4.4, 2.0, 1.4, leaf);
        S.ell(-9.5, 4.2, 6.2 + bob + leafW * 0.7, 3.2, 1.6, 1.8, leaf);
      }, true);
      S.grp(() => {
        S.ell(-4.5, 8.5, 0.2 + bob - leafW * 0.3, 2.0, 4.0, 1.3, leaf);
      }, true);
      // Leather binding near the top cradle
      S.ell(7.5, -6.2, 12.2 + bob, 4.6, 4.6, 2.6, wrap);
    });

    // Sculpted gnarled claw cradle embracing the blue magic orb
    S.line_(() => {
      S.chain([
        [9.0, -7.8, 15.0 + bob],
        [4.2, -7.2, 22.8 + bob],
        [7.2, -8.5, 29.8 + bob]
      ], 3.2, 1.8, oak, null, 2.1);
      S.chain([
        [11.2, -9.8, 15.2 + bob],
        [17.5, -9.8, 22.2 + bob],
        [16.2, -11.8, 28.8 + bob]
      ], 3.2, 1.8, oakDark, null, 2.1);
      S.chain([
        [10.2, -9.0, 15.2 + bob],
        [12.0, -16.2, 21.5 + bob],
        [11.8, -15.5, 28.5 + bob]
      ], 2.9, 1.7, oakDark, null, 2.2);
    });

    // Glowing pulsing blue mana gem cradled inside the wooden claws
    const orb = [11.2, -9.6, 23.8 + bob];
    const gMat = pulse > 0.5 ? gemHi : gemLo;
    S.line_(() => {
      S.ball(orb, 6.2 + pulse * 0.45, gMat, (x, y, z) => {
        const dx = x - orb[0], dy = y - orb[1];
        if (dx < -1.2 && dy > -0.5) return [WHITE, WHITE, gemHi[4], WHITE, WHITE];
        return gMat;
      });
    });

    // Floating tiny mana particles drifting upward around the crystal
    for (let j = 0; j < 3; j++) {
      const u = ((t + j * 16) % N) / N;
      const a = u * Math.PI * 2 + j * 2.1;
      const px = orb[0] + Math.cos(a) * (8.2 + u * 2.5);
      const py = orb[1] + Math.sin(a) * (7.2 + u * 2.5);
      const pz = orb[2] - 4 + u * 14;
      S.ball([px, py, pz], u < 0.7 ? 1.35 : 0.9, gemHi);
    }
    const sp = t % 24;
    if (sp < 8) S.star([orb[0] - 6, orb[1] + 2, orb[2] + 6], [1, 2, 3, 3, 2, 1, 1, 0][sp], hx("#8de8ff"));

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.1 : 6.0)) { c = lin[j]; break; }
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
return equip_oak_staff_iso;
},
function(){
const equip_round_shield_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 40, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 22, 46], L = [255, 250, 236];
    const t = lt === undefined ? 0.56 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0; }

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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const wood = ramp("#b47238", 0.56, 0.42);
  const woodDark = ramp("#6e401e", 0.62, 0.2);
  const iron = ramp("#95a8c4", 0.56, 0.65);
  const ironBand = ramp("#6c7d99", 0.6, 0.42);
  const shine = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.6;
    const yaw = Math.sin(ph) * 0.14;
    const gleamA = ph;

    // Stand the wooden round shield vertically facing the viewer in 3/4 isometric view
    const M = mul(Rz(-Math.PI * 0.22 + yaw), Rx(-Math.PI * 0.45));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // Thick iron-rimmed wooden disc
    S.line_(() => {
      S.cyl(0, 0, -4.0, 4.0, 22.8, 22.8, iron, (x, y, z) => {
        const d = Math.hypot(x, y);
        const glint = Math.abs(Math.atan2(y, x) - gleamA) < 0.28 || Math.abs(Math.atan2(y, x) + Math.PI * 2 - gleamA) < 0.28;
        if (d > 18.6 || Math.abs(z) < 3.4) return (glint && z > 2.5) ? shine : iron;
        if (Math.abs(y) < 1.8 && z > 3.5) return ironBand;
        // Vertical oak plank seams & subtle grain
        const seam = Math.abs(((x + 30) % 7.2) - 3.6) < 0.55;
        const grain = ((Math.round(x * 1.3 + y * 0.2)) % 4 === 0);
        return (seam || grain) ? woodDark : wood;
      });
    });

    // Rim iron rivets arranged neatly around the steel border
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25 + 0.12;
      S.ball([Math.cos(a) * 20.6, Math.sin(a) * 20.6, 4.4], 1.7, iron);
    }

    // Raised dome iron boss right in the center
    S.line_(() => {
      S.ell(0, 0, 4.2, 7.6, 7.6, 5.2, iron, (x, y, z) => {
        const h = Math.hypot(x + 2.2, y - 2.0);
        if (h < 2.2) return shine;
        return iron;
      });
    });

    // Small gleaming sparkle on boss and rim
    const sp = t % 24;
    if (sp < 7) S.star([-2.8, 2.5, 9.2], [1, 2, 3, 2, 1, 1, 0][sp], WHITE);
    const sp2 = (t + 12) % 24;
    if (sp2 < 6) S.star([16.5, 12.5, 5.4], [1, 2, 2, 1, 1, 0][sp2], hx("#b8e6ff"));

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
return equip_round_shield_iso;
},
function(){
const equip_iron_axe_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 39, OY = 42, K = 0.90;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [38, 22, 48], L = [248, 252, 255];
    const t = lt === undefined ? 0.6 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.5), mix(b, L, t)].map(pack);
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
  function polyPlanes(pts, cx, cz) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      let a = ey / l, b = -ex / l;
      if (a * (cx - p[0]) + b * (cz - p[1]) > 0) { a = -a; b = -b; }
      out.push(a, 0, b, a * p[0] + b * p[1]);
    }
    return out;
  }
  function axeBlade(yHalf, pts, mat, pat) {
    let cx = 0, cz = 0;
    for (const p of pts) { cx += p[0]; cz += p[1]; }
    cx /= pts.length; cz /= pts.length;
    const pl = polyPlanes(pts, cx, cz);
    const slope = 0.14;
    pl.push(slope, 1, 0, yHalf + slope * 5, slope, -1, 0, yHalf + slope * 5);
    add(0, { pl, c: [cx, 0, cz], r: 16.5, mat, pat });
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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || 2.1, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.55, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0; }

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
      s = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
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
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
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

  const wood = ramp("#966034", 0.56, 0.36);
  const woodDark = ramp("#5f371e", 0.62, 0.2);
  const steel = ramp("#8b9db8", 0.58, 0.62);
  const edgeMat = ramp("#d0e2f8", 0.35, 0.85);
  const gleam = [WHITE, WHITE, WHITE, WHITE, WHITE];

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    const sway = Math.sin(ph) * 0.08;
    const sweepZ = -2 + ((t % 32) / 32) * 32;

    const M = mul(Rz(-Math.PI * 0.24), mul(Ry(0.55 + sway), Rx(0.18)));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // Sturdy gently curved wooden haft with dark leather grip band
    S.line_(() => {
      S.chain([
        [-4.0, 0, -26.0],
        [-1.8, 0, -14.0],
        [-0.5, 0, -1.0],
        [0, 0, 12.0],
        [0, 0, 22.0]
      ], 3.3, 3.0, wood, (x, y, z) => {
        if (z < -17.5 && z > -25.0 && (Math.round(z) % 3 === 0)) return woodDark;
        if (Math.abs(x) < 0.8 && z > -14 && z < 8) return woodDark;
        return wood;
      }, 2.5);
      // Iron socket collar around the top handle
      S.box(0, 0, 15.8, 4.6, 4.3, 4.4, steel);
      S.box(-5.0, 0, 15.8, 2.0, 3.4, 3.4, steel);
    });

    // Convex curved steel axe blade extending toward foreground right
    S.line_(() => {
      const pts = [
        [2.0, 20.4],
        [10.8, 22.8],
        [18.2, 23.6],
        [22.4, 16.2],
        [22.6, 7.6],
        [18.8, 1.0],
        [10.6, 6.2],
        [2.0, 11.4]
      ];
      axeBlade(3.4, pts, steel, (x, y, z) => {
        if (x > 16.8 && Math.abs(z - sweepZ) < 2.5) return gleam;
        if (x > 16.0) return edgeMat;
        if (x < 6.0) return woodDark;
        return steel;
      });
    });

    // Shimmering flash along the curved steel cutting edge
    const sp = t % 32;
    if (sp >= 12 && sp <= 19) S.star([19.8, 0, 12.0], [1, 2, 3, 4, 3, 2, 1, 0][sp - 12], hx("#b8ebff"));

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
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
return equip_iron_axe_iso;
},
function(){
const equip_hunting_bow_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 41, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk, lt) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk, D = [40, 20, 42], L = [255, 248, 228];
    const t = lt === undefined ? 0.54 : lt;
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, t * 0.48), mix(b, L, t)].map(pack);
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

  let prims = [], lines = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || 2.1, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
          const r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    head(cx, cy, cz, mat) {
      // Sharp pyramid steel arrowhead pointing toward +X
      const pl = [
        0.38, 0.92, 0, 2.2 + 0.38 * cx,
        0.38, -0.92, 0, 2.2 + 0.38 * cx,
        0.38, 0, 0.92, 2.2 + 0.38 * (cx),
        0.38, 0, -0.92, 2.2 + 0.38 * (cx),
        -1, 0, 0, -(cx - 3.2)
      ];
      add(0, { pl, c: [cx + 0.8, cy, cz], r: 5.5, mat });
    },
    seg(p, q, c) { lines.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c]); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c || WHITE]); }
  };

  const LX = -0.35, LY = 0.52, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.85 ? 4 : l > 0.52 ? 3 : l > 0.1 ? 2 : l > -0.4 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      hs = hi; hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const wood = ramp("#9a5f32", 0.56, 0.38);
  const grip = ramp("#6b3c22", 0.62, 0.25);
  const tipCap = ramp("#e8b84a", 0.45, 0.58);
  const shaft = ramp("#c69254", 0.48, 0.42);
  const steel = ramp("#b8c8e2", 0.5, 0.72);
  const feather = ramp("#de3c48", 0.5, 0.45);
  const strCol = hx("#f6f4ff");

  function render(t) {
    prims = []; lines = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    const ph = t / N * Math.PI * 2;
    const bob = Math.sin(ph) * 1.6;
    // Draw-and-release bow tension loop
    const raw = (t % N) / N;
    const draw = raw < 0.55 ? Math.sin((raw / 0.55) * Math.PI * 0.5) : Math.cos(((raw - 0.55) / 0.45) * Math.PI * 0.5);
    const pull = draw * 7.5;
    const bend = draw * 2.2;

    const M = mul(Rz(-Math.PI * 0.22), mul(Ry(-0.42), Rx(0.18)));
    S.rot(M, [0, 0, 0], [0, 0, bob]);

    // Graceful recurve wooden bow limbs flexing gently as the string pulls
    const topTip = [-8.5 - bend, 0, 21.8];
    const botTip = [-8.5 - bend, 0, -21.8];
    S.line_(() => {
      S.chain([
        [topTip[0], 0, topTip[2]],
        [-3.0 - bend * 0.5, 0, 17.5],
        [6.5, 0, 9.5],
        [9.8, 0, 0],
        [6.5, 0, -9.5],
        [-3.0 - bend * 0.5, 0, -17.5],
        [botTip[0], 0, botTip[2]]
      ], 2.3, 2.3, wood, 2.4);
      // Center leather wrap grip and brass string nocks
      S.ell(9.8, 0, 0, 3.0, 2.8, 5.2, grip);
      S.ell(topTip[0], 0, topTip[2], 2.4, 2.4, 2.2, tipCap);
      S.ell(botTip[0], 0, botTip[2], 2.4, 2.4, 2.2, tipCap);
    });

    // Taut white bowstring pulled backward into a crisp V-shape
    const nock = [-8.5 - pull, 0, 0];
    S.seg(topTip, nock, strCol);
    S.seg(botTip, nock, strCol);

    // Nocked wooden arrow sliding smoothly with the string
    const arrowTip = [21.5 - pull * 0.72, 0, 0];
    S.line_(() => {
      S.chain([nock, [arrowTip[0] - 2.5, 0, 0]], 1.25, 1.25, shaft, 3.2);
      // Red arrow fletching feathers
      S.ell(nock[0] + 3.2, 0, 2.2, 4.2, 0.9, 1.8, feather);
      S.ell(nock[0] + 3.2, 0, -2.2, 4.2, 0.9, 1.8, feather);
      // Sharp faceted steel arrowhead
      S.head(arrowTip[0], 0, 0, steel);
    });

    if (draw > 0.72) S.star([arrowTip[0] + 4.5, 0, 0], draw > 0.9 ? 4 : 2, hx("#a8ecff"));

    S.end();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.28 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const PM = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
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
          if (PM) {
            nx = PM[0] * hnx + PM[1] * hny + PM[2] * hnz;
            ny = PM[3] * hnx + PM[4] * hny + PM[5] * hnz;
            nz = PM[6] * hnx + PM[7] * hny + PM[8] * hnz;
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 1.0 : 5.5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const s of lines) {
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !col[y * size + x]) {
          buf[y * size + x] = s[2];
          col[y * size + x] = s[2];
        }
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
return equip_hunting_bow_iso;
}
]);
