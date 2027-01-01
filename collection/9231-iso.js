window.pixelBatch("9231-iso",[
function(){
const bld_lighthouse_red_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 56, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [38, 22, 50], L = [255, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#221628"), WHITE = hx("#ffffff");
  const M_RED = ramp("#dc3a38", 0.54), M_WHITE = ramp("#e8f0fa", 0.36);
  const M_IRON = ramp("#3c4664", 0.52), M_ROCK = ramp("#76748c", 0.54);
  const M_GRASS = ramp("#4a9e52", 0.46), M_WOOD = ramp("#6d3f22", 0.52);
  const SW0 = hx("#1e589e"), SW1 = hx("#3688d8"), SW2 = hx("#70c4ff"), SW3 = hx("#d4f4ff");
  const LM1 = hx("#ffbc2c"), LM2 = hx("#ffe46a"), LM3 = hx("#fff9c8");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const LL = Math.hypot(-0.28, 0.52, 0.80);
  const LX = -0.28 / LL, LY = 0.52 / LL, LZ = 0.80 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_IRON[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Rocky coastal headland island
    ell(0, 0, -1.0, 18.0, 17.5, 9.0, M_ROCK, (x, y, z, nx, ny, nz) => {
      if (z < -2.2) return null;
      if (nz > 0.65 && Math.hypot(x, y) < 13.5) return M_GRASS;
      return ((Math.floor(x * 0.7 + y * 0.9 + z * 0.5 + 40) % 3) === 0) ? ramp("#646278", 0.52) : M_ROCK;
    });
    // Tapered cylindrical red & white striped lighthouse tower!
    grp(() => {
      cyl(0, 0, 5.2, 34.0, 10.6, 6.8, M_WHITE, (x, y, z) => {
        const ang = Math.atan2(y, x);
        // Tiny front door facing left-front (+y)
        if (ang > 1.25 && ang < 1.88 && z < 11.8) return (z > 9.4 && z < 10.2 && Math.abs(ang - 1.56) < 0.1) ? LM2 : M_WOOD;
        // Tiny porthole windows
        if (Math.abs(ang - 1.56) < 0.2 && (Math.abs(z - 19.2) < 1.2 || Math.abs(z - 26.8) < 1.2)) return LM2;
        const isRed = (z >= 12.2 && z < 19.0) || (z >= 26.2 && z < 34.0);
        return isRed ? M_RED : M_WHITE;
      });
    }, true);

    // Dark iron gallery balcony deck + railing ring
    grp(() => {
      cyl(0, 0, 33.4, 35.6, 9.6, 10.2, M_IRON);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        cyl(Math.cos(a) * 9.0, Math.sin(a) * 9.0, 35.4, 38.6, 0.55, 0.55, M_IRON);
      }
    }, true);

    // Glass lantern room glowing warmly inside vertical iron mullions
    cyl(0, 0, 35.6, 43.2, 6.2, 6.2, M_WHITE, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(((a + Math.PI) % (Math.PI / 3)) - Math.PI / 6) > 0.44) return M_IRON;
      return (z > 37.8 && z < 41.2) ? WHITE : LM2;
    });

    // Red dome cupola roof & brass lightning spire
    grp(() => {
      ell(0, 0, 42.6, 7.2, 7.2, 6.4, M_RED, (x, y, z) => z < 42.4 ? null : M_RED);
      cyl(0, 0, 48.2, 52.0, 0.9, 0.4, M_IRON);
      ell(0, 0, 52.2, 1.1, 1.1, 1.1, M_WHITE, () => LM2);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function drawBeam(ang, reach) {
    const dx3 = Math.cos(ang), dy3 = Math.sin(ang);
    const sx3 = -dy3, sy3 = dx3;
    const z0 = 39.4;
    for (let d = 6; d <= reach; d++) {
      const t = d / reach;
      const spread = 2.6 + t * 6.5;
      for (let w = -Math.ceil(spread); w <= Math.ceil(spread); w++) {
        for (let dz = -2; dz <= 2; dz++) {
          const x3 = dx3 * d + sx3 * w * 0.65;
          const y3 = dy3 * d + sy3 * w * 0.65;
          const z3 = z0 + dz - t * 1.4;
          const [sx0, sy0, dv] = iso(x3, y3, z3);
          const sx = Math.round(sx0), sy = Math.round(sy0);
          if (sx < 2 || sy < 2 || sx > N - 3 || sy > N - 3) continue;
          const edge = 1 - Math.abs(w) / spread;
          if (edge < 0.08) continue;
          let c;
          if (edge > 0.62 && t < 0.7) c = LM3;
          else if (edge > 0.34 && t < 0.88) c = LM2;
          else if (t < 0.92 && BAYER[(sy & 3) * 4 + (sx & 3)] < 10) c = LM1;
          else continue;
          const i = sy * N + sx;
          if (!col[i] || dv > dep[i] - 0.5) {
            if (!col[i] || t < 0.55) {
              col[i] = c; dep[i] = dv; oid[i] = 95;
            }
          }
        }
      }
    }
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const rot = p * Math.PI * 2;

    // Animated isometric ocean wave ring lapping around the rocky headland
    for (let y = 44; y < N - 2; y++) {
      for (let x = 6; x < N - 6; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Plane z = -2.2
        const s = -2.2, x3 = X0 + s, y3 = Y0 + s;
        const r = Math.hypot(x3, y3);
        const w = Math.sin(Math.atan2(y3, x3) * 5 - rot * 2) * 0.8;
        if (r > 23.0 + w || r < 14.5) continue;
        const i = y * N + x, dv = x3 + y3 - 2.2;
        if (dv <= dep[i]) continue;
        let c;
        if (r < 17.6 + Math.sin(rot * 2 + r) * 0.6) c = SW3;
        else if (r < 19.6) c = SW2;
        else if (r < 21.6) c = SW1;
        else c = SW0;
        col[i] = c; dep[i] = dv; oid[i] = 30; lin[i] = SW0;
      }
    }

    // Twin opposite rotating golden lighthouse beams sweeping 360 degrees
    drawBeam(rot, 24);
    drawBeam(rot + Math.PI, 24);

    // Gallery rail ring top highlight dot line
    const [bx0, by0] = iso(0, 0, 38.6);
    for (let a = 0; a < Math.PI * 2; a += 0.2) {
      const [rx, ry, dv] = iso(Math.cos(a) * 9.0, Math.sin(a) * 9.0, 38.6);
      const xi = Math.round(rx), yi = Math.round(ry);
      if (xi >= 2 && yi >= 2 && xi < N - 2 && yi < N - 2 && dv > dep[yi * N + xi] - 1.5) {
        col[yi * N + xi] = M_IRON[3];
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 95) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 95 && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 95) || (nR && nR !== 95) || (nU && nU !== 95) || (nD && nD !== 95)) buf[i] = OUT;
      }
    }

    // Crisp front flare star whenever the rotating beam sweeps past viewer!
    const flash = Math.max(0, Math.cos(rot - 0.8), Math.cos(rot + Math.PI - 0.8));
    if (flash > 0.68) {
      const [fx0, fy0] = iso(0, 0, 39.4);
      const fx = Math.round(fx0), fy = Math.round(fy0);
      const r = Math.round((flash - 0.6) * 14);
      for (let k = -r; k <= r; k++) {
        if (fx + k >= 1 && fx + k < N - 1 && fy >= 1 && fy < N - 1) buf[fy * N + fx + k] = Math.abs(k) <= 2 ? WHITE : LM3;
        if (fx >= 1 && fx < N - 1 && fy + k >= 1 && fy + k < N - 1) buf[(fy + k) * N + fx] = Math.abs(k) <= 2 ? WHITE : LM3;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_lighthouse_red_iso;
},
function(){
const bld_castle_gate_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 54, K = 0.83;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [38, 26, 48], L = [245, 244, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#221a2a"), VD = hx("#161220");
  const M_STONE = ramp("#7d7d96", 0.54), M_STONE_D = ramp("#454558", 0.48), M_STONE_L = ramp("#9a9ab2", 0.46);
  const M_IRON = ramp("#4a546e", 0.50), M_BLUE = ramp("#2e66d4", 0.50), M_GOLD = ramp("#d8a02e", 0.40);
  const M_MOSS = ramp("#468e4d", 0.48), M_WOOD = ramp("#562c18", 0.50);
  const FR0 = hx("#d8441c"), FR1 = hx("#ff8c28"), FR2 = hx("#ffe066"), FR3 = hx("#fff9d2");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_STONE_D[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function stonePat(x, y, z, nx, ny) {
    const row = Math.floor(z / 3.4);
    if ((z % 3.4) < 0.6) return M_STONE_D;
    const u = Math.abs(nx) > 0.5 ? y : x;
    if (((u + (row & 1) * 3.0 + 40) % 6.0) < 0.6) return M_STONE_D;
    if (z < 6.0 && (Math.abs(x) > 17 || Math.abs(y) > 7.5) && ((Math.floor(x + y) & 3) === 0)) return M_MOSS;
    return M_STONE;
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stone road apron base
    box(0, 0, -1.5, 25.5, 13.0, 1.5, M_STONE_D, (x, y, z, nx, ny, nz) => nz > 0.5 ? M_STONE : M_STONE_D);

    // Central fortified stone gatehouse bridge wall with arched portal void & iron portcullis
    box(0, 0, 13.5, 11.2, 7.6, 13.5, M_STONE, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        // Arched portal cutout with voussoir border & iron portcullis grille!
        const inArch = z < 10.6 || (Math.pow(x / 7.2, 2) + Math.pow((z - 10.6) / 7.2, 2)) <= 1;
        if (Math.abs(x) <= 7.2 && inArch) {
          const edge = (z >= 10.6 && (Math.pow(x / 7.2, 2) + Math.pow((z - 10.6) / 7.2, 2)) > 0.66) || Math.abs(x) > 5.8;
          if (edge) return M_STONE_L;
          // Raised iron portcullis inside upper half of arch
          if (z >= 7.6 && (Math.abs((x + 8) % 2.4) < 0.65 || Math.abs(z - 12.6) < 0.55 || Math.abs(z - 9.0) < 0.55)) {
            return M_IRON;
          }
          if (z >= 6.4 && z < 7.6 && Math.abs((x + 8) % 2.4) < 0.5) return M_IRON;
          return VD;
        }
        // Royal blue & gold shield emblem above keystone
        if (Math.abs(x) < 2.6 && z > 19.2 && z < 23.8) {
          return (Math.abs(x) > 1.8 || z > 23.0 || z < 20.0) ? M_GOLD : M_BLUE;
        }
      }
      return stonePat(x, y, z, nx, ny);
    });
    // Central parapet cornice & battlements (merlons)
    box(0, 0, 27.6, 11.6, 8.2, 1.0, M_STONE_L);
    for (const mx of [-7.5, -2.5, 2.5, 7.5]) {
      box(mx, 6.8, 30.2, 1.8, 1.3, 1.9, M_STONE);
      box(mx, -6.8, 30.2, 1.8, 1.3, 1.9, M_STONE);
    }

    // Twin heavy flanking stone watchtowers
    for (const tx of [-16.6, 16.6]) {
      grp(() => {
        box(tx, 0, 16.2, 6.4, 7.2, 16.2, M_STONE, (x, y, z, nx, ny) => {
          if (ny > 0.5 && Math.abs(x - tx) < 0.9 && ((z > 19.5 && z < 25.0) || (z > 9.0 && z < 13.5))) {
            return (tx < 0 && z > 21 && z < 23.2) ? FR1 : VD;
          }
          if (nx > 0.5 && Math.abs(y) < 0.9 && z > 18 && z < 24) return VD;
          return stonePat(x, y, z, nx, ny);
        });
        // Flared corbel ledge
        box(tx, 0, 33.2, 7.2, 8.0, 1.4, M_STONE_L);
        // Corner merlons atop each watchtower
        for (const ox of [-5.2, 0, 5.2]) {
          for (const oy of [-5.8, 5.8]) {
            box(tx + ox, oy, 36.2, 1.8, 1.8, 1.8, M_STONE);
          }
        }
        // Iron flag pole & golden finial orb
        cyl(tx, 0, 34.4, 46.5, 0.7, 0.6, M_IRON);
        ell(tx, 0, 47.0, 1.4, 1.4, 1.4, M_GOLD);
      }, true);
    }

    // Wooden torch sconces flanking archway
    box(-8.6, 8.2, 10.6, 0.8, 0.8, 2.2, M_WOOD);
    box(8.6, 8.2, 10.6, 0.8, 0.8, 2.2, M_WOOD);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;

    // Flickering wall torch flames
    for (const [tx, ph] of [[-8.6, 0], [8.6, 1.9]]) {
      const fl = Math.sin(p * Math.PI * 4 + ph);
      const [fx0, fy0] = iso(tx, 8.4, 13.8);
      const fx = Math.round(fx0), fy = Math.round(fy0);
      for (const [dx, dy, c] of [[0, 1, FR0], [-1, 0, FR0], [1, 0, FR0], [0, 0, FR1], [0, -1, FR2], [fl > 0 ? 1 : -1, -2, FR2], [0, 0, FR3]]) {
        const px1 = fx + dx, py1 = fy + dy;
        if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2) col[py1 * N + px1] = c;
      }
    }

    // Twin fluttering royal-blue triangular pennants atop watchtowers
    for (const [tx, ph] of [[-16.6, 0], [16.6, 1.7]]) {
      for (let dx = 0; dx < 12; dx++) {
        const wave = Math.sin(p * Math.PI * 2 + ph - dx * 0.45) * (dx * 0.16);
        const hh = Math.max(0.6, 3.2 * (1 - dx / 12.5));
        for (let dz = -hh; dz <= hh; dz++) {
          const [px0, py0, dv] = iso(tx + dx * 0.9, wave, 44.0 + dz + wave * 0.4);
          const px1 = Math.round(px0), py1 = Math.round(py0);
          if (px1 < 2 || py1 < 2 || px1 > N - 3 || py1 > N - 3) continue;
          const i = py1 * N + px1;
          col[i] = Math.abs(dz) < 0.7 && dx >= 2 && dx <= 5 ? M_GOLD[3] : (dz > 0 ? M_BLUE[3] : M_BLUE[2]);
          oid[i] = 90;
          dep[i] = dv + 50;
        }
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && oid[j] < 90 && oid[i] < 90 && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_castle_gate_iso;
},
function(){
const bld_shrine_torii_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 56, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [40, 16, 36], L = [255, 244, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#22141e");
  const M_VM = ramp("#dc362c", 0.54), M_BK = ramp("#302c40", 0.50);
  const M_ST = ramp("#8c8ca2", 0.50), M_GD = ramp("#d0962c", 0.44);
  const M_WH = ramp("#eef2ff", 0.26);
  const PK = hx("#ffb8cc"), PKW = hx("#ffe8f0"), GD3 = hx("#fff29e");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_VM[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stone foundation stepping slab path & pedestal bases (kamebara)
    for (const px of [-15.2, 15.2]) {
      box(px, 0, -0.5, 5.2, 5.2, 2.2, M_ST);
    }
    // Twin battered cylindrical vermilion pillars (hashira) with dark nemaki bases
    for (const px of [-15.2, 15.2]) {
      grp(() => {
        cyl(px, 0, 1.5, 38.0, 3.6, 2.9, M_VM, (x, y, z) => z < 8.8 ? M_BK : M_VM);
      }, true);
    }

    // Lower horizontal nuki tie beam + dark kusabi wedges
    box(0, 0, 30.2, 23.5, 1.8, 2.1, M_VM);
    for (const wx of [-19.0, -11.4, 11.4, 19.0]) {
      box(wx, 0, 30.2, 0.9, 2.4, 2.8, M_BK);
    }

    // Central nameplate strut (gakuzuka) framed in gold over black lacquer
    grp(() => {
      box(0, 0.8, 35.8, 3.6, 1.5, 4.4, M_GD, (x, y, z, nx, ny) => {
        if (ny > 0.5 && Math.abs(x) < 2.6 && Math.abs(z - 35.8) < 3.4) {
          if (Math.abs(x) < 0.7 && Math.abs(z - 35.8) < 2.3) return GD3;
          return M_BK[0];
        }
        return M_GD;
      });
    }, true);

    // Gently upturned curved vermilion shimaki beam + charcoal-black kasagi cap!
    grp(() => {
      for (let i = -12; i <= 12; i++) {
        const cx = i * 2.15;
        const u = cx / 25.8;
        const lift = Math.pow(Math.abs(u), 2.1) * 5.2;
        box(cx, 0, 40.6 + lift, 1.35, 2.8, 1.6, M_VM);
        box(cx, 0, 43.4 + lift * 1.15, 1.48, 3.7, 1.7, M_BK);
      }
    }, true);

    // Braided golden-straw shimenawa rope draped across the lower beam
    grp(() => {
      for (let i = -11; i <= 11; i++) {
        const cx = i * 1.25;
        const u = cx / 14.0;
        const sag = (1 - u * u) * 2.6;
        const r = Math.max(1.2, (1 - u * u * 0.4) * 2.2);
        ell(cx, 1.6, 26.8 - sag, r, r, r, M_GD, (x, y, z) => (Math.floor(x + z) & 1) ? M_GD : ramp("#8c5c16", 0.4));
      }
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function drawShide(ax, az, sway, id) {
    // 3-tier zigzag white paper streamer swaying peacefully
    const s1 = sway * 1.0, s2 = sway * 2.1, s3 = sway * 3.0;
    const segs = [[ax, 2.2, az, 1.3], [ax + s1, 2.2 + sway * 0.3, az - 2.6, 1.25], [ax - 0.6 + s2, 2.2 + sway * 0.5, az - 5.2, 1.2], [ax + s3, 2.2 + sway * 0.7, az - 7.6, 1.2]];
    for (const [cx, cy, cz, r] of segs) {
      box(cx, cy, cz, r, 0.5, 1.5, M_WH);
    }
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const breeze = Math.sin(p * Math.PI * 2);

    prims = []; nid = 80; gid = 0; curStrong = true;
    drawShide(-7.5, 24.4, breeze * 0.9, 81);
    drawShide(0, 23.0, Math.sin(p * Math.PI * 2 - 0.8) * 1.0, 82);
    drawShide(7.5, 24.4, Math.sin(p * Math.PI * 2 - 1.5) * 0.9, 83);
    rasterPrims(col, lin, dep, oid, hard);

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Gentle drifting sakura breeze petals
    for (let k = 0; k < 3; k++) {
      const life = (p + k * 0.34) % 1;
      const [px0, py0] = iso(-22 + life * 44, -3 + k * 3, 28 - k * 9 + Math.sin(life * Math.PI * 2 + k * 2) * 3.0);
      const px1 = Math.round(px0), py1 = Math.round(py0);
      if (px1 >= 2 && py1 >= 2 && px1 < N - 3 && py1 < N - 3) {
        buf[py1 * N + px1] = PKW;
        buf[py1 * N + px1 + 1] = PK;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_shrine_torii_iso;
},
function(){
const bld_wooden_pier_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [36, 20, 38], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#201a28"), WHITE = hx("#ffffff");
  const WT0 = hx("#163e76"), WT1 = hx("#1f5aa0"), WT2 = hx("#3284cc"), WT3 = hx("#60b8f2"), WT4 = hx("#b6e6ff");
  const M_WOOD = ramp("#945e38", 0.52), M_WOOD_D = ramp("#52301c", 0.50);
  const M_WH = ramp("#eef4ff", 0.34), M_ROPE = ramp("#c8984c", 0.46), M_IRON = ramp("#3c4664", 0.52);
  const GL1 = hx("#f4a42c"), GL2 = hx("#ffe064"), GL3 = hx("#fff9cc");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_WOOD_D[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Wet log pilings standing in the lake water (-12..4)
    for (const px of [-17, 0, 17]) {
      for (const py of [-7.5, 7.5]) {
        cyl(px, py, -11.0, 4.0, 2.2, 2.2, M_WOOD, (x, y, z) => z < -5.5 ? M_WOOD_D : M_WOOD);
      }
    }
    // Side stringer beams underneath planks
    box(0, -6.5, 3.2, 21.0, 1.3, 1.3, M_WOOD_D);
    box(0, 6.5, 3.2, 21.0, 1.3, 1.3, M_WOOD_D);

    // Individual weathered wooden boardwalk planks jutting along X axis
    for (let i = -5; i <= 5; i++) {
      const px = i * 3.9;
      box(px, 0, 4.9, 1.88, 10.6, 0.9, M_WOOD, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && Math.abs(Math.abs(y) - 6.8) < 0.8 && Math.abs(x - px) < 0.6) return M_IRON[0];
        return M_WOOD;
      });
    }

    // Back edge safety posts & sagging hemp rope railing
    for (const px of [-16, -2, 12]) {
      cyl(px, -8.8, 5.2, 14.5, 1.6, 1.5, M_WOOD);
    }
    for (let x = -15; x <= 12; x++) {
      const segU = ((x + 16) % 14) / 14;
      const sag = Math.sin(segU * Math.PI) * 2.2;
      ell(x, -8.8, 12.2 - sag, 0.9, 0.9, 0.9, M_ROPE);
    }

    // Cute white-painted mooring bollard wrapped with golden rope near pier tip
    grp(() => {
      cyl(10.5, 4.8, 5.4, 10.2, 2.5, 2.3, M_WH, (x, y, z) => (z > 6.8 && z < 8.4) ? M_ROPE : M_WH);
      ell(10.5, 4.8, 10.6, 2.9, 2.9, 1.3, M_WH);
    }, true);

    // Tall curved iron lantern post standing at end of the pier!
    grp(() => {
      cyl(18.5, -5.0, 5.4, 27.5, 1.0, 0.9, M_IRON);
      box(16.2, -2.5, 27.4, 3.2, 3.2, 0.8, M_IRON);
      ell(14.5, -1.0, 27.8, 1.1, 1.1, 1.1, M_IRON);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const wave = p * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(wave * 2);

    // Rippling isometric lake water basin under the pier (z=-9.5) with dancing lantern reflection!
    for (let y = 34; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -9.5, x3 = X0 + s, y3 = Y0 + s;
        if (Math.abs(x3) > 25.0 || Math.abs(y3) > 20.5) continue;
        const rEdge = Math.hypot(x3 / 25.0, y3 / 20.5);
        if (rEdge > 1.0) continue;
        const i = y * N + x, dv = x3 + y3 - 9.5;
        if (dv <= dep[i]) continue;
        const rip = Math.sin(y3 * 0.72 - wave * 2 + x3 * 0.25);
        // Warm golden lantern reflection shimmering across water beneath pier tip
        const dl = Math.hypot(x3 - 15.0, y3 - 4.0);
        let c;
        if (dl < 7.5 + glow * 2.0 && rip > -0.15) {
          c = rip > 0.45 ? GL3 : GL2;
        } else if (rEdge > 0.85 || rip < -0.58) c = WT0;
        else if (rip > 0.70) c = WT4;
        else if (rip > 0.22) c = WT2;
        else c = WT1;
        // White water foam splash ring hugging log pilings
        for (const px0 of [-17, 0, 17]) for (const py0 of [-7.5, 7.5]) {
          const dp = Math.hypot(x3 - px0, y3 - py0);
          if (dp > 2.2 && dp < 3.8 + Math.sin(wave * 2 + px0) * 0.6) c = WT4;
        }
        col[i] = c; dep[i] = dv; oid[i] = 30; lin[i] = WT0;
      }
    }

    // Swaying hanging warm iron pier lantern
    const lSway = Math.sin(wave) * 1.1;
    prims = []; nid = 85; gid = 0; curStrong = true;
    box(14.5 + lSway, -1.0, 22.8, 2.5, 2.5, 3.1, M_IRON, (x, y, z, nx, ny) => {
      if (z > 24.9 || z < 20.6) return M_IRON;
      if (Math.abs(x - (14.5 + lSway)) > 1.8 && Math.abs(y + 1.0) > 1.8) return M_IRON;
      return z > 22.6 && glow > 0.3 ? WHITE : (glow > 0.5 ? GL3 : GL2);
    });
    rasterPrims(col, lin, dep, oid, hard);

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Subtle warm radial glow sparkles around lantern
    const [gx0, gy0] = iso(14.5 + lSway, -1.0, 22.8);
    const gx = Math.round(gx0), gy = Math.round(gy0);
    const gr = glow > 0.55 ? 5 : 4;
    for (const [dx, dy] of [[-gr, 0], [gr, 0], [0, -gr], [0, gr]]) {
      const px1 = gx + dx, py1 = gy + dy;
      if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2 && !buf[py1 * N + px1]) buf[py1 * N + px1] = GL2;
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_wooden_pier_iso;
},
function(){
const bld_park_gazebo_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 56;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [32, 26, 48], L = [248, 255, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#221a28"), WHITE = hx("#ffffff");
  const M_GREEN = ramp("#2c845c", 0.54), M_RIDGE = ramp("#64c486", 0.40);
  const M_WH = ramp("#e6ecf8", 0.36), M_ST = ramp("#8f8da6", 0.50);
  const M_WD = ramp("#8c5630", 0.50), M_GD = ramp("#e0ac34", 0.38);
  const M_LEAF = ramp("#4ea84e", 0.50);
  const FL_P = hx("#ff88b2"), FL_Y = hx("#ffe066");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function hexPts(r) {
    const pts = [];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return pts;
  }
  function polyPlanes(pts) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex;
      out.push([a, b, 0, a * p[0] + b * p[1]]);
    }
    return out;
  }
  function vpr(z0, z1, r, mat) {
    add(0, { pl: polyPlanes(hexPts(r)).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]).flat(), c: [0, 0, (z0 + z1) * 0.5], r: Math.hypot(r, (z1 - z0) * 0.5), mat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = p.r * 1.42 + 1, ry = p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0];
        }
      }
    }
  }

  // Exact 3D triangle rasterizer for hexagonal bell-shaped gazebo roof facets!
  function tri3D(a, b, c, mat, id, cArr, lArr, dArr, oArr, hArr) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const cc = mat[shade(nx * LX + ny * LY + nz * LZ)];
    const sa = iso(a[0], a[1], a[2]), sb = iso(b[0], b[1], b[2]), sc = iso(c[0], c[1], c[2]);
    const minX = Math.max(2, Math.floor(Math.min(sa[0], sb[0], sc[0]))), maxX = Math.min(N - 3, Math.ceil(Math.max(sa[0], sb[0], sc[0])));
    const minY = Math.max(2, Math.floor(Math.min(sa[1], sb[1], sc[1]))), maxY = Math.min(N - 3, Math.ceil(Math.max(sa[1], sb[1], sc[1])));
    const den = (sb[1] - sc[1]) * (sa[0] - sc[0]) + (sc[0] - sb[0]) * (sa[1] - sc[1]);
    if (Math.abs(den) < 0.001) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const l1 = ((sb[1] - sc[1]) * (x - sc[0]) + (sc[0] - sb[0]) * (y - sc[1])) / den;
        const l2 = ((sc[1] - sa[1]) * (x - sc[0]) + (sa[0] - sc[0]) * (y - sc[1])) / den;
        const l3 = 1 - l1 - l2;
        if (l1 < -0.002 || l2 < -0.002 || l3 < -0.002) continue;
        const dv = l1 * sa[2] + l2 * sb[2] + l3 * sc[2];
        const i = y * N + x;
        if (dv <= dArr[i]) continue;
        dArr[i] = dv; oArr[i] = id; hArr[i] = 1;
        // Highlight bright ridges along hexagon ribs & scalloped eave gold trim
        cArr[i] = (l1 < 0.04 && l2 < 0.96) ? M_GD[2] : (l2 < 0.05 || l3 < 0.05 ? M_RIDGE[3] : cc);
        lArr[i] = mat[0];
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stepped hexagonal stone floor base + front stairs facing +y
    vpr(-3.0, -0.5, 22.0, M_ST);
    vpr(-0.5, 2.0, 19.2, M_ST);
    box(-1.5, 19.0, -1.5, 5.2, 3.0, 1.4, M_ST);
    box(-1.5, 17.0, 0.7, 5.0, 2.2, 1.4, M_ST);

    // 6 crisp white gazebo columns around hexagon vertices
    const pts = hexPts(16.8);
    for (let i = 0; i < 6; i++) {
      const [px, py] = pts[i];
      grp(() => {
        cyl(px, py, 2.0, 23.0, 1.4, 1.4, M_WH);
        box(px, py, 2.8, 2.0, 2.0, 1.0, M_WH);
        box(px, py, 22.5, 2.0, 2.0, 1.0, M_WH);
      }, true);
    }

    // Interior warm wooden park benches & white lattice railings on rear/side bays
    for (let i = 0; i < 6; i++) {
      if (i === 1) continue; // front opening bay faces +y/+x-left
      const a = pts[i], b = pts[(i + 1) % 6];
      const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
      for (let k = 1; k <= 5; k++) {
        const u = k / 6;
        const rx = a[0] + (b[0] - a[0]) * u;
        const ry = a[1] + (b[1] - a[1]) * u;
        cyl(rx, ry, 2.0, 9.5, 0.45, 0.45, M_WH);
        ell(rx, ry, 9.6, 0.8, 0.8, 0.7, M_WH);
      }
      // Interior wooden bench tucked along back bays
      if (i === 3 || i === 4 || i === 5) {
        box(mx * 0.76, my * 0.76, 6.2, 2.6, 2.6, 0.7, M_WD);
      }
    }
    // Ornamental hexagonal white frieze architrave ring beneath roof
    vpr(22.8, 25.4, 18.2, M_WH);

    // Golden finial orb & spire atop the peak
    grp(() => {
      cyl(0, 0, 41.2, 47.0, 1.2, 0.5, M_GD);
      ell(0, 0, 43.2, 2.4, 2.4, 2.2, M_GD);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);

    // Faceted emerald hexagonal bell-curve roof built from 3D triangles!
    const roofPts = hexPts(21.4);
    const midPts = hexPts(10.6);
    const apex = [0, 0, 42.0];
    for (let i = 0; i < 6; i++) {
      const n = (i + 1) % 6;
      const a0 = [roofPts[i][0], roofPts[i][1], 24.4];
      const a1 = [roofPts[n][0], roofPts[n][1], 24.4];
      const m0 = [midPts[i][0], midPts[i][1], 33.4];
      const m1 = [midPts[n][0], midPts[n][1], 33.4];
      tri3D(a0, a1, m1, M_GREEN, 60 + i, sCol, sLin, sDep, sOid, sHard);
      tri3D(a0, m1, m0, M_GREEN, 60 + i, sCol, sLin, sDep, sOid, sHard);
      tri3D(m0, m1, apex, M_GREEN, 60 + i, sCol, sLin, sDep, sOid, sHard);
    }
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const sway = Math.sin(p * Math.PI * 2) * 0.7;

    // Gentle swaying flowering park bushes flanking the stone base
    prims = []; nid = 80; gid = 0; curStrong = true;
    ell(-19.5 + sway, 13.0, 2.2, 4.2, 4.2, 3.6, M_LEAF);
    ell(18.5 - sway, 12.5, 2.2, 4.0, 4.0, 3.5, M_LEAF);
    rasterPrims(col, lin, dep, oid, hard);

    // Subtle sunlight sheen gliding across roof facets + blossom dots on bushes
    const sweep = ((p * 2) % 1) * 56 - 12;
    for (let y = 10; y < 38; y++) {
      for (let x = 14; x < 64; x++) {
        const i = y * N + x;
        if (oid[i] >= 60 && oid[i] < 66) {
          const diag = (x - 14) + (y - 10) * 0.7 - sweep;
          if (Math.abs(diag) < 1.8 && ((x + y) & 1) === 0) col[i] = M_RIDGE[4];
        }
      }
    }
    for (const [bx, by, bz, c] of [
      [-20.8 + sway, 15.2, 3.0, FL_P], [-18.2 + sway, 15.0, 4.2, FL_Y],
      [19.2 - sway, 14.8, 3.6, FL_Y], [16.8 - sway, 14.5, 2.2, FL_P]
    ]) {
      const [sx0, sy0] = iso(bx, by, bz);
      const xi = Math.round(sx0), yi = Math.round(sy0);
      if (xi >= 2 && yi >= 2 && xi < N - 2 && yi < N - 2) col[yi * N + xi] = c;
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Gleaming finial sparkle & drifting park petals
    const glint = Math.max(0, Math.sin(p * Math.PI * 4));
    if (glint > 0.35) {
      const [gx0, gy0] = iso(3.5, -2.0, 46.5);
      const gx = Math.round(gx0), gy = Math.round(gy0);
      const r = glint > 0.7 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        if (gx + k >= 1 && gx + k < N - 1 && gy >= 1 && gy < N - 1) buf[gy * N + gx + k] = k === 0 ? WHITE : M_GD[3];
        if (gx >= 1 && gx < N - 1 && gy + k >= 1 && gy + k < N - 1) buf[(gy + k) * N + gx] = k === 0 ? WHITE : M_GD[3];
      }
    }
    for (let k = 0; k < 3; k++) {
      const life = (p + k * 0.33) % 1;
      const [px0, py0] = iso(-22 + life * 44, 6 - k * 4, 24 - k * 7 + Math.sin(life * Math.PI * 2 + k * 2) * 3.0);
      const px1 = Math.round(px0), py1 = Math.round(py0);
      if (px1 >= 2 && py1 >= 2 && px1 < N - 3 && py1 < N - 3) {
        buf[py1 * N + px1] = k % 2 === 0 ? FL_P : FL_Y;
        buf[py1 * N + px1 + 1] = WHITE;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_park_gazebo_iso;
},
function(){
const bld_greenhouse_small_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 54, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.48) {
    const b = rgb(h), D = [32, 30, 50], L = [248, 254, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#20202e"), WHITE = hx("#ffffff");
  const M_FR = ramp("#dce8f6", 0.34), M_BR = ramp("#b45a3a", 0.50), M_BR_D = ramp("#5e2a1e", 0.42);
  const M_ST = ramp("#88869a", 0.48), M_LEAF = ramp("#4ca850", 0.50), M_POT = ramp("#c26640", 0.46);
  const M_GL = ramp("#9cd8ee", 0.25), M_GL_S = hx("#e8fbff");
  const FL_P = hx("#ff7cb0"), FL_Y = hx("#ffda4c"), FL_L = hx("#b482ff"), FL_R = hx("#f24848"), GD = hx("#ffda58");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function xpr(x0, x1, pts, mat, pat) {
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_FR[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function brickPat(x, y, z, nx) {
    const row = Math.floor(z / 2.6);
    if ((z % 2.6) < 0.55) return M_BR_D;
    const u = Math.abs(nx) > 0.5 ? y : x;
    if (((u + (row & 1) * 2.5 + 40) % 5.0) < 0.55) return M_BR_D;
    return M_BR;
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stone garden terrace pad
    box(0, 0, -1.5, 22.0, 17.5, 1.5, M_ST);
    // Low terracotta brick dwarf wall (with interior floor)
    box(0, 0, 4.4, 17.6, 13.0, 4.4, M_BR, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return M_ST;
      if (z > 8.0) return M_FR;
      return brickPat(x, y, z, nx);
    });

    // Rear glass backing walls (soft sky-blue glass tint so plants inside read super crisply!)
    box(-17.0, 0, 16.5, 0.5, 12.6, 8.2, M_GL);
    box(0, -12.4, 16.5, 17.2, 0.5, 8.2, M_GL);

    // Cute clay pots resting inside the conservatory
    cyl(-9.0, -3.5, 8.6, 12.8, 2.2, 2.8, M_POT);
    cyl(0.5, -5.0, 8.6, 12.2, 1.8, 2.4, M_POT);
    cyl(8.5, -2.0, 8.6, 12.8, 2.2, 2.8, M_POT);
    // Exterior cute herb pot next to front door
    grp(() => {
      cyl(14.5, 14.5, 0, 4.2, 1.7, 2.3, M_POT);
      ell(14.5, 14.5, 6.2, 2.8, 2.8, 2.6, M_LEAF);
    }, true);

    // Crisp white conservatory steel corner posts, vertical mullions, horizontal transoms
    const post = (px, py) => box(px, py, 16.8, 0.9, 0.9, 8.6, M_FR);
    post(-17.0, -12.4); post(-17.0, 12.4); post(17.0, -12.4); post(17.0, 12.4);
    for (const mx of [-8.5, 0, 8.5]) { post(mx, -12.4); post(mx, 12.4); }
    for (const my of [-4.2, 4.2]) { post(-17.0, my); post(17.0, my); }
    // Eave lintel beams & horizontal mid-rails
    box(0, -12.4, 24.8, 17.8, 1.0, 0.9, M_FR);
    box(0, 12.4, 24.8, 17.8, 1.0, 0.9, M_FR);
    box(-17.0, 0, 24.8, 1.0, 13.0, 0.9, M_FR);
    box(17.0, 0, 24.8, 1.0, 13.0, 0.9, M_FR);

    // Translucent glass front walls drawn with open pane cutouts via checkerboard/sheen pattern!
    // Front door on left-front (+y) face
    box(5.0, 12.6, 8.4, 4.2, 0.8, 8.4, M_FR, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x - 5.0) > 3.1 || z > 15.6) return M_FR;
        if (Math.abs(x - 7.4) < 0.7 && Math.abs(z - 8.2) < 0.7) return GD;
        if (z > 8.6) return M_GL;
      }
      return M_FR;
    });

    // Pitched glass conservatory roof with crisp white rafters & ornate ridge crest
    grp(() => {
      xpr(-17.8, 17.8, [[-13.4, 24.8], [13.4, 24.8], [0, 38.6]], M_GL, (x, y, z, nx, ny, nz) => {
        // White frame rafters along X and ridge crest
        if (Math.abs(z - 38.0) < 1.2) return M_FR;
        if (Math.abs(y) < 0.9 && Math.abs(nx) > 0.5) return M_FR;
        if (Math.abs((x + 40) % 8.5) < 0.95) return M_FR;
        if (Math.abs(z - (38.6 - Math.abs(y) * 1.03)) < 1.1 && Math.abs(nx) > 0.5) return M_FR;
        // Let interior foliage peek cleanly through front glass roof slopes!
        if (Math.abs(y) < 10 && z > 27.5 && z < 35.5 && (((Math.floor(x) + Math.floor(y)) & 1) === 0)) return null;
        return M_GL;
      });
      box(0, 0, 39.2, 18.0, 0.9, 1.0, M_FR);
      for (let kx = -14; kx <= 14; kx += 7) box(kx, 0, 40.6, 0.7, 0.7, 0.9, M_FR);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const sway = Math.sin(p * Math.PI * 2) * 0.9;
    const sheenPos = p * 74 - 14;

    // Animated swaying potted plants & blossoms tucked visibly inside the greenhouse!
    prims = []; nid = 75; gid = 0; curStrong = false;
    ell(-9.0 + sway, -3.5, 16.5, 4.6, 4.4, 4.2, M_LEAF);
    ell(-9.5 + sway, -3.5, 22.0, 3.0, 3.0, 3.2, M_LEAF);
    ell(0.5 - sway, -5.0, 15.8, 3.8, 3.8, 3.8, M_LEAF);
    ell(8.5 + sway, -2.0, 16.5, 4.2, 4.2, 4.0, M_LEAF);
    // Color flower crowns popping brightly inside the glass house
    ell(-9.0 + sway, -1.0, 18.0, 1.3, 1.3, 1.3, [FL_P, FL_P, FL_P, FL_P, WHITE]);
    ell(0.5 - sway, -2.8, 17.8, 1.4, 1.4, 1.4, [FL_L, FL_L, FL_L, FL_L, WHITE]);
    ell(8.5 + sway, 0.2, 19.6, 1.8, 1.8, 1.6, [FL_Y, FL_Y, FL_Y, FL_Y, WHITE]);
    ell(-6.2 + sway, -2.2, 15.2, 1.2, 1.2, 1.2, [FL_R, FL_R, FL_R, FL_R, WHITE]);
    rasterPrims(col, lin, dep, oid, hard);

    // Re-draw thin front glass mullions on top so plants clearly sit INSIDE behind glass!
    for (const mx of [-8.5, 0, 17.0]) {
      for (let z = 9; z <= 24; z++) {
        const [sx0, sy0] = iso(mx === 17 ? 17.0 : mx, mx === 17 ? 4.2 : 12.4, z);
        const xi = Math.round(sx0), yi = Math.round(sy0);
        if (xi >= 2 && yi >= 2 && xi < N - 2 && yi < N - 2) col[yi * N + xi] = M_FR[3];
      }
    }

    // Crisp sweeping white specular glass sheen stripes across panes
    for (let y = 14; y <= 46; y++) {
      for (let x = 14; x <= 66; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        const diag = (x - 14) + (y - 14) * 0.85 - sheenPos;
        if (diag > -1.3 && diag < 1.3 && ((x + y) & 1) === 0 && (col[i] === M_GL[2] || col[i] === M_GL[3] || col[i] === M_GL[1])) {
          col[i] = M_GL_S;
        }
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Twinkling sunlit sparkle star atop glass roof pane
    const sp = Math.max(0, Math.sin(p * Math.PI * 4 - 0.5));
    if (sp > 0.45) {
      const [sx0, sy0] = iso(-5.5, 4.5, 34.0);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      const r = sp > 0.78 ? 3 : 2;
      for (let k = -r; k <= r; k++) {
        if (sx + k >= 1 && sx + k < N - 1 && sy >= 1 && sy < N - 1) buf[sy * N + sx + k] = k === 0 ? WHITE : M_GL_S;
        if (sx >= 1 && sx < N - 1 && sy + k >= 1 && sy + k < N - 1) buf[(sy + k) * N + sx] = k === 0 ? WHITE : M_GL_S;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_greenhouse_small_iso;
},
function(){
const veh_blue_compact_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 46, K = 0.91;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [28, 22, 54], L = [235, 248, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#1e1628"), SH = hx("#34324c"), WHITE = hx("#ffffff");
  const M_BLUE = ramp("#3686ec", 0.54), M_CHROME = ramp("#c6d2e6", 0.52), M_TIRE = ramp("#343044", 0.48);
  const M_GL = [hx("#22466e"), hx("#4284bc"), hx("#8cd2f8"), hx("#e4f8ff")];
  const HL = hx("#ffdc58"), HL2 = hx("#fffbe0"), TL = hx("#e62c42"), SM0 = hx("#9ca6c2"), SM1 = hx("#e6edff");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex;
      out.push([a, b, 0]); out.push(a * p[0] + b * p[1]);
    }
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(0, ey, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl, c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function xCyl(x0, x1, cy, cz, r, mat, pat) {
    add(1, { c: [(x0 + x1) * 0.5, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      // Horizontal cylinder along X axis (wheels rolling toward +Y!)
      const [x0, x1, cy, cz, r] = p.q;
      const uy = Y0 - cy, uz = -cz;
      const B = uy + uz, C = uy * uy + uz * uz - r * r;
      const D = B * B - 2 * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
      const xa = x0 - X0, xb = x1 - X0;
      const lo = Math.max(sa, xa), hi = Math.min(sb, xb);
      if (hi < lo) return false;
      if (sb >= xb) { s = xb; hnx = 1; hny = 0; hnz = 0; }
      else { s = sb; const y = uy + s, z = uz + s, l = Math.hypot(y, z) || 1; hnx = 0; hny = y / l; hnz = z / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
    const p = t / P;
    const bounce = Math.sin(p * Math.PI * 8) * 1.1;
    const rot = p * Math.PI * 8; // wheels rolling down-left (+y)!
    const bz = bounce;

    prims = []; nid = 0; gid = 0; curStrong = false;

    // 4 spinning 3D rubber tires with alloy 4-spoke rims!
    const wheelPat = (cy, cz) => (x, y, z, nx) => {
      const dy = y - cy, dz = z - cz;
      const r = Math.hypot(dy, dz);
      const a = Math.atan2(dz, dy) + rot;
      if (nx > 0.5) {
        if (r >= 4.9) return Math.sin(a * 10) > 0.35 ? ramp("#56526c", 0.48) : M_TIRE;
        if (r >= 3.8) return M_TIRE;
        if (r < 1.5) return M_CHROME[4];
        if (r > 3.1) return M_CHROME;
        return Math.abs(Math.sin(a * 2)) < 0.38 ? M_CHROME : M_CHROME[0];
      }
      return Math.sin(a * 10) > 0.35 ? ramp("#4a465e", 0.48) : M_TIRE;
    };
    for (const wy of [-12.2, 11.4]) {
      xCyl(-12.6, -7.8, wy, 0.5, 6.2, M_TIRE, wheelPat(wy, 0.5));
      xCyl(7.8, 12.6, wy, 0.5, 6.2, M_TIRE, wheelPat(wy, 0.5));
    }

    // Lower compact blue chassis body + rounded nose (+y) and hatch tail (-y)
    grp(() => {
      box(0, 0, 7.6 + bz, 11.2, 18.8, 4.8, M_BLUE, (x, y, z, nx, ny) => {
        if (nx > 0.5) {
          // Silver beltline stripe, door seam & chrome handle
          if (Math.abs(z - (7.6 + bz)) < 0.65) return M_BLUE[4];
          if (Math.abs(y) < 0.55 && z > 3.8 + bz) return M_BLUE[0];
          if (Math.abs(y + 2.6) < 1.4 && Math.abs(z - (9.2 + bz)) < 0.7) return M_CHROME[4];
        }
        if (ny > 0.5) {
          // Front round headlights, amber blinkers & silver grille
          if (Math.abs(Math.abs(x) - 7.4) < 2.2 && Math.abs(z - (8.8 + bz)) < 2.0) return z > 9.4 + bz ? HL2 : HL;
          if (Math.abs(x) < 4.4 && Math.abs(z - (6.4 + bz)) < 1.2) return M_CHROME;
        }
        if (ny < -0.5) {
          if (Math.abs(Math.abs(x) - 7.4) < 2.1 && Math.abs(z - (8.8 + bz)) < 1.8) return TL;
        }
        return M_BLUE;
      });
      // Rounded hood curve (+y front) & rear hatchback rounded crown (-y)
      ell(0, 17.6, 7.4 + bz, 11.0, 3.6, 4.6, M_BLUE);
      ell(0, -17.6, 7.6 + bz, 11.0, 3.2, 4.8, M_BLUE);
      // Plump rounded compact car cabin greenhouse!
      xpr(-9.8, 9.8, [[-17.2, 12.0 + bz], [11.6, 12.0 + bz], [6.2, 20.8 + bz], [-12.2, 20.8 + bz]], M_BLUE, (x, y, z, nx, ny, nz) => {
        if (nz > 0.6) return M_BLUE;
        // Front sloped windshield (+y)
        if (ny > 0.35) {
          if (Math.abs(x) < 8.1 && z > 13.4 + bz && z < 19.6 + bz) {
            return Math.abs(x + z * 0.45 - 6.0) < 1.4 ? M_GL[3] : (z > 17.4 + bz ? M_GL[2] : M_GL[1]);
          }
          return M_BLUE;
        }
        // Side passenger glass windows (+x/-x) with B-pillar divider
        if (Math.abs(nx) > 0.5 && z > 13.4 + bz && z < 19.4 + bz && y > -13.0 && y < 7.6) {
          if (Math.abs(y + 1.8) < 1.1) return M_BLUE;
          return Math.abs((y + z) - 18) < 1.4 ? M_GL[3] : (z > 17.2 + bz ? M_GL[2] : M_GL[1]);
        }
        return M_BLUE;
      });
      // Cute side mirrors
      box(11.4, 7.8, 13.2 + bz, 1.3, 1.2, 1.1, M_BLUE);
      box(-11.4, 7.8, 13.2 + bz, 1.3, 1.2, 1.1, M_BLUE);
      // Chrome front & rear bumpers
      box(0, 20.8, 4.2 + bz, 10.6, 1.4, 1.5, M_CHROME);
      box(0, -20.6, 4.2 + bz, 10.6, 1.4, 1.5, M_CHROME);
      // Cute roof whip antenna
      box(0, -10.5, 23.6 + bz, 0.5, 0.5, 3.0, M_CHROME);
      ell(0, -10.5, 26.8 + bz, 0.9, 0.9, 0.9, M_CHROME);
    }, true);

    for (const p0 of prims) {
      const [bx, by] = iso(p0.c[0], p0.c[1], p0.c[2]);
      const rx = K * p0.r * 1.42 + 1, ry = K * p0.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p0, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p0.mat;
          if (p0.pat) { r = p0.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p0.id; hard[i] = p0.s ? 1 : 0;
          if (typeof r === "number") { col[i] = r; lin[i] = M_BLUE[0]; }
          else { col[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lin[i] = r[0]; }
        }
      }
    }

    // Ground contact shadow ellipse & subtle road speed lines
    for (let y = 42; y < N - 2; y++) {
      for (let x = 6; x < N - 6; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -5.6, x3 = X0 + s, y3 = Y0 + s;
        if (Math.hypot(x3 / 15.0, y3 / 24.0) > 1) continue;
        const i = y * N + x;
        if (dep[i] > -1e8) continue;
        dep[i] = x3 + y3 - 5.6; oid[i] = 99; col[i] = SH; lin[i] = SH;
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 99) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 99 && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 99) || (nR && nR !== 99) || (nU && nU !== 99) || (nD && nD !== 99)) buf[i] = OUT;
      }
    }

    // Animated cute exhaust smoke puffs rising behind rear bumper (-y)
    for (let k = 0; k < 2; k++) {
      const life = (p * 2 + k * 0.5) % 1;
      if (life > 0.88) continue;
      const [sx0, sy0] = iso(4, -23.0 - life * 8.0, 2.0 + life * 6.5);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      const r = life < 0.5 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          const px1 = sx + dx, py1 = sy + dy;
          if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2 && !buf[py1 * N + px1]) buf[py1 * N + px1] = dy < 0 ? WHITE : SM1;
        }
      }
      if (sx >= 2 && sy + r + 1 < N - 2 && !buf[(sy + r + 1) * N + sx]) buf[(sy + r + 1) * N + sx] = SM0;
    }

    // Subtle tiny road speed dashes trailing along ground
    for (let k = 0; k < 2; k++) {
      const u = (p * 3 + k * 0.5) % 1;
      const [sx0, sy0] = iso(14 - k * 4, 8 - u * 34, -5.6);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      for (let d = 0; d < 4; d++) {
        if (sx + d >= 2 && sx + d < N - 2 && sy - d >= 2 && sy - d < N - 2 && !buf[(sy - Math.floor(d * 0.5)) * N + sx + d]) {
          buf[(sy - Math.floor(d * 0.5)) * N + sx + d] = M_CHROME[1];
        }
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return veh_blue_compact_iso;
},
function(){
const veh_pickup_truck_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 46, K = 0.89;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.54) {
    const b = rgb(h), D = [22, 24, 42], L = [240, 255, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#1c1824"), SH = hx("#343248"), WHITE = hx("#ffffff");
  const M_GR = ramp("#32964c", 0.54), M_WD = ramp("#b4723c", 0.52), M_WD_D = ramp("#522a16", 0.45);
  const M_CH = ramp("#c6d0e2", 0.52), M_TR = ramp("#343044", 0.48);
  const M_GL = [hx("#244a68"), hx("#4c92c0"), hx("#98daf8"), hx("#e8faff")];
  const HL = hx("#ffdc58"), HL2 = hx("#fffbe0"), TL = hx("#e62c42"), SM0 = hx("#9ca4be"), SM1 = hx("#e6edff");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(0, ey, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl, c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function xCyl(x0, x1, cy, cz, r, mat, pat) {
    add(1, { c: [(x0 + x1) * 0.5, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else {
      const [x0, x1, cy, cz, r] = p.q;
      const uy = Y0 - cy, uz = -cz;
      const B = uy + uz, C = uy * uy + uz * uz - r * r;
      const D = B * B - 2 * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
      const xa = x0 - X0, xb = x1 - X0;
      const lo = Math.max(sa, xa), hi = Math.min(sb, xb);
      if (hi < lo) return false;
      if (sb >= xb) { s = xb; hnx = 1; hny = 0; hnz = 0; }
      else { s = sb; const y = uy + s, z = uz + s, l = Math.hypot(y, z) || 1; hnx = 0; hny = y / l; hnz = z / l; }
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function cratePat(cx, cy, cz, a, b, c) {
    return (x, y, z, nx, ny, nz) => {
      const lx = Math.abs(x - cx) / a, ly = Math.abs(y - cy) / b, lz = Math.abs(z - cz) / c;
      if (Math.abs(nx) > 0.5) {
        if (ly > 0.78 || lz > 0.78) return M_WD_D;
        if (Math.abs((y - cy) / b - (z - cz) / c) < 0.24) return M_WD;
        return ((z - cz) % 2.4 + 4) % 2.4 < 0.5 ? M_WD_D : M_WD;
      }
      if (Math.abs(ny) > 0.5) {
        if (lx > 0.78 || lz > 0.78) return M_WD_D;
        if (Math.abs((x - cx) / a - (z - cz) / c) < 0.24) return M_WD;
        return M_WD;
      }
      if (lx > 0.80 || ly > 0.80) return M_WD_D;
      return Math.abs(((x - cx) + 20) % 2.8) < 0.45 ? M_WD_D : M_WD;
    };
  }

  function render(t) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
    const p = t / P;
    const chug = Math.sin(p * Math.PI * 8) * 1.1;
    const jiggle = Math.sin(p * Math.PI * 8 - 1.2) * 1.0;
    const rot = p * Math.PI * 8;
    const bz = chug;

    prims = []; nid = 0; gid = 0; curStrong = false;

    // 4 chunky off-road tires with spinning 5-lug chrome rims!
    const wheelPat = (cy, cz) => (x, y, z, nx) => {
      const dy = y - cy, dz = z - cz, r = Math.hypot(dy, dz), a = Math.atan2(dz, dy) + rot;
      if (nx > 0.5) {
        if (r >= 5.2) return Math.sin(a * 12) > 0.25 ? ramp("#565268", 0.48) : M_TR;
        if (r >= 4.0) return M_TR;
        if (r < 1.5) return M_CH[4];
        if (r > 3.2) return M_CH;
        return Math.cos(a * 5) > 0.35 ? M_CH : M_CH[0];
      }
      return Math.sin(a * 12) > 0.25 ? ramp("#4a465e", 0.48) : M_TR;
    };
    for (const wy of [-13.5, 13.0]) {
      xCyl(-12.6, -7.8, wy, 0.2, 6.7, M_TR, wheelPat(wy, 0.2));
      xCyl(7.8, 12.6, wy, 0.2, 6.7, M_TR, wheelPat(wy, 0.2));
    }

    // Main green truck hood, lower chassis, and open cargo bed walls!
    grp(() => {
      box(0, 0, 8.2 + bz, 11.2, 21.0, 5.0, M_GR, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5 && y < -1.5 && Math.abs(x) < 9.2 && y > -19.2) return M_GR[0]; // dark bed floor
        if (nx > 0.5) {
          if (Math.abs(z - (8.4 + bz)) < 0.65) return M_GR[4];
          if ((Math.abs(y - 10.6) < 0.5 || Math.abs(y + 1.4) < 0.5) && z > 4.2 + bz) return M_GR[0];
          if (Math.abs(y - 1.4) < 1.3 && Math.abs(z - (10.0 + bz)) < 0.7) return M_CH[4];
        }
        if (ny > 0.5) {
          if (Math.abs(Math.abs(x) - 7.6) < 2.2 && Math.abs(z - (9.4 + bz)) < 2.0) return z > 10.0 + bz ? HL2 : HL;
          if (Math.abs(x) < 4.8 && Math.abs(z - (8.4 + bz)) < 2.4) return Math.abs((z - bz) % 1.4) < 0.45 ? M_CH[0] : M_CH;
        }
        if (ny < -0.5) {
          if (Math.abs(Math.abs(x) - 8.2) < 1.8 && Math.abs(z - (9.4 + bz)) < 2.0) return TL;
        }
        return M_GR;
      });
      // Cargo bed perimeter raised walls framing the wooden crates
      box(-9.8, -11.0, 14.0 + bz, 1.4, 10.0, 1.0, M_GR);
      box(9.8, -11.0, 14.0 + bz, 1.4, 10.0, 1.0, M_GR);
      box(0, -19.8, 14.0 + bz, 11.2, 1.2, 1.0, M_GR);

      // Tall boxy pickup cab on front half (+y)
      xpr(-10.4, 10.4, [[-1.6, 13.0 + bz], [11.6, 13.0 + bz], [8.6, 22.8 + bz], [-1.6, 22.8 + bz]], M_GR, (x, y, z, nx, ny, nz) => {
        if (nz > 0.6) return M_GR;
        if (ny > 0.3 && Math.abs(x) < 8.4 && z > 14.2 + bz && z < 21.4 + bz) {
          return Math.abs(x + z * 0.4 - 7.2) < 1.4 ? M_GL[3] : (z > 18.6 + bz ? M_GL[2] : M_GL[1]);
        }
        if (Math.abs(nx) > 0.5 && y > 0.2 && y < 7.8 && z > 14.4 + bz && z < 21.0 + bz) {
          return Math.abs((y + z) - 21.0) < 1.4 ? M_GL[3] : (z > 18.4 + bz ? M_GL[2] : M_GL[1]);
        }
        return M_GR;
      });
      // Chrome mirrors & amber cab roof marker lights
      box(11.6, 7.6, 15.8 + bz, 1.3, 1.1, 1.3, M_CH);
      box(-11.6, 7.6, 15.8 + bz, 1.3, 1.1, 1.3, M_CH);
      box(-4.0, 7.4, 23.4 + bz, 1.2, 0.8, 0.7, [HL, HL, HL2, HL2, WHITE]);
      box(4.0, 7.4, 23.4 + bz, 1.2, 0.8, 0.7, [HL, HL, HL2, HL2, WHITE]);
      // Heavy chrome bumpers
      box(0, 21.8, 4.4 + bz, 11.4, 1.4, 1.6, M_CH);
      box(0, -21.6, 4.4 + bz, 11.4, 1.4, 1.6, M_CH);
    }, true);

    // Two sturdy wooden cargo crates piled in the rear cargo bed (jiggling gently!)
    grp(() => {
      box(-2.4, -7.8, 18.6 + jiggle, 5.4, 5.4, 5.2, M_WD, cratePat(-2.4, -7.8, 18.6 + jiggle, 5.4, 5.4, 5.2));
      box(3.4, -15.2, 17.6 + bz, 4.8, 4.6, 4.6, M_WD, cratePat(3.4, -15.2, 17.6 + bz, 4.8, 4.6, 4.6));
    }, true);

    for (const p0 of prims) {
      const [bx, by] = iso(p0.c[0], p0.c[1], p0.c[2]);
      const rx = K * p0.r * 1.42 + 1, ry = K * p0.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p0, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p0.mat;
          if (p0.pat) { r = p0.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p0.id; hard[i] = p0.s ? 1 : 0;
          if (typeof r === "number") { col[i] = r; lin[i] = M_GR[0]; }
          else { col[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lin[i] = r[0]; }
        }
      }
    }

    // Ground contact shadow ellipse
    for (let y = 42; y < N - 2; y++) {
      for (let x = 6; x < N - 6; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -6.4, x3 = X0 + s, y3 = Y0 + s;
        if (Math.hypot(x3 / 15.5, y3 / 26.0) > 1) continue;
        const i = y * N + x;
        if (dep[i] > -1e8) continue;
        dep[i] = x3 + y3 - 6.4; oid[i] = 99; col[i] = SH; lin[i] = SH;
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 99) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 99 && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 99) || (nR && nR !== 99) || (nU && nU !== 99) || (nD && nD !== 99)) buf[i] = OUT;
      }
    }

    // Puffing exhaust smoke behind rear bed (-y)
    for (let k = 0; k < 2; k++) {
      const life = (p * 2 + k * 0.5) % 1;
      if (life > 0.88) continue;
      const [sx0, sy0] = iso(4, -24.0 - life * 8.0, 2.0 + life * 7.0);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      const r = life < 0.5 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          const px1 = sx + dx, py1 = sy + dy;
          if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2 && !buf[py1 * N + px1]) buf[py1 * N + px1] = dy < 0 ? WHITE : SM1;
        }
      }
      if (sx >= 2 && sy + r + 1 < N - 2 && !buf[(sy + r + 1) * N + sx]) buf[(sy + r + 1) * N + sx] = SM0;
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return veh_pickup_truck_iso;
},
function(){
const veh_scooter_mint_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [22, 34, 48], L = [235, 255, 250];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#1b202c"), SH = hx("#323448"), WHITE = hx("#ffffff");
  const M_MN = ramp("#4ac6b6", 0.52), M_CR = ramp("#e8d4b4", 0.46);
  const M_CH = ramp("#c6d2e6", 0.50), M_TR = ramp("#343044", 0.48);
  const HL = hx("#ffdc5a"), HL2 = hx("#fffce0"), TL = hx("#e6324a"), SM0 = hx("#9ea8c2"), SM1 = hx("#eef4ff");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(0, ey, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl, c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function xCyl(x0, x1, cy, cz, r, mat, pat) {
    add(1, { c: [(x0 + x1) * 0.5, cy, cz], q: [x0, x1, cy, cz, r], r: Math.hypot((x1 - x0) * 0.5, r), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const [x0, x1, cy, cz, r] = p.q;
      const uy = Y0 - cy, uz = -cz;
      const B = uy + uz, C = uy * uy + uz * uz - r * r;
      const D = B * B - 2 * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) * 0.5, sb = (-B + sq) * 0.5;
      const xa = x0 - X0, xb = x1 - X0;
      const lo = Math.max(sa, xa), hi = Math.min(sb, xb);
      if (hi < lo) return false;
      if (sb >= xb) { s = xb; hnx = 1; hny = 0; hnz = 0; }
      else { s = sb; const y = uy + s, z = uz + s, l = Math.hypot(y, z) || 1; hnx = 0; hny = y / l; hnz = z / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
    const p = t / P;
    const vib = Math.sin(p * Math.PI * 16) * 0.7 + Math.sin(p * Math.PI * 4) * 0.9;
    const rot = p * Math.PI * 8;
    const bz = vib;

    prims = []; nid = 0; gid = 0; curStrong = false;

    // Two spinning retro whitewall tires (front +y, rear -y)
    const wheelPat = (cy, cz) => (x, y, z, nx) => {
      const dy = y - cy, dz = z - cz, r = Math.hypot(dy, dz), a = Math.atan2(dz, dy) + rot;
      if (nx > 0.5) {
        if (r >= 5.2) return Math.sin(a * 10) > 0.3 ? ramp("#56526c", 0.48) : M_TR;
        if (r >= 3.7) return WHITE;
        if (r < 1.5) return M_CH[4];
        return Math.sin(a * 2) > -0.15 ? M_CH : M_CH[0];
      }
      return Math.sin(a * 10) > 0.3 ? ramp("#4a465e", 0.48) : M_TR;
    };
    xCyl(-2.8, 2.8, 16.0, 0.5, 6.8, M_TR, wheelPat(16.0, 0.5));
    xCyl(-2.8, 2.8, -14.0, 0.5, 6.8, M_TR, wheelPat(-14.0, 0.5));

    // Curved mint-green Vespa-style body!
    grp(() => {
      // Rear rounded engine cowl pod + chrome vent stripes + tail-light
      ell(0, -11.5, 9.2 + bz, 7.6, 11.2, 7.6, M_MN, (x, y, z, nx, ny) => {
        if (nx > 0.5 && Math.abs(y + 11.5) < 4.5 && (Math.abs(z - (10.5 + bz)) < 0.7 || Math.abs(z - (8.4 + bz)) < 0.7)) return M_CH[4];
        if (ny < -0.5 && Math.abs(x) < 2.2 && Math.abs(z - (11.5 + bz)) < 2.2) return TL;
        return M_MN;
      });
      // Flat scooter footboard deck connecting rear cowl to leg-shield
      box(0, 2.5, 3.6 + bz, 6.2, 9.5, 1.5, M_MN, (x, y, z, nx, ny, nz) => nz > 0.5 ? M_CH : M_MN);
      // Upward-swept front leg-shield apron & curved front fender
      xpr(-6.4, 6.4, [[8.2, 4.0 + bz], [13.8, 4.0 + bz], [15.8, 16.8 + bz], [11.2, 24.4 + bz], [8.8, 23.0 + bz], [11.6, 15.0 + bz]], M_MN);
      ell(0, 16.0, 6.2 + bz, 4.8, 8.2, 4.8, M_MN, (x, y, z) => z < 4.2 + bz ? null : M_MN);

      // Steering neck cowl, protruding round glowing headlight & chrome handlebars
      ell(0, 10.2, 25.0 + bz, 5.2, 4.6, 4.0, M_MN);
      ell(0, 15.4, 24.8 + bz, 3.2, 1.8, 3.4, M_CH, (x, y, z, nx, ny) => ny > 0.3 ? (z > 25.4 + bz ? HL2 : HL) : M_CH);
      // Wide chrome handlebar crossbar & dark rubber grips
      xCyl(-11.2, 11.2, 8.8, 26.2 + bz, 1.1, M_CH);
      xCyl(-12.4, -8.8, 8.8, 26.2 + bz, 1.4, M_TR);
      xCyl(8.8, 12.4, 8.8, 26.2 + bz, 1.4, M_TR);
      // Cute round chrome side mirrors rising on thin stalks
      box(9.6, 9.0, 29.8 + bz, 0.5, 0.5, 3.2, M_CH);
      ell(10.0, 9.0, 33.4 + bz, 2.4, 1.0, 2.2, M_CH);
      box(-9.6, 9.0, 29.8 + bz, 0.5, 0.5, 3.2, M_CH);
      ell(-10.0, 9.0, 33.4 + bz, 2.4, 1.0, 2.2, M_CH);

      // Contoured retro cream vinyl saddle seat!
      ell(0, -8.2, 17.4 + bz, 5.8, 10.6, 3.4, M_CR, (x, y, z) => z < 15.8 + bz ? M_CR[0] : M_CR);

      // Chrome rear luggage rack & lower exhaust muffler pipe
      box(0, -21.2, 16.5 + bz, 5.2, 4.0, 0.8, M_CH);
      box(-4.2, -18.5, 13.8 + bz, 0.6, 0.6, 3.0, M_CH);
      box(4.2, -18.5, 13.8 + bz, 0.6, 0.6, 3.0, M_CH);
      box(7.8, -14.0, 3.0 + bz, 1.4, 5.5, 1.4, M_CH);
    }, true);

    for (const p0 of prims) {
      const [bx, by] = iso(p0.c[0], p0.c[1], p0.c[2]);
      const rx = p0.r * 1.42 + 1, ry = p0.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p0, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p0.mat;
          if (p0.pat) { r = p0.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p0.id; hard[i] = p0.s ? 1 : 0;
          if (typeof r === "number") { col[i] = r; lin[i] = M_MN[0]; }
          else { col[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lin[i] = r[0]; }
        }
      }
    }

    // Ground contact shadow ellipse
    for (let y = 44; y < N - 2; y++) {
      for (let x = 8; x < N - 8; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -6.5, x3 = X0 + s, y3 = Y0 + s;
        if (Math.hypot(x3 / 10.5, y3 / 24.5) > 1) continue;
        const i = y * N + x;
        if (dep[i] > -1e8) continue;
        dep[i] = x3 + y3 - 6.5; oid[i] = 99; col[i] = SH; lin[i] = SH;
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 99) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 99 && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 99) || (nR && nR !== 99) || (nU && nU !== 99) || (nD && nD !== 99)) buf[i] = OUT;
      }
    }

    // Puttering retro exhaust puffs drifting behind scooter muffler
    for (let k = 0; k < 2; k++) {
      const life = (p * 3 + k * 0.5) % 1;
      if (life > 0.88) continue;
      const [sx0, sy0] = iso(7.5, -22.5 - life * 8.5, 3.0 + life * 6.5);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      const r = life < 0.5 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) {
          const px1 = sx + dx, py1 = sy + dy;
          if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2 && !buf[py1 * N + px1]) buf[py1 * N + px1] = dy < 0 ? WHITE : SM1;
        }
      }
      if (sx >= 2 && sy + r + 1 < N - 2 && !buf[(sy + r + 1) * N + sx]) buf[(sy + r + 1) * N + sx] = SM0;
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return veh_scooter_mint_iso;
},
function(){
const veh_city_bicycle_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 49;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [38, 28, 34], L = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  const OUT = hx("#221a28"), SH = hx("#343248"), WHITE = hx("#ffffff");
  const M_YL = ramp("#f8d44a", 0.52), M_CH = ramp("#c8d2e6", 0.50);
  const M_TR = ramp("#3c384e", 0.48), M_BR = ramp("#b4743e", 0.52), M_BR_D = ramp("#522a16", 0.45);
  const RD = hx("#e6324a"), HL = hx("#ffec78");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  function tube(a, b, r, mat, id) {
    const len3 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(len3 / Math.max(0.8, r * 0.72)));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps;
      add(2, {
        c: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
        e: [r, r, r], r, mat, id: id || ++nid, s: false
      });
    }
  }

  function plotSeg3D(a, b, col32, id, thick) {
    const len3 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(len3 * 1.4));
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const x3 = a[0] + (b[0] - a[0]) * u, y3 = a[1] + (b[1] - a[1]) * u, z3 = a[2] + (b[2] - a[2]) * u;
      const [sx0, sy0, dv] = iso(x3, y3, z3);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      for (let dy = 0; dy < thick; dy++) for (let dx = 0; dx < thick; dx++) {
        const px1 = sx + dx, py1 = sy + dy;
        if (px1 < 2 || py1 < 2 || px1 > N - 3 || py1 > N - 3) continue;
        const i = py1 * N + px1;
        if (dv > dep[i]) { dep[i] = dv; oid[i] = id; col[i] = col32; lin[i] = OUT; }
      }
    }
  }

  // True 3D spoked bicycle wheel in the YZ plane (rolling toward +Y) + shiny fender!
  function drawWheel3D(cy, cz, rot, id) {
    const R = 10.6;
    // 6 rotating silver wire spokes in 3D YZ plane
    for (let s = 0; s < 6; s++) {
      const a = rot + (s / 6) * Math.PI * 2;
      plotSeg3D([0, cy, cz], [0, cy + Math.cos(a) * (R - 2.0), cz + Math.sin(a) * (R - 2.0)], s % 2 === 0 ? M_CH[3] : M_CH[1], id, 1);
    }
    // Outer thick rubber tire torus ring + inner crisp silver metal rim!
    const segs = 40;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const yR = cy + Math.cos(a) * R, zR = cz + Math.sin(a) * R;
      const yM = cy + Math.cos(a) * (R - 1.5), zM = cz + Math.sin(a) * (R - 1.5);
      plotSeg3D([0, yR, zR], [0, yR, zR], Math.sin(a) > 0 ? M_TR[3] : M_TR[1], id, 2);
      plotSeg3D([0, yM, zM], [0, yM, zM], Math.sin(a) > 0 ? M_CH[4] : M_CH[2], id, 1);
    }
    // Silver curved mudguard fender over top half of wheel!
    for (let i = 0; i <= 18; i++) {
      const a = 0.2 + (i / 18) * (Math.PI - 0.35);
      const yF = cy + Math.cos(a) * (R + 1.4), zF = cz + Math.sin(a) * (R + 1.4);
      plotSeg3D([-1.2, yF, zF], [1.2, yF, zF], Math.sin(a) > 0.55 ? M_CH[4] : M_CH[2], id + 2, 2);
    }
    // Center axle hub
    ell(0, cy, cz, 2.2, 1.8, 1.8, M_CH);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function render(t) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
    const p = t / P;
    const rot = p * Math.PI * 4;
    const bob = Math.sin(p * Math.PI * 4) * 0.65;

    prims = []; nid = 0; gid = 0; curStrong = false;

    // Ground contact shadow ellipse
    for (let y = 46; y < N - 2; y++) {
      for (let x = 8; x < N - 8; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -6.2, x3 = X0 + s, y3 = Y0 + s;
        if (Math.hypot(x3 / 8.5, y3 / 24.5) > 1) continue;
        const i = y * N + x;
        dep[i] = x3 + y3 - 6.2; oid[i] = 99; col[i] = SH; lin[i] = SH;
      }
    }

    // Two 3D spoked wheels rolling along +Y
    drawWheel3D(16.0, 4.4, rot, 10);
    drawWheel3D(-15.6, 4.4, rot, 20);

    // Cheerful pastel-yellow mamachari step-through frame!
    grp(() => {
      // Front fork + head tube
      tube([0, 16.0, 4.4], [0, 11.4, 21.0 + bob], 1.25, M_YL, 30);
      tube([0, 10.6, 17.5 + bob], [0, 12.2, 24.8 + bob], 1.5, M_YL, 30);
      // Twin classic step-through sweeping downtubes
      tube([0, 11.2, 18.8 + bob], [0, -1.8, 4.2], 1.35, M_YL, 30);
      tube([0, 11.4, 22.8 + bob], [0, -3.5, 11.2 + bob], 1.1, M_YL, 30);
      // Seat tube, chainstays & seatstays to rear axle
      tube([0, -1.8, 4.2], [0, -6.2, 21.5 + bob], 1.35, M_YL, 30);
      tube([0, -1.8, 4.2], [0, -15.6, 4.4], 1.1, M_YL, 30);
      tube([0, -5.2, 17.4 + bob], [0, -15.6, 4.4], 1.0, M_YL, 30);

      // Chrome seatpost & padded brown leather saddle
      tube([0, -6.2, 21.5 + bob], [0, -7.0, 25.0 + bob], 1.05, M_CH, 31);
      ell(0, -7.8, 25.6 + bob, 3.6, 5.2, 2.0, M_BR);

      // Chrome handlebar stem, swept-back bars, leather grips & tiny red bell!
      tube([0, 12.2, 24.8 + bob], [0, 11.2, 29.0 + bob], 1.1, M_CH, 32);
      tube([-8.2, 7.6, 29.2 + bob], [0, 11.2, 29.0 + bob], 0.95, M_CH, 32);
      tube([8.2, 7.6, 29.2 + bob], [0, 11.2, 29.0 + bob], 0.95, M_CH, 32);
      ell(-9.0, 7.0, 29.2 + bob, 1.3, 1.8, 1.2, M_BR);
      ell(9.0, 7.0, 29.2 + bob, 1.3, 1.8, 1.2, M_BR);
      ell(4.5, 9.8, 30.8 + bob, 1.4, 1.4, 1.4, [RD, RD, RD, RD, WHITE]);

      // Iconic woven rattan front basket mounted ahead of handlebars!
      box(0, 19.6, 22.8 + bob, 5.4, 4.4, 4.6, M_BR, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(x / 4.2, (y - 19.6) / 3.2) < 1 ? M_BR_D[0] : M_BR;
        if (Math.abs((z + 20) % 2.4) < 0.6 || Math.abs(((x + y + z) + 40) % 3.0) < 0.6) return M_BR_D;
        return M_BR;
      });
      // Cute silver dynamo headlight under front basket
      ell(0, 17.6, 16.5 + bob, 1.6, 1.8, 1.6, M_CH, (x, y, z, nx, ny) => ny > 0.3 ? HL : M_CH);

      // Silver rear luggage carrier rack & tiny red reflector
      box(0, -15.2, 16.6 + bob, 4.2, 6.8, 0.8, M_CH);
      tube([-3.2, -19.2, 16.2 + bob], [-1.8, -15.6, 4.4], 0.7, M_CH, 33);
      tube([3.2, -19.2, 16.2 + bob], [1.8, -15.6, 4.4], 0.7, M_CH, 33);
      box(0, -22.2, 16.6 + bob, 1.2, 0.8, 1.4, [RD, RD, RD, RD, WHITE]);

      // Yellow chain guard cover & spinning bottom-bracket sprocket!
      box(2.0, -7.8, 4.6, 0.9, 7.6, 2.2, M_YL);
      ell(2.6, -1.8, 4.4, 0.9, 3.6, 3.6, M_CH);
    }, true);

    for (const p0 of prims) {
      const [bx, by] = iso(p0.c[0], p0.c[1], p0.c[2]);
      const rx = p0.r * 1.42 + 1, ry = p0.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p0, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p0.mat;
          if (p0.pat) { r = p0.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p0.id; hard[i] = p0.s ? 1 : 0;
          if (typeof r === "number") { col[i] = r; lin[i] = M_YL[0]; }
          else { col[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lin[i] = r[0]; }
        }
      }
    }

    // Rotating crank arm & pedal around bottom bracket (+x side!)
    const pa = rot;
    const py = -1.8 + Math.cos(pa) * 4.8;
    const pz = 4.4 + Math.sin(pa) * 4.8;
    plotSeg3D([3.4, -1.8, 4.4], [3.4, py, pz], M_CH[4], 40, 2);
    plotSeg3D([2.4, py - 1.4, pz], [5.4, py + 1.4, pz], M_TR[0], 41, 2);

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 99) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 99 && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 99) || (nR && nR !== 99) || (nU && nU !== 99) || (nD && nD !== 99)) buf[i] = OUT;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return veh_city_bicycle_iso;
}
]);
