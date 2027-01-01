window.pixelBatch("8941-iso",[
function(){
const veh_commuter_train_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5, lt = 0.52) {
    const b = rgb(h), D = [44, 22, 58], L = [252, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }

  let prims = [], sparks = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function line3(p, q, c, tol = 4) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const steel = ramp("#b4c0d4", 0.52, 0.55);
  const roofMat = ramp("#5f6b85", 0.5, 0.44);
  const acMat = ramp("#8b96ad", 0.42, 0.48);
  const green = ramp("#1ca65e", 0.52, 0.5);
  const lime = ramp("#60de88", 0.4, 0.5);
  const glass = ramp("#2c4e78", 0.55, 0.58);
  const glassHi = flat("#bfe9ff");
  const glassMid = flat("#5b9bc4");
  const headOn = flat("#fff4a3");
  const headCore = flat("#ffffff");
  const headDim = ramp("#ffd05c", 0.35, 0.55);
  const tailRed = flat("#f04452");
  const ledBg = flat("#1e2433");
  const ledTxt = flat("#5ef29d");
  const iron = ramp("#3c394d", 0.55, 0.38);
  const ballast = ramp("#7d6b68", 0.52, 0.35);
  const gravel = ramp("#57474a", 0.5, 0.25);
  const wood = ramp("#633e2b", 0.52, 0.35);
  const railMat = ramp("#a5b2c9", 0.48, 0.58);
  const sparkCol = hx("#7ce0ff");
  const pantoInk = hx("#2f2a3d");
  const pantoHi = hx("#c7d4eb");
  const lineInk = hx("#32293e");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 4) * 0.45;
    const scroll = (t / N) * 16;

    // 1. Track bed ballast + sleepers + twin steel rails
    grp(() => {
      box(-1, 0, -5.5, 21.5, 11.5, 2.2, ballast, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          const sx = ((x + scroll * 1.0) % 4 + 4) % 4;
          const h = ((Math.floor(x + scroll) * 17 + Math.floor(y) * 31) & 7);
          if (Math.abs(y) < 7.2 && sx < 1.35) return wood;
          return h < 2 ? gravel : ballast;
        }
        return ((Math.floor(x * 1.2 + z * 1.7 + y * 0.9) & 3) === 0) ? gravel : ballast;
      });
      for (const ry of [-4.6, 4.6]) {
        box(-1, ry, -2.8, 21.5, 0.65, 0.65, railMat);
      }
    });

    // 2. Bogie chassis & spinning wheels
    const dz = bounce;
    grp(() => {
      box(-1, 0, 0.2 + dz, 16.5, 7.6, 1.8, iron);
      for (const bx of [-10, 7]) {
        box(bx, 0, -0.4 + dz, 4.2, 6.2, 1.5, iron);
        for (const wx of [bx - 2.3, bx + 2.3]) {
          rot(Rx(Math.PI / 2), [wx, 0, -1.1 + dz]);
          cyl(wx, 0, -6.2 + dz, 4.0 + dz, 2.3, 2.3, iron, (lx, ly, lz) => {
            const ang = Math.atan2(ly, lx) + ph * 4;
            if (Math.hypot(lx - wx, ly) < 1.0) return steel;
            return Math.sin(ang * 2) > 0.65 ? railMat : iron;
          });
          end();
        }
      }
    });

    // 3. Train body shell (silver stainless with emerald stripe, side doors & windows)
    const bodyPat = (x, y, z, _, nz) => {
      if (nz > 0.5) {
        if (Math.abs(y) > 7.9) return roofMat;
        return Math.abs(Math.abs(y) - 5.2) < 0.7 ? roofMat : steel;
      }
      // Front face (+X)
      if (x > 16.5) {
        // Upper dark brow band + LED destination board
        if (z > 14.3 && z < 16.7 && Math.abs(y) < 7.2) {
          if (z > 14.9 && z < 16.1 && y > -4.6 && y < 0.6) {
            return (Math.abs(Math.round(y * 1.4)) % 2 === 0 && z > 15.2 && z < 15.8) ? ledTxt : ledBg;
          }
          return iron;
        }
        // Front panoramic cab windshield
        if (z > 7.6 && z <= 14.3 && Math.abs(y) < 7.2) {
          const shine = y + (z - 10) * 1.1;
          if (shine > 1.8 && shine < 3.4) return glassHi;
          if (shine > -0.6 && shine < 4.5) return glassMid;
          if (Math.abs(y + 0.5) < 0.45) return iron;
          return glass;
        }
        // Headlights + tail lights flanking front emerald band
        if (z > 4.2 && z < 6.4) {
          if (Math.abs(Math.abs(y) - 5.2) < 1.4) {
            return (t % 24 < 6 && Math.abs(Math.abs(y) - 5.2) < 0.8) ? headCore : headOn;
          }
          if (Math.abs(Math.abs(y) - 2.6) < 0.75) return tailRed;
          return green;
        }
        if (z > 3.2 && z <= 4.2) return lime;
        if (z > 1.9 && z <= 3.2) return iron;
        return steel;
      }
      // Side face (+Y)
      if (y > 8.1) {
        const isDoor = Math.abs(x + 8.5) < 2.8 || Math.abs(x - 5.5) < 2.8;
        const doorSeam = Math.abs(x + 8.5) < 0.35 || Math.abs(x - 5.5) < 0.35;
        if (z > 3.2 && z < 4.2) return lime;
        if (z > 4.2 && z < 6.5) return green;
        if (z > 14.5 && z < 15.8) return green;
        if (isDoor && z > 2.2 && z < 14.5) {
          if (doorSeam) return iron;
          if (z > 8.4 && z < 13.6 && Math.abs((x > 0 ? x - 5.5 : x + 8.5)) > 0.75 && Math.abs((x > 0 ? x - 5.5 : x + 8.5)) < 2.2) {
            return (x + z) % 8 < 1.5 ? glassMid : glass;
          }
          return steel;
        }
        // Side passenger windows
        if (z > 8.2 && z < 13.8 && (x > -4.2 && x < 1.6 || x > 9.4 && x < 14.5 || x < -12.4 && x > -16.8)) {
          const sx = ((x + z * 0.6 + scroll * 0.25) % 9 + 9) % 9;
          return sx < 1.2 ? glassHi : (sx < 2.8 ? glassMid : glass);
        }
        return steel;
      }
      return steel;
    };

    grp(() => {
      // Main carriage
      box(-1.5, 0, 9.8 + dz, 18.2, 8.6, 8.0, steel, bodyPat);
      // Slight rounded roof fairing
      box(-1.5, 0, 18.2 + dz, 17.8, 7.6, 1.0, roofMat);
      // Front bumper / coupler skirt
      box(17.1, 0, 2.2 + dz, 0.75, 5.8, 1.1, iron);
      box(17.8, 0, 1.7 + dz, 0.9, 1.5, 0.9, iron);
      // Front glowing headlight bezels
      for (const hy of [-5.2, 5.2]) {
        box(16.9, hy, 5.3 + dz, 0.45, 1.35, 1.0, t % 24 < 6 ? headCore : headDim);
      }
    }, true);

    // 4. Rooftop AC pods
    grp(() => {
      box(4.5, 0, 19.7 + dz, 4.8, 4.6, 1.35, acMat, (x, y, z, _, nz) => {
        if (nz > 0.5 && Math.abs(x - 4.5) < 3.4 && Math.abs(y) < 3.4 && ((Math.round(x) + Math.round(y)) & 1) === 0) return iron;
        return acMat;
      });
      box(-12.5, 0, 19.7 + dz, 3.0, 4.2, 1.2, acMat);
    });

    // 5. Animated diamond pantograph mounted over rear roof
    const pLift = Math.sin(ph * 2) * 1.1;
    const pSway = Math.sin(ph * 4) * 0.6;
    const baseZ = 19.4 + dz;
    const midZ = 22.8 + pLift * 0.5 + dz;
    const topZ = 26.2 + pLift + dz;
    const px0 = -7.0;
    grp(() => {
      box(px0, 0, baseZ, 2.2, 3.2, 0.6, iron);
      for (const py of [-2.4, 2.4]) {
        line3([px0 - 1.5, py, baseZ + 0.3], [px0 - 3.6, py + pSway * 0.4, midZ], pantoInk, 8);
        line3([px0 + 1.5, py, baseZ + 0.3], [px0 + 3.6, py + pSway * 0.4, midZ], pantoInk, 8);
        line3([px0 - 3.6, py + pSway * 0.4, midZ], [px0, py + pSway, topZ], pantoHi, 8);
        line3([px0 + 3.6, py + pSway * 0.4, midZ], [px0, py + pSway, topZ], pantoHi, 8);
      }
      box(px0, pSway, topZ + 0.3, 0.55, 5.2, 0.45, railMat);
    });

    // 6. Twinkling headlight flare & pantograph spark
    const ht = (t + 4) % 24;
    if (ht < 9) {
      const r = [0, 1, 2, 3, 2, 1, 2, 1, 0][ht];
      if (r > 0) star([17.8, 5.2, 5.5 + dz], r, hx("#ffe875"));
    }
    const ht2 = (t + 16) % 24;
    if (ht2 < 7) star([17.8, -5.2, 5.5 + dz], [0, 1, 2, 2, 1, 1, 0][ht2], hx("#ffe875"));
    const sp = t % 16;
    if (sp < 6) star([px0 + 0.4, pSway + (t % 3) - 1, topZ + 1.2], [0, 1, 2, 3, 1, 0][sp], sparkCol);
    const sp2 = (t + 8) % 24;
    if (sp2 < 5) star([13, 8.6, 12.8 + dz], [0, 1, 2, 1, 0][sp2], hx("#fff6bd"));
  }

  function render(t) {
    prims = []; sparks = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, false, nz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) {
          put(x, y, s[2]);
          for (const d of [-1, 1, -size, size]) if (!buf[i + d]) buf[i + d] = lineInk;
        }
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
return veh_commuter_train_iso;
},
function(){
const veh_mountain_bike_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.52) {
    const b = rgb(h), D = [44, 22, 58], L = [255, 246, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), DUST = hx("#efeaf7"), DUSTL = hx("#a59bba");

  let prims = [], dusts = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  // Y-axis cylinder/ring wheel for true isometric rolling wheels
  function wheelY(cx, cy, cz, halfW, rOut, rIn, mat, pat) {
    add(4, { c: [cx, cy, cz], q: [cx, cy - halfW, cy + halfW, cz, rOut, rIn], r: Math.hypot(rOut, halfW), mat, pat });
  }
  function tube(a, b, r, mat) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(d / Math.max(0.9, r * 0.85)));
    grp(() => {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
      }
    });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) dusts.push([Math.round(x) + i, Math.round(y) + j]); }

  const LX = -0.25, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Y-axis cylinder / hollow tire ring with outer radius rOut and inner hole rIn
      const [cx, y0, y1, cz, rOut, rIn] = p.q;
      const ux = ox - cx, uz = oz - cz;
      const A = 2, B = ux + uz, C = ux * ux + uz * uz - rOut * rOut;
      const D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      let s0 = (-B - sq) / A, s1 = (-B + sq) / A;
      let ya = y0 - oy, yb = y1 - oy;
      if (ya > yb) { const w = ya; ya = yb; yb = w; }
      const lo = s0 > ya ? s0 : ya, hi = s1 < yb ? s1 : yb;
      if (hi < lo) return false;
      // Front-most hit candidate
      s = hi;
      let x = ox + s - cx, y = oy + s, z = oz + s - cz;
      const rad = Math.hypot(x, z);
      if (rIn > 0 && rad < rIn) {
        // Look through hollow wheel hole: check inner wall or back rim
        const Ci = ux * ux + uz * uz - rIn * rIn;
        const Di = B * B - A * Ci;
        if (Di >= 0) {
          const si = (-B - Math.sqrt(Di)) / A;
          if (si >= lo && si <= hi) {
            const iy = oy + si;
            if (iy >= y0 && iy <= y1) {
              s = si;
              x = ox + s - cx; y = iy; z = oz + s - cz;
              const l = Math.hypot(x, z) || 1;
              hnx = -x / l; hny = 0; hnz = -z / l;
              hs = s; hlx = x; hly = y; hlz = z;
              return true;
            }
          }
        }
        return false;
      }
      if (s === yb) { hnx = 0; hny = 1; hnz = 0; }
      else { const l = rad || 1; hnx = x / l; hny = 0; hnz = z / l; }
      hs = s; hlx = x; hly = y; hlz = z;
      return true;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const tire = ramp("#342e40", 0.56, 0.36);
  const knob = ramp("#494359", 0.52, 0.38);
  const rim = ramp("#9db0c9", 0.48, 0.58);
  const redFrame = ramp("#de2e38", 0.52, 0.55);
  const darkSeat = ramp("#383140", 0.54, 0.36);
  const goldFork = ramp("#e8a82e", 0.48, 0.56);
  const alloy = ramp("#8b9ab2", 0.48, 0.52);
  const spokeCol = ramp("#cad8ed", 0.38, 0.48);

  function drawWheel(cx, cz, spin) {
    const rTire = 12.2;
    const rRim = 9.0;
    const rIn = 7.4;
    grp(() => {
      // Knobby outer tire ring with hollow middle
      wheelY(cx, 0, cz, 2.2, rTire, rIn, tire, (dx, y, dz) => {
        const rad = Math.hypot(dx, dz);
        const a = Math.atan2(dz, dx) - spin;
        if (rad < rRim) {
          if (Math.sin(a * 4) > 0.85) return redFrame;
          return rim;
        }
        return ((Math.floor((a / (Math.PI * 2)) * 16 + 16) & 1) === 0 && rad > 10.6) ? knob : tire;
      });
      // Outer rotating knobby rubber treads
      const treads = 12;
      for (let i = 0; i < treads; i++) {
        const a = spin + (i / treads) * Math.PI * 2;
        const tx = cx + Math.cos(a) * (rTire + 0.5);
        const tz = cz + Math.sin(a) * (rTire + 0.5);
        box(tx, 0, tz, 1.05, 1.9, 1.05, knob);
      }
      // Hub & disc brake rotor
      wheelY(cx, 0, cz, 2.7, 2.1, 0, alloy);
      wheelY(cx, -2.0, cz, 0.5, 4.1, 1.8, rim);
      // 6 spinning metallic spokes
      for (let i = 0; i < 6; i++) {
        const a = spin + (i / 6) * Math.PI;
        const sx = Math.cos(a) * rIn * 0.96, sz = Math.sin(a) * rIn * 0.96;
        tube([cx - sx, 0, cz - sz], [cx + sx, 0, cz + sz], 0.48, spokeCol);
      }
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const spin = ph * 2;
    const bob = Math.sin(ph * 4) * 0.55;

    const rw = [-17.5, 2.0 + bob];
    const fw = [17.5, 2.0 + bob];
    const bb = [-2.5, 2.6 + bob];
    const seatTop = [-9.0, 16.5 + bob];
    const headBot = [10.0, 15.0 + bob];
    const headTop = [8.2, 20.8 + bob];

    // 1. Rear knobby wheel
    drawWheel(rw[0], rw[1], spin);

    // 2. Front knobby wheel
    drawWheel(fw[0], fw[1], spin);

    // 3. Vivid crimson-red sporty frame triangles
    grp(() => {
      // Rear stays (forking left/right around rear tire)
      for (const sy of [-2.9, 2.9]) {
        tube([rw[0], sy, rw[1]], [bb[0], sy * 0.5, bb[1]], 1.0, redFrame);
        tube([rw[0], sy, rw[1]], [seatTop[0], sy * 0.4, seatTop[1] - 1.2], 0.95, redFrame);
      }
      // Front triangle: down tube, top tube, seat tube, head tube
      tube([bb[0], 0, bb[1]], [headBot[0], 0, headBot[1]], 1.55, redFrame);
      tube([seatTop[0], 0, seatTop[1] - 0.8], [headTop[0] + 0.5, 0, headTop[1] - 0.8], 1.35, redFrame);
      tube([bb[0], 0, bb[1]], [seatTop[0], 0, seatTop[1]], 1.35, redFrame);
      tube([headBot[0], 0, headBot[1]], [headTop[0], 0, headTop[1]], 1.65, redFrame);
    }, true);

    // 4. Front suspension fork (gold anodized stanchions + red lowers)
    grp(() => {
      for (const sy of [-3.1, 3.1]) {
        tube([headBot[0] + 0.8, sy, headBot[1]], [fw[0] - 2.6, sy, fw[1] + 5.0], 1.05, goldFork);
        tube([fw[0] - 2.6, sy, fw[1] + 5.0], [fw[0], sy, fw[1]], 1.25, redFrame);
      }
      tube([headBot[0] + 0.8, -3.1, headBot[1]], [headBot[0] + 0.8, 3.1, headBot[1]], 1.05, darkSeat);
    });

    // 5. Seatpost & ergonomic matte-black saddle
    grp(() => {
      tube([seatTop[0], 0, seatTop[1]], [seatTop[0] - 1.6, 0, seatTop[1] + 5.5], 0.95, alloy);
      ell(seatTop[0] - 1.8, 0, seatTop[1] + 6.4, 5.2, 2.5, 1.55, darkSeat);
    });

    // 6. Riser handlebars, grips & stem
    grp(() => {
      tube([headTop[0], 0, headTop[1]], [headTop[0] + 0.8, 0, headTop[1] + 3.2], 1.05, alloy);
      tube([headTop[0] + 0.8, -8.5, headTop[1] + 4.4], [headTop[0] + 0.8, 8.5, headTop[1] + 4.4], 0.95, alloy);
      for (const gy of [-8.8, 8.8]) {
        ell(headTop[0] + 0.4, gy, headTop[1] + 4.4, 1.2, 2.4, 1.2, darkSeat);
      }
      // Subtle amber front reflector
      box(headTop[0] + 2.2, 0, headTop[1] + 3.6, 0.7, 1.4, 1.1, goldFork);
    });

    // 7. Chainring + spinning crank arms & pedals
    grp(() => {
      wheelY(bb[0], 3.1, bb[1], 0.65, 4.2, 0, alloy, (dx, y, dz) => {
        const a = Math.atan2(dz, dx) - spin;
        return Math.hypot(dx, dz) > 3.1 || Math.sin(a * 5) > 0.35 ? darkSeat : alloy;
      });
      for (const side of [-1, 1]) {
        const a = spin + (side < 0 ? 0 : Math.PI);
        const px0 = bb[0] + Math.cos(a) * 5.6;
        const pz0 = bb[1] + Math.sin(a) * 5.6;
        const py0 = side * 4.5;
        tube([bb[0], side * 3.1, bb[1]], [px0, py0, pz0], 0.78, alloy);
        box(px0, py0 + side * 1.1, pz0, 1.85, 1.4, 0.65, goldFork);
      }
    });

    // 8. Speed dust puffs drifting behind rear wheel
    for (let j = 0; j < 2; j++) {
      const u = ((t + j * 24) % 48) / 48;
      if (u < 0.7) {
        const p = scr(-30 - u * 7, -1 + j * 3, -8.5 + u * 6);
        puff(p[0], p[1], u < 0.25 ? 2 : 1);
      }
    }
  }

  function render(t) {
    prims = []; dusts = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5.5)) { c = lin[j]; break; }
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
    for (const m of dusts) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = DUSTL;
      }
    }
    for (const m of dusts) put(m[0], m[1], DUST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return veh_mountain_bike_iso;
},
function(){
const veh_fishing_boat_iso = (() => {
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
  function ramp(h, dk = 0.52, lt = 0.52) {
    const b = rgb(h), D = [36, 20, 56], L = [254, 250, 236];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MAST_INK = hx("#4d2b1c");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyHull(z0, z1, pts, mat, pat) {
    const planes = [];
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0]; my += p[1]; }
    mx /= pts.length; my /= pts.length;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = -(q[0] - p[0]);
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mx - p[0]) + b * (my - p[1]) > 0) { a = -a; b = -b; }
      planes.push(a, b, 0, a * p[0] + b * p[1]);
    }
    planes.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - mx, p[1] - my, (z1 - z0) / 2));
    add(0, { pl: planes, c: [mx, my, (z0 + z1) / 2], r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function line3(p, q, c, tol = 4) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const seaDeep = ramp("#16649c", 0.52, 0.45);
  const seaTop = ramp("#2892d0", 0.4, 0.52);
  const foam = flat("#f2fcff");
  const seaCrest = flat("#73d4f5");
  const hullWhite = ramp("#e8effa", 0.42, 0.55);
  const hullBlue = ramp("#266ec2", 0.5, 0.5);
  const rustRed = ramp("#bd3b3e", 0.52, 0.4);
  const deckWood = ramp("#b57444", 0.48, 0.45);
  const plankDark = ramp("#804b2a", 0.5, 0.35);
  const glass = ramp("#2b5e82", 0.5, 0.55);
  const glassHi = flat("#cbf2ff");
  const orange = ramp("#f05a28", 0.46, 0.52);
  const gold = ramp("#ffd24a", 0.35, 0.58);
  const rope = ramp("#8d7968", 0.5, 0.35);
  const flagInk = hx("#8f2418");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.4;
    const pitch = Math.sin(ph - 0.6) * 0.065;
    const roll = Math.cos(ph) * 0.04;

    // 1. Isometric ocean wave tile base
    grp(() => {
      box(0, 0, -4.5, 22.0, 15.5, 3.8, seaDeep, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          const w = Math.sin(x * 0.32 - ph * 2) * 1.6 + Math.cos(y * 0.38 + ph) * 1.0;
          const wake = Math.abs(Math.hypot(x - 1, y) - (11 + (t % 24) * 0.25));
          if (wake < 1.15 && x < 16) return foam;
          if (Math.abs(y - 10 + w) < 0.85 || Math.abs(x + 14 + w * 0.7) < 0.8) return foam;
          if (w > 1.25) return seaCrest;
          return seaTop;
        }
        const waveLine = z + Math.sin((x + y) * 0.26 - ph * 2) * 0.8;
        if (waveLine > -1.35) return seaCrest;
        return seaDeep;
      });
    });

    // 2. Rocking fishing boat assembly
    const M = mul(Ry(pitch), Rx(roll));
    rot(M, [0, 0, 1.5], [0, 0, bob]);

    // Tapered classic hull polygon
    const hullPts = [[-16, -6.4], [-15, 6.4], [2, 8.2], [11.5, 5.2], [18.5, 0], [11.5, -5.2], [2, -8.2]];
    grp(() => {
      polyHull(-2.4, 4.6, hullPts, hullWhite, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          // Recessed wooden plank deck vs white gunwale rim
          const inner = Math.abs(y) < 5.6 && x > -14.2 && x < 12.2 - Math.abs(y) * 0.8;
          if (inner) return (Math.abs(((y + 10) % 2.4) - 1.2) < 0.2) ? plankDark : deckWood;
          return hullWhite;
        }
        if (z < 0.0) return rustRed;
        if (z < 2.2) return hullBlue;
        if (z > 3.6 && x > 3) return hullBlue;
        return hullWhite;
      });
      // Slight raised bow stem bulwark
      polyHull(4.5, 6.3, [[7.5, -5.8], [13, -4.4], [18.2, 0], [13, 4.4], [7.5, 5.8], [6.5, 4.2], [11.5, 0], [6.5, -4.2]], hullWhite);
    }, true);

    // Cozy wheelhouse / cabin
    grp(() => {
      box(-3.8, 0, 9.2, 6.2, 5.2, 4.6, hullWhite, (x, y, z, _, nz) => {
        if (nz > 0.5) return hullWhite;
        if (z > 6.6 && z < 7.6) return hullBlue;
        // Front glass (+X)
        if (x > 2.2 && z > 8.6 && z < 11.9 && Math.abs(y) < 4.2) {
          if (Math.abs(y) < 0.45) return hullWhite;
          return (y + z) % 5 < 1.2 ? glassHi : glass;
        }
        // Side pane (+Y)
        if (y > 5.0 && z > 8.6 && z < 11.8 && x > -2.5 && x < 1.3) {
          return x + z > 10.5 ? glassHi : glass;
        }
        // Cabin door recessed on rear-side
        if (y > 5.0 && x < -4.2 && x > -8.6 && z < 11.6) return hullBlue;
        return hullWhite;
      });
      // Overhanging blue roof cap
      box(-3.5, 0, 14.3, 6.9, 5.8, 0.85, hullBlue);
      // Warm yellow cabin roof lamp
      cyl(-0.5, 0, 15.1, 16.9, 1.35, 1.2, gold);
      // Short chimney stack
      cyl(-7.8, -2.5, 14.8, 19.2, 1.2, 1.2, plankDark);
    }, true);

    // Orange lifebuoy ring hung on starboard cabin wall
    grp(() => {
      ell(-2.0, 5.6, 7.6, 2.2, 0.85, 2.2, orange, (x, y, z) => {
        if (Math.hypot(x + 2.0, z - 7.6) < 0.95) return hullWhite;
        return Math.abs(x + 2.0) < 0.55 || Math.abs(z - 7.6) < 0.55 ? hullWhite : orange;
      });
    });

    // Small wooden fish crate on foredeck
    box(6.2, -1.5, 5.9, 2.4, 2.0, 1.3, deckWood);
    ell(10.5, 2.2, 5.1, 1.6, 1.6, 0.75, rope);

    // Wooden mast & yardarm
    grp(() => {
      cyl(-4.8, 0, 15.0, 29.8, 0.95, 0.7, deckWood);
      box(-4.8, 0, 25.0, 0.55, 5.5, 0.55, deckWood);
    });

    // Waving orange-red pennant flag at mast top
    grp(() => {
      for (let i = 0; i < 6; i++) {
        const fy = Math.sin(ph * 2 - i * 0.85) * (0.4 + i * 0.35);
        const halfH = Math.max(0.45, 1.9 - i * 0.25);
        box(-5.6 - i * 1.45, fy, 28.4 - i * 0.12, 0.95, 0.45, halfH, orange);
      }
    });

    // Stay lines from mast to bow & stern
    line3([-4.8, 0, 28.8], [16.5, 0, 5.5], MAST_INK, 6);
    line3([-4.8, 0, 25.2], [-14.2, -4.2, 5.2], MAST_INK, 6);
    end();

    // Sparkling water glints on wave crests
    const st = (t + 6) % 24;
    if (st < 8) star([14, 9, -0.5], [0, 1, 2, 2, 1, 1, 0, 0][st], hx("#c9f8ff"));
    const st2 = (t + 18) % 24;
    if (st2 < 7) star([-16, 10, -0.5], [0, 1, 2, 1, 1, 0, 0][st2], hx("#c9f8ff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, false, nz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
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
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) {
          put(x, y, s[2]);
          for (const d of [-1, 1, -size, size]) if (!buf[i + d]) buf[i + d] = flagInk;
        }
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
return veh_fishing_boat_iso;
},
function(){
const veh_sail_yacht_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.85;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5, lt = 0.5) {
    const b = rgb(h), D = [36, 26, 62], L = [255, 252, 240];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ROPE_INK = hx("#4e3f52");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], stamps = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyHull(z0, z1, pts, mat, pat) {
    const planes = [];
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0]; my += p[1]; }
    mx /= pts.length; my /= pts.length;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = -(q[0] - p[0]);
      const l = Math.hypot(a, b) || 1;
      a /= l; b /= l;
      if (a * (mx - p[0]) + b * (my - p[1]) > 0) { a = -a; b = -b; }
      planes.push(a, b, 0, a * p[0] + b * p[1]);
    }
    planes.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - mx, p[1] - my, (z1 - z0) / 2));
    add(0, { pl: planes, c: [mx, my, (z0 + z1) / 2], r, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function line3(p, q, c, tol = 4) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.25, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const seaDeep = ramp("#1464a6", 0.5, 0.45);
  const seaTop = ramp("#2ca6e0", 0.4, 0.52);
  const foam = flat("#f2fcff");
  const crest = flat("#82e0ff");
  const hullBlue = ramp("#1e62b5", 0.52, 0.48);
  const hullWhite = ramp("#e8f0fc", 0.36, 0.55);
  const coral = ramp("#e64845", 0.46, 0.46);
  const teak = ramp("#bd7b42", 0.46, 0.45);
  const glass = ramp("#2e5f87", 0.5, 0.55);
  const sailMain = ramp("#f5f8ff", 0.28, 0.58);
  const sailSeam = ramp("#b4c9e8", 0.32, 0.45);
  const mastWood = ramp("#915730", 0.5, 0.4);
  const flagRed = ramp("#ed4c42", 0.42, 0.5);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.3;
    const heel = 0.09 + Math.sin(ph * 2) * 0.035;
    const pitch = Math.cos(ph) * 0.04;
    const billow = 3.2 + Math.sin(ph * 2) * 1.45;

    // 1. Fresh blue isometric ocean patch
    grp(() => {
      box(0, 0, -4.5, 22.0, 14.5, 3.6, seaDeep, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          const w = Math.sin(x * 0.28 - ph * 2) * 1.5;
          if (x > 9 && Math.abs(y) < 6 + (x - 9) * 0.45 && ((Math.round(x - t * 0.25) & 3) === 0)) return foam;
          if (Math.abs(y - 9 + w) < 0.75 || Math.abs(x + 13 + w * 0.7) < 0.75) return foam;
          return w > 1.05 ? crest : seaTop;
        }
        return z + Math.sin((x + y) * 0.24 - ph * 2) * 0.75 > -1.6 ? crest : seaDeep;
      });
    });

    // 2. Rocking sleek yacht assembly
    rot(mul(Ry(pitch), Rx(heel)), [0, 0, 1.0], [0, 0, bob]);

    // Tapered blue-bottom / white-top yacht hull
    const hullPts = [[-16.5, -5.2], [-15.5, 5.2], [1.0, 7.6], [11.5, 4.4], [19.5, 0], [11.5, -4.4], [1.0, -7.6]];
    grp(() => {
      polyHull(-2.0, 4.0, hullPts, hullBlue, (x, y, z, _, nz) => {
        if (nz > 0.5) {
          return Math.abs(y) < 4.5 && x > -14 && x < 12 ? teak : hullWhite;
        }
        if (z < 0.4) return hullBlue;
        if (z < 1.35) return coral;
        return hullWhite;
      });
      // Sleek white low cabin coachroof
      box(-3.5, 0, 5.3, 6.2, 3.8, 1.5, hullWhite, (x, y, z, _, nz) => {
        if (nz < 0.5 && y > 3.6 && Math.abs(x + 3.5) < 4.2 && z > 4.6 && z < 6.1) {
          return Math.abs(x + 3.5) > 0.65 ? glass : hullWhite;
        }
        return hullWhite;
      });
    }, true);

    // Tall slender wooden mast & boom
    grp(() => {
      cyl(2.0, 0, 4.5, 40.5, 0.95, 0.62, mastWood);
      box(-6.0, 1.8, 10.6, 8.2, 0.55, 0.55, mastWood);
    });

    // 3. Billowing curved white triangular mainsail (built from thin layered billowing ribbons)
    grp(() => {
      const slices = 11;
      for (let i = 0; i < slices; i++) {
        const u = i / (slices - 1); // 0 bottom -> 1 top
        const z0 = 11.4 + u * 27.6;
        const span = Math.max(1.2, (1 - u) * 15.8);
        const swell = Math.sin(u * Math.PI) * billow;
        const segs = 5;
        for (let j = 0; j < segs; j++) {
          const v = j / Math.max(1, segs - 1);
          const x = 1.6 - v * span;
          const belly = Math.sin(v * Math.PI) * swell;
          const seam = (i % 3 === 0) ? sailSeam : sailMain;
          ell(x, belly + 0.8 * v, z0, Math.max(1.3, span / segs * 0.85), 1.05, 1.75, seam);
        }
      }
    }, true);

    // 4. Front billowing jib triangular sail
    grp(() => {
      const slices = 9;
      for (let i = 0; i < slices; i++) {
        const u = i / (slices - 1);
        const z0 = 8.4 + u * 25.0;
        const xFront = 18.2 - u * 16.0;
        const span = Math.max(1.1, (1 - u) * 11.5);
        const swell = Math.sin(u * Math.PI) * (billow * 0.85);
        const segs = 4;
        for (let j = 0; j < segs; j++) {
          const v = j / Math.max(1, segs - 1);
          const x = xFront - v * span;
          const belly = Math.sin(v * Math.PI) * swell;
          ell(x, belly * 1.15, z0, Math.max(1.2, span / segs * 0.9), 0.95, 1.85, i === 0 ? sailSeam : sailMain);
        }
      }
    }, true);

    // Fluttering red wind pennant at mast tip
    grp(() => {
      for (let i = 0; i < 5; i++) {
        const fy = Math.sin(ph * 2 - i * 0.9) * (0.4 + i * 0.35);
        box(1.1 - i * 1.4, fy, 40.4 - i * 0.1, 0.9, 0.4, Math.max(0.45, 1.4 - i * 0.2), flagRed);
      }
    });

    // Rigging forestay & backstay
    line3([2.0, 0, 39.2], [19.0, 0, 4.4], ROPE_INK, 6);
    line3([2.0, 0, 39.2], [-15.8, 0, 4.6], ROPE_INK, 6);
    end();

    // Sparkling sea spray glints near bow wave
    const sp1 = (t + 2) % 24;
    if (sp1 < 8) star([17, 5.5, 0.5], [0, 1, 2, 2, 1, 1, 0, 0][sp1], hx("#c7f6ff"));
    const sp2 = (t + 14) % 24;
    if (sp2 < 7) star([12, -8, -0.2], [0, 1, 2, 1, 1, 0, 0][sp2], hx("#ffffff"));
    const sp3 = (t + 9) % 36;
    if (sp3 < 6) star([1.5, 4.5, 22], [0, 1, 2, 1, 0, 0][sp3], hx("#fffce0"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz, false, nz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) put(x, y, s[2]);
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
return veh_sail_yacht_iso;
},
function(){
const veh_hot_air_balloon_star_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.52) {
    const b = rgb(h), D = [34, 22, 62], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ROPE_INK = hx("#523a42");

  let prims = [], stamps = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function line3(p, q, c, tol = 5) { stamps.push([scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const skyBlue = ramp("#3c92e6", 0.5, 0.5);
  const royalBlue = ramp("#2462bd", 0.52, 0.45);
  const goldStar = ramp("#ffd43d", 0.35, 0.58);
  const goldTrim = ramp("#f0aa26", 0.42, 0.5);
  const glowSkirt = ramp("#b84c1c", 0.55, 0.55);
  const flameOut = flat("#ff6d24");
  const flameMid = flat("#ffd945");
  const flameCore = flat("#ffffff");
  const wicker = ramp("#a8683a", 0.52, 0.42);
  const wickerDark = ramp("#6e3e20", 0.54, 0.3);
  const basketRim = ramp("#4a2818", 0.52, 0.35);
  const iron = ramp("#4f465c", 0.52, 0.4);
  const sandbag = ramp("#d9c298", 0.46, 0.44);

  // 5-pointed star signed check in angular/height space on envelope surface
  function isStar(a, z, ca, cz, rad) {
    let da = a - ca;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    const dx = da * 16.5, dy = z - cz;
    const d = Math.hypot(dx, dy);
    if (d > rad * 1.15) return false;
    const ang = Math.atan2(dy, dx) - Math.PI / 2;
    const sp = 0.62 + 0.38 * Math.cos(ang * 5);
    return d < rad * sp;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const flare = [0.6, 1.0, 1.4, 1.1, 0.7, 1.2, 1.5, 1.2, 0.8, 0.6, 0.9, 1.1][t % 12];

    const starCoords = [
      [0.25, 21.5 + bob, 3.8], [1.18, 22.8 + bob, 3.4], [-0.58, 23.0 + bob, 3.1],
      [0.72, 14.8 + bob, 3.0], [-0.15, 14.5 + bob, 2.7], [1.65, 15.2 + bob, 2.5],
      [0.42, 29.0 + bob, 2.8], [1.45, 29.5 + bob, 2.3], [-0.45, 29.5 + bob, 2.2]
    ];

    const envPat = (x, y, z) => {
      const a = Math.atan2(y, x);
      const rz = z - bob;
      // Golden star motifs curved around balloon gores
      for (const sc of starCoords) {
        if (isStar(a, z, sc[0], sc[1], sc[2])) return goldStar;
      }
      // Scalloped golden equator trim band
      const band = 18.0 + Math.sin(a * 8) * 1.1;
      if (Math.abs(rz - band) < 1.1) return goldTrim;
      // Lower skirt warm glow band
      if (rz < 6.4) return glowSkirt;
      // Alternating sky-blue & royal-blue gores
      const gore = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8);
      return (gore & 1) === 0 ? skyBlue : royalBlue;
    };

    // 1. Wicker basket & corner sandbags
    grp(() => {
      box(0, 0, -10.8 + bob, 5.2, 5.2, 4.4, wicker, (x, y, z, _, nz) => {
        if (nz > 0.5) return wickerDark;
        const row = Math.floor((z + 20) * 0.9);
        const u = Math.floor(((x > y ? y : x) + 12) * 0.8 + (row & 1));
        return (u & 1) === 0 ? wicker : wickerDark;
      });
      box(0, 0, -6.2 + bob, 5.7, 5.7, 0.75, basketRim);
      for (const [sx, sy] of [[5.6, 0], [0, 5.6], [-5.6, 0]]) {
        ell(sx, sy, -8.2 + bob, 1.3, 1.3, 1.6, sandbag);
      }
    }, true);

    // 2. Rigging ropes from basket corners up to balloon mouth ring
    for (const [rx, ry] of [[-4.8, 4.8], [4.8, 4.8], [4.8, -4.8], [-4.8, -4.8]]) {
      line3([rx, ry, -5.8 + bob], [rx * 1.15, ry * 1.15, 3.8 + bob], ROPE_INK, 6);
    }

    // 3. Iron burner ring & flickering orange-yellow-white flame
    grp(() => {
      cyl(0, 0, -2.5 + bob, -1.3 + bob, 1.8, 1.8, iron);
      ell(0, 0, 0.8 + bob + flare * 0.7, 1.8 + flare * 0.45, 1.8 + flare * 0.45, 2.8 + flare * 1.4, flameOut);
      ell(0, 0, 0.4 + bob + flare * 0.4, 1.2 + flare * 0.25, 1.2 + flare * 0.25, 1.9 + flare * 0.85, flameMid);
      ell(0, 0, -0.3 + bob, 0.75, 0.75, 1.0, flameCore);
    });

    // 4. Teardrop balloon envelope (smooth sphere + tapered lower skirt frustum)
    grp(() => {
      cyl(0, 0, 3.2 + bob, 10.6 + bob, 6.2, 13.8, glowSkirt, envPat);
      cyl(0, 0, 10.2 + bob, 16.5 + bob, 13.6, 17.8, skyBlue, envPat);
      ell(0, 0, 21.8 + bob, 18.6, 18.6, 16.6, skyBlue, envPat);
      // Bottom skirt rim collar
      cyl(0, 0, 2.7 + bob, 4.0 + bob, 6.6, 6.6, goldTrim);
      // Top crown vent cap
      ell(0, 0, 37.8 + bob, 3.8, 3.8, 1.4, goldTrim);
    }, true);

    // 5. Dreamy golden twinkling sparkles near balloon stars
    const st1 = (t + 3) % 24;
    if (st1 < 8) star([20, 4, 29 + bob], [0, 1, 2, 3, 2, 1, 0, 0][st1], hx("#fff3a3"));
    const st2 = (t + 15) % 24;
    if (st2 < 7) star([-4, 20, 20 + bob], [0, 1, 2, 2, 1, 0, 0][st2], hx("#ffe375"));
    const st3 = (t + 9) % 36;
    if (st3 < 7) star([8, 19, 13 + bob], [0, 1, 2, 1, 1, 0, 0][st3], hx("#ffffff"));
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
      const a = s[0], b = s[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x < 2 || y < 2 || x >= size - 2 || y >= size - 2) continue;
        const i = y * size + x;
        if (!col[i] || dep[i] <= a[2] + (b[2] - a[2]) * k / n + s[3]) put(x, y, s[2]);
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
return veh_hot_air_balloon_star_iso;
},
function(){
const veh_retro_rocket_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 51, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52, lt = 0.54) {
    const b = rgb(h), D = [38, 20, 56], L = [255, 250, 236];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SMOKE = hx("#ece8f5"), SMOKEL = hx("#9d94b3");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  let prims = [], smoke = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function finPrism(y0, y1, pts, mat) {
    const planes = [];
    let mx = 0, mz = 0;
    for (const p of pts) { mx += p[0]; mz += p[1]; }
    mx /= pts.length; mz /= pts.length;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], c = -(q[0] - p[0]);
      const l = Math.hypot(a, c) || 1;
      a /= l; c /= l;
      if (a * (mx - p[0]) + c * (mz - p[1]) > 0) { a = -a; c = -c; }
      planes.push(a, 0, c, a * p[0] + c * p[1]);
    }
    planes.push(0, 1, 0, y1, 0, -1, 0, -y0);
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0] - mx, (y1 - y0) / 2, p[1] - mz));
    add(0, { pl: planes, c: [mx, (y0 + y1) / 2, mz], r, mat });
  }
  function rot(M, pivot, move) {
    const p = pivot, v = move || [0, 0, 0];
    curM = M;
    curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 0.5) smoke.push([Math.round(x) + i, Math.round(y) + j]); }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.5, LZ = 0.83, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const silver = ramp("#b8c5dc", 0.52, 0.56);
  const rivet = ramp("#76839e", 0.52, 0.45);
  const red = ramp("#de3638", 0.52, 0.52);
  const brass = ramp("#e8b038", 0.46, 0.56);
  const glass = ramp("#2c68a3", 0.5, 0.58);
  const glassHi = flat("#c7eeff");
  const iron = ramp("#423c52", 0.54, 0.36);
  const flameRed = flat("#ed5824");
  const flameOrg = flat("#ff9e2b");
  const flameYel = flat("#ffe863");
  const flameWht = flat("#ffffff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hover = Math.sin(ph * 2) * 1.6 + Math.sin(ph * 6) * 0.35;
    const fLen = [0, 1.8, 3.0, 1.5, 0.6, 2.4, 3.4, 1.9, 0.9, 2.1, 2.8, 1.1][t % 12];

    // 1. Roaring exhaust jet flame shooting downward from nozzle bell
    grp(() => {
      cyl(0, 0, -14.5 - fLen * 0.8 + hover, -1.0 + hover, 0.8, 6.0, flameRed, (x, y, z) => {
        const dz = z - hover;
        const r = Math.hypot(x, y);
        if (dz > -6.5 && r < 3.0) return flameWht;
        if (dz > -10.5 && r < 4.2) return flameYel;
        if (dz > -13.0 - fLen * 0.35 && r < 4.8) return flameOrg;
        return flameRed;
      });
      cyl(0, 0, -10.5 - fLen * 0.45 + hover, -1.2 + hover, 0.6, 3.8, flameYel);
      ell(0, 0, -3.5 + hover, 3.1, 3.1, 3.2, flameWht);
    });

    // 2. Curling exhaust smoke puffs around launch base
    for (let j = 0; j < 8; j++) {
      const u = ((t + j * 6) % 48) / 48;
      const a = j * 0.785 + ph * 0.5;
      const dist = 4.5 + u * 11.0;
      const pz = -13.0 - Math.sin(u * Math.PI) * 3.0;
      const p = scr(Math.cos(a) * dist, Math.sin(a) * dist, pz);
      puff(p[0], p[1], u < 0.35 ? 3 : (u < 0.72 ? 2 : 1));
    }

    // 3. Iron exhaust nozzle bell
    cyl(0, 0, -2.5 + hover, 3.2 + hover, 6.2, 4.6, iron);

    // 4. Three swept crimson tail fins spaced 120° around hull
    const finPts = [[6.5, 1.5], [16.8, -6.5], [15.8, -1.8], [10.6, 12.2], [5.8, 13.8]];
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * 0.25 + i * (Math.PI * 2 / 3);
      rot(Rz(a), [0, 0, 0], [0, 0, hover]);
      grp(() => finPrism(-1.45, 1.45, finPts, red), true);
      end();
    }

    // 5. Sleek retro silver & crimson two-tone fuselage
    const hullPat = (x, y, z) => {
      const rz = z - hover;
      if (rz > 28.5 || rz < 7.2) return red;
      if (rz > 21.8 && rz < 24.4) return red;
      if (Math.abs(rz - 15.0) < 0.65 || Math.abs(rz - 19.5) < 0.65) {
        const a = Math.atan2(y, x);
        return Math.sin(a * 12) > 0.72 ? rivet : silver;
      }
      return silver;
    };
    grp(() => {
      // Lower skirt taper
      cyl(0, 0, 2.8 + hover, 10.5 + hover, 6.0, 9.6, red, hullPat);
      // Center barrel body
      cyl(0, 0, 10.2 + hover, 22.8 + hover, 9.6, 9.6, silver, hullPat);
      // Upper shoulder taper
      cyl(0, 0, 22.4 + hover, 31.8 + hover, 9.6, 6.2, silver, hullPat);
      // Iconic crimson rounded nose cone
      cyl(0, 0, 31.4 + hover, 38.2 + hover, 6.2, 1.3, red);
      // Nose needle spire
      cyl(0, 0, 37.8 + hover, 41.2 + hover, 1.0, 0.35, silver);
    }, true);

    // 6. Brass-bezeled round porthole viewport facing viewer (+X/+Y front)
    const wa = Math.PI * 0.25;
    const wx = Math.cos(wa) * 8.6, wy = Math.sin(wa) * 8.6, wz = 18.0 + hover;
    grp(() => {
      ell(wx, wy, wz, 4.4, 4.4, 4.4, brass);
      ell(wx + Math.cos(wa) * 2.0, wy + Math.sin(wa) * 2.0, wz + 0.5, 3.0, 3.0, 3.1, glass, (x, y, z) => {
        const d = (x - wx) - (y - wy) + (z - wz) * 0.85;
        return d > 0.8 && d < 2.2 ? glassHi : glass;
      });
    }, true);

    // 7. Sparkling star glint on nose/hull
    const s1 = (t + 5) % 24;
    if (s1 < 7) star([5.5, 4.5, 31 + hover], [0, 1, 2, 2, 1, 0, 0][s1], hx("#fff7bd"));
  }

  function render(t) {
    prims = []; smoke = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const m of smoke) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = SMOKEL;
      }
    }
    for (const m of smoke) put(m[0], m[1], SMOKE);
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
return veh_retro_rocket_iso;
},
function(){
const nat_oak_tree_iso = (() => {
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
  function ramp(h, dk = 0.54, lt = 0.52) {
    const b = rgb(h), D = [28, 22, 50], L = [248, 255, 198];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#fffbe0");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bark = ramp("#804b30", 0.56, 0.4);
  const barkDark = ramp("#573123", 0.52, 0.3);
  const leafDark = ramp("#28703c", 0.54, 0.46);
  const leafMid = ramp("#429e44", 0.5, 0.52);
  const leafBright = ramp("#6bc74a", 0.44, 0.54);
  const moss = ramp("#458f42", 0.5, 0.45);
  const soil = ramp("#6e442c", 0.54, 0.35);

  function leafPat(x, y, z) {
    const cx = Math.floor(x * 0.55), cy = Math.floor(y * 0.55), cz = Math.floor(z * 0.55);
    const h = Math.sin(cx * 12.7 + cy * 31.3 + cz * 17.9) * 43758.5;
    const f = h - Math.floor(h);
    if (z > 32 && f > 0.42) return leafBright;
    if (f > 0.72) return leafBright;
    if (f < 0.28 || z < 21) return leafDark;
    return leafMid;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.15;

    // 1. Mossy turf pad ground disc
    grp(() => {
      cyl(0, 0, -4.5, -1.8, 17.0, 17.4, soil);
      cyl(0, 0, -1.8, 0.0, 17.4, 16.5, moss, (x, y) => {
        const cx = Math.floor(x * 0.75), cy = Math.floor(y * 0.75);
        const h = Math.sin(cx * 19.1 + cy * 47.3) * 43758.5;
        return (h - Math.floor(h)) > 0.74 ? leafBright : ((h - Math.floor(h)) < 0.22 ? leafDark : moss);
      });
    });

    // 2. Rugged oak trunk with flaring root buttresses
    grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + 0.45;
        ell(Math.cos(a) * 6.8, Math.sin(a) * 6.8, 1.0, 4.4, 3.2, 2.8, bark);
      }
      cyl(0, 0, -0.5, 22.0, 6.2, 4.0, bark, (x, y, z) => {
        const a = Math.atan2(y, x);
        return Math.sin(a * 9 + z * 0.45) > 0.55 ? barkDark : bark;
      });
      // Two thick lower supporting limbs reaching into canopy
      ell(-4.5, 2.5, 19.5, 5.2, 2.4, 2.4, barkDark);
      ell(4.0, -3.5, 19.0, 5.0, 2.4, 2.4, barkDark);
    }, true);

    // 3. Lush multi-tiered asymmetric broad oak canopy clusters swaying gently
    const puffs = [
      // Lower skirt lobes
      [-10.5, 2.0, 23.0, 10.2, 9.6, 7.6, 0.0],
      [9.5, -3.5, 23.5, 10.0, 9.5, 7.4, 0.6],
      [-2.0, 10.5, 23.5, 9.5, 9.2, 7.2, 1.1],
      [3.5, -10.5, 24.5, 9.2, 9.0, 7.0, 1.7],
      // Mid lush body
      [-6.5, -6.0, 28.5, 11.4, 10.8, 8.8, 2.2],
      [7.2, 6.2, 28.0, 10.5, 10.0, 8.4, 2.8],
      [-4.0, 6.5, 30.2, 11.2, 10.4, 8.8, 3.3],
      [4.5, -4.5, 30.8, 10.6, 10.2, 8.6, 3.9],
      // Sunlit upper oak crown
      [-1.0, 0.5, 36.2, 12.2, 11.5, 9.2, 4.4],
      [-6.8, -1.0, 34.0, 8.4, 8.0, 6.8, 5.0],
      [6.2, 1.8, 33.4, 8.2, 8.0, 6.6, 5.5]
    ];
    grp(() => {
      for (const p of puffs) {
        const dx = Math.sin(ph + p[6]) * (0.75 + (p[2] - 20) * 0.05) + sway * 0.35;
        const dy = Math.cos(ph * 0.5 + p[6]) * 0.35;
        ell(p[0] + dx, p[1] + dy, p[2], p[3], p[4], p[5], leafMid, leafPat);
      }
    }, true);

    // 4. Warm dappled sunlight glints among sunlit leaves
    const g1 = (t + 4) % 24;
    if (g1 < 8) star([-5.5, 9.5, 37.5], [0, 1, 2, 2, 1, 1, 0, 0][g1], hx("#fff39e"));
    const g2 = (t + 16) % 24;
    if (g2 < 7) star([8.5, 2.5, 32.0], [0, 1, 2, 1, 1, 0, 0][g2], hx("#eaffad"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
return nat_oak_tree_iso;
},
function(){
const nat_pine_tree_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.56, lt = 0.5) {
    const b = rgb(h), D = [20, 24, 48], L = [226, 255, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function star(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const pineDark = ramp("#194f42", 0.56, 0.42);
  const pineMid = ramp("#297a54", 0.52, 0.5);
  const pineTip = ramp("#4ea869", 0.42, 0.56);
  const bark = ramp("#804b30", 0.56, 0.4);
  const cone = ramp("#945534", 0.54, 0.42);
  const moss = ramp("#337850", 0.52, 0.46);
  const soil = ramp("#573524", 0.54, 0.34);

  // Scalloped bough needle skirt pattern around each cone tier
  function tierPat(cx, cy, z0, z1, lobes) {
    return (x, y, z) => {
      const a = Math.atan2(y - cy, x - cx);
      const u = (z - z0) / (z1 - z0);
      const wave = Math.sin(a * lobes) * 0.14;
      if (u < 0.14 + wave * 0.6) return null; // carves jagged pine bough tips!
      if (Math.cos(a * lobes) > 0.35 && u < 0.55) return pineTip;
      if (u < 0.34) return pineDark;
      return pineMid;
    };
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const s1 = Math.sin(ph) * 0.65;
    const s2 = Math.sin(ph - 0.6) * 1.1;
    const s3 = Math.sin(ph - 1.2) * 1.65;

    // 1. Cool moss isometric cushion + tiny fallen pinecones
    grp(() => {
      cyl(0, 0, -4.5, -1.8, 16.0, 16.5, soil);
      cyl(0, 0, -1.8, 0.0, 16.5, 15.6, moss, (x, y) => {
        const cx = Math.floor(x * 0.75), cy = Math.floor(y * 0.75);
        const h = Math.sin(cx * 17.3 + cy * 43.9) * 43758.5;
        const f = h - Math.floor(h);
        return f > 0.75 ? pineTip : (f < 0.22 ? pineDark : moss);
      });
      ell(9.5, 6.2, 0.8, 1.5, 1.1, 1.5, cone);
      ell(-7.0, 9.5, 0.7, 1.2, 1.0, 1.3, cone);
    });

    // 2. Sturdy bark trunk
    cyl(0, 0, -0.5, 16.0, 4.4, 3.3, bark, (x, y, z) => {
      return Math.sin(Math.atan2(y, x) * 8 + z * 0.5) > 0.5 ? soil : bark;
    });

    // 3. Three symmetrical layered scalloped evergreen tiers swaying softly
    grp(() => {
      cyl(s1, 0, 6.2, 26.8, 19.8, 5.2, pineMid, tierPat(s1, 0, 6.2, 26.8, 9));
    }, true);
    grp(() => {
      cyl(s2, 0, 17.6, 36.2, 15.2, 3.6, pineMid, tierPat(s2, 0, 17.6, 36.2, 8));
    }, true);
    grp(() => {
      cyl(s3, 0, 28.0, 46.8, 10.6, 0.8, pineMid, tierPat(s3, 0, 28.0, 46.8, 7));
    }, true);

    // 4. Delicate pale mint-gold lights twinkling near branch tips
    const l1 = (t + 2) % 24;
    if (l1 < 8) star([s3 + 1.5, 4.5, 41.5], [0, 1, 2, 2, 1, 1, 0, 0][l1], hx("#e6ffcb"));
    const l2 = (t + 14) % 24;
    if (l2 < 7) star([s2 - 9.0, 7.5, 25.0], [0, 1, 2, 1, 1, 0, 0][l2], hx("#fff6bd"));
    const l3 = (t + 26) % 36;
    if (l3 < 7) star([s1 + 10.5, 8.5, 14.5], [0, 1, 2, 1, 0, 0, 0][l3], hx("#d4ffd9"));
  }

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
return nat_pine_tree_iso;
},
function(){
const nat_cherry_blossom_tree_iso = (() => {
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
  function ramp(h, dk = 0.5, lt = 0.54) {
    const b = rgb(h), D = [82, 26, 58], L = [255, 246, 250];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], petals = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bark = ramp("#753e42", 0.56, 0.36);
  const barkDark = ramp("#4f2730", 0.52, 0.28);
  const pinkDeep = ramp("#e87aa4", 0.48, 0.52);
  const pinkMid = ramp("#ffadc9", 0.42, 0.55);
  const pinkPale = ramp("#ffd8e6", 0.32, 0.56);
  const goldSpeck = [hx("#ffd86b"), hx("#ffe07d"), hx("#ffea9e"), hx("#fff2bd"), hx("#ffffff")];
  const moss = ramp("#5ba657", 0.5, 0.44);
  const soil = ramp("#6b4130", 0.54, 0.34);
  const pColA = hx("#ffd6e5");
  const pColB = hx("#ff99be");
  const pEdge = hx("#9e3e63");

  function bloomPat(x, y, z) {
    const cx = Math.floor(x * 0.6), cy = Math.floor(y * 0.6), cz = Math.floor(z * 0.6);
    const h = Math.sin(cx * 15.7 + cy * 29.1 + cz * 21.3) * 43758.5;
    const f = h - Math.floor(h);
    const gh = Math.sin(Math.floor(x) * 37.1 + Math.floor(y) * 19.7 + Math.floor(z) * 53.3) * 9137.5;
    if ((gh - Math.floor(gh)) > 0.955) return goldSpeck;
    if (z > 31 && f > 0.44) return pinkPale;
    if (f > 0.7) return pinkPale;
    if (f < 0.26 || z < 21) return pinkDeep;
    return pinkMid;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.95;

    // 1. Spring moss ground pad strewn with fallen sakura petals
    grp(() => {
      cyl(0, 0, -4.5, -1.8, 17.0, 17.4, soil);
      cyl(0, 0, -1.8, 0.0, 17.4, 16.5, moss, (x, y) => {
        const cx = Math.floor(x * 0.75), cy = Math.floor(y * 0.75);
        const h = Math.sin(cx * 23.1 + cy * 41.7) * 43758.5;
        const f = h - Math.floor(h);
        if (f > 0.82) return pinkPale;
        if (f < 0.14) return pinkMid;
        return moss;
      });
    });

    // 2. Dark cherry bark trunk with splayed roots & graceful upper limbs
    grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + 0.5;
        ell(Math.cos(a) * 6.2, Math.sin(a) * 6.2, 0.9, 4.0, 3.0, 2.5, bark);
      }
      cyl(0, 0, -0.5, 20.5, 5.6, 3.6, bark, (x, y, z) => {
        return Math.sin(Math.atan2(y, x) * 10 + z * 0.55) > 0.5 ? barkDark : bark;
      });
      ell(-4.8, 2.8, 18.8, 5.6, 2.2, 2.2, barkDark);
      ell(4.5, -3.2, 18.4, 5.4, 2.2, 2.2, barkDark);
    }, true);

    // 3. Abundant fluffy cloud-like pastel sakura blossom canopy
    const puffs = [
      [-11.2, 2.5, 23.0, 10.2, 9.5, 7.6, 0.0],
      [10.2, -2.5, 23.2, 10.4, 9.4, 7.5, 0.7],
      [-2.0, 10.8, 23.8, 9.8, 9.2, 7.4, 1.3],
      [3.5, -10.5, 24.4, 9.4, 9.0, 7.2, 1.9],
      [-7.0, -5.8, 28.6, 11.4, 10.6, 8.6, 2.5],
      [6.8, 5.8, 28.2, 10.8, 10.0, 8.4, 3.1],
      [-3.5, 6.2, 30.8, 11.2, 10.4, 8.8, 3.6],
      [4.5, -4.5, 31.0, 10.6, 10.0, 8.6, 4.2],
      [-0.5, 0.5, 36.2, 12.2, 11.2, 9.0, 4.8],
      [-6.5, -0.5, 34.2, 8.5, 8.2, 6.8, 5.4]
    ];
    grp(() => {
      for (const p of puffs) {
        const dx = Math.sin(ph + p[6]) * 0.8 + sway * 0.35;
        ell(p[0] + dx, p[1], p[2], p[3], p[4], p[5], pinkMid, bloomPat);
      }
    }, true);

    // 4. Drifting sakura petals spiraling gently downward in seamless 48-frame loop
    const seeds = [
      [-14, 4, 0, 1], [-5, 14, 8, 0], [11, 10, 16, 1], [15, -4, 24, 0],
      [6, -13, 32, 1], [-10, -8, 40, 0], [1, 16, 20, 1]
    ];
    for (const s of seeds) {
      const u = ((t + s[2]) % 48) / 48;
      const pz = 28 - u * 29;
      const px0 = s[0] + Math.sin(u * Math.PI * 4 + s[2]) * 3.0 + u * 4.5;
      const py0 = s[1] + Math.cos(u * Math.PI * 2 + s[2]) * 2.0;
      const pt = scr(px0, py0, pz);
      petals.push([pt[0], pt[1], s[3], u < 0.85]);
    }
  }

  function render(t) {
    prims = []; petals = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const pt of petals) {
      if (!pt[3]) continue;
      const x = pt[0], y = pt[1];
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      const c = pt[2] ? pColA : pColB;
      for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const idx = (y + d[1]) * size + (x + d[0]);
        if (!buf[idx]) buf[idx] = pEdge;
      }
      put(x, y, c);
      put(x + (pt[2] ? 1 : -1), y, pColA);
      put(x, y + 1, pColB);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nat_cherry_blossom_tree_iso;
},
function(){
const nat_autumn_maple_tree_iso = (() => {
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
  function ramp(h, dk = 0.52, lt = 0.52) {
    const b = rgb(h), D = [64, 16, 40], L = [255, 245, 194];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, lt * 0.45), mix(b, L, lt)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], leaves = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }

  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const bark = ramp("#753c2b", 0.56, 0.36);
  const barkDark = ramp("#4a241f", 0.54, 0.28);
  const crimson = ramp("#b82424", 0.5, 0.48);
  const vermilion = ramp("#e84e23", 0.46, 0.52);
  const amber = ramp("#f79c24", 0.42, 0.54);
  const gold = ramp("#ffd438", 0.36, 0.56);
  const turf = ramp("#8f642c", 0.5, 0.42);
  const soil = ramp("#573720", 0.54, 0.34);
  const fColors = [hx("#ff5c2e"), hx("#ffb829"), hx("#e63226")];
  const fEdge = hx("#52161e");

  function maplePat(x, y, z) {
    const cx = Math.floor(x * 0.55), cy = Math.floor(y * 0.55), cz = Math.floor(z * 0.55);
    const h = Math.sin(cx * 14.3 + cy * 33.7 + cz * 19.1) * 43758.5;
    const f = h - Math.floor(h);
    if (z > 33 && f > 0.48) return gold;
    if (f > 0.78) return amber;
    if (f < 0.28 || z < 22) return crimson;
    return vermilion;
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 1.1;

    // 1. Golden-brown autumn mound strewn with vivid fallen maple leaves
    grp(() => {
      cyl(0, 0, -4.5, -1.8, 17.0, 17.4, soil);
      cyl(0, 0, -1.8, 0.0, 17.4, 16.5, turf, (x, y) => {
        const cx = Math.floor(x * 0.75), cy = Math.floor(y * 0.75);
        const h = Math.sin(cx * 21.7 + cy * 45.1) * 43758.5;
        const f = h - Math.floor(h);
        if (f > 0.8) return gold;
        if (f < 0.15) return vermilion;
        return turf;
      });
    });

    // 2. Dark mahogany trunk & angled autumn limbs
    grp(() => {
      for (let i = 0; i < 4; i++) {
        const a = i * (Math.PI / 2) + 0.38;
        ell(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0.9, 4.2, 3.0, 2.6, bark);
      }
      cyl(0, 0, -0.5, 21.0, 5.8, 3.7, bark, (x, y, z) => {
        return Math.sin(Math.atan2(y, x) * 9 + z * 0.5) > 0.5 ? barkDark : bark;
      });
      ell(-4.5, 2.6, 18.8, 5.2, 2.2, 2.2, barkDark);
      ell(4.6, -3.4, 18.6, 5.2, 2.2, 2.2, barkDark);
    }, true);

    // 3. Fiery autumn maple canopy clusters swaying with breeze
    const puffs = [
      [-10.8, 2.2, 23.0, 10.0, 9.5, 7.6, 0.0],
      [10.0, -2.8, 23.4, 10.0, 9.4, 7.5, 0.8],
      [-2.2, 10.4, 23.8, 9.6, 9.2, 7.4, 1.4],
      [3.6, -10.4, 24.4, 9.4, 9.0, 7.2, 2.0],
      [-6.8, -5.6, 28.6, 11.4, 10.6, 8.8, 2.6],
      [6.8, 6.0, 28.2, 10.6, 10.0, 8.4, 3.2],
      [-3.8, 6.4, 30.8, 11.0, 10.2, 8.8, 3.8],
      [4.2, -4.6, 31.0, 10.5, 10.0, 8.6, 4.4],
      [-0.8, 0.6, 36.2, 12.2, 11.2, 9.2, 5.0],
      [6.2, 1.4, 33.8, 8.2, 8.0, 6.6, 5.5]
    ];
    grp(() => {
      for (const p of puffs) {
        const dx = Math.sin(ph + p[6]) * 0.9 + sway * 0.35;
        ell(p[0] + dx, p[1], p[2], p[3], p[4], p[5], vermilion, maplePat);
      }
    }, true);

    // 4. Fluttering autumn leaves cycling seamlessly
    const seeds = [
      [-14, 5, 0, 0], [-4, 14, 7, 1], [12, 9, 15, 2], [14, -5, 23, 0],
      [7, -13, 31, 1], [-11, -7, 39, 2], [0, 15, 19, 0]
    ];
    for (const s of seeds) {
      const u = ((t + s[2]) % 48) / 48;
      const pz = 28 - u * 29;
      const px0 = s[0] + Math.sin(u * Math.PI * 4 + s[2]) * 3.2 + u * 5.0;
      const py0 = s[1] + Math.cos(u * Math.PI * 2 + s[2]) * 2.2;
      const pt = scr(px0, py0, pz);
      leaves.push([pt[0], pt[1], s[3], u < 0.85]);
    }
  }

  function render(t) {
    prims = []; leaves = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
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
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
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
    for (const lf of leaves) {
      if (!lf[3]) continue;
      const x = lf[0], y = lf[1];
      if (x < 3 || y < 3 || x >= size - 3 || y >= size - 3) continue;
      const c = fColors[lf[2]];
      for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const idx = (y + d[1]) * size + (x + d[0]);
        if (!buf[idx]) buf[idx] = fEdge;
      }
      put(x, y, c);
      put(x + (lf[2] === 1 ? -1 : 1), y, c);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nat_autumn_maple_tree_iso;
}
]);
