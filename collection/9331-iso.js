window.pixelBatch("9331-iso",[
function(){
const street_drinking_fountain_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const stone = ramp("#8b94ad", 0.52);
  const ceramic = ramp("#edf3fc", 0.44);
  const metal = ramp("#95a8c4", 0.46);
  const waterPool = flat("#3fb8f0"), waterRim = flat("#99ecff"), drainDark = flat("#2d3952");
  const grass = ramp("#38a152", 0.48), grassHi = ramp("#71d46e", 0.42);
  const wEdge = hx("#175ca1"), wMid = hx("#4cc8ff"), wHi = hx("#ebfcff");

  let prims = [], drops = [], arcPts = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add({ k: 3, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7] - oz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.18;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function scr(x, y, z) {
    return [Math.round(OX + (x - y)), Math.round(OY + (x + y) * 0.5 - z)];
  }
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const ripple = (t % 12) / 12;

    // Grounded stone park base disc + cute little grass tufts around base
    cylZ(0, 0, 0, 3.2, 16.5, 15.8, stone);
    grp(() => {
      ell(-15.5, 5.5, 4.0, 2.0, 1.5, 4.2, grass);
      ell(-13.2, 8.2, 3.2, 1.5, 1.4, 3.2, grassHi);
      ell(14.5, -5.5, 3.8, 1.9, 1.4, 3.8, grass);
      ell(13.0, -2.5, 3.0, 1.4, 1.2, 2.9, grassHi);
    });

    // Tapered sculpted white ceramic pedestal column
    cylZ(0, 0, 3.2, 6.2, 11.2, 9.6, ceramic);
    cylZ(0, 0, 6.2, 24.5, 8.2, 7.6, ceramic);
    // Decorative recessed ceramic collar band
    cylZ(0, 0, 24.2, 26.8, 9.6, 11.2, ceramic);

    // Wide hollow white ceramic circular basin with shallow clear water pool & dark drain
    const basinPat = (x, y, z, inner, nz) => {
      if (inner && nz > 0.6) {
        const d = Math.hypot(x - 1.5, y - 0.5);
        if (Math.abs(d - ripple * 10.5) < 1.1) return waterRim;
        if (Math.hypot(x, y) < 2.6) return drainDark;
        return waterPool;
      }
      return ceramic;
    };
    grp(() => {
      tube(0, 0, 26.8, 35.6, 12.2, 16.2, 2.5, 31.4, ceramic, basinPat);
    }, true);

    // Silver metal faucet spout & side push-button valve mounted on upper-left rim
    grp(() => {
      cylZ(-9.6, -6.4, 34.0, 41.2, 2.1, 1.7, metal);
      ell(-8.2, -5.2, 41.6, 2.4, 2.0, 1.8, metal);
      // Angled metal spout nozzle aiming toward basin pool
      ell(-6.2, -3.5, 42.6, 1.8, 1.6, 1.6, metal);
      // Push lever button on left rim
      cylZ(-13.8, -1.2, 34.2, 37.8, 1.8, 1.6, metal);
    }, true);

    // Smooth parabolic clear aqua water arc shooting from spout into pool!
    const steps = 26;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const wx = -5.8 + u * 8.2;
      const wy = -3.2 + u * 4.2;
      const wz = 43.2 + Math.sin(u * Math.PI) * 9.5 - u * 11.4;
      const s = scr(wx, wy, wz);
      const pulse = Math.sin((u * 3.0 - t / N * 2.0) * Math.PI * 2);
      arcPts.push([s[0], s[1], pulse > 0.35 ? wHi : pulse > -0.35 ? wMid : wEdge]);
    }

    // Crisp splashing water droplets hopping around landing spot
    const land = scr(2.4, 1.0, 32.0);
    for (let k = 0; k < 4; k++) {
      const u = ((t / N * 2) + k * 0.25) % 1;
      const ang = (k - 1.5) * 0.85;
      const dx = Math.round(Math.sin(ang) * u * 7.5);
      const dy = Math.round(-Math.sin(u * Math.PI) * 6.0 - 1);
      drops.push([land[0] + dx, land[1] + dy, u < 0.5 ? wHi : wMid]);
    }
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; drops = []; arcPts = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Crisp dark edge halo around water stream so it pops beautifully against transparency
    for (const [x, y] of arcPts) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (buf[(y + dy) * S + (x + dx)] === 0) put(x + dx, y + dy, wEdge);
      }
    }
    for (const [x, y, c] of arcPts) {
      put(x, y, c);
      put(x, y - 1, wHi);
    }
    for (const [x, y, c] of drops) {
      put(x, y, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return street_drinking_fountain_iso;
},
function(){
const street_bike_rack_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 252, 245];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const steel = ramp("#9eacc9", 0.50);
  const steelHi = flat("#f5f9ff");
  const flange = ramp("#4a506b", 0.52);
  const curb = ramp("#6b738f", 0.48);
  const blueRef = ramp("#236ee8", 0.50);
  const blueRefHi = flat("#d4f2ff");
  const sparkB = hx("#85ccff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const sheenPos = -30 + (t / N) * 62;
    const metalPat = (x, y, z) => {
      const d = Math.abs((x - y * 0.8 + z * 0.35) - sheenPos);
      if (d < 2.4) return steelHi;
      return steel;
    };

    // Subtle slim concrete base rail strip anchoring the 3 arches
    box(0, 0, 1.2, 16.5, 14.2, 1.2, curb);

    // Three sleek inverted-U silver bike-rack arches lined side-by-side along y
    const ys = [-9.8, 0, 9.8];
    for (let idx = 0; idx < 3; idx++) {
      const ay = ys[idx];
      const isOuter = idx === 2;
      const span = 10.6;
      grp(() => {
        // Bolted dark circular base flange plates
        cylZ(-span, ay, 2.4, 3.9, 3.4, 3.2, flange);
        cylZ(span, ay, 2.4, 3.9, 3.4, 3.2, flange);

        // Two sturdy vertical steel legs
        cylZ(-span, ay, 3.9, 17.8, 1.95, 1.95, steel, metalPat);
        cylZ(span, ay, 3.9, 17.8, 1.95, 1.95, steel, metalPat);

        // Smooth curved inverted-U semicircular arch top!
        for (let k = 0; k <= 16; k++) {
          const a = Math.PI * (k / 16);
          const ax = -Math.cos(a) * span;
          const az = 17.8 + Math.sin(a) * 10.6;
          ell(ax, ay, az, 2.15, 2.15, 2.15, steel, metalPat);
        }

        // Crisp cobalt-blue safety reflector sleeves mounted on outer legs!
        if (isOuter || idx === 0) {
          const refMat = (x, y, z) => {
            const d = Math.abs((x - y * 0.8 + z * 0.35) - sheenPos);
            return d < 2.8 ? blueRefHi : blueRef;
          };
          cylZ(span, ay, 11.2, 15.2, 2.35, 2.35, blueRef, refMat);
          cylZ(-span, ay, 11.2, 15.2, 2.35, 2.35, blueRef, refMat);
        }
      }, true);
    }

    // Crisp sparkle on front blue safety reflector
    const sx = Math.round(OX + (10.6 - 9.8));
    const sy = Math.round(OY + (10.6 + 9.8) * 0.5 - 14.5);
    const k = [0, 1, 2, 3, 2, 1, 0][((t + 6) % 24) < 7 ? ((t + 6) % 24) : 0];
    if (k > 0) sparks.push([sx, sy, k, sparkB]);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return street_bike_rack_iso;
},
function(){
const street_road_mirror_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const orange = ramp("#eb661c", 0.54);
  const metal = ramp("#98a7bf", 0.48);
  const poleWhite = ramp("#e6edf7", 0.42);
  const sky0 = flat("#2c6bc4"), sky1 = flat("#5ba8ff"), sky2 = flat("#b3e0ff");
  const cloud = flat("#fffefd");
  const hill = flat("#437f57");
  const road = flat("#5d6680");
  const sheen = flat("#ffffff");
  const sparkY = hx("#fff2a8");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function cylY(cx, cz, y0, y1, r, mat) {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    const pl = [];
    for (let i = 0; i < 24; i++) {
      const p = pts[i], q = pts[(i + 1) % 24];
      const ex = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ex, ez);
      const a = ez / l, b = -ex / l;
      pl.push(a, 0, b, a * p[0] + b * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    add({ k: 0, pl, c: [cx, (y0 + y1) * 0.5, cz], r: Math.hypot(r, (y1 - y0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function box(cx, cy, cz, a, b, c, mat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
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
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const cloudShift = Math.sin(ph) * 2.5;
    const sweep = -22 + (t / N) * 44;

    // Sturdy base flange & orange-white striped Japanese curve-mirror post
    cylZ(0, 0, 0, 3.0, 10.6, 10.0, metal);
    cylZ(0, 0, 3.0, 5.2, 6.8, 6.2, metal);
    const polePat = (x, y, z) => (Math.floor((z - 5) / 4.2) % 2 === 0) ? orange : poleWhite;
    cylZ(0, 0, 5.2, 27.5, 2.5, 2.5, poleWhite, polePat);
    box(0, 0.5, 26.8, 4.2, 2.8, 1.8, metal);

    // Orange smooth top rain-hood visor arcing cleanly above the mirror rim!
    grp(() => {
      for (let i = 0; i <= 32; i++) {
        const a = Math.PI * (0.08 + 0.84 * i / 32);
        const vx = Math.cos(a) * 14.8;
        const vz = 40.2 + Math.sin(a) * 14.8;
        ell(vx, 3.2, vz, 1.9, 3.6, 1.8, orange);
      }
    });

    // Main circular orange protective housing rim
    grp(() => {
      cylY(0, 40.2, -3.4, 2.4, 15.2, orange);
    }, true);

    // Real 3D convex glass mirror dome reflecting blue sky, cloud, green hill & road!
    const mirrorPat = (x, y, z) => {
      const u = x / 12.6, v = (z - 40.2) / 12.6;
      const sh = (x + (z - 40.2) * 0.72) - sweep;
      if (sh > -1.7 && sh < 1.7) return sheen;
      // Curved horizon bulge from convexity
      const hz = -0.34 - u * u * 0.14;
      if (v < hz - 0.14) return road;
      if (v < hz + 0.08) return hill;
      // Drifting fluffy cloud reflection inside upper sky
      const cu = u - 0.08 - cloudShift * 0.1;
      if (Math.hypot(cu, (v - 0.34) * 1.45) < 0.25 || Math.hypot(cu + 0.28, (v - 0.28) * 1.65) < 0.2) {
        return cloud;
      }
      if (v > 0.48) return sky0;
      if (v > 0.06) return sky1;
      return sky2;
    };
    grp(() => {
      ell(0, 1.8, 40.2, 12.6, 3.8, 12.6, sky1, mirrorPat);
    }, true);

    // Sparkle glint on upper-left glossy mirror edge
    const sx = Math.round(OX - 6 - 4), sy = Math.round(OY + (-6 + 4) * 0.5 - 48);
    const k = [0, 1, 2, 3, 2, 1, 0][(t % 18) < 7 ? (t % 18) : 0];
    if (k > 0) sparks.push([sx, sy, k, sparkY]);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return street_road_mirror_iso;
},
function(){
const street_bollards_chain_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  const red = ramp("#e84148", 0.54);
  const white = ramp("#edf3fc", 0.44);
  const baseDark = ramp("#454a66", 0.52);
  const silver = ramp("#a5b4cf", 0.48);
  const glintW = ramp("#ffffff", 0.15);

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    const sag = 15.5 + Math.cos(ph * 2) * 1.4;
    const glintZ = 4 + (t / N) * 38;

    const stripePat = (x, y, z) => {
      if (Math.abs(z - glintZ) < 1.5) return glintW;
      return Math.floor(z / 6.2) % 2 === 0 ? white : red;
    };

    // Two chunky red-and-white striped cylindrical bollards separated in isometric space!
    const posts = [[-16.5, 6.5], [16.5, -6.5]];
    for (const [px, py] of posts) {
      grp(() => {
        cylZ(px, py, 0, 2.8, 7.6, 7.2, baseDark);
        cylZ(px, py, 2.8, 36.2, 4.3, 4.3, red, stripePat);
        ell(px, py, 36.2, 4.4, 4.4, 4.1, red);
      }, true);
    }

    // Small silver mounting eye-rings facing inward
    ell(-12.2, 4.8, 29.0, 1.8, 1.8, 2.0, silver);
    ell(12.2, -4.8, 29.0, 1.8, 1.8, 2.0, silver);

    // Gently swaying drooping silver metallic chain links in a real 3D catenary!
    const nLinks = 15;
    grp(() => {
      for (let i = 0; i <= nLinks; i++) {
        const u = i / nLinks;
        const s = Math.sin(u * Math.PI);
        const cx = -11.5 + u * 23.0;
        const cy = 4.6 - u * 9.2 + s * sway;
        const cz = 29.0 - s * sag;
        // Alternate link orientation for crisp chain-ring silhouette
        if ((i & 1) === 0) {
          ell(cx, cy, cz, 2.1, 1.35, 1.55, silver);
        } else {
          ell(cx, cy, cz, 1.4, 1.9, 2.1, silver);
        }
      }
    }, true);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.8 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return street_bollards_chain_iso;
},
function(){
const street_manhole_round_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len);
  const OX = 40, OY = 46;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const iron = ramp("#505875", 0.54);
  const ironTop = ramp("#6f7b9e", 0.48);
  const ironTrough = flat("#31364d");
  const wave = flat("#5995ad");
  const waveHi = flat("#99d1de");
  const flower = flat("#cf7d8d");
  const flowerHi = flat("#f5c2ca");
  const gold = flat("#e0b03b");
  const sheen = flat("#f5f9ff");
  const sparkY = hx("#fff2a8");

  let sparks = [];
  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function render(t) {
    sparks = [];
    const sweep = -36 + (t / N) * 72;
    const R = 22.8;
    const H = 5.6;

    col.fill(0); dep.fill(-1e9); buf.fill(0);

    // True 2:1 isometric raycasted thick round iron manhole slab with raised decorative relief!
    const z0 = 0, z1 = H;
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const A = 2, B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - R * R;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D);
        const sa = (-B - sq) / A, sb = (-B + sq) / A;
        const za = z0, zb = z1;
        const lo = sa > za ? sa : za;
        let hs, hnx, hny, hnz;
        if (sb >= zb) {
          if (zb < lo) continue;
          hs = zb; hnx = 0; hny = 0; hnz = 1;
        } else {
          if (sb < lo) continue;
          hs = sb;
          const hx1 = X0 + hs, hy1 = Y0 + hs, l = Math.hypot(hx1, hy1) || 1;
          hnx = hx1 / l; hny = hy1 / l; hnz = 0;
        }
        const wx = X0 + hs, wy = Y0 + hs;
        let c;
        if (hnz > 0.5) {
          const r = Math.hypot(wx, wy) / R;
          const ang = Math.atan2(wy, wx);
          // Metallic diagonal sheen band sweeping across raised reliefs
          const sd = Math.abs((wx - wy * 0.72) - sweep);
          let kind = 0; // 0=trough, 1=iron ridge, 2=wave relief, 3=flower petal, 4=gold pistil
          if (r > 0.90) {
            kind = ((Math.floor((ang + Math.PI) / (Math.PI / 8)) & 1) === 0 || r > 0.95) ? 1 : 0;
          } else if (r > 0.84) {
            kind = 0;
          } else if (r > 0.79) {
            kind = 1;
          } else if (r > 0.44) {
            // Seigaiha concentric wave scallop pattern on real world coordinates!
            const rx = wx / R * 4.2, ry = wy / R * 4.2;
            const row = Math.floor(ry + 4.5);
            const off = (row & 1) ? 0.5 : 0.0;
            const cx = ((rx + 4.5 + off) % 1.0) - 0.5;
            const cy = ((ry + 4.5) % 1.0) - 0.15;
            const wd = Math.hypot(cx, cy);
            kind = ((wd > 0.36 && wd < 0.54) || (wd > 0.12 && wd < 0.25)) ? 2 : 0;
          } else if (r > 0.38) {
            kind = 1;
          } else if (r > 0.13) {
            // 6-petal sakura/camellia raised relief center emblem!
            const lobe = 0.26 + 0.13 * Math.cos(ang * 6.0);
            kind = (r < lobe && Math.abs(Math.sin(ang * 3.0)) > 0.18) ? 3 : 0;
          } else {
            kind = r < 0.09 ? 4 : 0;
          }

          // Pry-slot notches near outer rim
          if (r > 0.84 && r < 0.94 && (Math.abs(wx) < 2.2)) kind = 0;

          if (kind === 0) c = sd < 1.1 ? ironTop[2] : ironTrough[2];
          else if (kind === 1) c = sd < 2.2 ? sheen[2] : ironTop[3];
          else if (kind === 2) c = sd < 2.2 ? sheen[2] : sd < 4.5 ? waveHi[2] : wave[2];
          else if (kind === 3) c = sd < 2.2 ? sheen[2] : sd < 4.5 ? flowerHi[2] : flower[2];
          else c = sd < 2.5 ? sheen[2] : gold[2];
        } else {
          // Thick beveled vertical iron outer skirt
          const sd = Math.abs((wx - wy * 0.72) - sweep);
          c = sd < 1.8 ? ironTop[3] : iron[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        }
        const i = y * S + x;
        col[i] = c;
        buf[i] = c;
        dep[i] = X0 + Y0 + 3 * hs;
      }
    }

    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Crisp twinkle on the golden flower center right as sheen crosses
    const k = [0, 1, 2, 3, 2, 1, 0][(t >= 15 && t <= 21) ? (t - 15) : 0];
    if (k > 0) sparks.push([OX, Math.round(OY - H), k, sparkY]);
    for (const q of sparks) {
      const r = q[2];
      const put = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < S - 2 && py0 < S - 2) buf[py0 * S + px0] = cc; };
      put(q[0], q[1], WHITE);
      for (let kk = 1; kk <= r; kk++) {
        const cc = kk === r ? q[3] : WHITE;
        put(q[0] - kk, q[1], cc); put(q[0] + kk, q[1], cc);
        put(q[0], q[1] - kk, cc); put(q[0], q[1] + kk, cc);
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
return street_manhole_round_iso;
},
function(){
const street_public_clock_iso = (() => {
  const S = 80, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  const silver = ramp("#a6b5cc", 0.50);
  const silverHi = ramp("#dce6f5", 0.40);
  const navy = ramp("#283d73", 0.54);
  const screenBg = flat("#11172b");
  const ledOff = flat("#3d2f18");
  const ledDim = flat("#d99c14");
  const ledBright = flat("#ffd93b");
  const ledPeak = flat("#fff8ba");
  const cyanEdge = flat("#58b8ff");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i + 1] + P[i + 2];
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function build(t) {
    const colonOn = (t % 12) < 6;
    const wavePos = (t / N) * 14;

    // Stepped circular heavy metallic base pedestal
    cylZ(0, 0, 0, 3.2, 12.2, 11.6, silver);
    cylZ(0, 0, 3.2, 6.0, 9.2, 8.2, silverHi);

    // Twin-ribbed silver column with front maintenance hatch
    grp(() => {
      box(0, 0, 16.5, 4.4, 3.4, 10.6, silver, (x, y, z, nz, ny) => {
        if (ny > 0.6 && Math.abs(x) < 2.8 && z > 10.5 && z < 16.5) {
          return (Math.abs(x) > 2.2 || z < 11.2 || z > 15.8) ? navy : silverHi;
        }
        return silver;
      });
      box(0, 0, 27.6, 8.2, 4.2, 2.0, navy);
    });

    // Wide horizontal navy-blue LED station display housing with glowing yellow abstract dot matrix!
    // NO readable text — rhythmic abstract horizontal/vertical dot bars + blinking colon pulse!
    const ledPat = (x, y, z, nz, ny) => {
      if (ny > 0.6) {
        if (Math.abs(x) > 19.6 || z < 32.0 || z > 46.8) {
          // Subtle cyan trim groove along outer navy bezel
          if (Math.abs(z - 48.0) < 0.8 && Math.abs(x) < 18.0) return cyanEdge;
          return navy;
        }
        // Abstract LED dot-matrix grid (13 cols x 5 rows of crisp square dots)
        const gx = Math.floor((x + 19.0) / 2.9);
        const gz = Math.floor((z - 32.8) / 2.75);
        const lx = (x + 19.0) - gx * 2.9;
        const lz = (z - 32.8) - gz * 2.75;
        if (gx >= 0 && gx < 13 && gz >= 0 && gz < 5 && lx > 0.45 && lx < 2.25 && lz > 0.45 && lz < 2.15) {
          // Center twin blinking colon dots
          if (gx === 6) {
            if (gz === 1 || gz === 3) return colonOn ? ledPeak : ledOff;
            return screenBg;
          }
          // Left & right symmetrical abstract geometric pulse patterns (non-text!)
          const d = Math.abs(gx - 6);
          const lit = (gz === 0 || gz === 4) ? (d !== 3) : (gz === 2 ? (d === 2 || d === 5) : (d === 1 || d === 4 || d === 5));
          if (!lit) return ledOff;
          const dist = Math.abs(gx - wavePos);
          if (dist < 1.3) return ledPeak;
          if (dist < 2.8) return ledBright;
          return ledDim;
        }
        return screenBg;
      }
      if (nz > 0.6 && Math.abs(x) > 20.5) return silverHi;
      return navy;
    };

    grp(() => {
      box(0, 0, 39.4, 21.8, 5.2, 9.8, navy, ledPat);
      // Slight silver brushed visor cap & end brackets
      box(0, 1.4, 49.5, 22.0, 5.8, 0.9, silverHi);
    }, true);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hnz, hny) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return street_public_clock_iso;
},
function(){
const deco_wind_chime_glass_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const red = ramp("#e8424d", 0.52);
  const gold = hx("#ffd24a");
  const glass0 = hx("#1a528c"), glass1 = hx("#3389d4"), glass2 = hx("#6bc4f5"), glass3 = hx("#b2ebff"), glass4 = hx("#e8fbff");
  const fish0 = hx("#b8221e"), fish1 = hx("#f24e35"), fish2 = hx("#ffad85");
  const cordC = hx("#bd223b"), cordDark = hx("#73132b");
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { col[y * S + x] = c; buf[y * S + x] = c; }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const domeSway = Math.sin(ph) * 1.4;
    const beadSway = Math.sin(ph - 0.55) * 4.2;
    const stripBaseX = OX + Math.sin(ph - 0.9) * 5.2;
    const stripSwing = Math.sin(ph - 1.35) * 9.5;

    // 1. Top red silk hanging loop knot
    const cx = OX + domeSway, cy = 22.5, R = 14.5;
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.10) {
      put(Math.round(OX + Math.cos(a) * 3.8), Math.round(9 + Math.sin(a) * 3.6), cordC);
      put(Math.round(OX + Math.cos(a) * 2.8), Math.round(9 + Math.sin(a) * 2.6), cordDark);
    }
    line(OX, 9, cx, cy - R + 1, cordC);

    // 2. Back half of translucent isometric glass bell dome (solid rim edge + Bayer tint!)
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R * 0.72); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // Cut bottom opening tilted slightly in 2:1 iso perspective
        if (v > 0.52 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.22) continue;
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 > 0.78) put(x, y, u < 0 ? glass2 : glass0);
        else if (dither < 0.38) put(x, y, v < 0 ? glass1 : glass2);
      }
    }

    // 3. Red glass clapper bead & internal hanging string inside bell!
    const bx = Math.round(cx + beadSway * 0.8), by = Math.round(cy + 10.5);
    line(cx, cy - R + 2, bx, by, cordDark);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7.8) {
          const nz = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / 8.5));
          const l = (dx / 3 * LX + dy / 3 * -LY + nz * LZ) / LL;
          put(bx + dx, by + dy, red[shade(l)]);
        }
      }
    }
    put(bx - 1, by - 1, WHITE);

    // 4. Lower red silk string + fluttering wide crimson tanzaku paper strip (NO text!)
    const sTopX = bx, sTopY = by + 3;
    const sBotX = stripBaseX, sBotY = 44;
    line(sTopX, sTopY, sBotX, sBotY, cordC);
    line(sTopX + 1, sTopY, sBotX + 1, sBotY, cordDark);

    const stripH = 26;
    for (let j = 0; j < stripH; j++) {
      const s = j / (stripH - 1);
      const sx = sBotX + stripSwing * Math.pow(s, 1.32);
      const sy = sBotY + j;
      const halfW = 5.4 + Math.sin(s * Math.PI * 0.7) * 0.4;
      const twist = Math.cos(ph - 1.35) * s * 0.35;
      for (let dx = -halfW; dx <= halfW; dx += 0.5) {
        const px0 = Math.round(sx + dx);
        const nx = dx / halfW;
        if (j === stripH - 2) put(px0, sy, gold);
        else {
          const l = -0.35 * nx + twist + 0.25;
          put(px0, sy, red[shade(l)]);
        }
      }
    }

    // 5. Front glossy curved 3D glass bell dome shell + painted vermilion goldfish motif!
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R * 0.85); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / R, v = (y - cy) / R;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        // Open curved lower mouth in 2:1 isometric ellipse!
        const mouthFront = 0.52 + Math.sqrt(Math.max(0, 1 - u * u)) * 0.24;
        if (v > mouthFront) continue;
        // Painted bright goldfish curving across front-right/lower wall of dome
        const fx = u - 0.14, fy = v - 0.16;
        const inFish = (Math.hypot(fx * 1.45, fy * 2.15) < 0.30) ||
          (fx > 0.12 && fx < 0.38 && Math.abs(fy) < (fx - 0.08) * 0.82);
        if (inFish) {
          if (Math.hypot(fx + 0.12, fy + 0.03) < 0.045) put(x, y, OUT);
          else put(x, y, fy < -0.02 ? fish2 : fx < 0.16 ? fish1 : fish0);
          continue;
        }
        // Bright curved rim ring & crisp lower mouth edge
        if (Math.abs(v - mouthFront) < 0.08) { put(x, y, u < 0 ? glass4 : glass1); continue; }
        if (d2 > 0.84) { put(x, y, (u < 0.15 && v < 0.25) ? glass3 : glass0); continue; }
        // Bold curved upper-left glossy glass highlight crescent hugging spherical rim
        const rr = Math.sqrt(d2);
        const ang = Math.atan2(v, u);
        if (rr > 0.62 && rr < 0.77 && ang > -2.75 && ang < -1.85) { put(x, y, glass4); continue; }
        if (rr > 0.56 && rr < 0.70 && ang > 2.65 && ang < 3.05) { put(x, y, glass3); continue; }
        // Subtle Bayer ordered-dither cyan shimmer tint (keeps interior bead clearly visible!)
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (dither < 0.24 && Math.hypot(x - bx, y - by) > 4.2) {
          put(x, y, (u + v < -0.2) ? glass3 : glass2);
        }
      }
    }
    // Crisp gleaming white dot inside upper-left glass highlight
    put(Math.round(cx - 7), Math.round(cy - 6), WHITE);
    put(Math.round(cx - 6), Math.round(cy - 7), WHITE);

    // 1px dark exterior silhouette outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    // Twinkle sparkle on upper-left glass bell!
    const kt = (t % 24) < 7 ? (t % 24) : 0;
    const kr = [0, 1, 2, 3, 2, 1, 0][kt];
    if (kr > 0) {
      const sx = Math.round(cx - 10), sy = Math.round(cy - 8);
      const sp = (px0, py0, cc) => { if (px0 >= 2 && py0 >= 2 && px0 < S - 2 && py0 < S - 2) buf[py0 * S + px0] = cc; };
      sp(sx, sy, WHITE);
      for (let k = 1; k <= kr; k++) {
        const cc = k === kr ? glass3 : WHITE;
        sp(sx - k, sy, cc); sp(sx + k, sy, cc); sp(sx, sy - k, cc); sp(sx, sy + k, cc);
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
return deco_wind_chime_glass_iso;
},
function(){
const deco_table_plant_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 62;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");

  const pot = ramp("#e8eef7", 0.44);
  const soil = ramp("#573628", 0.54);
  const soilSpeck = flat("#96694a");
  const stem = ramp("#246e48", 0.50);
  const leafFront = ramp("#3bb055", 0.50);
  const leafBright = ramp("#6ad964", 0.44);
  const leafBack = ramp("#1f7344", 0.52);
  const leafVein = flat("#c8ff99");
  const sparkY = hx("#fff2a8");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add({ k: 3, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    hin = false;
    if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + hs, y = uy + hs, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7] - oz;
            if (sf >= wall) { hs = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              hs = wall;
              const wx = ux + hs, wy = uy + hs, l = Math.hypot(wx, wy) || 1;
              hnx = -wx / l; hny = -wy / l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  // Plump heart-shaped 3D leaf built from twin rounded lobes + tapered tip ellipsoid cluster!
  function addHeartLeaf(cx, cy, cz, dirAng, scale, mat, isBack) {
    const ca = Math.cos(dirAng), sa = Math.sin(dirAng);
    const px = -sa, py = ca;
    const lobeR = 4.6 * scale;
    grp(() => {
      // Twin upper heart lobes
      ell(cx + px * 2.5 * scale - ca * 1.4 * scale, cy + py * 2.5 * scale - sa * 1.4 * scale, cz + 1.2 * scale, lobeR, lobeR, 1.8 * scale, mat);
      ell(cx - px * 2.5 * scale - ca * 1.4 * scale, cy - py * 2.5 * scale - sa * 1.4 * scale, cz + 1.2 * scale, lobeR, lobeR, 1.8 * scale, mat);
      // Tapered mid body & pointed leaf tip
      ell(cx + ca * 2.2 * scale, cy + sa * 2.2 * scale, cz + 0.3 * scale, 4.4 * scale, 4.4 * scale, 1.6 * scale, mat);
      ell(cx + ca * 5.2 * scale, cy + sa * 5.2 * scale, cz - 0.8 * scale, 2.7 * scale, 2.7 * scale, 1.2 * scale, isBack ? mat : leafBright, (x, y) => {
        const d = Math.abs((x - cx) * px + (y - cy) * py);
        return (!isBack && d < 0.7) ? leafVein : (isBack ? mat : leafBright);
      });
    }, true);
  }

  function build(t) {
    const ph = t / N * Math.PI * 2;
    const soilPat = (x, y, z, inner, nz) => {
      if (inner && nz > 0.6) {
        return (((Math.round(x * 1.5) * 7 + Math.round(y * 1.5) * 13) & 7) === 0) ? soilSpeck : soil;
      }
      return pot;
    };

    // Ceramic saucer base plate + rounded matte-white ceramic pot
    cylZ(0, 0, 0, 2.8, 12.2, 13.4, pot);
    grp(() => {
      cylZ(0, 0, 2.8, 10.2, 10.6, 13.6, pot);
      tube(0, 0, 10.2, 20.6, 13.6, 12.8, 2.2, 18.8, pot, soilPat);
    }, true);

    // 7 plump heart-shaped emerald pothos leaves arching radially in gentle breeze!
    const leaves = [
      // [angle, dist, zHeight, scale, mat, back, phaseOff]
      [-2.35, 11.5, 36.0, 0.95, leafBack, true, 0.2],
      [-0.85, 11.8, 37.5, 1.00, leafBack, true, 1.0],
      [-1.55, 8.2, 43.2, 1.05, leafFront, false, 1.8],
      [2.65, 12.2, 31.8, 1.00, leafFront, false, 2.5],
      [0.25, 12.6, 32.5, 1.02, leafFront, false, 3.2],
      [1.80, 11.2, 29.0, 0.96, leafBright, false, 4.0],
      [0.95, 7.6, 37.0, 0.92, leafBright, false, 4.8]
    ];
    for (const [ang, dist, lz, sc, mat, back, pOff] of leaves) {
      const sway = Math.sin(ph + pOff) * 1.4;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const tx = ca * dist + sway * -sa;
      const ty = sa * dist + sway * ca;
      const tz = lz + Math.cos(ph * 1 + pOff) * 0.8;
      // Arched green stem connecting soil center to leaf
      grp(() => {
        for (let k = 0; k <= 5; k++) {
          const u = k / 5;
          ell(tx * u * 0.8, ty * u * 0.8, 19.2 + (tz - 19.2) * Math.sqrt(u), 1.15, 1.15, 1.2, stem);
        }
      });
      addHeartLeaf(tx, ty, tz, ang, sc, mat, back);
    }

    // Soft sparkle twinkle on upper bright heart leaf
    const kt = (t % 24) < 7 ? (t % 24) : 0;
    const r = [0, 1, 2, 3, 2, 1, 0][kt];
    if (r > 0) sparks.push([OX - 4, 15, r, sparkY]);
  }

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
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
return deco_table_plant_iso;
},
function(){
const deco_star_garland_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 40;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.50) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const twine = hx("#a37b56"), twineHi = hx("#deb98a"), brass = hx("#ffd63b"), brassDark = hx("#a36b14");

  const ramps = [
    ramp("#ffd63b", 0.48), // Yellow
    ramp("#42b3f5", 0.52), // Sky blue
    ramp("#f06299", 0.50), // Pink
    ramp("#ffd63b", 0.48), // Yellow
    ramp("#42b3f5", 0.52)  // Sky blue
  ];

  function put(x, y, c) {
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) { col[y * S + x] = c; buf[y * S + x] = c; }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      put(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    }
  }

  // Faceted 3D origami 5-pointed star projected in 2:1 isometric depth with side rim!
  function drawIsoStar(cx, cy, rOut, rIn, rot, r, lit) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.5 + rot + i * Math.PI / 5;
      const rad = (i & 1) === 0 ? rOut : rIn;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    const inside = (x, y) => {
      let ok = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1] - 0.01;
        const xj = pts[j][0], yj = pts[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ok = !ok;
      }
      return ok;
    };
    // Back extruded isometric thickness slab (+2, +1) for genuine 3D paper-origami depth!
    for (let dy = -rOut - 2; dy <= rOut + 3; dy++) {
      for (let dx = -rOut - 2; dx <= rOut + 3; dx++) {
        const x = Math.round(cx + dx + 2), y = Math.round(cy + dy + 1);
        if (inside(cx + dx, cy + dy)) put(x, y, r[0]);
      }
    }
    // Front faceted origami star catching top-left directional light per wedge!
    for (let dy = -rOut - 2; dy <= rOut + 2; dy++) {
      for (let dx = -rOut - 2; dx <= rOut + 2; dx++) {
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (!inside(x, y)) continue;
        const d = Math.hypot(dx, dy);
        if (lit && d < rOut * 0.42) { put(x, y, WHITE); continue; }
        const ang = Math.atan2(dy, dx) - rot;
        const sec = Math.floor(((ang + Math.PI * 2.5) % (Math.PI * 2)) / (Math.PI / 5)) & 1;
        const l = -0.45 * (dx / rOut) - 0.55 * (dy / rOut) + (sec ? 0.25 : -0.18);
        if (lit) put(x, y, l > 0.05 ? r[4] : r[3]);
        else put(x, y, l > 0.42 ? r[4] : l > 0.12 ? r[3] : l > -0.22 ? r[2] : r[1]);
      }
    }
    put(Math.round(cx), Math.round(cy), WHITE);
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    const ph = t / N * Math.PI * 2;
    const dip = 16.0 + Math.sin(ph) * 1.4;

    // True 2:1 isometric diagonal catenary rope coordinates from upper-left to lower-right!
    function cordAt(u) {
      const x = 11 + u * 58;
      const y = 14 + u * 21 + Math.sin(u * Math.PI) * dip;
      return [x, y];
    }

    // Thick braided twine cord with top highlight strand
    for (let i = 0; i < 60; i++) {
      const u = i / 59;
      const [cx, cy] = cordAt(u);
      put(Math.round(cx), Math.round(cy), twine);
      put(Math.round(cx), Math.round(cy) - 1, twineHi);
    }

    // Brass mounting wall pins at both ends
    for (const u of [0, 1]) {
      const [px0, py0] = cordAt(u);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) put(Math.round(px0) + dx, Math.round(py0) + dy, dx + dy < 0 ? brass : brassDark);
        }
      }
    }

    // Five plump 3D origami stars hanging along the diagonal swag taking turns twinkling!
    const us = [0.16, 0.33, 0.50, 0.67, 0.84];
    const lens = [13, 15, 17, 15, 13];
    const active = Math.floor(t / (N / 5)) % 5;
    const local = t % Math.round(N / 5);
    const sparks = [];

    for (let i = 0; i < 5; i++) {
      const [ax, ay] = cordAt(us[i]);
      const swing = Math.sin(ph + i * 1.15) * 0.28;
      const bx = ax + Math.sin(swing) * lens[i];
      const by = ay + Math.cos(swing) * lens[i];
      line(ax, ay + 1, bx, by - 4, twine);
      const isLit = i === active && local < 5;
      drawIsoStar(bx, by, 7.2, 3.2, swing * 0.85, ramps[i], isLit);
      if (isLit && local >= 1 && local <= 3) {
        sparks.push([Math.round(bx), Math.round(by - 9), local === 2 ? 3 : 2, ramps[i][4]]);
      }
    }

    // 1px dark exterior silhouette outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }
    for (const [sx, sy, kr, cc] of sparks) {
      const sp = (px0, py0, c0) => { if (px0 >= 2 && py0 >= 2 && px0 < S - 2 && py0 < S - 2) buf[py0 * S + px0] = c0; };
      sp(sx, sy, WHITE);
      for (let k = 1; k <= kr; k++) {
        const c0 = k === kr ? cc : WHITE;
        sp(sx - k, sy, c0); sp(sx + k, sy, c0); sp(sx, sy - k, c0); sp(sx, sy + k, c0);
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
return deco_star_garland_iso;
},
function(){
const deco_snow_globe_tree_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 64;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [37, 23, 40], L = [255, 250, 238];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffefd");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const redBase = ramp("#d9363a", 0.55);
  const gold = ramp("#ffcf4a", 0.45);
  const snow = ramp("#dce8f7", 0.35);
  const tree = ramp("#248548", 0.54);
  const trunk = ramp("#6b3e26", 0.52);
  const bRed = flat("#ff5c5c"), bGold = flat("#ffe875");
  const backNight0 = hx("#17284f"), backNight1 = hx("#23427a"), backNight2 = hx("#3968a8");
  const glassRim = hx("#b8e7ff"), glassArc = hx("#f2fbff"), glassTint = hx("#87c6f0");
  const snowDot = hx("#fffefd"), snowDotDim = hx("#cce3ff");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(o) {
    o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
    add({ k: 1, c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2] - oz, zb = q[3] - oz;
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        hs = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        hs = sb;
        const x = ux + hs, y = uy + hs, r = q[4] + kk * (oz + hs - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez;
      const C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      hs = (-B + Math.sqrt(D)) / A;
      const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz;
      const l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hlx = ox + hs; hly = oy + hs; hlz = oz + hs;
    return true;
  }

  function shade(l) { return l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.40 ? 1 : 0; }
  const LX = -0.25, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);

  const FLAKES = [
    [-12, 0.04, 1, 0.2], [-7, 0.25, 1, 1.4], [-2, 0.12, 0, 2.6], [5, 0.07, 1, 3.1],
    [11, 0.32, 0, 4.5], [14, 0.18, 0, 5.2], [-14, 0.55, 0, 0.9], [-9, 0.72, 1, 2.1],
    [-1, 0.62, 0, 3.8], [6, 0.58, 1, 1.7], [12, 0.76, 0, 4.9], [-10, 0.44, 0, 0.5],
    [2, 0.38, 0, 2.9], [8, 0.42, 0, 4.1], [-5, 0.85, 0, 5.7], [4, 0.80, 0, 1.1]
  ];

  function build() {
    // Stepped glossy crimson-red wooden base with decorative golden trim band
    grp(() => {
      cylZ(0, 0, 0, 3.2, 17.5, 16.5, redBase);
      cylZ(0, 0, 3.2, 9.8, 15.8, 14.5, redBase, (x, y, z) => (z > 5.0 && z < 6.8) ? gold : redBase);
      cylZ(0, 0, 9.8, 12.2, 14.5, 15.2, redBase);
    }, true);

    // Soft heaped white snow mound resting inside the globe collar
    ell(0, 0, 14.8, 14.2, 14.2, 5.2, snow);

    // Cute layered emerald-green 3D fir tree with snow tips & tiny baubles!
    const boughPat = (z0, z1) => (x, y, z) => {
      const ang = Math.atan2(y, x);
      const r = Math.hypot(x, y);
      if (z > z1 - 2.6 && r > 1.2) return snow;
      if (Math.abs(Math.sin(ang * 3 + z * 0.4)) > 0.94 && z > z0 + 1 && z < z1 - 2.2) {
        return Math.sin(ang * 2) > 0 ? bRed : bGold;
      }
      return tree;
    };
    grp(() => {
      cylZ(0, 0, 17.0, 21.8, 2.6, 2.4, trunk);
      cylZ(0, 0, 21.0, 29.5, 11.4, 3.2, tree, boughPat(21.0, 29.5));
      cylZ(0, 0, 27.5, 35.5, 9.2, 2.6, tree, boughPat(27.5, 35.5));
      cylZ(0, 0, 33.0, 40.5, 6.8, 1.8, tree, boughPat(33.0, 40.5));
      cylZ(0, 0, 38.0, 44.0, 4.4, 0.8, tree, boughPat(38.0, 44.0));
      // Glowing golden star topper
      ell(0, 0, 45.2, 2.6, 2.6, 2.6, gold);
    }, true);
  }

  function render(t) {
    const ph = t / N * Math.PI * 2;
    prims = []; nid = 0; gid = 0; strong = false;
    build();
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);

    // 1. Deep starry midnight-blue interior glass dome backdrop behind the tree!
    const gcx = OX, gcy = 32.5, gR = 21.5;
    for (let y = Math.floor(gcy - gR); y <= Math.ceil(gcy + gR); y++) {
      for (let x = Math.floor(gcx - gR); x <= Math.ceil(gcx + gR); x++) {
        const u = (x - gcx) / gR, v = (y - gcy) / gR;
        if (u * u + v * v > 1.0 || v > 0.72) continue;
        const c = v < -0.35 ? backNight0 : v < 0.15 ? backNight1 : backNight2;
        const i = y * S + x;
        col[i] = c; buf[i] = c;
      }
    }

    // 2. Raycast solid crimson base, snow mound & layered fir tree
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]);
      const by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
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
    const near = [-1, 1, -S, S];
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i]) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (oid[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }

    // 3. Swirling crisp white falling snow particles inside the dome!
    const put = (x0, y0, cc) => { if (x0 >= 2 && y0 >= 2 && x0 < S - 2 && y0 < S - 2) buf[y0 * S + x0] = cc; };
    for (const [bx, by0, big, p0] of FLAKES) {
      const fall = (by0 + t / N) % 1;
      const sx = Math.round(gcx + bx + Math.sin(ph * 2 + p0) * 2.2);
      const sy = Math.round(gcy - gR + 4 + fall * (gR * 1.55));
      const u = (sx - gcx) / gR, v = (sy - gcy) / gR;
      if (u * u + v * v < 0.88 && sy < 49) {
        put(sx, sy, big ? snowDot : snowDotDim);
        if (big) put(sx + 1, sy, snowDotDim);
      }
    }

    // 4. Translucent Bayer-dithered glass dome rim + crisp glossy curved specular arc!
    for (let y = Math.floor(gcy - gR); y <= Math.ceil(gcy + gR); y++) {
      for (let x = Math.floor(gcx - gR); x <= Math.ceil(gcx + gR); x++) {
        const u = (x - gcx) / gR, v = (y - gcy) / gR;
        const d2 = u * u + v * v;
        if (d2 > 1.0 || v > 0.72) continue;
        if (d2 > 0.88) {
          put(x, y, (u + v < 0.15) ? glassRim : glassTint);
          continue;
        }
        const rr = Math.sqrt(d2);
        const ang = Math.atan2(v, u);
        if (rr > 0.68 && rr < 0.81 && ang > -2.68 && ang < -1.88) {
          put(x, y, glassArc);
          continue;
        }
        if (Math.hypot(u + 0.56, v + 0.08) < 0.075) {
          put(x, y, glassArc);
          continue;
        }
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 > 0.65 && dither < 0.22) put(x, y, glassTint);
      }
    }

    // Crisp 1px exterior silhouette outline
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
      }
    }

    // Twinkle sparkle on golden fir-tree topper star!
    const kt = (t % 24) < 7 ? (t % 24) : 0;
    const kr = [0, 1, 2, 3, 2, 1, 0][kt];
    if (kr > 0) {
      const sx = OX, sy = 19;
      put(sx, sy, WHITE);
      for (let k = 1; k <= kr; k++) {
        const c0 = k === kr ? bGold[2] : WHITE;
        put(sx - k, sy, c0); put(sx + k, sy, c0); put(sx, sy - k, c0); put(sx, sy + k, c0);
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
return deco_snow_globe_tree_iso;
}
]);
