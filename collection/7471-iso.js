window.pixelBatch("7471-iso",[
function(){
const ui_game_crafting_anvil_iso = (() => {
  // 鍛冶製作ボタンUI（3D金枠バッジ・金床・打撃ハンマー・黄金火花）12fps・24コマ
  const size = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OY = 50, OX = 40, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 18, 44], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#22121f"), WHITE = hx("#fffdf0");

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
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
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
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c, 0]); },
    dot(p, sz, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], sz, c, 1]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
      if (q[4]) {
        const sz = q[2];
        for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) put(q[0] + dx, q[1] + dy, dx === 0 && dy === 0 && sz > 1 ? WHITE : q[3]);
      } else {
        const r = q[2];
        put(q[0], q[1], WHITE);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? q[3] : hx("#ffe46b");
          put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
        }
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // Materials
  const gold = ramp("#ebb432", 0.55), goldHi = ramp("#ffe47a", 0.35), bronze = ramp("#9e5a16", 0.55);
  const iron = ramp("#58637d", 0.55), steel = ramp("#8d9bb6", 0.45), steelHot = ramp("#f0a256", 0.35);
  const wood = ramp("#b47238", 0.52), grip = ramp("#6e2925", 0.55);
  const forgeD = ramp("#2f1a28", 0.55), forgeM = ramp("#642422", 0.42), forgeH = ramp("#b84220", 0.25);
  const sparkA = hx("#fff4b0"), sparkB = hx("#ffcf42"), sparkC = hx("#f26f24"), goldDot = flat("#fff4b8");

  // Rounded-square chamfered octagon badge outline
  const B = 15.2, C = 4.2;
  const badgePts = [[-B + C, -B], [B - C, -B], [B, -B + C], [B, B - C], [B - C, B], [-B + C, B], [-B, B - C], [-B, -B + C]];
  const I = 11.4, CI = 2.6;
  const innerPts = [[-I + CI, -I], [I - CI, -I], [I, -I + CI], [I, I - CI], [I - CI, I], [-I + CI, I], [-I, I - CI], [-I, -I + CI]];
  // 3-part convex anvil built cleanly above recessed forge floor (z=3.6)

  function build(f) {
    // Hammer slam angle: f=0 hits anvil face cleanly, lifts up smoothly, slams down
    let ang;
    if (f === 0) ang = 0.02;
    else if (f <= 2) ang = 0.02 + f * 0.09;
    else if (f <= 6) ang = 0.20 + (f - 2) * 0.11;
    else if (f <= 16) {
      const u = (f - 6) / 10;
      ang = 0.64 + 0.22 * Math.sin(u * Math.PI * 0.5);
    } else if (f <= 19) ang = 0.86 + (f - 16) * 0.03;
    else {
      const u = (f - 19) / 5;
      ang = 0.95 - 0.93 * u * u;
    }
    const glow = f < 10 ? Math.max(0, 1 - f / 9) : 0;

    // 1. Thick beveled gold rounded-square badge pedestal (single merged prism for speed!)
    S.grp(() => {
      S.vpr(-3.5, 3.6, badgePts, gold, (x, y, z, nx, ny, nz) => {
        if (z < 0.2) return bronze;
        if (nz > 0.5) {
          const d = Math.max(Math.abs(x), Math.abs(y));
          if (d < 11.4 && Math.abs(x) + Math.abs(y) < 20.2) {
            const r = Math.hypot(x + 1, y - 0.5) / 11.8;
            const h = Math.max(0, 1 - r) * (0.4 + 0.6 * glow);
            return h > 0.62 ? forgeH : h > 0.28 ? forgeM : forgeD;
          }
          if (d > 13.8 || Math.abs(x) + Math.abs(y) > 25.0) return goldHi;
          return gold;
        }
        return z > 2.4 ? goldHi : gold;
      });
      // Slight raised gold corner rivets
      for (const [rx, ry] of [[-11.8, -11.8], [11.8, -11.8], [-11.8, 11.8], [11.8, 11.8]]) {
        S.cyl(rx, ry, 3.3, 4.3, 1.5, 1.2, goldHi);
      }
    });

    // 2. Heavy 3D forged iron anvil standing squarely in badge recess (3 stacked convex parts for sharp silhouette!)
    S.line_(() => {
      S.grp(() => {
        const topPat = (x, y, z, nx, ny, nz) => {
          if (nz > 0.5 && z > 14.8) return glow > 0.35 ? steelHot : steel;
          if (z > 12.6 && x > 2.5 && glow > 0.25) return steelHot;
          return z > 13.0 ? steel : iron;
        };
        // Splayed forged feet & base step
        S.box(-0.4, 0, 4.9, 7.6, 4.4, 1.3, iron);
        // Sculpted narrower anvil waist
        S.box(-0.4, 0, 8.4, 4.2, 3.2, 2.4, iron);
        // Heavy flat hardened anvil shoulder & working face
        S.box(0.4, 0, 13.4, 8.8, 4.2, 2.4, iron, topPat);
        // Tapered rounded left horn cone extending outward along -X
        S.rot(Ry(-Math.PI / 2), [-8.4, 0, 13.8]);
        S.cyl(-8.4, 0, 13.8, 19.6, 2.7, 0.8, steel);
        S.end();
        // Flat heel hardy hole accent
        S.box(6.4, 0, 15.7, 1.2, 1.2, 0.35, forgeD);
      });
    });

    // 3. Swinging 3D smithing hammer pivoting near lower-right handle end
    const piv = [13.5, 0.0, 21.1];
    S.line_(() => {
      S.grp(() => {
        S.rot(Ry(ang), piv);
        // Hickory wood handle + leather grip wrap
        S.box(4.8, 0, 21.1, 10.5, 1.45, 1.35, wood, (x, y, z) => x > 9.5 ? grip : wood);
        // Gold ferrule collar band
        S.box(-1.8, 0, 21.1, 1.1, 1.75, 1.65, goldHi);
        // Heavy forged steel hammer head striking face down onto anvil top (z=15.8..16.0)
        S.box(-4.2, 0, 21.1, 3.3, 4.3, 4.9, steel, (x, y, z, nx, ny, nz) => {
          if (z < 17.4) return glow > 0.35 ? steelHot : iron;
          if (nz > 0.5) return steel;
          return iron;
        });
        S.end();
      });
    });

    // 4. Crisp golden impact sparks erupting from hammer-anvil contact seam!
    if (f < 12) {
      if (f <= 4) {
        S.spark([-5.2, 2.8, 16.4], [3, 3, 2, 1, 1][f], sparkB);
      }
      const rays = [
        [-8.5, 2, 9.0, 0], [-6.0, -5.5, 10.5, 1], [3.5, 6.2, 9.5, 0], [8.0, -2.5, 8.0, 2],
        [-10.0, -3.5, 5.5, 1], [7.5, 3.5, 4.0, 1], [-2.5, 8.0, 6.5, 0], [4.5, -7.0, 5.5, 2]
      ];
      for (const [vx, vy, vz, dl] of rays) {
        const u = (f - dl * 0.6) / 10;
        if (u <= 0 || u >= 1) continue;
        const c = u < 0.35 ? sparkA : u < 0.68 ? sparkB : sparkC;
        S.dot([-4.0 + vx * u, vy * u, 16.8 + vz * u - 6.0 * u * u], u < 0.45 ? 2 : 1, c);
      }
    }
    if (f >= 10 && f < 16) S.dot([-10, -10, 4.4], 1, goldDot[0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ui_game_crafting_anvil_iso;
},
function(){
const venetian_vaporetto_ferry_iso = (() => {
  // ベネチア風水上バス乗合船（白黄船体・青い屋根・後部デッキ・波と航跡）12fps・32コマ
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 46, K = 1.03;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 22, 54], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c1c34");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], foam = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(p, r, c) { const s = scr(p[0], p[1], p[2]); foam.push([s[0], s[1], r, c]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
  function render(f) {
    prims = []; foam = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
    for (const q of foam) {
      const r = q[2];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) put(q[0] + dx, q[1] + dy, q[3]);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#edf1f8", 0.35), deck = ramp("#c0c9d8", 0.4), yellow = ramp("#f0ad22", 0.42);
  const navy = ramp("#24314a", 0.5), roofBlue = ramp("#3b88d1", 0.45), roofRib = ramp("#1e5094", 0.45);
  const glass = ramp("#3b7cb3", 0.5), glassHi = flat("#a8e4ff"), gold = ramp("#ffd85e", 0.3);
  const rail = ramp("#52637d", 0.45), lifeRed = ramp("#e04838", 0.45), flagRed = ramp("#cf3038", 0.42);
  const skin = ramp("#f0b898", 0.35), coat = ramp("#d8584e", 0.45), hair = ramp("#5c3424", 0.4);
  const waterD = ramp("#1e5f9e", 0.42), waterM = ramp("#3690d4", 0.32), wakeW = flat("#eef9ff");
  const WFOAM = hx("#ffffff"), WICE = hx("#bfeaff");
  const bumper = ramp("#2e3545", 0.5), lanternY = flat("#fff096"), lanternA = flat("#ffc83e");

  // Hull contour in XY: bow points to (-X), aft deck to (+X), passenger glass wall faces (+Y) mid-lit!
  const hullPts = [[-22, 0], [-14, -6.6], [16, -6.6], [18, -5.2], [18, 5.2], [16, 6.6], [-14, 6.6]];
  const wavePts = [[-24, 0], [-16, -10.5], [22, -10.5], [26, -7.2], [26, 7.2], [22, 10.5], [-16, 10.5]];

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.1;
    const pitch = Math.sin(ph - 0.5) * 0.045;
    const glint = ((f * 1.1) % 32) - 8;

    // Draw boat BEFORE flat water slab so depth culling skips water pixels behind the hull/cabin!
    // 1. Buoyant boat assembly rotated gently in pitch and bobbing vertically
    S.rot(Ry(pitch), [0, 0, 2], [0, 0, bob]);
    // Signature Venetian BLUE canopy roof with cross ribs
    S.box(0.8, 0, 14.2, 16.5, 6.2, 1.35, roofBlue, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && (Math.abs((x + 15) % 6.5) < 0.8)) return roofRib;
      return roofBlue;
    });
    // Main passenger cabin superstructure
    S.grp(() => {
      S.box(-1.5, 0, 9.2, 12.2, 5.6, 4.0, white, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return white;
        if (z > 5.8 && z < 6.8) return yellow;
        if (nx < -0.5 && Math.abs(y) < 4.2 && z > 7.4 && z < 11.8) return glass;
        if (Math.abs(ny) > 0.5 && z > 7.4 && z < 11.4) {
          for (const wx of [-9.5, -4.0, 1.5, 7.0]) {
            if (Math.abs(x - wx) < 2.0) {
              if (Math.abs((x - wx) + (z - 9.4) * 0.5 - glint * 0.25) < 0.6) return glassHi;
              return glass;
            }
          }
        }
        return white;
      });
    });
    S.grp(() => {
      // Hull (navy waterline + yellow Venetian band + cream white upper wall)
      S.vpr(-0.6, 5.4, hullPts, white, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return deck;
        if (x < -19.2 && z > 3.0) return bumper;
        if (z < 1.3) return navy;
        if (z > 2.3 && z < 3.9) return yellow;
        if (y > 6.3 && z > 2.4 && z < 3.8 && (Math.abs(x + 8) < 1.5 || Math.abs(x - 1) < 1.5 || Math.abs(x - 10) < 1.5)) return bumper;
        return white;
      });
      S.ell(8.2, 6.85, 2.7, 1.8, 0.65, 1.8, lifeRed, (x, y, z) => (Math.hypot(x - 8.2, z - 2.7) < 0.75 ? yellow : lifeRed));
      S.box(-19.8, 0, 5.8, 0.8, 0.8, 0.8, (f & 8) ? lanternY : lanternA);
    });
    // Open aft boarding deck railing & tiny standing passenger
    S.line_(() => {
      S.grp(() => {
        S.box(16.2, 5.8, 9.6, 0.45, 0.45, 4.2, rail);
        S.box(16.2, -5.8, 9.6, 0.45, 0.45, 4.2, rail);
        S.box(16.2, 0, 8.6, 0.3, 5.8, 0.3, rail);
      });
      S.grp(() => {
        S.cyl(13.5, 1.6, 5.4, 8.8, 1.4, 1.2, coat);
        S.ell(13.5, 1.6, 10.2, 1.5, 1.5, 1.5, skin, (x, y, z) => (z > 10.8 ? hair : skin));
      });
    });
    // Mast, radar dome, masthead lantern & fluttering red-gold pennant
    S.line_(() => {
      S.cyl(-8.0, 0, 15.0, 22.8, 0.8, 0.65, rail);
      S.ell(-11.8, 0, 16.2, 1.8, 1.8, 1.1, white);
      S.box(-8.0, 0, 23.4, 0.9, 0.9, 0.9, (f & 8) ? lanternY : lanternA);
      const w1 = Math.sin(ph * 2) * 0.9, w2 = Math.sin(ph * 2 - 1.2) * 1.4;
      S.box(-5.2, w1 * 0.5, 21.0, 2.2, 0.35, 1.15, flagRed, (x, y, z) => (Math.abs(z - 21.0) < 0.35 ? gold : flagRed));
      S.box(-1.6, w2 * 0.6, 20.8, 1.5, 0.35, 0.75, flagRed);
    });
    S.end();

    // 2. Compact blue canal wave slab drawn last so pixels behind boat are depth-culled fast!
    S.box(1.5, 0, -2.0, 23.0, 9.6, 1.8, waterD, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const w = Math.sin((x - f * 1.45) * 0.42 + Math.abs(y) * 0.25);
        if (x > 16 && Math.abs(y) > 2.2 && Math.abs(y) < 3.6 + (x - 16) * 0.45 && ((Math.floor(x + f * 0.8)) & 3) < 2) return wakeW;
        const bx = x + 19;
        if (x < -15 && bx * bx + y * y < 46 && w > 0.2) return wakeW;
        return w > 0.45 ? waterM : waterD;
      }
      return waterD;
    });

    // Animated bow splash & trailing stern wake puffs
    const sp = (f % 16) < 8 ? 1 : 0;
    S.puff([-22.5, 2.5, 0.4 + sp * 0.6], 1, WFOAM);
    S.puff([-21.0, -2.0, 0.2], 1, WICE);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 8) % N) / N;
      S.puff([19.5 + u * 8.0, (i & 1 ? 1 : -1) * (1.8 + u * 4.5), 0.1], u < 0.5 ? 2 : 1, u < 0.55 ? WFOAM : WICE);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return venetian_vaporetto_ferry_iso;
},
function(){
const oast_house_hop_kiln_iso = (() => {
  // 英国のホップ乾燥小屋（赤レンガ丸胴・白い円錐屋根・回転する換気フード）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 48], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), MIST = hx("#f4f6ff"), MISTL = hx("#968db3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

  let prims = [], mist = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1)))) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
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
    puff(p, r) { const s = scr(p[0], p[1], p[2]); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([s[0] + i, s[1] + j]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
  function render(f) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const grass = ramp("#66a644", 0.48), flower = flat("#ffe875"), stone = ramp("#9fa0a8", 0.48);
  const brick = ramp("#c65038", 0.5), brick2 = ramp("#a83e2c", 0.5), mortar = ramp("#9e8378", 0.4);
  const roofW = ramp("#f4f7fc", 0.36), roofSh = ramp("#d5e0ee", 0.42), wood = ramp("#7a4a32", 0.52);
  const doorF = ramp("#d4cbc0", 0.38), winGlow = flat("#ffd970"), winDark = ramp("#3b4c68", 0.5);
  const ivy = ramp("#4f943c", 0.46), brass = ramp("#c9922c", 0.45), darkHole = flat("#242434");

  function build(f) {
    const ang = (f / N) * Math.PI * 2;
    const warm = f < 24 ? winGlow : flat("#ffca52");

    // 1. Small grassy garden base disc + stone entry step
    S.cyl(0, 0, -2.2, 0.2, 18.2, 17.5, grass, (x, y, z) => ((Math.floor(x + 20) * 7 + Math.floor(y + 20) * 13) % 19 === 0 && z > -0.2 ? flower : grass));
    S.box(0, 14.0, 0.4, 4.0, 2.2, 0.8, stone);

    // 2. Round red-brick hop kiln tower with mortar bands, plinth & arched cottage door
    S.cyl(0, 0, 0, 16.5, 13.0, 12.8, brick, (x, y, z) => {
      if (z < 2.1) return stone;
      if (z > 15.2) return brick2;
      const a = Math.atan2(y, x);
      const row = Math.floor(z / 2.6);
      const off = (row & 1) ? 0.22 : 0;
      if ((z % 2.6) < 0.42 || (((a + off + Math.PI * 4) % 0.46) < 0.06)) return mortar;
      return (((row + Math.floor(a * 2.5)) & 1) ? brick : brick2);
    });
    // Door + warm mullion glass pane + right dark pane + climbing ivy clusters
    S.line_(() => {
      S.box(0, 12.8, 4.3, 3.3, 0.9, 4.2, doorF);
      S.box(0, 13.2, 4.0, 2.5, 0.7, 3.7, wood);
      S.box(1.1, 13.9, 4.0, 0.35, 0.35, 0.35, brass);
      // Warm left pane facing (+Y)
      S.box(-6.6, 10.9, 10.2, 2.3, 0.8, 2.4, doorF);
      S.box(-6.6, 11.4, 10.2, 1.6, 0.5, 1.8, warm);
      // Dark smaller pane facing (+X)
      S.box(11.6, 5.2, 9.8, 0.8, 2.1, 2.2, doorF);
      S.box(12.2, 5.2, 9.8, 0.5, 1.4, 1.6, winDark);
      // Ivy creeping along left flank
      for (const [ix, iy, iz] of [[-12.2, 3.5, 4.0], [-12.0, 5.0, 7.2], [-11.4, 6.2, 10.4], [-10.4, 7.6, 13.0]]) {
        S.ell(ix, iy, iz, 1.8, 1.6, 2.0, ivy);
      }
    });

    // 3. Eaves white trim fascia ring + tall pure white conical kiln roof
    S.grp(() => {
      S.cyl(0, 0, 16.4, 17.6, 14.2, 14.2, roofSh);
      S.cyl(0, 0, 17.4, 38.8, 15.6, 2.8, roofW, (x, y, z) => (Math.floor((z - 17.4) / 2.8) & 1) ? roofSh : roofW);
      // Wooden dormer hatch on right-front roof slope
      S.box(7.8, 4.0, 25.0, 1.8, 1.8, 2.0, wood);
      S.box(8.8, 4.4, 24.8, 1.1, 1.1, 1.2, darkHole);
      // Rotating brass neck collar
      S.cyl(0, 0, 38.6, 40.6, 3.2, 3.1, brass);
    });

    // 4. Rotating iconic white ventilator cowl & weathervane tail fin
    S.rot(Rz(ang), [0, 0, 44]);
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 40.4, 44.0, 2.6, 2.8, roofW);
        S.ell(0, 0, 45.2, 4.2, 3.9, 4.2, roofW);
        // Dark scoop exhaust opening on +X face
        S.rot(Ry(Math.PI / 2), [3.8, 0, 44.6]);
        S.cyl(3.8, 0, 44.6, 46.2, 2.8, 2.5, darkHole);
        S.end();
        // Pointed rear weathervane fin on -X
        S.ypr(-0.45, 0.45, [[-3.2, 43.2], [-10.5, 44.8], [-12.2, 47.0], [-9.2, 48.6], [-3.2, 47.0]], roofW);
      });
    });
    // Wispy steam puff drifting out of the cowl mouth
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      if (u < 0.72) S.puff([5.5 + u * 6.5, Math.sin(u * 6 + k) * 0.8, 45.5 + u * 3.8], u < 0.35 ? 2 : 1);
    }
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return oast_house_hop_kiln_iso;
},
function(){
const clockwork_astrolabe_shield_iso = (() => {
  // 黄金の星盤歯車が逆回転する天球儀の円盾（真の3D傾斜・回転リング・三日月針）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [24, 16, 46], L = [255, 248, 214];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1b1429"), WHITE = hx("#ffffff");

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
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : hx("#fff9d4");
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#e8b030", 0.56), goldHi = ramp("#ffe685", 0.35), bronze = ramp("#965718", 0.58);
  const navy = ramp("#1d3266", 0.58), cyan = ramp("#5cd6ff", 0.35), cyanCore = flat("#e0fcff");
  const starY = flat("#fff7cf"), starB = flat("#6b88c4"), spEdge = hx("#8be8ff");

  // Tilt shield TOWARD viewer ray (+1,+1,+1) so face reads richly round with crisp 3D rim thickness!
  const TILT = mul(Ry(0.46), Rx(-0.46));

  function build(f) {
    const a1 = (f / N) * Math.PI * 2;
    const a2 = -a1;

    // Draw front-to-back so depth culling skips hidden pixels beneath upper rings!
    // 4. Rotating golden crescent moon needle + glowing cyan central boss orb
    S.rot(mul(TILT, Rz(a1)), [0, 0, 0]);
    S.line_(() => {
      const pulse = Math.sin(a1) > 0.3;
      S.ell(0, 0, 5.6, 3.6, 3.6, 2.8, pulse ? cyanCore : cyan);
      S.cyl(0, 0, 3.8, 5.7, 7.6, 7.6, goldHi, (x, y) => {
        const dOut = x * x + y * y;
        if (dOut <= 46.24 && (x - 2.3) * (x - 2.3) + y * y >= 21.16) return goldHi;
        if (Math.abs(y) <= 1.2 && x >= 3.6 && x <= 7.6 && (7.6 - x) * 0.45 >= Math.abs(y)) return goldHi;
        return null;
      });
    });
    S.end();

    // 3. Inner counter-rotating astrolabe gear ring + 4 diagonal cross spokes
    S.rot(mul(TILT, Rz(a2)), [0, 0, 0]);
    S.cyl(0, 0, 2.2, 4.6, 12.6, 12.6, goldHi, (x, y) => {
      const d2 = x * x + y * y;
      if (d2 < 14.44) return null;
      const r = Math.sqrt(d2), a = Math.atan2(y, x);
      const gear = Math.cos(a * 8) > 0.25 ? 1.2 : 0;
      const inRing = r >= 8.2 && r <= 11.4 + gear;
      const inSpoke = r <= 8.8 && Math.abs(Math.sin(a * 2)) < 0.22;
      if (!inRing && !inSpoke) return null;
      if (Math.abs(Math.cos(a * 2)) < 0.16 && Math.abs(r - 9.8) < 1.0) return starY;
      return inSpoke && !inRing ? bronze : goldHi;
    });
    S.end();

    // 2. Outer counter-rotating toothed gold astrolabe ring
    S.rot(mul(TILT, Rz(a1)), [0, 0, 0]);
    S.cyl(0, 0, 1.6, 3.8, 18.4, 18.4, gold, (x, y, z) => {
      const d2 = x * x + y * y;
      if (d2 < 196.0) return null;
      const r = Math.sqrt(d2), a = Math.atan2(y, x);
      const tooth = Math.cos(a * 12) > 0.35 ? 1.6 : 0;
      if (r > 16.8 + tooth) return null;
      if (Math.abs(Math.sin(a * 2)) < 0.14 && Math.abs(r - 15.6) < 1.2) return cyan;
      if (Math.abs(Math.sin(a * 12)) < 0.14 && r > 14.8 && r < 16.5) return bronze;
      return z > 3.2 && r > 15.8 ? goldHi : gold;
    });
    S.end();

    // 1. Thick beveled gold outer shield disc & deep midnight navy enamel field
    S.rot(TILT, [0, 0, 0]);
    S.grp(() => {
      S.cyl(0, 0, -2.8, 2.2, 21.8, 22.8, gold, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const d2 = x * x + y * y;
          if (d2 > 353.44) {
            const r = Math.sqrt(d2), a = Math.atan2(y, x);
            if (r > 19.6 && r < 21.8 && Math.abs(Math.sin(a * 4)) < 0.14) return (Math.abs(Math.sin(a * 2)) < 0.14) ? cyan : goldHi;
            return r > 21.0 ? bronze : gold;
          }
          if (d2 > 225.0 && d2 < 275.0) {
            const a = Math.atan2(y, x);
            if (Math.abs(((a + 4) * 3.18) % 1 - 0.5) < 0.05) return ((f + Math.floor((a + 4) * 5)) % 24) < 5 ? starY : starB;
          }
          return navy;
        }
        return z < -0.5 ? bronze : gold;
      });
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI * 0.5;
        S.cyl(Math.cos(a) * 22.4, Math.sin(a) * 22.4, -1.8, 2.8, 2.5, 2.1, goldHi);
      }
    });
    S.end();

    const sp = f % 24;
    if (sp < 7) {
      S.rot(TILT, [0, 0, 0]);
      S.star([-15.5, -14.5, 4.0], [0, 1, 2, 3, 2, 1, 0][sp], spEdge);
      S.end();
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return clockwork_astrolabe_shield_iso;
},
function(){
const sea_glass_pebbles_cluster_iso = (() => {
  // 海色のシーグラス群（五粒の立体小石と優しい透過光のきらめき）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, edgeH, hiH) {
    const b = rgb(h), D = rgb(edgeH), L = rgb(hiH);
    return [D, mix(b, D, 0.45), b, mix(b, L, 0.48), L].map(pack);
  }
  const OUT = hx("#1c283a"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function add(o) { o.M = curM; o.t = curT; o.id = ++nid; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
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
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const lit = (nx * LX + ny * LY + nz * LZ) / LL;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.pat(hlx, hly, hlz, lit, nz);
          lin[i] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.5) { c = lin[j]; break; }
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
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  // Five distinct smooth frosted sea glass pebbles (isometric 3D tumbled cluster)
  const PEBBLES = [
    { pos: [-11, -10, 0.0], e: [9.5, 7.6, 5.2], ang: -0.45, tilt: 0.14, phase: 0, m: ramp("#44bd92", "#164438", "#d2fae6") },
    { pos: [10, -10, 0.4], e: [9.2, 8.2, 6.2], ang: 0.35, tilt: -0.15, phase: 10, m: ramp("#477ce0", "#18275c", "#d2e8ff") },
    { pos: [0, 0, 3.8], e: [7.6, 6.4, 4.6], ang: -0.12, tilt: 0.08, phase: 20, m: ramp("#d2e0ed", "#5d6e82", "#ffffff") },
    { pos: [-9.5, 9.5, -0.5], e: [10.0, 7.2, 4.8], ang: 0.25, tilt: 0.12, phase: 30, m: ramp("#5ccde0", "#184658", "#e2fdff") },
    { pos: [10.5, 9.0, -0.2], e: [9.2, 7.6, 5.0], ang: -0.35, tilt: -0.1, phase: 39, m: ramp("#58c9b8", "#184244", "#dcfff7") }
  ];

  function build(f) {
    for (const p of PEBBLES) {
      const dist = Math.min(Math.abs((f - p.phase + N) % N), Math.abs((p.phase - f + N) % N));
      const glow = Math.max(0, 1 - dist / 11);
      const wave = -1.2 + (((f - p.phase + N) % N) / 14) * 2.4;
      S.rot(mul(Rz(p.ang), Rx(p.tilt)), p.pos);
      S.ell(p.pos[0], p.pos[1], p.pos[2], p.e[0], p.e[1], p.e[2], p.m, (x, y, z, lit, nz) => {
        const u = (x - p.pos[0]) / p.e[0], v = (y - p.pos[1]) / p.e[1], w = (z - p.pos[2]) / p.e[2];
        const edge = Math.sqrt(Math.max(0, 1 - lit * lit));
        // Translucent frosted glass look: darker rim edge, soft backlit lower glow, traveling caustic band!
        const trans = Math.max(0, 0.45 - Math.hypot(u - 0.15, v - 0.2)) * 0.9;
        const band = glow > 0 ? Math.max(0, 1 - Math.abs((u + v * 0.6) - wave) * 2.8) * glow : 0;
        const val = 0.28 + lit * 0.46 + trans + band * 0.55 - (edge > 0.8 ? 0.22 : 0);
        if (nz > 0.72 && u < -0.15 && v < -0.15) return WHITE;
        const idx = Math.max(0, Math.min(4, Math.floor(val * 5)));
        return p.m[idx];
      });
      if (dist <= 4) {
        S.star([p.pos[0] - p.e[0] * 0.3, p.pos[1] - p.e[1] * 0.25, p.pos[2] + p.e[2] * 0.95], [2, 2, 1, 1, 0][dist], p.m[4]);
      }
      S.end();
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sea_glass_pebbles_cluster_iso;
},
function(){
const blacksmith_scroll_tongs_iso = (() => {
  // 鍛冶職人の長い鉄やっとこ（赤熱の鉄片・脈動する熱・跳ねる火の粉）12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46, K = 1.16;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [28, 18, 38], L = [226, 232, 248];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#201726"), WHITE = hx("#fffbe0");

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
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.1));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r * 0.88, mat, pat);
        }
      });
    },
    dot(p, sz, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], sz, c]); }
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
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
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
      const sz = q[2];
      for (let dy = 0; dy < sz; dy++) for (let dx = 0; dx < sz; dx++) put(q[0] + dx, q[1] + dy, dx === 0 && dy === 0 && sz > 1 ? WHITE : q[3]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#555d78", 0.56), warmSteel = ramp("#b05e36", 0.42), steelHi = ramp("#8d98b5", 0.42);
  const hotW = flat("#fff8c8"), hotY = flat("#ffe05e"), hotO = flat("#ff8a28"), hotR = flat("#cc2e1a"), hotD = flat("#6e1a1c");
  const spA = hx("#fffbd1"), spB = hx("#ffae36"), spC = hx("#e84a1e");

  function build(f) {
    const heat = 0.55 + 0.45 * Math.sin((f / N) * Math.PI * 2 + 0.5);
    const bounce = (x, y, z) => (Math.hypot(x + 15.5, y + 7.5, z - 12.0) < 9.5 && heat > 0.3) ? warmSteel : steel;

    // 1. Lower/back forged iron arm + scroll end ball + left curved jaw
    S.grp(() => {
      S.chain([[-4, -2, 6.2], [5, 0, 3.0], [15, 2, -0.5], [22, 4.5, -2.5]], 2.1, 1.5, steel, bounce);
      S.ell(23.2, 4.8, -2.6, 2.2, 2.2, 1.8, steelHi);
      S.chain([[-4, -2, 6.2], [-9, -1, 8.2], [-15, -2, 10.5], [-19.5, -5.5, 13.5], [-17.5, -9.8, 15.5]], 2.1, 1.3, steel, bounce);
    });

    // 2. Red-hot glowing iron billet gripped squarely between the jaws!
    S.rot(Rz(0.42), [-15, -7, 13]);
    S.line_(() => {
      S.box(-15, -7, 13.5, 4.6, 3.2, 3.6, hotO, (x, y, z) => {
        const d = Math.hypot((x + 15) / 5.2, (y + 7) / 4.0, (z - 13.5) / 4.2);
        const core = (1 - d) + heat * 0.45;
        if (core > 0.96) return hotW;
        if (core > 0.72) return hotY;
        if (core > 0.45) return hotO;
        if (core > 0.22) return hotR;
        return hotD;
      });
    });
    S.end();

    // 3. Upper/front forged iron arm + scroll end ball + upper curved jaw
    S.grp(() => {
      S.chain([[-4, -2, 8.4], [5, -6, 5.2], [14, -10, 1.6], [21, -13, -0.8]], 2.1, 1.5, steel, bounce);
      S.ell(22.2, -13.4, -0.9, 2.2, 2.2, 1.8, steelHi);
      S.chain([[-4, -2, 8.4], [-8, -6.5, 10.5], [-12.5, -10.5, 13.8], [-15.8, -11.5, 17.5], [-18.2, -8.5, 18.0]], 2.1, 1.3, steel, bounce);
    });

    // 4. Heavy forged pivot boss rivet joining both crossed reins
    S.line_(() => {
      S.cyl(-4, -2, 4.8, 9.8, 4.0, 4.0, steelHi);
      S.ell(-4, -2, 10.1, 2.0, 2.0, 1.4, warmSteel);
    });

    // 5. Snappy popping ember sparks flying off red-hot billet
    const list = [
      { s: 0, dx: -7, dy: -6, dz: 11 },
      { s: 18, dx: -9, dy: 2, dz: 9 },
      { s: 10, dx: -3, dy: -8, dz: 12 }
    ];
    for (let i = 0; i < list.length; i++) {
      const sp = list[i], age = (f - sp.s + N) % N;
      if (age >= 13) continue;
      const u = age / 12;
      const c = u < 0.35 ? spA : u < 0.7 ? spB : spC;
      S.dot([-16 + sp.dx * u, -8 + sp.dy * u, 16.5 + sp.dz * u - 5.0 * u * u], i === 0 && age < 4 ? 2 : 1, c);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blacksmith_scroll_tongs_iso;
},
function(){
const mon_accordion_mimic_imp_iso = (() => {
  // アコーディオン妖精（蛇腹がびよーんと伸び縮みし陽気に弾む楽器魔物）12fps・32コマ
  const size = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 18, 46], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251428");

  let prims = [], stamps = [], notes = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.1));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 5), rows, pal]); },
    note(p, c) { const s = scr(p[0], p[1], p[2]); notes.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(f) {
    prims = []; stamps = []; notes = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const [nx, ny, nc] of notes) {
      const pts = [[0, 3], [1, 3], [2, 3], [1, 2], [2, 2], [2, 1], [2, 0], [3, -1], [2, -1], [2, -2], [3, -2], [4, -1]];
      for (const [dx, dy] of pts) {
        for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const x = nx + dx + ox, y = ny + dy + oy;
          if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = OUT;
        }
      }
      for (const [dx, dy] of pts) put(nx + dx, ny + dy, nc);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#d82f46", 0.52), gold = ramp("#f0c14c", 0.42), ivory = ramp("#ede7f5", 0.35);
  const pleatD = ramp("#5b4a69", 0.55), horn = ramp("#f2dec0", 0.42), glove = ramp("#f2f4fa", 0.3);
  const limb = ramp("#5c2640", 0.5), shadowD = flat("#36253c"), keys = flat("#fffdf5"), sharp = flat("#2a2033");
  const eyePal = { K: hx("#1e1226"), W: hx("#fffef8"), P: hx("#ff8da8") };
  const mouthPal = { D: hx("#4a1228"), W: hx("#fffdf5"), T: hx("#ff7890") };
  const EYE = [".KKK.", "KWWWK", "KWKWK", "KWKKK", ".KKK."];
  const MOUTH = ["DWWWD", "DDDDD", "DTTTD", ".DDD."];

  function build(f) {
    const ph = (f / N) * Math.PI * 2;
    const stretch = Math.sin(ph);
    const hop = Math.abs(Math.sin(ph)) * 5.2;
    const gap = 5.4 + stretch * 3.0; // accordion stretches & squeezes cleanly!
    const bh = 8.4 - stretch * 0.8;
    const zc = 13.5 + hop;
    const kick = Math.sin(ph * 2) * 2.2;
    const waveZ = Math.cos(ph * 2) * 2.6;

    // Ground shadow ellipse shrinking when hopping high
    S.cyl(0, 0, -2.0, -1.2, 13.5 - hop * 0.8, 13.5 - hop * 0.8, shadowD);

    // Legs & little red boots
    for (const s of [-1, 1]) {
      const k = s < 0 ? Math.max(0, -kick) : Math.max(0, kick);
      S.grp(() => {
        S.chain([[s * (gap + 3.5), 0, zc - bh], [s * (gap + 3.5), 0, 4.2 + hop - k * 0.6]], 1.9, 1.7, limb);
        S.ell(s * (gap + 3.5), 1.4, 3.0 + hop - k * 0.6, 2.5, 3.4, 2.0, red);
      });
    }

    // Waving arms & white gloved hands
    for (const s of [-1, 1]) {
      S.grp(() => {
        S.chain([[s * (gap + 7.2), 0, zc], [s * (gap + 11.4), 1.5, zc + 1.5 + waveZ]], 1.6, 1.4, limb);
        S.ell(s * (gap + 12.2), 2.0, zc + 1.6 + waveZ, 2.4, 2.2, 2.2, glove);
      });
    }

    // Pleated bellows stretching dynamically along X
    const pleats = 5;
    S.box(0, 0, zc, gap + 0.5, 5.2, bh - 0.8, ivory, (x, y, z, nx, ny, nz) => {
      const u = (x + gap) / Math.max(1, gap * 2);
      const w = Math.sin(u * pleats * Math.PI * 2);
      if (Math.abs(z - zc) > bh - 1.7) return pleatD;
      return w > 0.12 ? ivory : pleatD;
    });
    S.stamp([0, 5.8, zc - 1.6], MOUTH, mouthPal, 14);

    // Left & right crimson wooden casings with gold rims, piano keys, pearl buttons, horns & eyes!
    for (const s of [-1, 1]) {
      const cx = s * (gap + 3.8);
      S.grp(() => {
        S.box(cx, 0, zc, 3.8, 6.2, bh, red, (x, y, z, nx, ny, nz) => {
          if (z > zc + bh - 1.2 || z < zc - bh + 1.2) return gold;
          // Ivory piano keys along visible lower-front face of left case (+Y)
          if (s < 0 && ny > 0.5 && x < cx + 0.6 && z < zc + 1.0 && z > zc - bh + 2.0) {
            return (Math.floor((z - zc + 10) * 0.9) & 1) ? sharp : keys;
          }
          // Pearl bass buttons on right case front/side (+X and +Y)
          if (s > 0 && (nx > 0.5 || (ny > 0.5 && x > cx + 0.8)) && z < zc + 1.8 && z > zc - bh + 2.0 && (Math.floor(z * 0.8) & 1)) {
            return keys;
          }
          return red;
        });
      });
      // Little curved devilish imp horns perched atop each red case
      S.line_(() => {
        S.chain([[cx, -0.5, zc + bh], [cx + s * 1.4, -0.8, zc + bh + 3.2], [cx + s * 2.2, -1.2, zc + bh + 5.6]], 2.1, 0.7, horn);
      });
      S.stamp([cx - s * 0.4, 6.6, zc + 3.4], EYE, eyePal, 12);
      S.stamp([cx - s * 0.6, 6.6, zc - 0.6], ["PP"], eyePal, 12);
    }

    // Floating musical notes drifting upward
    const n1 = (f % 16) / 16, n2 = ((f + 8) % 16) / 16;
    S.note([-6 - n1 * 2, -2, zc + bh + 6 + n1 * 7], hx("#ffe05e"));
    S.note([6 + n2 * 2, 0, zc + bh + 5 + n2 * 7], hx("#80e8ff"));
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return mon_accordion_mimic_imp_iso;
},
function(){
const person_bell_founder_iso = (() => {
  // 鐘鋳物師（革エプロン姿の職人・るつぼから鐘の鋳型へ溶けた青銅を注ぐ）12fps・36コマ
  const size = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 18, 36], L = [255, 240, 200];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#241624"), WHITE = hx("#fffbd4");

  let prims = [], sparks = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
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
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.1));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    dot(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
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
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function render(f) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnx, hny, hnz) : p.mat;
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    for (const [sx, sy, c] of sparks) put(sx, sy, c);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#8f7568", 0.5), clayHot = ramp("#b8784e", 0.35), hoop = ramp("#4a4e61", 0.55);
  const brass = ramp("#e8b44c", 0.35), shadowD = flat("#352838");
  const boot = ramp("#4a2e26", 0.5), pants = ramp("#383548", 0.55), shirt = ramp("#eee6d4", 0.35);
  const apron = ramp("#8f5228", 0.5), apronHi = ramp("#b56a36", 0.35), glove = ramp("#543022", 0.5);
  const skin = ramp("#f0b494", 0.32), hair = ramp("#4a2b24", 0.5), cap = ramp("#7a5846", 0.48);
  const pot = ramp("#554a56", 0.55), moltenW = flat("#fffbd4"), moltenY = flat("#ffd248"), moltenO = flat("#f07222");
  const spA = hx("#fff8bd"), spB = hx("#ffbd38"), spC = hx("#f26424");
  const eyePal = { K: hx("#241624"), W: hx("#fff7df") };
  const EYE = ["KW", "KK"];

  function build(f) {
    const sh = Math.sin((f / N) * Math.PI * 2) > 0.45 ? 0.8 : 0;
    const glow = 0.5 + 0.5 * Math.sin((f / N) * Math.PI * 4);

    // Subtle compact floor contact shadows
    S.cyl(-8.5, -1.5, -1.4, -0.8, 9.2, 9.2, shadowD);
    S.cyl(12.0, 2.0, -1.4, -0.8, 10.6, 10.6, shadowD);

    // 1. Flared clay-and-iron bell mold on right-front
    S.grp(() => {
      S.cyl(12.0, 2.0, -0.6, 19.5, 9.8, 5.4, clay, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) {
          const r = Math.hypot(x - 12.0, y - 2.0);
          if (r < 2.2) return moltenW;
          if (r < 4.0) return glow > 0.3 ? moltenY : moltenO;
          return clayHot;
        }
        if ((z > 4.2 && z < 6.0) || (z > 12.0 && z < 13.8)) return hoop;
        return z > 16.5 && glow > 0.35 ? clayHot : clay;
      });
      S.ell(12.0 - 8.2, 2.0, 5.1, 0.9, 0.9, 0.9, brass);
      S.ell(12.0 + 7.2, 2.0, 12.9, 0.9, 0.9, 0.9, brass);
    });

    // 2. Bell founder artisan standing left-back facing (+X, +Y) toward mold
    S.grp(() => {
      for (const s of [-2.8, 2.8]) {
        S.box(-8.5, -1.5 + s, 1.4, 2.8, 2.1, 2.0, boot);
        S.cyl(-8.5, -1.5 + s, 3.2, 10.2, 2.1, 2.3, pants);
      }
      // Torso cream shirt wrapped by thick saddle-brown leather apron on front & chest
      S.box(-8.5, -1.5, 17.5 - sh, 4.2, 5.8, 7.6, shirt, (x, y, z) => {
        if ((x > -7.2 || y > 1.8) && z < 23.2 && y > -5.0) return glow > 0.3 ? apronHi : apron;
        return shirt;
      });
      // Lower apron skirt hanging down in front of trousers
      S.box(-5.2, -0.5, 11.2 - sh * 0.5, 1.8, 5.4, 6.2, apron, (x, y, z) => (z > 15.8 && z < 17.2 ? boot : apron));
      // Belt brass buckle
      S.box(-3.5, -0.5, 16.2 - sh, 0.5, 1.1, 1.1, brass);
    });
    // Head + curly brown hair + rolled artisan cap + focused dark eye looking at pour
    S.line_(() => {
      S.grp(() => {
        S.ell(-8.5, -1.5, 29.8 - sh, 5.0, 4.8, 5.2, skin, (x, y, z) => (x < -10.5 && z < 31.0 ? hair : skin));
        S.ell(-8.8, -1.5, 34.4 - sh, 5.6, 5.4, 2.8, cap, (x, y, z) => (z < 33.2 ? clay : cap));
      });
    });
    S.stamp([-5.2, 2.8, 29.8 - sh], EYE, eyePal, 12);
    // Extended arms + leather gauntlets gripping pouring crucible
    S.grp(() => {
      S.chain([[-6.5, 3.6, 22.0 - sh], [1.2, 3.8, 23.5 - sh]], 2.1, 1.8, shirt);
      S.ell(2.6, 3.8, 23.8 - sh, 2.3, 2.0, 1.8, glove);
      S.chain([[-6.5, -5.8, 22.0 - sh], [2.2, -1.8, 24.5 - sh]], 2.0, 1.7, shirt);
      S.ell(3.2, -1.2, 24.6 - sh, 2.2, 2.0, 1.8, glove);
    });

    // 3. Tilted refractory crucible brimming with molten bronze + pouring stream
    S.line_(() => {
      S.cyl(6.2, 1.2, 23.2 - sh, 29.5 - sh, 3.8, 4.6, pot, (x, y, z, nx, ny, nz) => (nz > 0.5 ? moltenY : pot));
      // Continuous rippling golden molten bronze stream flowing into mold funnel!
      const ripple = Math.sin(f * Math.PI / 4) * 0.45;
      S.chain([[9.2, 1.6, 28.0 - sh], [11.0 + ripple, 1.8, 23.5], [12.0, 2.0, 19.6]], 1.4, 1.1, (f & 2) ? moltenW : moltenY);
    });

    // Warm floating ember sparks drifting upward
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 9) % N) / N;
      const sx = 11.5 + Math.sin(u * 8 + i * 2) * 3.8;
      const sy = 1.5 + Math.cos(u * 6 + i) * 2.5;
      const sz = 21.0 + u * 20.0;
      if (sz > 42) continue;
      S.dot([sx, sy, sz], u < 0.3 ? spA : u < 0.65 ? spB : spC);
    }
    if ((f % 6) < 3) S.dot([13.2, 3.6, 21.2], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return person_bell_founder_iso;
},
function(){
const animal_chevrotain_mouse_deer_iso = (() => {
  // 森の小さなマメジカ（鉛筆のように細い脚・白い斑点列・潤んだ瞳・耳ぴくり）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 55, K = 1.15;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 18, 36], L = [255, 244, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251624");

  let prims = [], stamps = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 0.85));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    },
    stamp(p, rows, pal, tol) { const s = scr(p[0], p[1], p[2]); stamps.push([s[0], s[1], s[2] + (tol || 6), rows, pal]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3]; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = 1; }
      else {
        if (sb < lo) return false;
        s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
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

  function render(f) {
    prims = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(f);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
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
    for (const s of stamps) {
      const rows = s[3], w = rows[0].length, h = rows.length;
      for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
        const ch = rows[j][k]; if (ch === ".") continue;
        const x = s[0] - (w >> 1) + k, y = s[1] - (h >> 1) + j, i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && col[i] && dep[i] <= s[2]) buf[i] = s[4][ch];
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const fur = ramp("#b4542d", 0.52), furDark = ramp("#803820", 0.52), cream = ramp("#f7efe0", 0.25);
  const hoof = flat("#241624"), pinkEar = ramp("#f2a094", 0.35), moss = ramp("#4e7c3a", 0.45), grass = ramp("#6da64c", 0.35);
  const eyePal = { K: hx("#1d1322"), W: hx("#ffffff"), B: hx("#c4e4ff") };
  const EYE = [".KKK.", "KWKK.", "KKBK.", ".KKK."];
  const BLINK = [".....", "KKKK.", "....."];

  function build(f) {
    const step = f >= 14 && f <= 30 ? Math.sin(((f - 14) / 16) * Math.PI) : 0;
    const twitch = (f === 8 || f === 9 || f === 38 || f === 39) ? 1.5 : 0;
    const blink = (f === 32 || f === 33);
    const tailWag = (f % 24) < 6 ? 1.2 : 0;
    const breath = (f % 24) >= 12 ? 0.35 : 0;

    // Compact mossy ground tuft anchor disc
    S.cyl(0, 0, -1.6, 0.2, 16.5, 15.8, moss, (x, y, z) => (z > -0.3 && Math.hypot(x, y) > 10.5 ? grass : moss));

    // 4 remarkably pencil-thin slender dark legs! (deer hock angles on rear pair)
    // Back-far, front-far, back-near, front-near (animated stepping!)
    S.chain([[9.2, -3.6, 17.5], [11.2, -3.8, 9.2], [9.8, -3.6, 0.8]], 1.4, 0.85, furDark);
    S.ell(9.6, -3.6, 0.5, 1.0, 1.0, 0.7, hoof);
    S.chain([[-6.8, -3.2, 16.5], [-6.8, -3.2, 0.8]], 1.0, 0.82, furDark);
    S.ell(-7.0, -3.2, 0.5, 1.0, 1.0, 0.7, hoof);

    // Fluffy short tail with bright white underside
    S.ell(13.8, 0, 21.0 + tailWag, 2.2, 2.0, 3.0, fur, (x, y, z) => (x > 14.2 ? cream : fur));

    // Plump arched reddish-brown torso with signature creamy white chevrotain flank spots!
    S.grp(() => {
      S.ell(2.5, 0, 19.6 + breath, 11.4, 6.2, 7.6, fur, (x, y, z) => {
        if (z < 14.8 && x < 7.5) return cream;
        // Neat horizontal rows of creamy white mouse-deer spots on flanks
        if (Math.abs(y) > 3.6 && z > 16.2 && z < 23.6 && x > -5.5 && x < 10.5) {
          const rz = Math.abs((z - 17.2) % 3.0);
          const rx = Math.abs(((x + 12) + (Math.floor((z - 16.2) / 3.0) & 1) * 1.4) % 3.4);
          if (rz < 0.95 && rx < 1.35) return cream;
        }
        return fur;
      });
      // Rounded chest shoulder with creamy white throat bib
      S.ell(-6.2, 0, 18.8 + breath, 5.2, 5.0, 5.2, fur, (x, y, z) => (x < -8.8 && z < 19.6 ? cream : fur));
      // Slender arched neck rising toward delicate head
      S.chain([[-7.8, 0, 20.5 + breath], [-10.2, 0, 24.5], [-11.8, 0, 28.0]], 3.6, 2.9, fur, (x, y, z) => (x < -10.5 && z < 26.8 ? cream : fur));
    });

    // Near hind leg (pencil-thin angled hock)
    S.chain([[8.8, 3.8, 18.2], [11.0, 4.0, 9.2], [9.8, 3.8, 0.8]], 1.8, 0.9, fur);
    S.ell(9.6, 3.8, 0.5, 1.1, 1.1, 0.7, hoof);

    // Near front leg gently lifting, bending at knee, and stepping forward!
    const lift = step * 5.2, fwd = step * 4.8;
    const knee = [-6.8 - step * 3.0, 3.6, 9.2 + step * 2.5];
    const foot = [-6.8 - fwd, 3.6, 0.8 + lift];
    S.chain([[-5.8, 3.6, 17.0], knee, foot], 1.1, 0.85, fur);
    S.ell(foot[0] - 0.3, foot[1], foot[2] - 0.2, 1.1, 1.1, 0.7, hoof);

    // Delicate dainty head + tapering snout + huge luminous eye + twitching teardrop ears
    S.line_(() => {
      S.grp(() => {
        S.ell(-13.2, 0, 28.6, 5.2, 4.2, 4.4, fur, (x, y, z) => (z < 26.2 && x < -14.0 ? cream : fur));
        S.chain([[-15.5, 0, 27.5], [-20.0, 0, 26.2]], 2.9, 1.4, fur);
        S.ell(-20.9, 0, 26.0, 1.1, 1.1, 1.0, hoof);
        // Back ear
        S.ell(-10.8, -3.2, 33.4, 1.3, 1.6, 3.4, furDark);
        // Near twitching teardrop ear with soft pink inner lining
        S.ell(-10.8 + twitch * 0.6, 3.4 + twitch * 0.4, 33.4 - twitch * 0.5, 1.4, 1.7, 3.5, fur, (x, y, z) => (y > 4.0 && z > 32.0 ? pinkEar : fur));
      });
    });
    S.stamp([-15.0, 4.4, 29.0], blink ? BLINK : EYE, eyePal, 10);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return animal_chevrotain_mouse_deer_iso;
},
function(){
const food_paris_brest_ring_iso = (() => {
  // パリブレスト（車輪型リングシュー・プラリネクリーム・焼きアーモンド・粉砂糖）12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 43, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 22], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#2d191c"), WHITE = hx("#ffffff");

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
  function add(o) { o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add({ c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 7) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0][t], c]); } }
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
  function render(f) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(f);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5, i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  const chouxBase = ramp("#b86b24", 0.52), chouxTop = ramp("#d9923d", 0.48);
  const sugar = flat("#fffdf7"), sugarSoft = flat("#efe8de");
  const cream = ramp("#d49250", 0.48), creamShine = ramp("#f7dfae", 0.25);
  const almond = ramp("#e8bd80", 0.42), spCol = hx("#ffe89e");
  const TILT = mul(Rx(-0.18), Rx(0.0));

  function build(f) {
    const sweep = (f / N) * Math.PI * 2 - Math.PI;
    S.rot(TILT, [0, 0, 0]);

    // 1. Lower golden-brown baked choux pastry ring (12 overlapping smooth ellipsoids grouped cleanly!)
    S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        S.ell(Math.cos(a) * 14.5, Math.sin(a) * 14.5, -2.0, 5.9, 5.9, 3.6, chouxBase);
      }
    });

    // 2. Lush piped wavy praline buttercream rosette ring sandwiched prominently between pastry halves
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      let dA = Math.abs(a - sweep);
      if (dA > Math.PI) dA = Math.PI * 2 - dA;
      const shine = dA < 0.75;
      S.ell(Math.cos(a) * 14.8, Math.sin(a) * 14.8, 2.8, 4.4, 4.4, 3.6, shine ? creamShine : cream);
    }

    // 3. Top domed choux pastry crown dusted delicately with powdered white sugar!
    S.grp(() => {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        S.ell(Math.cos(a) * 14.0, Math.sin(a) * 14.0, 7.6, 5.7, 5.7, 3.5, chouxTop, (x, y, z, nz) => {
          if (nz > 0.62) {
            const h = Math.abs(Math.sin(x * 1.9 + y * 2.7)) + Math.abs(Math.cos(x * 3.1 - y * 1.3));
            if (h > 1.38) return sugar;
            if (h > 1.12) return sugarSoft;
          }
          return chouxTop;
        });
      }
    });

    // 4. Toasted sliced almonds crowning the top pastry ring
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.15;
      const px0 = Math.cos(a) * 14.2, py0 = Math.sin(a) * 14.2;
      S.rot(mul(TILT, Rz(a + 0.6)), [px0, py0, 10.6]);
      S.ell(px0, py0, 10.8, 3.1, 1.6, 0.9, almond);
      S.end();
      S.rot(TILT, [0, 0, 0]);
    }

    S.tw(f, 0, [-10, -10, 12.2], spCol);
    S.tw(f, 16, [11, -8, 12.0], spCol);
    S.tw(f, 32, [2, 15, 5.2], spCol);
    S.end();
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return food_paris_brest_ring_iso;
}
]);
