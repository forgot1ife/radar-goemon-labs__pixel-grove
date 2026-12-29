window.pixelBatch("7401-iso",[
function(){
const harbor_floating_crane_iso = (() => {
  // 大きな鉄腕がそびえる起重機船 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 59, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [28, 22, 42], L = [252, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#1c1c28");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], curM = null, curT = null, gid = 0, nid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function setRot(M, pivot, move) {
    const v = move || [0, 0, 0];
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]) + v[0],
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]) + v[1],
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2]) + v[2]
    ];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function beam(a, b, r, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(l / (r * 1.1)));
    grp(() => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    });
  }
  function line3(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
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
      else { if (sb < lo) return false; s = sb; const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
      const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const sea = ramp("#2c72c4", 0.5), foam = ramp("#d8f0ff", 0.25);
  const hull = ramp("#7d8590", 0.5), deck = ramp("#565c66", 0.52), red = ramp("#db3b32", 0.48);
  const cabin = ramp("#eff4fa", 0.30), glass = ramp("#244c72", 0.55), yellow = ramp("#f0bf32", 0.42), darkMetal = ramp("#383e4a", 0.58);
  const cableC = hx("#282c36");

  function build(t) {
    const wave = t * Math.PI / 24;
    const bob = Math.sin(wave) * 1.1;
    const roll = Math.sin(wave) * 0.045;
    const pitch = Math.cos(wave) * 0.032;

    // 1) Sculpted 3D blue wave slab underneath
    box(0, 0, -0.5, 21.0, 12.6, 2.8, sea, (x, y, z, i, nz) => {
      const wv = Math.sin(x * 0.38 + wave * 2.0) * Math.cos(y * 0.35 - wave);
      if (nz > 0.5) {
        if (Math.abs(x) < 16.5 && Math.abs(y) < 9.5 && (Math.abs(x) > 14.2 || Math.abs(y) > 7.5)) return foam;
        return wv > 0.55 ? foam : sea;
      }
      return z > 1.3 + wv * 0.7 ? foam : sea;
    });

    // Apply buoyant wave bob + gentle roll/pitch to barge & crane!
    setRot(mul(Ry(pitch), Rx(roll)), [0, 0, 4.0], [0, 0, bob]);

    // 2) Flat-bottomed steel barge hull with red waterline band
    grp(() => {
      box(0, 0, 5.2, 15.8, 8.8, 3.0, hull, (x, y, z, i, nz) => {
        if (nz > 0.5) return (Math.abs(x) > 14.5 || Math.abs(y) > 7.7) ? hull : deck;
        if (z < 4.1) return red;
        // Side rubber fenders
        if (Math.abs(y) > 8.6 && Math.abs(x % 5.5) < 1.0 && z > 4.2 && z < 7.5) return darkMetal;
        return hull;
      });
    }, true);

    // 3) Rear-left white deckhouse / wheelhouse cabin (-x side)
    grp(() => {
      box(-9.4, 0, 11.4, 4.2, 5.2, 3.2, cabin, (x, y, z, i, nz) => {
        if (nz > 0.5) return deck;
        if (z > 11.8 && z < 13.5 && (Math.abs(y) < 3.6 && x > -5.5 || Math.abs(x + 9.4) < 2.8 && y > 5.0)) return glass;
        return cabin;
      });
      box(-9.4, 0, 15.1, 4.6, 5.5, 0.5, hull);
      cyl(-11.2, -2.5, 15.6, 20.6, 0.65, 0.55, darkMetal);
    }, true);

    // Counterweight winch drum box behind crane base
    box(-1.5, 0, 10.6, 3.2, 4.2, 2.4, darkMetal);

    // 4) Iconic tall red A-frame truss crane towering boldly skyward!
    const apex = [13.5, 0.0, 39.5];
    const bL = [0.5, 5.6, 8.4], bR = [0.5, -5.6, 8.4];
    grp(() => {
      beam(bL, apex, 1.35, red);
      beam(bR, apex, 1.35, red);
      // Cross lattice struts connecting the two angled red boom legs
      for (let i = 1; i <= 4; i++) {
        const u = i / 5;
        const pL = [bL[0] + (apex[0] - bL[0]) * u, bL[1] + (apex[1] - bL[1]) * u, bL[2] + (apex[2] - bL[2]) * u];
        const pR = [bR[0] + (apex[0] - bR[0]) * u, bR[1] + (apex[1] - bR[1]) * u, bR[2] + (apex[2] - bR[2]) * u];
        beam(pL, pR, 0.85, red);
        if (i < 4) {
          const u2 = (i + 1) / 5;
          const qR = [bR[0] + (apex[0] - bR[0]) * u2, bR[1] + (apex[1] - bR[1]) * u2, bR[2] + (apex[2] - bR[2]) * u2];
          beam(pL, qR, 0.65, red);
        }
      }
      // Pulley head block at apex
      box(apex[0], apex[1], apex[2] + 0.5, 2.0, 2.0, 1.8, darkMetal);
    }, true);

    // Backstay steel tension cables from deck winches to crane apex
    line3([-4.2, 3.8, 12.6], apex, cableC);
    line3([-4.2, -3.8, 12.6], apex, cableC);

    // Hanging hoist cable + bobbing yellow block + dark metal hook
    const hookDrop = Math.sin(wave * 1.0 - 0.6) * 1.8;
    const hZ = 15.5 + hookDrop;
    line3([apex[0], apex[1], apex[2] - 1.2], [apex[0], apex[1], hZ + 2.0], cableC);
    grp(() => {
      box(apex[0], apex[1], hZ + 1.2, 1.4, 1.4, 1.5, yellow);
      beam([apex[0], apex[1], hZ - 0.2], [apex[0], apex[1] + 0.5, hZ - 2.6], 0.72, darkMetal);
      beam([apex[0], apex[1] + 0.5, hZ - 2.6], [apex[0] - 1.8, apex[1] + 1.0, hZ - 1.6], 0.65, darkMetal);
    }, true);

    curM = null; curT = null;
  }

  function render(t) {
    prims = []; lines = []; curM = null; curT = null; gid = 0; nid = 0; strong = false;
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const [a, b, c] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + 4)) {
          buf[i] = c;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
        if ((col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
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
return harbor_floating_crane_iso;
},
function(){
const cobalt_lightning_lance_iso = (() => {
  // 一直線に貫く蒼銀の雷槍閃光 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 40, K = 0.98;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), D = [22, 30, 88], L = [240, 252, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.42), mix(b, L, 0.86)].map(pack);
  }
  const OUT = hx("#16204f"), WHITE = hx("#ffffff"), CYAN = hx("#9cf2ff"), SKY = hx("#3ba4ff"), COBALT = hx("#2350d8");
  const coreMat = [CYAN, CYAN, WHITE, WHITE, WHITE];
  const shellMat = ramp("#42a4ff", 0.42);

  let prims = [], arcLines = [], sparks = [];
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(c, e, mat) { prims.push({ c, e, r: Math.max(e[0], e[1], e[2]), mat, bc: c }); }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  function beam3(a, b, r0, r1, mat) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(3, Math.ceil(l / (Math.min(r0, r1) * 0.85)));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, r = r0 + (r1 - r0) * u;
      add([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], [r, r, r], mat);
    }
  }

  function hitEll(p, X0, Y0) {
    const c = p.c, e = p.e;
    const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
    const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    return D < 0 ? -1e9 : (-B + Math.sqrt(D)) / A;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.82 ? 4 : l > 0.52 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }

  function build(t) {
    // Sleek 3D diagonal axis running from back-left to front-right (within 82-85% occ!)
    const jStep = Math.floor(t / 2);
    const pts = [];
    const nSeg = 9;
    for (let i = 0; i <= nSeg; i++) {
      const u = i / nSeg;
      const bx = -14.8 + u * 30.0;
      const by = 13.0 - u * 27.0;
      const bz = -3.8 + u * 8.2;
      const zig = (i === 0 || i === nSeg) ? 0 : (((i + jStep) % 2 === 0 ? 1 : -1) * (2.0 + Math.sin(i * 2.1 + t * 0.45) * 0.8));
      const zigZ = (i === 0 || i === nSeg) ? 0 : (Math.cos(i * 1.7 + jStep * 1.4) * 1.6);
      pts.push([bx + zig * 0.3, by + zig * 0.3, bz + zigZ]);
    }

    // Thick tapered glowing cobalt-cyan bolt & blazing pure-white core
    for (let i = 0; i < nSeg; i++) {
      const u = i / nSeg;
      const rOuter = 1.6 + Math.sin(u * Math.PI) * 1.5 + (i === nSeg - 1 ? 1.2 : 0);
      beam3(pts[i], pts[i + 1], rOuter, rOuter * (i === nSeg - 1 ? 1.35 : 0.98), shellMat);
      beam3(pts[i], pts[i + 1], rOuter * 0.55, rOuter * 0.55, coreMat);
    }

    // Sleek continuous 3D electric helix ribbon arcs wrapping cleanly front & back!
    const spin = (t / N) * Math.PI * 4;
    const axLen = Math.hypot(33.5, -30.0, 9.0);
    const ax = [33.5 / axLen, -30.0 / axLen, 9.0 / axLen];
    let p1x = -ax[0] * ax[2], p1y = -ax[1] * ax[2], p1z = 1 - ax[2] * ax[2];
    const pl1 = Math.hypot(p1x, p1y, p1z); p1x /= pl1; p1y /= pl1; p1z /= pl1;
    const p2x = ax[1] * p1z - ax[2] * p1y, p2y = ax[2] * p1x - ax[0] * p1z, p2z = ax[0] * p1y - ax[1] * p1x;

    for (let k = 0; k < 2; k++) {
      const phOff = k * Math.PI;
      let prev = null;
      for (let i = 0; i <= 36; i++) {
        const u = 0.08 + (i / 36) * 0.80;
        const rad = 4.6 + Math.sin(u * Math.PI) * 3.0;
        const ang = u * Math.PI * 4.2 - spin + phOff;
        const p = [
          -14.8 + u * 30.0 + Math.cos(ang) * rad * p1x + Math.sin(ang) * rad * p2x,
          13.0 - u * 27.0 + Math.cos(ang) * rad * p1y + Math.sin(ang) * rad * p2y,
          -3.8 + u * 8.2 + Math.cos(ang) * rad * p1z + Math.sin(ang) * rad * p2z
        ];
        if (prev) arcLines.push([scr(prev[0], prev[1], prev[2]), scr(p[0], p[1], p[2]), (i % 2 === 0) ? CYAN : WHITE]);
        prev = p;
      }
    }

    // Dazzling 3D lance tip burst + crisp spark rays
    const tip = pts[nSeg];
    const burst = 3.2 + Math.sin(t * Math.PI / 3) * 0.9;
    add(tip, [burst, burst, burst], coreMat);
    const tsp = scr(tip[0], tip[1], tip[2]);
    const rayR = 6 + (t % 6 < 3 ? 2 : 0);
    for (let k = 1; k <= rayR; k++) {
      const c = k < 3 ? WHITE : k < 5 ? CYAN : SKY;
      sparks.push([tsp[0] + k, tsp[1], c]);
      sparks.push([tsp[0] - k, tsp[1], c]);
      sparks.push([tsp[0], tsp[1] - k, c]);
      sparks.push([tsp[0], tsp[1] + k, c]);
    }
    for (let k = 1; k <= 4; k++) {
      const c = k < 3 ? CYAN : COBALT;
      sparks.push([tsp[0] + k, tsp[1] - k, c]);
      sparks.push([tsp[0] + k, tsp[1] + k, c]);
      sparks.push([tsp[0] - k, tsp[1] - k, c]);
      sparks.push([tsp[0] - k, tsp[1] + k, c]);
    }
    for (let i = 0; i < 6; i++) {
      const phase = ((t * 2 + i * 9) % 24) / 24;
      sparks.push([Math.round(tsp[0] - 6 - phase * 24 + Math.sin(i * 4.1) * 4), Math.round(tsp[1] + phase * 9 + Math.cos(i * 3.7) * 7), phase < 0.45 ? WHITE : CYAN]);
    }
  }

  function render(t) {
    prims = []; arcLines = []; sparks = [];
    build(t);
    col.fill(0); dep.fill(-1e9); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const s = hitEll(p, X0, Y0);
          if (s <= -1e8) continue;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const hx0 = X0 + s - p.c[0], hy0 = Y0 + s - p.c[1], hz0 = s - p.c[2];
          const l = (hx0 * LX + hy0 * LY + hz0 * LZ) / ((Math.hypot(hx0, hy0, hz0) || 1) * LL);
          dep[i] = dv; col[i] = p.mat[shade(l)];
        }
      }
    }
    // Depth-tested sleek electric arc ribbons weaving around the 3D lance!
    for (const [a, b, c] of arcLines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
        const i = y * size + x;
        const d = a[2] + (b[2] - a[2]) * k / n;
        if (!col[i] || d > dep[i] - 0.5) { col[i] = c; dep[i] = d; }
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [x, y, c] of sparks) put(x, y, c);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cobalt_lightning_lance_iso;
},
function(){
const lantern_mountain_stairs_iso = (() => {
  // 石段に灯籠が連なる夕暮れの参道 12fps・48コマ（2:1アイソメ断面ジオラマ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const worldX = new Float32Array(len), worldY = new Float32Array(len), worldZ = new Float32Array(len);
  const OX = 40, OY = 56, K = 0.89;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [22, 16, 40], L = [225, 224, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.46)].map(pack);
  }
  const OUT = hx("#171429"), FIREFLY = hx("#ffe37d");
  const FLAME_A = hx("#ff9424"), FLAME_B = hx("#ffe278");

  let prims = [], firePts = [], gid = 0, nid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function plObj(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const earth = ramp("#42384c", 0.62), moss = ramp("#334c4e", 0.56), stone = ramp("#5f667a", 0.52), stoneDk = ramp("#3f4558", 0.58);
  const bark = ramp("#4a3335", 0.62), cedar = ramp("#244c49", 0.56), cedarHi = ramp("#366c5c", 0.44);
  const roofDk = ramp("#423352", 0.55), torii = ramp("#7a3748", 0.52);

  function addCedar(cx, cy, baseZ, h) {
    grp(() => {
      cyl(cx, cy, baseZ, baseZ + h * 0.45, 1.35, 1.05, bark);
      cyl(cx, cy, baseZ + h * 0.25, baseZ + h * 0.62, 5.2, 0.9, cedar, (x, y, z) => (z > baseZ + h * 0.45 ? cedarHi : cedar));
      cyl(cx, cy, baseZ + h * 0.46, baseZ + h * 0.84, 4.3, 0.7, cedar, (x, y, z) => (z > baseZ + h * 0.66 ? cedarHi : cedar));
      cyl(cx, cy, baseZ + h * 0.68, baseZ + h, 3.2, 0.25, cedarHi);
    }, true);
  }

  function addLantern(cx, cy, baseZ, flicker) {
    grp(() => {
      // Base pedestal + slender shaft
      box(cx, cy, baseZ + 0.9, 2.0, 2.0, 0.9, stone);
      box(cx, cy, baseZ + 2.8, 1.0, 1.0, 1.8, stoneDk);
      // Glowing firebox
      box(cx, cy, baseZ + 5.2, 1.65, 1.65, 1.15, stone, (x, y, z, i, nz) => {
        if (nz < 0.5 && Math.abs(z - (baseZ + 5.2)) < 0.75 && (Math.abs(x - cx) < 0.85 || Math.abs(y - cy) < 0.85)) {
          return flicker ? [FLAME_B, FLAME_B, FLAME_B, FLAME_B, FLAME_B] : [FLAME_A, FLAME_A, FLAME_A, FLAME_A, FLAME_A];
        }
        return stoneDk;
      });
      // Pyramid roof cap
      const rz = baseZ + 6.3;
      const roof = [
        [0, 0, -1, -rz], [0, 0, 1, rz + 2.0],
        [0.65, 0, 0.76, 0.65 * (cx + 2.8) + 0.76 * rz],
        [-0.65, 0, 0.76, 0.65 * (-cx + 2.8) + 0.76 * rz],
        [0, 0.65, 0.76, 0.65 * (cy + 2.8) + 0.76 * rz],
        [0, -0.65, 0.76, 0.65 * (-cy + 2.8) + 0.76 * rz]
      ];
      plObj(roof, [cx, cy, rz + 0.8], 3.2, stone);
    }, true);
    firePts.push([cx, cy, baseZ + 5.2, flicker]);
  }

  function build(t) {
    const fl1 = (t % 12) < 6, fl2 = ((t + 4) % 10) < 5;
    const fl3 = ((t + 2) % 8) < 4, fl4 = ((t + 5) % 12) < 7;

    // 1) Cutaway dark earth/stone dusk mountain diorama base
    box(0, 0, -2.5, 18.0, 18.0, 3.0, earth, (x, y, z, i, nz) => {
      if (nz > 0.5) return moss;
      if (z < -3.6) return stoneDk;
      if (z > -0.6) return moss;
      return ((Math.floor(x + y + 40) % 7) < 2) ? stoneDk : earth;
    });

    // Stepped rising hillside terraces from front (+y) to back (-y)
    box(0, -3.0, 2.2, 18.0, 15.0, 2.0, earth, (x, y, z, i, nz) => nz > 0.5 ? moss : earth);
    box(0, -7.2, 6.2, 18.0, 10.8, 2.4, earth, (x, y, z, i, nz) => nz > 0.5 ? moss : earth);
    box(0, -11.4, 10.8, 18.0, 6.6, 2.8, earth, (x, y, z, i, nz) => nz > 0.5 ? moss : earth);

    // 2) Climbing stone staircase down the center (x in [-4.5..4.5])
    grp(() => {
      for (let i = 0; i < 9; i++) {
        const sy = 15.0 - i * 3.1;
        const sz = 0.8 + i * 1.65;
        box(0, sy, sz * 0.5, 4.8, 1.8, sz * 0.5, stone, (x, y, z, ii, nz) => {
          if (nz > 0.5 && Math.abs(x) < 0.35 && (i % 2 === 0)) return stoneDk;
          return stone;
        });
      }
      // Small upper sanctuary paving landing
      box(0, -13.8, 14.2, 7.6, 3.8, 0.8, stone);
    });

    // Miniature twilight shrine torii / roof crest at top of steps!
    grp(() => {
      cyl(-4.4, -14.8, 14.5, 24.5, 0.85, 0.72, torii);
      cyl(4.4, -14.8, 14.5, 24.5, 0.85, 0.72, torii);
      box(0, -14.8, 23.0, 6.6, 0.9, 0.7, torii);
      box(0, -14.8, 25.0, 7.8, 1.2, 0.85, roofDk);
    }, true);

    // 3) Four glowing stone lanterns flanking the ascending stairs!
    addLantern(-7.4, 11.4, 0.5, fl1);
    addLantern(7.4, 11.4, 0.5, fl2);
    addLantern(-7.6, 0.8, 4.2, fl3);
    addLantern(7.6, 0.8, 4.2, fl4);

    // 4) Deep cedar forest cones flanking both sides of the mountain diorama
    addCedar(-13.4, 9.2, 0.5, 16.5);
    addCedar(-13.2, -2.5, 4.2, 18.5);
    addCedar(-12.6, -12.6, 13.6, 16.5);
    addCedar(13.2, -3.0, 4.2, 17.5);
    addCedar(12.8, -12.5, 13.6, 18.0);
    addCedar(13.4, 8.8, 0.5, 15.5);
  }

  // Precompute static 3D mountain diorama geometry once at init; animate lantern pools, flames & fireflies!
  const baseCol = new Uint32Array(len), baseLin = new Uint32Array(len), baseOid = new Int16Array(len);
  const baseDep = new Float32Array(len), baseHard = new Uint8Array(len), baseFlame = new Uint8Array(len);
  prims = []; firePts = []; gid = 0; nid = 0; strong = false;
  build(0);
  baseDep.fill(-1e9);
  for (const p of prims) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
    const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
    const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
    const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (baseDep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= baseDep[i]) continue;
        let r = p.mat;
        if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
        baseDep[i] = dv; baseOid[i] = p.id; baseHard[i] = p.s ? 1 : 0;
        worldX[i] = hlx; worldY[i] = hly; worldZ[i] = hlz;
        const c = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        baseCol[i] = c; baseLin[i] = r[0];
        baseFlame[i] = (c === FLAME_A || c === FLAME_B) ? 1 : 0;
      }
    }
  }
  const near = [-1, 1, -size, size];
  // Precompute active interior pixels & per-lantern glow factor for blazing-fast frame rendering
  const activeIdx = [], activeBase = [], activeGlow0 = [], activeGlow1 = [], activeGlow2 = [], activeGlow3 = [];
  const activeEdge = new Uint8Array(len);
  const fPts = firePts.slice();
  const fpLen = fPts.length;
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      let c = baseCol[i];
      if (!c) continue;
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (baseCol[j] && baseOid[j] !== baseOid[i] && baseDep[j] > baseDep[i] + (baseHard[j] ? 0.6 : 5.5)) { c = baseLin[j]; activeEdge[i] = 1; break; }
      }
      if (baseFlame[i]) {
        activeIdx.push(i); activeBase.push(c); activeGlow0.push(-1); activeGlow1.push(-1); activeGlow2.push(-1); activeGlow3.push(-1);
      } else {
        let gs = [0, 0, 0, 0];
        const wx = worldX[i], wy = worldY[i], wz = worldZ[i];
        for (let k = 0; k < fpLen && k < 4; k++) {
          const dx = wx - fPts[k][0], dy = wy - fPts[k][1], dz = wz - fPts[k][2];
          gs[k] = dx * dx + dy * dy + dz * dz;
        }
        activeIdx.push(i); activeBase.push(c);
        activeGlow0.push(gs[0]); activeGlow1.push(gs[1]); activeGlow2.push(gs[2]); activeGlow3.push(gs[3]);
      }
    }
  }
  const baseOut = new Uint32Array(len);
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (baseCol[i]) continue;
      if (baseCol[i - 1] || baseCol[i + 1] || baseCol[i - size] || baseCol[i + size]) baseOut[i] = OUT;
    }
  }

  function render(t) {
    buf.set(baseOut);
    const fl0 = (t % 12) < 6, fl1 = ((t + 4) % 10) < 5, fl2 = ((t + 2) % 8) < 4, fl3 = ((t + 5) % 12) < 7;
    const r0 = fl0 ? 92 : 62, r1 = fl1 ? 92 : 62, r2 = fl2 ? 92 : 62, r3 = fl3 ? 92 : 62;
    const nAct = activeIdx.length;
    for (let p = 0; p < nAct; p++) {
      const i = activeIdx[p];
      let c = activeBase[p];
      const d0 = activeGlow0[p];
      if (d0 < 0) {
        buf[i] = (p + Math.floor(t / 3)) % 2 === 0 ? FLAME_B : FLAME_A;
        continue;
      }
      if (!activeEdge[i]) {
        let g = 0, t0;
        if (d0 < r0) { t0 = (1 - d0 / r0) * 0.56; if (t0 > g) g = t0; }
        const d1 = activeGlow1[p]; if (d1 < r1) { t0 = (1 - d1 / r1) * 0.56; if (t0 > g) g = t0; }
        const d2 = activeGlow2[p]; if (d2 < r2) { t0 = (1 - d2 / r2) * 0.56; if (t0 > g) g = t0; }
        const d3 = activeGlow3[p]; if (d3 < r3) { t0 = (1 - d3 / r3) * 0.56; if (t0 > g) g = t0; }
        if (g > 0.08) {
          const cr = c & 255, cg = (c >> 8) & 255, cb = (c >> 16) & 255;
          const nr = Math.min(255, cr + ((255 - cr) * g * 0.88 | 0));
          const ng = Math.min(255, cg + ((172 - cg) * g * 0.74 | 0));
          const nb = Math.max(0, cb + ((60 - cb) * g * 0.55 | 0));
          c = (0xff000000 | (nb << 16) | (ng << 8) | nr) >>> 0;
        }
      }
      buf[i] = c;
    }
    for (let k = 0; k < 3; k++) {
      const fx = Math.round(28 + k * 12 + Math.sin(t * Math.PI / 24 + k * 2.1) * 4);
      const fy = Math.round(16 + (k % 2) * 8 + Math.cos(t * Math.PI / 12 + k * 1.6) * 2);
      if (((t + k * 5) % 12) < 8) put(fx, fy, FIREFLY);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lantern_mountain_stairs_iso;
},
function(){
const tatami_low_storage_box_iso = (() => {
  // 畳蓋が開く小上がり収納ベンチ 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 38], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#251b22");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], curM = null, curT = null, gid = 0, nid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function setRot(M, pivot) {
    curM = M;
    curT = [
      pivot[0] - (M[0] * pivot[0] + M[1] * pivot[1] + M[2] * pivot[2]),
      pivot[1] - (M[3] * pivot[0] + M[4] * pivot[1] + M[5] * pivot[2]),
      pivot[2] - (M[6] * pivot[0] + M[7] * pivot[1] + M[8] * pivot[2])
    ];
  }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az;
      oy = M[1] * ax + M[4] * ay + M[7] * az;
      oz = M[2] * ax + M[5] * ay + M[8] * az;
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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  const wood = ramp("#c99258", 0.50), woodDk = ramp("#9a6838", 0.55), inside = ramp("#694426", 0.62);
  const tatami = ramp("#88b454", 0.44), tatamiB = ramp("#729d44", 0.48), heri = ramp("#2d5a34", 0.52);
  const cloth = ramp("#e8e0cc", 0.25), clothR = ramp("#c65b4a", 0.45), hingeMetal = ramp("#4a4854", 0.55);

  const woodPat = (x, y, z, i, nz) => {
    if (nz > 0.5) return wood;
    if (Math.abs((z - 1.5) % 4.0) < 0.35) return woodDk;
    if (y > 10.6 && z > 8.2 && z < 10.2 && Math.abs(x) < 3.6) return inside; // recessed finger pull
    return ((Math.floor(x * 0.6 + z * 0.8 + 40) % 7) === 0) ? woodDk : wood;
  };

  const W = 18.0, D = 11.2, H = 12.6, T = 1.6;
  function buildBase() {
    grp(() => {
      box(0, 0, 1.5, W - 0.5, D - 0.5, 1.5, inside);
      box(0, -D + T * 0.5, H * 0.5, W, T * 0.5, H * 0.5, wood, woodPat);
      box(0, D - T * 0.5, H * 0.5, W, T * 0.5, H * 0.5, wood, woodPat);
      box(-W + T * 0.5, 0, H * 0.5, T * 0.5, D - T, H * 0.5, wood, woodPat);
      box(W - T * 0.5, 0, H * 0.5, T * 0.5, D - T, H * 0.5, wood, woodPat);
    }, true);
    grp(() => {
      box(-5.5, -1.0, 5.2, 6.2, 5.4, 2.2, cloth);
      box(6.2, 0.5, 4.6, 5.2, 5.0, 1.6, clothR);
    });
    grp(() => {
      box(-10.0, -D + 0.6, H, 1.6, 0.7, 0.6, hingeMetal);
      box(10.0, -D + 0.6, H, 1.6, 0.7, 0.6, hingeMetal);
    });
  }

  function buildLid(t) {
    // Offset phase so frame 0 gracefully showcases the hinged open tatami lid & hollow chest interior!
    const tt = (t + 20) % N;
    let openU = 0;
    if (tt >= 6 && tt < 18) openU = (tt - 6) / 12;
    else if (tt >= 18 && tt < 28) openU = 1;
    else if (tt >= 28 && tt < 40) openU = 1 - (tt - 28) / 12;
    const ease = openU * openU * (3 - 2 * openU);
    const angle = ease * 0.64;

    setRot(Rx(angle), [0, -D + 0.6, H]);
    grp(() => {
      box(0, 0, H + 0.8, W + 0.5, D + 0.4, 0.85, woodDk);
      box(0, 0, H + 2.3, W + 0.6, D + 0.5, 0.9, tatami, (x, y, z, i, nz) => {
        if (Math.abs(y) > D - 1.4 || Math.abs(x) > W - 1.4) return heri;
        if (nz > 0.5) return (Math.floor((y + D) * 1.4) % 2 === 0) ? tatami : tatamiB;
        return tatamiB;
      });
    }, true);
    curM = null; curT = null;
  }

  function rasterize(list) {
    for (const p of list) {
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
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  // Precompute static wooden chest base once at init!
  const bCol = new Uint32Array(len), bLin = new Uint32Array(len), bDep = new Float32Array(len);
  const bOid = new Int16Array(len), bHard = new Uint8Array(len);
  prims = []; curM = null; curT = null; gid = 0; nid = 0; strong = false;
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
  buildBase();
  rasterize(prims);
  bCol.set(col); bLin.set(lin); bDep.set(dep); bOid.set(oid); bHard.set(hard);
  const baseNid = nid;

  function render(t) {
    prims = []; curM = null; curT = null; gid = 0; nid = baseNid; strong = false;
    col.set(bCol); lin.set(bLin); dep.set(bDep); oid.set(bOid); hard.set(bHard); buf.fill(0);
    buildLid(t);
    rasterize(prims);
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tatami_low_storage_box_iso;
},
function(){
const floating_glass_buoy_net_iso = (() => {
  // 麻網に包まれた青いガラス浮き玉 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [14, 34, 62], L = [235, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#1c2432"), WHITE = hx("#ffffff"), CAUSTIC = hx("#a8f4ff"), INNER_HI = hx("#dffcff");
  const glass = ramp("#2ca2dc", 0.50), glassDeep = ramp("#1974ab", 0.54);
  const rope = ramp("#b88a50", 0.50), ropeDk = ramp("#7d5428", 0.62);

  let prims = [], gid = 0, nid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e;
    const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
    const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / e[0], ny = (y + hs * ey) / e[1], nz = (z + hs * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  function build(t) {
    const bob = Math.sin(t * Math.PI / 24) * 1.1;
    const cz = 2.8 + bob;
    const R = 19.6;
    const hiShift = Math.sin(t * Math.PI / 24) * 0.28;

    // 1) Seamless 3D blown-glass buoy wrapped in continuous spherical diamond hemp net!
    const buoyPat = (x, y, z) => {
      const dx = x, dy = y, dz = z - cz;
      const lon = Math.atan2(dy, dx);
      const lat = Math.asin(Math.max(-1, Math.min(1, dz / R)));

      // Crisp unbroken hemp rope diamond net wrapped mathematically onto the 3D sphere!
      const sA = Math.abs(Math.sin(lon * 3.0 + lat * 2.2));
      const sB = Math.abs(Math.sin(lon * 3.0 - lat * 2.2));
      const isCrown = lat > 1.12 && lat < 1.24;
      const isBottom = lat < -1.16;
      const isRope = sA < 0.14 || sB < 0.14 || isCrown || isBottom;
      if (isRope) {
        if (sA < 0.14 && sB < 0.14) return ropeDk; // knotted intersections!
        const twist = Math.sin((lon + lat) * 26.0) > 0.25;
        return twist ? rope : ropeDk;
      }

      // Blown glass translucent caustic & shifting inner crescent highlights!
      if (lat < -0.58) return [CAUSTIC, CAUSTIC, CAUSTIC, WHITE, WHITE];
      const cA = Math.hypot(dx + 6.5 - hiShift * 11, dy - 7.8, dz - 5.5 + hiShift * 4);
      if (cA < 4.5) return [WHITE, WHITE, WHITE, WHITE, WHITE];
      if (cA < 6.8) return [INNER_HI, INNER_HI, INNER_HI, WHITE, WHITE];
      const cB = Math.hypot(dx - 8.2 + hiShift * 7, dy + 4.5, dz + 7.2);
      if (cB < 3.2) return [CAUSTIC, CAUSTIC, CAUSTIC, INNER_HI, INNER_HI];
      const d = (dx + dy + dz) / R;
      return d > 0.68 ? glass : glassDeep;
    };
    ell(0, 0, cz, R, R, R, glass, buoyPat);

    // 2) Smooth braided collar rope & hanging top loop at crown
    grp(() => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ell(Math.cos(a) * 6.8, Math.sin(a) * 6.8, cz + R - 1.2, 1.35, 1.35, 1.25, rope);
      }
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI;
        ell(Math.cos(a) * 4.2, -Math.cos(a) * 2.0, cz + R + 1.0 + Math.sin(a) * 7.2, 1.3, 1.3, 1.3, rope);
      }
    }, true);
  }

  function render(t) {
    prims = []; gid = 0; nid = 0; strong = false;
    build(t);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 4.0)) { c = lin[j]; break; }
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
return floating_glass_buoy_net_iso;
},
function(){
const paisley_silk_neckerchief_iso = (() => {
  // 三角に結んだ赤いペイズリー首巻き 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 40, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [42, 10, 26], L = [255, 224, 228];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#280d1a"), WHITE = hx("#fff4f2"), CREAM = hx("#f4d4d8");
  const silk = ramp("#b42038", 0.52), silkHi = ramp("#d4364e", 0.42), trim = ramp("#fff0ee", 0.20);

  let prims = [];
  function add(c, e, mat, id) { prims.push({ c, e, r: Math.max(e[0], e[1], e[2]), mat, id, bc: c }); }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }

  function paisleyAt(u, v) {
    const edgeDist = (1 - v) - Math.abs(u);
    if (edgeDist > 0.08 && edgeDist < 0.15) return trim;
    const dots = [[0, 0.28, 0.14], [-0.30, 0.22, 0.095], [0.30, 0.22, 0.095], [0, 0.57, 0.115]];
    for (const [du, dv, dr] of dots) {
      const x = u - du, y = v - dv;
      const d = Math.hypot(x * 1.15, y * 0.85 - x * 0.35);
      if (d < dr && d > dr * 0.52) return trim;
      if (d < dr * 0.26) return [CREAM, CREAM, WHITE, WHITE, WHITE];
    }
    return silk;
  }

  function render(t) {
    prims = [];
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const wave = t * Math.PI / 24;

    // 1) Rich solid deep-crimson rolled 3D silk collar ring
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const cx = Math.cos(a) * 12.2;
      const cy = Math.sin(a) * 10.6;
      const cz = 15.2 - Math.sin(a) * 4.2 + Math.cos(a) * 1.5;
      add([cx, cy, cz], [2.7, 2.7, 2.9], silk, 1);
    }

    // 2) Tucked rear silk tail tips flanking knot
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const u = k / 4;
        add([side * (4.0 + u * 5.2), 7.8 - u * 1.8, 9.2 - u * 2.5], [2.1 - u * 0.9, 1.8, 1.3], silk, 2);
      }
    }

    // 3) Sculpted plump front center silk knot
    add([1.5, 9.2, 10.8], [4.7, 3.8, 3.9], silkHi, 3);

    // 4) Dense pinhole-free billowing 3D triangular silk cloth sheet!
    const rows = 28;
    for (let ri = 0; ri < rows; ri++) {
      const v = ri / (rows - 1);
      const halfW = (1 - v) * 18.2 + 0.8;
      const cols = Math.max(2, Math.round(halfW * 1.65));
      const flapZ = 9.0 - v * 28.0;
      const billow = Math.sin(v * 3.8 - wave * 2.0) * (1.8 + v * 4.0);
      const driftX = Math.sin(v * 2.6 - wave * 2.0) * v * 3.4;
      const driftY = Math.cos(v * 2.4 - wave * 2.0) * v * 1.6;
      for (let ci = 0; ci < cols; ci++) {
        const u = (ci / (cols - 1)) * 2 - 1;
        const px0 = u * halfW * 0.72 + driftX;
        const py0 = 9.5 + v * 4.5 + u * halfW * 0.72 * -0.55 + billow * 0.65 + driftY;
        const pz0 = flapZ + Math.sin(u * Math.PI * 1.5 + wave) * (1.3 * (1 - v));
        const mat = paisleyAt(u, v);
        const sx = OX + K * (px0 - py0);
        const sy = OY + K * ((px0 + py0) * 0.5 - pz0);
        const dv = px0 + py0 + pz0;
        const slopeU = Math.cos(u * Math.PI * 1.5 + wave) * 0.45;
        const slopeV = Math.cos(v * 3.8 - wave * 2.0) * 0.55;
        const nx = -0.35 + slopeU * 0.6, ny = 0.78 + slopeV * 0.5, nz = 0.42 - slopeV * 0.4;
        const cShade = mat[shade((nx * LX + ny * LY + nz * LZ) / ((Math.hypot(nx, ny, nz) || 1) * LL))];
        const ix = Math.round(sx), iy = Math.round(sy);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const x = ix + dx, y = iy + dy;
            if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
            const i = y * size + x;
            if (dv <= dep[i]) continue;
            dep[i] = dv; oid[i] = 4; col[i] = cShade; lin[i] = mat[0];
          }
        }
      }
    }

    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          const c = p.c, e = p.e;
          const lx = (X0 - c[0]) / e[0], ly = (Y0 - c[1]) / e[1], lz = -c[2] / e[2];
          const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
          const A = ex * ex + ey * ey + ez * ez, B = lx * ex + ly * ey + lz * ez, C = lx * lx + ly * ly + lz * lz - 1;
          const D = B * B - A * C;
          if (D < 0) continue;
          const s = (-B + Math.sqrt(D)) / A;
          const dv = X0 + Y0 + 3 * s;
          if (dv <= dep[i]) continue;
          const nx = (lx + s * ex) / e[0], ny = (ly + s * ey) / e[1], nz = (lz + s * ez) / e[2], nl = Math.hypot(nx, ny, nz) || 1;
          dep[i] = dv; oid[i] = p.id;
          col[i] = p.mat[shade((nx * LX + ny * LY + nz * LZ) / (nl * LL))];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.8) { c = lin[j]; break; }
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
return paisley_silk_neckerchief_iso;
},
function(){
const geological_fault_block_iso = (() => {
  // 断層がずれる地殻模型ブロック 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 22, 34], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.48)].map(pack);
  }
  const OUT = hx("#231920");

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function plObj(planes, c, r, mat, pat, id) { prims.push({ pl: planes.flat(), c, r, mat, pat, id }); }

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
    hs = hi;
    const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
    hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const grass = ramp("#56963e", 0.48), grassDk = ramp("#3c7432", 0.54);
  const soil = ramp("#7d5432", 0.52), ochre = ramp("#d9a954", 0.45), orange = ramp("#e07c38", 0.48);
  const sand = ramp("#ecc87e", 0.40), clay = ramp("#b45032", 0.54), rock = ramp("#5a3b30", 0.58);
  const faultFace = ramp("#4a3a3e", 0.56);

  function strataPat(shiftZ) {
    return (x, y, z, nx, ny, nz) => {
      const lz = z - shiftZ;
      if (nz > 0.5) {
        // Lush green grassy surface with crisp soil stripes
        const g = (Math.floor(x * 1.1 + 40) + Math.floor(y * 1.1 + 40)) % 3;
        return g === 0 ? grassDk : grass;
      }
      // Inclined fault plane interior shows scraped darker striation!
      if (nx > 0.4 && nz < -0.2 || nx < -0.4 && nz > 0.2) {
        return (Math.floor(lz * 1.3 + 20) % 2 === 0) ? faultFace : rock;
      }
      if (lz > 19.2) return grass;
      if (lz > 17.6) return soil;
      if (lz > 13.6) return ((Math.floor(x * 1.3 + y * 1.3 + 40) % 7 === 0) ? sand : ochre);
      if (lz > 9.6) return orange;
      if (lz > 6.8) return sand;
      if (lz > 3.6) return clay;
      return ((Math.floor(x + y + 40) % 5 === 0) ? clay : rock);
    };
  }

  function build(t) {
    // Offset phase so frame 0 clearly showcases the dramatic shifted geological strata along the fault!
    const tt = (t + 14) % N;
    let slipU = 0;
    if (tt >= 6 && tt < 16) slipU = (tt - 6) / 10;
    else if (tt >= 16 && tt < 28) slipU = 1;
    else if (tt >= 28 && tt < 38) slipU = 1 - (tt - 28) / 10;
    const ease = slipU * slipU * (3 - 2 * slipU);
    const slip = ease * 7.2;

    // Inclined fault plane equation passing through (0, 0, 10.5): 0.85*x - 0.52*(z - 10.5) = 0
    const nx = 0.85, nz = -0.52;
    const d0 = nx * 0 + nz * 10.5; // -5.46
    const X = 17.5, Y = 12.2, H = 20.5;

    // Left / lower footwall block (remains steady)
    const pLeft = [
      [1, 0, 0, X], [-1, 0, 0, X],
      [0, 1, 0, Y], [0, -1, 0, Y],
      [0, 0, 1, H], [0, 0, -1, 0],
      [nx, 0, nz, d0 - 0.15] // cut face facing right/down (+x, -z)
    ];
    plObj(pLeft, [-7.5, 0, 10.0], 22.0, rock, strataPat(0), 1);

    // Right / upper hanging-wall block (slides cleanly up & left along inclined fault!)
    const sx = -0.52 * slip; // slide UP-left along the exact plane!
    const sz = 0.85 * slip;
    // Wait: check dot([sx, 0, sz], [nx, 0, nz]) = (-0.52)(0.85) + (0.85)(-0.52)? Wait: should be 0!
    // Tangent vector to plane (nx, 0, nz) is (nz, 0, -nx) = (-0.52, 0, -0.85), reversed is (0.52, 0, 0.85)!
    const tx = 0.52 * slip;
    const tz = 0.85 * slip;
    const pRight = [
      [1, 0, 0, X + tx], [-1, 0, 0, X - tx],
      [0, 1, 0, Y], [0, -1, 0, Y],
      [0, 0, 1, H + tz], [0, 0, -1, -tz],
      [-nx, 0, -nz, -(d0 + 0.15)] // plane invariant under (tx, 0, tz)!
    ];
    plObj(pRight, [7.5 + tx, 0, 10.5 + tz], 22.0, rock, strataPat(tz), 2);

    // Subtle crisp dust spark dots popping off the fresh fault edge while sliding!
    if (slipU > 0.15 && slipU < 0.92 && (t % 2 === 0)) {
      const sp = scr(tx * 0.5, 11.8, 12.0 + tz * 0.5);
      sparks.push([sp[0], sp[1], hx("#fff2be")]);
      sparks.push([sp[0] - 2, sp[1] + 2, hx("#e8c87e")]);
    }
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
          dep[i] = dv; oid[i] = p.id;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 0.4) { c = OUT; break; }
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
    for (const [x, y, c] of sparks) put(x, y, c);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return geological_fault_block_iso;
},
function(){
const festival_yo_yo_hook_iso = (() => {
  // こよりで釣る水風船釣り遊び 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [38, 22, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.30), mix(b, L, 0.65)].map(pack);
  }
  const OUT = hx("#201c2d"), WHITE = hx("#ffffff"), STRING_C = hx("#7e6150");

  let prims = [], lines = [], gid = 0, nid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function line3(a, b, c) { lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]); }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

  const water = ramp("#2b8be0", 0.45), ripple = ramp("#94dcff", 0.25), foam = ramp("#e8f8ff", 0.18);
  const yoyoY = ramp("#f6c832", 0.44), yoyoR = ramp("#e24a3b", 0.45), yoyoW = ramp("#faf6f2", 0.22);
  const band = ramp("#ec7aa0", 0.42), hookM = ramp("#d8a09c", 0.35), paper = ramp("#efe8da", 0.28);

  function build(t) {
    // Timing: hook descends -> hooks rubber loop -> gently lifts yo-yo off water -> lowers back!
    let lift = 0, hookExtra = 0;
    if (t < 10) {
      const u = t / 10;
      hookExtra = (1 - u) * 7.5;
    } else if (t < 24) {
      const u = (t - 10) / 14;
      lift = u * u * (3 - 2 * u) * 8.5;
    } else if (t < 32) {
      lift = 8.5;
    } else if (t < 42) {
      const u = 1 - (t - 32) / 10;
      lift = u * u * (3 - 2 * u) * 8.5;
    } else {
      const u = (t - 42) / 6;
      hookExtra = u * 7.5;
    }
    const bob = lift > 0.2 ? 0 : Math.sin(t * Math.PI / 12) * 0.7;
    const zBall = 9.0 + lift + bob;
    const ripRad = 9.5 + ((t * 0.6) % 9.5);

    // 1) Round blue festival water ripple disc underneath
    cyl(0, 0, -1.2, 0.8, 19.6, 19.2, water, (x, y, z) => {
      const r = Math.hypot(x, y);
      if (z < 0.1) return water;
      if (r > 18.2) return ripple;
      if (Math.abs(r - ripRad) < 1.1 || Math.abs(r - ((ripRad + 6) % 14 + 4)) < 0.9) return foam;
      if (Math.abs(r - 11.2) < 1.2 && lift > 0.5) return ripple;
      return water;
    });

    // 2) Glossy plump yellow festival water balloon with swirling red/white stripes!
    ell(0, 0, zBall, 9.2, 9.2, 8.6, yoyoY, (x, y, z) => {
      const dz = z - zBall;
      // Glossy specular spot
      const sp = Math.hypot(x + 3.2, y - 4.0, dz - 3.6);
      if (sp < 2.2) return [WHITE, WHITE, WHITE, WHITE, WHITE];
      // Swirled festival diagonal ribbon stripe pattern
      const ang = Math.atan2(y, x);
      const wv = Math.sin(ang * 3.0 + dz * 0.22);
      if (Math.abs(dz + wv * 1.4) < 1.35) return yoyoW;
      if (Math.abs(dz - 2.3 + wv * 1.2) < 1.1) return yoyoR;
      return yoyoY;
    });

    // Pinched balloon knot + pink rubber band loop rising from top
    grp(() => {
      ell(0, 0, zBall + 8.6, 1.8, 1.8, 1.2, yoyoR);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rx = Math.cos(a) * 2.8;
        const ry = Math.cos(a) * 1.2;
        const rz = zBall + 12.6 + Math.sin(a) * 3.3;
        ell(rx, ry, rz, 0.8, 0.8, 0.8, band);
      }
    }, true);

    // 3) Paper koyori twisted string + small bent wire hook dipping through the rubber loop!
    const hZ = zBall + 15.0 + hookExtra;
    const hTopZ = Math.min(39.0, hZ + 11.0);
    line3([0, 0, hZ + 1.8], [0.8, -0.6, hTopZ - 1.0], STRING_C);
    line3([0.8, -0.6, hTopZ - 1.0], [0.0, 0.0, hTopZ], STRING_C);
    grp(() => {
      ell(0.0, 0.0, hTopZ + 1.4, 2.2, 1.3, 1.6, paper);
      ell(0, 0, hZ + 0.6, 0.9, 0.9, 1.4, hookM);
      ell(0.9, -0.5, hZ - 0.8, 1.0, 0.9, 0.9, hookM);
      ell(0.0, 0.2, hZ - 1.4, 1.0, 0.9, 0.85, hookM);
      ell(-1.0, 0.6, hZ - 0.7, 0.85, 0.85, 0.9, hookM);
    }, true);
  }

  function render(t) {
    prims = []; lines = []; gid = 0; nid = 0; strong = false;
    build(t);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const [a, b, c] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        const i = y * size + x;
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + 4)) {
          buf[i] = c;
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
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
return festival_yo_yo_hook_iso;
},
function(){
const hand_stop_palm_iso = (() => {
  // しっかり止めるパーの制止手 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 1.00;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [66, 28, 34], L = [255, 240, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#2d181a"), EMPH = hx("#f8c84a"), EMPH_HI = hx("#fff4a8");

  // Rotate palm plane to face viewer cleanly at 3/4 isometric angle (local +y faces camera-front!)
  const yaw = -Math.PI * 0.16; // gentle isometric turn
  const R = [Math.cos(yaw), -Math.sin(yaw), 0, Math.sin(yaw), Math.cos(yaw), 0, 0, 0, 1];

  let prims = [], lines = [], gid = 0, nid = 0, strong = false;
  let pushScale = 1;
  function world(x, y, z) {
    return [
      (R[0] * x + R[1] * y) * pushScale,
      (R[3] * x + R[4] * y) * pushScale,
      z * pushScale
    ];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    const w = world(cx, cy, cz);
    prims.push({ k: 2, M: R, t: [0, 0, 0], c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong, bc: w });
  }
  function finger(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j <= 4; j++) {
          const u = j / 4;
          const r = r0 + (r1 - r0) * ((i + u) / (pts.length - 1));
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r * 0.85, r, mat);
        }
      }
    }, true);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const sInv = 1 / pushScale;
    const ax = X0 * sInv, ay = Y0 * sInv, az = 0;
    const ox = R[0] * ax + R[3] * ay, oy = R[1] * ax + R[4] * ay, oz = az;
    const dx = (R[0] + R[3]) * sInv, dy = (R[1] + R[4]) * sInv, dz = sInv;
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
    const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / e[0], ny = (y + hs * ey) / e[1], nz = (z + hs * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.56, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.36 ? 1 : 0; }

  const skin = ramp("#f4c298", 0.44), crease = ramp("#bf7a58", 0.52), palmPad = ramp("#f8cfac", 0.36);

  function build(t) {
    // Punchy forceful push-forward stop pulse every 12 frames (offset so frame 0 shows crisp stop lines!)
    const ph = (t + 2) % 12;
    pushScale = ph === 1 ? 1.10 : ph === 2 ? 1.07 : ph === 3 ? 1.03 : ph === 4 ? 1.00 : 0.98 + Math.sin(t * Math.PI / 6) * 0.015;

    // 1) Wrist base cuff
    grp(() => {
      ell(0.5, -1.0, -14.2, 6.2, 3.8, 5.5, skin);
    }, true);

    // 2) Broad sculpted 3D palm facing camera with fleshy thumb pad & crease lines
    grp(() => {
      ell(0.0, 0.0, -2.0, 10.6, 4.4, 11.4, skin, (x, y, z) => {
        if (y > 2.2) {
          // Heart line & life line creases across palm!
          if (Math.abs(z - 4.2 + x * 0.18) < 0.7 && x > -6.0 && x < 7.0) return crease;
          if (Math.abs(Math.hypot(x + 6.5, z + 3.0) - 8.2) < 0.65 && x < 1.5 && z < 4.5) return crease;
        }
        return skin;
      });
      // Soft fleshy thumb mound (thenar eminence) & pinky mound
      ell(-6.2, 2.0, -5.2, 4.4, 2.8, 5.0, palmPad);
      ell(6.2, 1.4, -3.5, 3.6, 2.4, 6.0, palmPad);
    }, true);

    // 3) Five distinct rounded 3D fingers clearly separated by shadow gaps!
    // Thumb angled left-outward
    finger([[-8.4, 1.4, -4.5], [-13.5, 2.4, 0.8], [-16.0, 3.2, 5.6]], 3.1, 2.3, skin);
    // Index finger
    finger([[-7.2, 0.6, 8.2], [-8.0, 1.0, 15.2], [-8.2, 1.4, 20.6]], 2.55, 2.0, skin);
    // Middle finger (tallest!)
    finger([[-2.0, 0.2, 9.2], [-2.2, 0.5, 17.5], [-2.2, 0.9, 23.6]], 2.65, 2.05, skin);
    // Ring finger
    finger([[3.4, -0.2, 8.6], [3.8, 0.1, 16.0], [4.0, 0.4, 21.4]], 2.5, 1.95, skin);
    // Pinky finger (shortest!)
    finger([[8.4, -0.6, 6.8], [9.4, -0.3, 12.2], [9.8, 0.0, 16.4]], 2.15, 1.7, skin);

    // Crisp radial stop-emphasis lines popping around fingertips during the push!
    if (ph >= 1 && ph <= 7) {
      const ex = (ph - 1) * 0.5;
      const rays = [
        [[-18, 2, 11 + ex], [-22, 2, 13 + ex]],
        [[-12, 1, 23 + ex], [-14, 1, 26 + ex]],
        [[4, 0, 26 + ex], [5, 0, 29 + ex]],
        [[14, -1, 18 + ex], [18, -1, 20 + ex]],
        [[14, -1, 5 + ex], [18, -1, 5 + ex]]
      ];
      const c = ph < 4 ? EMPH_HI : EMPH;
      for (const [a, b] of rays) {
        lines.push([scr(a[0], a[1], a[2]), scr(b[0], b[1], b[2]), c]);
      }
    }
  }

  function render(t) {
    prims = []; lines = []; gid = 0; nid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * pushScale * 1.45 + 1, ry = K * p.r * pushScale * 1.25 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * pushScale * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const nx = R[0] * hnx + R[1] * hny;
          const ny = R[3] * hnx + R[4] * hny;
          const nz = hnz;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 4.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (const [a, b, c] of lines) {
      const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c;
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (buf[i]) continue;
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
return hand_stop_palm_iso;
},
function(){
const wooden_temple_blocks_iso = (() => {
  // 五音が並ぶ木製のテンプルブロック 12fps・40コマ（2:1アイソメ立体）
  const size = 80, N = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [40, 18, 34], L = [255, 246, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.60)].map(pack);
  }
  const OUT = hx("#231820"), WHITE = hx("#ffffff");
  const NOTE_COLS = [hx("#ffe45e"), hx("#7ef29a"), hx("#74d8ff"), hx("#ff94b8"), hx("#ffd166")];

  let prims = [], sparks = [], gid = 0, nid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]); hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) { if (q[3] < lo) return false; s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { if (sb < lo) return false; s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const metal = ramp("#4a505e", 0.55), brass = ramp("#dfb044", 0.45);
  const redLac = ramp("#d93228", 0.48), slotDk = ramp("#3b1214", 0.70);
  const malletWood = ramp("#c6925a", 0.45), malletHead = ramp("#d84c38", 0.46);

  function build(t) {
    // 1) Sturdy dark-metal 3D percussion stand oriented cleanly along x-axis!
    grp(() => {
      for (const sx of [-21.5, 21.5]) {
        box(sx, 0, 1.0, 1.5, 7.6, 1.0, metal);
        box(sx, 0, 6.2, 1.3, 1.3, 5.2, metal);
      }
      box(0, 0, 8.8, 23.0, 1.2, 1.1, metal);
      box(-21.5, 0, 8.8, 1.8, 1.8, 1.8, brass);
      box(21.5, 0, 8.8, 1.8, 1.8, 1.8, brass);
      box(0, -1.6, 2.5, 21.0, 0.85, 0.75, metal);
    }, true);

    // Cute wooden mallet resting horizontally across lower base
    grp(() => {
      box(1.5, 2.8, 1.3, 8.2, 0.75, 0.75, malletWood);
      ell(10.2, 2.8, 1.6, 2.0, 1.9, 1.7, malletHead);
    }, true);

    // 2) Five well-spaced graduated glossy red lacquered temple blocks bouncing sequentially!
    const defs = [
      [-17.2, 4.6, 4.2, 4.0],
      [-8.4, 4.1, 3.8, 3.6],
      [0.0, 3.7, 3.4, 3.3],
      [8.0, 3.3, 3.0, 3.0],
      [15.4, 2.9, 2.7, 2.7]
    ];
    for (let i = 0; i < 5; i++) {
      const [bx, rx, ry, rz] = defs[i];
      const localT = (t + 10 - i * 8 + N) % N;
      const bounce = localT < 7 ? Math.sin(localT / 7 * Math.PI) * 3.4 : 0;
      const bz = 14.8 + bounce;
      cyl(bx, 0, 9.6, bz - rz * 0.65, 0.9, 0.75, brass);
      grp(() => {
        ell(bx, 0, bz, rx, ry, rz, redLac, (x, y, z) => {
          const dz = z - bz;
          // Bold dark acoustic slit mouth curving clearly along front face (+y)
          if (y > 0.3 && Math.abs(dz + 0.2) < 0.92 && Math.abs(x - bx) < rx * 0.78) return slotDk;
          if (Math.hypot(x - bx + rx * 0.35, y - ry * 0.38, dz - rz * 0.42) < 1.35) {
            return [WHITE, WHITE, WHITE, WHITE, WHITE];
          }
          return redLac;
        });
      }, true);

      // Joyful jumping colorful sound-note particle above the struck block!
      if (localT < 8) {
        const sp = scr(bx, 0, bz + rz + 2.8 + localT * 1.1);
        const c = NOTE_COLS[i];
        sparks.push([sp[0], sp[1], localT < 3 ? WHITE : c]);
        sparks.push([sp[0] + 1, sp[1], c]);
        sparks.push([sp[0] + 1, sp[1] - 1, c]);
        if (localT < 4) {
          sparks.push([sp[0] - 2, sp[1] + 1, WHITE]);
          sparks.push([sp[0] + 3, sp[1] + 1, WHITE]);
        }
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; gid = 0; nid = 0; strong = false;
    build(t);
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
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 4.5)) { c = lin[j]; break; }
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
    for (const [x, y, c] of sparks) put(x, y, c);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_temple_blocks_iso;
}
]);
