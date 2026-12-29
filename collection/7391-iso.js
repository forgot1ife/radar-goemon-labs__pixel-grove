window.pixelBatch("7391-iso",[
function(){
const boss_phase_skull_crown_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 1.32;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 14, 34], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#230c18"), WHITE = hx("#ffffff"), RED_GL = hx("#ff2d3e");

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
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const bone = ramp("#eee8df", 0.42), boneDk = ramp("#b8aeb8", 0.52), socket = flat("#210c18");
  const eyeHot = flat("#ff2e38"), eyeCore = flat("#ffd8dc");
  const gold = ramp("#f5b82e", 0.45), goldLt = ramp("#ffe87a", 0.25), ruby = flat("#e62e45"), gemC = flat("#4ce4ff");
  const flameR = flat("#c91c28"), flameO = flat("#ff5a1c"), flameY = flat("#ffc236");

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    const flash = (t >= 8 && t < 18) || (t >= 32 && t < 40);
    const shake = flash ? Math.sin(t * 2.8) * 0.9 : 0;

    // Tall spiky flickering red-orange-yellow flames rising behind the skull & crown
    const fdata = [
      [-10.2, 6.2, 2.0, 3.6, 11.8, 0.0],
      [-7.2, -3.5, 4.0, 4.5, 14.5, 1.1],
      [-2.0, -9.8, 4.5, 4.4, 15.2, 2.2],
      [5.8, -9.5, 4.0, 3.8, 13.5, 3.1],
      [-12.0, 0.5, 3.0, 3.4, 10.6, 4.0],
      [-5.2, 10.5, 2.5, 3.2, 12.2, 5.0]
    ];
    for (const [fx, fy, fz, fr, fh, ph] of fdata) {
      const sway = Math.sin(wt * 3 + ph) * 1.4;
      const stretch = 1 + Math.cos(wt * 4 + ph) * 0.16;
      const h = fh * stretch;
      S.grp(() => {
        S.ell(fx, fy, fz + h * 0.45, fr, fr, h * 0.85, flameR, (x, y, z) => {
          const k = (z - fz) / (h * 1.55);
          if (k < 0.32) return flameY;
          if (k < 0.65) return flameO;
          return flameR;
        });
        S.cylZ(fx + sway * 0.45, fy - sway * 0.35, fz + h * 0.72, fz + h * 1.58, fr * 0.62, 0.5, flameO, (x, y, z) => z > fz + h * 1.15 ? flameR : flameO);
      });
    }

    // Skull & golden crown rotated 3/4 facing viewer (+X local -> front-right)
    S.rot(Rz(0.56), [shake, 0, 10]);
    S.grp(() => {
      // Sculpted cranium with deep recessed sockets & nasal triangle
      S.ell(shake, 0, 10.2, 8.8, 9.4, 8.8, bone, (x, y, z) => {
        if (x > 3.5) {
          const dyL = y + 3.8, dyR = y - 3.8, dzE = z - 9.0;
          const dL = Math.hypot(dyL * 0.95, dzE * 0.95);
          const dR = Math.hypot(dyR * 0.95, dzE * 0.95);
          if (dL < 2.85 || dR < 2.85) {
            if (flash && (dL < 1.3 || dR < 1.3)) return (dL < 0.65 || dR < 0.65) ? eyeCore : eyeHot;
            return (dL < 0.85 || dR < 0.85) ? eyeHot : socket;
          }
          // Nasal cavity
          if (Math.abs(y) < (1.5 - (z - 4.2) * 0.42) && z > 3.8 && z < 7.2) return socket;
        }
        return z < 5.5 ? boneDk : bone;
      });
      // Protruding cheekbones & lower jaw with carved tooth grooves
      S.ell(shake + 2.4, -5.8, 5.4, 3.8, 3.6, 3.1, bone);
      S.ell(shake + 2.4, 5.8, 5.4, 3.8, 3.6, 3.1, bone);
      S.box(shake + 2.2, 0, 2.0, 5.0, 5.2, 3.0, bone, (x, y, z) => {
        if (x > 6.8 && z < 3.0 && z > 0.0) {
          return (Math.abs((y + 4) % 2.2 - 1.1) < 0.25 || z < 0.6) ? socket : bone;
        }
        return boneDk;
      });
    }, true);

    // Ornate golden 5-point boss crown perched atop cranium
    S.grp(() => {
      S.cylZ(shake, 0, 15.8, 20.6, 8.2, 9.6, gold, (x, y, z) => {
        if (z > 16.5 && z < 18.8) {
          const a = Math.atan2(y, x);
          if (Math.abs(Math.sin(a * 2.5)) > 0.94) return Math.cos(a) > 0 ? ruby : gemC;
        }
        return z > 19.6 ? goldLt : gold;
      });
      for (let i = 0; i < 5; i++) {
        const a = i * (2 * Math.PI / 5) - 0.15;
        const px0 = shake + Math.cos(a) * 8.4, py0 = Math.sin(a) * 8.4;
        S.cylZ(px0, py0, 20.2, 26.8 + (i === 0 ? 1.5 : 0), 2.3, 0.5, goldLt);
        S.ell(px0, py0, 27.6 + (i === 0 ? 1.5 : 0), 1.1, 1.1, 1.1, goldLt);
      }
    }, true);
    if (flash) {
      S.glint([shake + 8.6, -3.8, 9.2], RED_GL);
      S.glint([shake + 8.6, 3.8, 9.2], WHITE);
    }
    S.end();
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
      put(q[0], q[1], WHITE);
      put(q[0] - 1, q[1], q[2]); put(q[0] + 1, q[1], q[2]);
      put(q[0], q[1] - 1, q[2]); put(q[0], q[1] + 1, q[2]);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return boss_phase_skull_crown_iso;
},
function(){
const dual_battery_charger_bay_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 58, K = 1.21;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [44, 48, 72], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.28), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#1c2033");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylZ(cx, cy, z0, z1, r, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r, 0], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const q = p.q, r = q[4], ux = X0 - q[0], uy = Y0 - q[1];
      const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3], lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = (ux + s) / r; hny = (uy + s) / r; hnz = 0;
      }
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  const bodyW = ramp("#ecf0f7", 0.36), bodyD = ramp("#c2cce0", 0.42), screenDk = ramp("#283044", 0.55);
  const metal = ramp("#cbd4e6", 0.42), termDk = ramp("#3c4459", 0.52);
  const greenB = ramp("#2eb85c", 0.48), yellowB = ramp("#f5c22c", 0.46), stripeW = ramp("#f8fafc", 0.25);
  const ledOff = flat("#3e4860"), ledG = flat("#4aff7a"), ledY = flat("#ffdf4a"), ledFull = flat("#9dffbe");

  function build(t, S) {
    // 4-step climbing LED animation (0..4, pauses full, repeats)
    const cycle = t % 48;
    const lvl = cycle < 32 ? Math.min(4, Math.floor(cycle / 7) + 1) : 4;
    const fullPulse = cycle >= 32 && ((t >> 2) & 1) === 0;

    // Beveled white cradle base + tall stepped rear header housing dark LED bar panel
    S.grp(() => {
      S.box(0, 0, 2.2, 13.5, 9.2, 2.2, bodyW, (x, y, z, nz) => nz > 0.5 && y > -1.0 ? bodyD : bodyW);
      // Tall rear header wall facing +y with high-contrast dark LED charge display above batteries
      S.box(0, -4.4, 17.8, 13.5, 4.8, 13.8, bodyW, (x, y, z, nz) => {
        if (y > 0.1 && z > 22.0 && z < 30.6 && Math.abs(x) < 11.2) {
          for (const [cx, ledC] of [[-6.0, ledG], [6.0, ledY]]) {
            if (Math.abs(x - cx) < 2.6) {
              const barIdx = Math.floor((z - 22.8) / 1.85);
              if (barIdx >= 0 && barIdx < 4 && ((z - 22.8) % 1.85) < 1.35) {
                if (barIdx < lvl) return fullPulse ? ledFull : ledC;
                return ledOff;
              }
            }
          }
          if (Math.abs(x) < 1.6 && z > 24.4 && z < 28.4 && Math.abs(x + (z - 26.4) * 0.42) < 0.8) {
            return fullPulse ? ledFull : ledY;
          }
          return screenDk;
        }
        if (nz > 0.5) return bodyW;
        return z < 5.5 ? bodyD : bodyW;
      });
      // Front retaining lip holding batteries
      S.box(0, 7.6, 5.2, 12.8, 1.4, 2.0, bodyW, (x, y, z) => (y > 8.7 && Math.abs(x) < 0.6 && z > 4.2) ? bodyD : bodyW);
      // Center bay divider rib
      S.box(0, 3.0, 9.2, 0.9, 4.2, 5.8, bodyD);
    }, true);

    // Two upright rechargeable AA cylindrical batteries: Left green, Right yellow
    const batPat = (cx, mainM) => (x, y, z, nz) => {
      if (nz > 0.5) return termDk;
      if (z < 5.4) return termDk;
      if (z > 18.8) return metal;
      // Label stripe and crisp '+' mark facing +y
      if (y > 4.2 && z > 13.8 && z < 17.6 && Math.abs(x - cx) < 1.9) {
        if (Math.abs(z - 15.7) < 0.55 || Math.abs(x - cx) < 0.55) return stripeW;
      }
      if (z > 6.5 && z < 8.4) return stripeW;
      return mainM;
    };

    for (const [bx, mat] of [[-5.8, greenB], [5.8, yellowB]]) {
      S.grp(() => {
        S.cylZ(bx, 3.2, 3.8, 19.6, 4.2, mat, batPat(bx, mat));
        S.cylZ(bx, 3.2, 19.6, 21.4, 1.75, metal);
      }, true);
    }
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return dual_battery_charger_bay_iso;
},
function(){
const porcelain_spoon_rest_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const OX = 40, OY = 44, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.42 : dk, D = [54, 72, 128], L = [255, 255, 255];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.72)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#232d52");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  let prims = [], curM = null, curT = null, gid = 0, nid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    cylZ(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const glaze = ramp("#f2f6ff", 0.32), basin = ramp("#d8e4fb", 0.38), cobalt = ramp("#2e66d4", 0.42);
  const skyPet = ramp("#5c98f0", 0.34), shine = flat("#ffffff");

  function flower(x, y, cx, cy) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d < 0.85) return cobalt;
    if (d < 2.6) {
      const a = Math.atan2(dy, dx);
      if (Math.cos(a * 5) > 0.15) return skyPet;
    }
    return null;
  }

  function build(t, S) {
    const sweep = -20 + (t / N) * 52;
    // Rotate diagonally so bowl rests lower-left foreground & slender handle sweeps up-right
    S.rot(Rz(-0.76), [0, 0, 2]);
    S.grp(() => {
      // Delicate porcelain foot ring under bowl
      S.cylZ(-10.5, 0, 0.0, 2.2, 7.6, 8.8, basin);
      // Curved rounded spoon bowl with concave blue-floral interior & sheen sweep
      S.ell(-10.5, 0, 3.6, 11.4, 10.6, 3.2, glaze, (x, y, z, nz) => {
        if (Math.abs(x - sweep) < 2.2 && nz > 0.15) return shine;
        if (nz > 0.28) {
          const r = Math.hypot((x + 10.5) / 10.5, y / 9.8);
          if (r > 0.84 && r < 0.99) return cobalt;
          const f1 = flower(x, y, -12.8, 1.5); if (f1) return f1;
          const f2 = flower(x, y, -7.8, -3.5); if (f2) return f2;
          if (Math.hypot(x + 10.2, y + 4.8) < 1.1 || Math.hypot(x + 15.2, y - 3.6) < 1.0) return skyPet;
          if (r < 0.65) return basin;
        }
        return glaze;
      });
      // Slender curved handle neck & rounded tip sloping gently upward
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const hx0 = -1.2 + u * 21.0;
        const hz0 = 4.0 + u * 3.8;
        const hw = 4.0 - Math.sin(u * Math.PI) * 1.1 + (u > 0.72 ? (u - 0.72) * 3.2 : 0);
        S.ell(hx0, 0, hz0, 3.2, hw, 1.65, glaze, (x, y, z, nz) => {
          if (Math.abs(x - sweep) < 2.1 && nz > 0.15) return shine;
          if (nz > 0.25) {
            if (Math.abs(y) > hw - 0.95) return cobalt;
            const fh = flower(x, y, 13.0, 0.2); if (fh) return fh;
            if (Math.hypot(x - 6.0, y + 0.8) < 1.1 || Math.hypot(x - 18.0, y - 0.5) < 0.9) return skyPet;
          }
          return glaze;
        });
      }
    });
    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; gid = 0; nid = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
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
return porcelain_spoon_rest_iso;
},
function(){
const suburban_mail_news_post_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 60, K = 1.20;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 42], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#231424");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cylX(cy, cz, x0, x1, r, mat, pat) {
      add(4, { c: [(x0 + x1) / 2, cy, cz], q: [cy, cz, x0, x1, r, 0], r: Math.hypot(r, (x1 - x0) / 2), mat, pat });
    }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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
      // k === 4 cylinder along X
      const q = p.q, r = q[4], u = oy - q[0], v = oz - q[1];
      const A = dy * dy + dz * dz, B = u * dy + v * dz, C = u * u + v * v - r * r, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let xa = (q[2] - ox) / dx, xb = (q[3] - ox) / dx;
      if (xa > xb) { const w = xa; xa = xb; xb = w; }
      const lo = sa > xa ? sa : xa;
      if (sb >= xb) {
        if (xb < lo) return false;
        s = xb; hnx = dx > 0 ? 1 : -1; hny = 0; hnz = 0;
      } else {
        if (sb < lo) return false;
        s = sb; hnx = 0; hny = (u + s * dy) / r; hnz = (v + s * dz) / r;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const red = ramp("#db3b42", 0.5), redHi = ramp("#f56a6e", 0.35), flagR = ramp("#e82e36", 0.45);
  const postW = ramp("#edf0f7", 0.38), stone = ramp("#7d8696", 0.5), turf = ramp("#4ea84f", 0.48);
  const cavity = ramp("#231c28", 0.6), paper = ramp("#f2f4f8", 0.32), ink = ramp("#5c687c", 0.48), brass = ramp("#f0c858", 0.35);

  function build(t, S) {
    const wt = 2 * Math.PI * t / N;
    // Flag rises from horizontal (0) up to vertical (-1.52) and holds briefly
    const u = t < 16 ? t / 16 : t < 34 ? 1 : 1 - (t - 34) / 14;
    const ease = u * u * (3 - 2 * u);
    const flagAng = -ease * 1.52;
    const rustle = Math.sin(wt * 3) * 0.14;

    // Beveled concrete footing with green grass collar
    S.grp(() => {
      S.box(0, 0, 1.4, 7.6, 7.6, 1.4, stone, (x, y, z, nz) => nz > 0.5 && Math.hypot(x, y) > 4.6 ? turf : stone);
      S.box(0, 0, 16.5, 2.5, 2.5, 14.5, postW);
      // Mounting crossbar under upper mailbox
      S.box(0, 0, 27.6, 8.2, 2.8, 1.2, postW);
      // Lower white bracket for newspaper tube
      S.box(0, 0, 18.8, 4.4, 3.0, 1.1, postW);
    }, true);

    // Lower cylindrical red newspaper tube with dark interior mouth & fluttering newspaper
    S.grp(() => {
      S.cylX(0, 14.8, -10.5, 10.5, 4.1, red, (x, y, z) => {
        if (x > 10.2 && Math.hypot(y, z - 14.8) < 3.25) return cavity;
        return red;
      });
    }, true);
    S.grp(() => {
      S.rot(mul(Rz(rustle), Ry(rustle * 0.6)), [8.5, 0, 14.6]);
      S.cylX(0, 14.6, 6.0, 14.2, 1.9, paper, (x, y, z) => (x > 13.8 || Math.abs(Math.sin(z * 1.9)) > 0.72) ? ink : paper);
      S.end();
    }, true);

    // Upper classic rounded-arch red mailbox
    S.grp(() => {
      S.box(0, 0, 31.6, 11.4, 5.6, 3.6, red, (x, y, z) => {
        if (y > 5.3 && Math.abs(x + 2.0) < 4.5 && z > 30.8 && z < 32.8) return paper;
        if (x > 11.1 && Math.abs(y) < 4.6 && z > 29.0 && z < 35.0) return cavity;
        return red;
      });
      S.cylX(0, 35.0, -11.4, 11.4, 5.6, red, (x, y, z) => {
        if (x > 11.1 && Math.hypot(y, z - 35.0) < 4.7) return cavity;
        return red;
      });
      // Mailbox door panel face sitting right at +X front
      S.box(11.3, 0, 33.4, 0.55, 4.9, 4.2, redHi, (x, y, z) => {
        if (z > 37.0) return red;
        if (Math.hypot(y, z - 34.4) < 1.15) return brass;
        return redHi;
      });
    }, true);

    // Animated red flag pivoting on +Y side
    S.grp(() => {
      S.rot(Ry(flagAng), [3.8, 6.5, 32.0]);
      S.box(-1.6, 6.5, 32.0, 5.8, 0.75, 1.0, flagR);
      S.box(-6.8, 6.5, 34.0, 2.0, 0.8, 2.5, flagR);
      S.end();
      S.cylX(6.5, 32.0, 3.2, 4.5, 1.2, brass);
    }, true);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, nz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return suburban_mail_news_post_iso;
},
function(){
const electric_churro_iron_iso = (() => {
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 1.18;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 38], L = [255, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231524"), MIST = hx("#f4f7ff"), MISTL = hx("#9ea4c4"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, p) {
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.52 - f * Math.PI / 12 + seed) * 1.5);
        mist.push([x, s[1] - k]);
      }
    },
    glint(p, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], c]); }
  };

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.88 ? 4 : l > 0.6 ? 3 : l > 0.14 ? 2 : l > -0.4 ? 1 : 0; }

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

  const yellow = ramp("#f5c23b", 0.45), yellowDk = ramp("#cf8a18", 0.5);
  const iron = ramp("#4a4c5e", 0.52), grooveDk = ramp("#24222f", 0.58), grooveHi = ramp("#72768e", 0.4);
  const black = ramp("#303240", 0.55), ledRed = flat("#ff404a"), ledGOff = flat("#2c5a3c"), ledGOn = flat("#4cff7e");

  function platePat(x, y, z, nz) {
    if (Math.abs(x) < 12.6 && Math.abs(y) < 7.1) {
      // 4 distinct parallel fluted/zigzag churro baking grooves along X
      for (const gy of [-4.8, -1.6, 1.6, 4.8]) {
        const d = Math.abs(y - gy);
        if (d < 1.25) {
          return ((Math.floor(x * 1.1 + 20) & 1) === 0) ? grooveDk : grooveHi;
        }
      }
      return iron;
    }
    return yellow;
  }

  function build(t, S) {
    const ready = (t % 48) >= 18;
    // Lower yellow body housing + rubber feet + front grip handle + indicator LEDs
    S.grp(() => {
      for (const fx of [-11.5, 11.5]) for (const fy of [-6.0, 6.0]) S.box(fx, fy, 1.0, 1.8, 1.8, 1.0, black);
      S.box(0, 0, 4.4, 15.2, 8.8, 2.8, yellow, (x, y, z, nz) => {
        if (nz > 0.5) return platePat(x, y, z, nz);
        if (y > 8.5 && z > 3.2 && z < 5.6) {
          if (Math.abs(x + 7.5) < 1.3) return ledRed;
          if (Math.abs(x - 7.5) < 1.3) return ready ? ledGOn : ledGOff;
        }
        return z < 3.0 ? yellowDk : yellow;
      });
      // Front black handle bar
      S.box(0, 10.6, 4.2, 6.8, 1.4, 1.1, black);
      S.box(-5.6, 9.4, 4.2, 1.2, 1.2, 1.0, black);
      S.box(5.6, 9.4, 4.2, 1.2, 1.2, 1.0, black);
      // Twin domed LED lamps protruding gently on front apron
      S.ell(-7.5, 8.9, 4.4, 1.25, 0.9, 1.25, ramp("#ff404a", 0.35));
      S.ell(7.5, 8.9, 4.4, 1.25, 0.9, 1.25, ready ? ramp("#4cff7e", 0.2) : ramp("#2c5a3c", 0.5));
    }, true);

    // Rear hinge barrel connecting lower and open upper lid
    S.box(-9.0, -8.8, 7.6, 2.6, 1.3, 1.3, black);
    S.box(9.0, -8.8, 7.6, 2.6, 1.3, 1.3, black);

    // Open upper clamshell lid pivoted up 100° around rear hinge y = -8.8, z = 7.6
    S.grp(() => {
      S.rot(Rx(1.74), [0, -8.8, 7.6]);
      S.box(0, 0, 9.8, 15.0, 8.6, 2.3, yellow, (x, y, z, nz) => {
        if (nz < -0.5) return platePat(x, y, z, -nz);
        return z > 11.4 ? yellowDk : yellow;
      });
      // Upper black lid latch handle
      S.box(0, 10.2, 9.8, 5.2, 1.2, 1.0, black);
      S.end();
    }, true);

    // Sweet curling white steam rising from the 4 fluted churro grooves
    S.steam([-7.0, -1.5, 9.0], 14, t, 0);
    S.steam([-1.5, 1.5, 9.0], 16, t, 1);
    S.steam([5.5, -1.5, 9.0], 13, t, 2);
    if (ready && ((t >> 2) & 1) === 0) {
      S.glint([7.5, 9.6, 5.4], WHITE);
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.23 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.pat ? p.pat(hlx, hly, hlz, hnz) : p.mat;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (!buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) put(q[0], q[1], q[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_churro_iron_iso;
},
function(){
const bamboo_tea_drying_hut_iso = (() => {
  // 青竹で組んだ山の製茶小屋 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 57, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [38, 22, 42], L = [255, 248, 220];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#231c24"), STEAM_W = hx("#f4fff6"), STEAM_G = hx("#b9f0bd"), STEAM_L = hx("#699174");

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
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
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function plObj(planes, c, r, mat, pat) { add(0, { pl: planes.flat(), c, r, mat, pat }); }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function ypr(y0, y1, pts, mat, pat) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
    const planes = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
    plObj(planes, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }
  function xpr(x0, x1, pts, mat, pat) {
    let y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of pts) { if (p[0] < y0) y0 = p[0]; if (p[0] > y1) y1 = p[0]; if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; }
    const planes = polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]);
    plObj(planes, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0;
    hin = false;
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
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1 || p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        if (p.k === 3) {
          const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
      const D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s; hly = oy + s; hlz = oz + s;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const earth = ramp("#6f523a", 0.52), stone = ramp("#7d817b", 0.48), moss = ramp("#5d8c42", 0.45);
  const bamboo = ramp("#57a846", 0.48), bamNode = ramp("#336e2c", 0.52), rope = ramp("#8f6736", 0.5);
  const clay = ramp("#c29b70", 0.48), clayDark = ramp("#5c3a28", 0.55);
  const thatchA = ramp("#be8d48", 0.52), thatchB = ramp("#9a6d33", 0.55), thatchHi = ramp("#dfb56b", 0.4);
  const basket = ramp("#b48844", 0.5), tea = ramp("#66bb48", 0.42), teaHi = ramp("#9ce065", 0.3);
  const fireA = flat("#ff8a24"), fireB = flat("#ffe066"), ember = flat("#c43618");

  function steam(p, h, t, seed, isGreen) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      const m = (k - Math.floor(t / 2) + seed * 5 + 48) % 12;
      if (m >= 7) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.45 - t * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y < 5 || y > size - 4) continue;
      const c = isGreen ? (m % 2 === 0 ? STEAM_G : STEAM_W) : STEAM_W;
      mist.push([x, y, c]);
      if (k < h - 3) mist.push([x + 1, y, isGreen && k < 6 ? STEAM_G : STEAM_W]);
    }
  }

  function build(t) {
    // 1) Earthen mossy foundation terrace
    box(0, 0, 1.3, 15.6, 15.6, 1.3, earth, (x, y, z, i, nz) => {
      if (nz > 0.5) {
        const edge = Math.max(Math.abs(x), Math.abs(y));
        if (edge > 12.8 && ((Math.floor(x + 20) * 7 + Math.floor(y + 20) * 11) % 5 < 3)) return moss;
        if (Math.abs(x) < 9.5 && Math.abs(y) < 9.5) return stone;
        return earth;
      }
      return z > 1.8 && ((Math.floor(x + y + 40) % 7) < 3) ? moss : earth;
    });
    // Entry stone step in front-left (+y)
    box(0, 16.5, 0.7, 5.2, 1.8, 0.7, stone);
    // Bamboo floor grate / low edge stones
    ell(-13, 11, 2.5, 2.2, 1.8, 1.2, stone);
    ell(11, -13, 2.5, 2.0, 1.6, 1.1, moss);

    // 2) Four green bamboo pillars with darker node rings (tall open pavilion!)
    const bamPat = (x, y, z) => (Math.abs(((z + 1.5) % 4.6) - 2.3) < 0.35) ? bamNode : bamboo;
    grp(() => {
      cyl(-11.5, -11.5, 2.4, 22.8, 1.6, 1.5, bamboo, bamPat);
      cyl(11.5, -11.5, 2.4, 22.8, 1.6, 1.5, bamboo, bamPat);
      cyl(-11.5, 11.5, 2.4, 22.8, 1.6, 1.5, bamboo, bamPat);
      cyl(11.5, 11.5, 2.4, 22.8, 1.6, 1.5, bamboo, bamPat);
    }, true);

    // Low bamboo wall rails on the two rear sides (-x and -y)
    grp(() => {
      box(-11.5, 0, 5.2, 0.85, 11.4, 0.75, bamboo, bamPat);
      box(-11.5, 0, 9.2, 0.85, 11.4, 0.75, bamboo, bamPat);
      box(0, -11.5, 5.2, 11.4, 0.85, 0.75, bamboo, bamPat);
      box(0, -11.5, 9.2, 11.4, 0.85, 0.75, bamboo, bamPat);
      // Upper bamboo tie beams
      box(-11.5, 0, 21.0, 0.9, 13.0, 0.9, bamboo);
      box(11.5, 0, 21.0, 0.9, 13.0, 0.9, bamboo);
      box(0, -11.5, 21.0, 13.0, 0.9, 0.9, bamboo);
      box(0, 11.5, 21.0, 13.0, 0.9, 0.9, bamboo);
    });

    // 3) Glowing clay tea-roasting hearth (hoiro) clearly visible inside!
    const pulse = (Math.sin(t * Math.PI / 6) + 1) * 0.5;
    cyl(-0.5, -0.5, 2.4, 11.4, 6.6, 6.0, clay, (x, y, z, i, nz) => {
      const fx = x + 0.5, fy = y + 0.5;
      if (nz < 0.5 && (fy > 3.2 && Math.abs(fx) < 3.0 || fx > 3.2 && Math.abs(fy) < 3.0) && z > 2.8 && z < 8.4) {
        const uu = fy > fx ? fx : fy;
        if (Math.abs(uu) + Math.max(0, z - 5.8) * 1.3 < 3.2) {
          if (z < 5.0) return pulse > 0.35 ? fireB : fireA;
          if (z < 6.4) return (Math.floor(t / 3 + uu) % 2 === 0) ? fireA : fireB;
          return ember;
        }
        return clayDark;
      }
      if (z > 10.4) return clayDark;
      return clay;
    });
    // Bamboo woven tea-drying tray on top of hearth
    tube(-0.5, -0.5, 11.2, 13.6, 7.2, 7.6, 1.0, 12.2, basket, (x, y, z) => ((Math.floor(x + 20) + Math.floor(y + 20) + Math.floor(z * 2)) % 2 === 0 ? basket : clayDark));
    // Bright mound of fresh green tea leaves steaming inside
    grp(() => {
      ell(-0.5, -0.5, 13.1, 5.7, 5.7, 2.3, tea, (x, y) => {
        const h = Math.sin(x * 1.3) * Math.cos(y * 1.3);
        return h > 0.3 ? teaHi : tea;
      });
      ell(-2.0, 0.8, 14.1, 2.5, 2.2, 1.3, teaHi);
    });

    // Side woven harvest basket holding extra green leaves
    tube(8.0, 7.0, 2.4, 7.4, 3.1, 3.7, 0.7, 6.2, basket);
    ell(8.0, 7.0, 6.7, 2.9, 2.9, 1.3, teaHi);

    // 4) Adorable raised thatched hip roof (exposes open bamboo bay & glowing hearth!)
    const s = 16.0, z0 = 21.8, z1 = 33.4;
    const n1 = 0.68, n2 = 0.73;
    const roofPlanes = [
      [0, 0, -1, -z0],
      [0, 0, 1, z1],
      [n1, 0, n2, n1 * s + n2 * z0],
      [-n1, 0, n2, n1 * s + n2 * z0],
      [0, n1, n2, n1 * s + n2 * z0],
      [0, -n1, n2, n1 * s + n2 * z0]
    ];
    const thatchPat = (x, y, z) => {
      if (z < z0 + 1.4) return thatchB;
      const layer = Math.floor((z - z0) / 2.2);
      const streak = Math.floor((Math.abs(x) > Math.abs(y) ? y : x) * 1.4 + layer * 1.7 + 40);
      if (Math.abs((z - z0) % 2.2) < 0.45) return thatchB;
      if (streak % 5 === 0) return thatchHi;
      if (streak % 4 === 0) return thatchB;
      return thatchA;
    };
    plObj(roofPlanes, [0, 0, 27.0], 22.8, thatchA, thatchPat);

    // Green bamboo ridge pole & tied rope bindings across top
    grp(() => {
      box(0, 0, 34.4, 1.35, 7.2, 1.35, bamboo, (x, y) => (Math.abs(Math.abs(y) - 3.6) < 0.9 || Math.abs(y) < 0.7) ? rope : bamboo);
      cyl(-1.0, -6.5, 33.2, 36.2, 1.0, 0.9, bamboo);
      cyl(-1.0, 6.5, 33.2, 36.2, 1.0, 0.9, bamboo);
      cyl(1.0, -6.5, 33.2, 36.2, 1.0, 0.9, bamboo);
      cyl(1.0, 6.5, 33.2, 36.2, 1.0, 0.9, bamboo);
    }, true);

    // Glowing embers flicker & green-white tea steam drift live each frame!
    steam([-1.0, 11.2, 14.2], 11, t, 0, true);
    steam([9.8, 3.0, 16.0], 11, t, 2, false);
    steam([0.0, 0.0, 35.6], 7, t, 1, true);
    if (t % 12 < 6) {
      const sp = scr(1.5, 6.2, 6.5);
      sparks.push([sp[0], sp[1], hx("#ffe480")]);
    }
  }

  // Precompute static 3D bamboo hut geometry once at init; animate fire embers, steam & sparkle live!
  const bBuf = new Uint32Array(len), bFire = [];
  const fA = fireA[0], fB = fireB[0];
  prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
  build(0);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0);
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
        if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.5)) { c = lin[j]; break; }
      }
      bBuf[i] = c;
      if (c === fA || c === fB) bFire.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) bBuf[i] = OUT;
    }
  }

  function render(t) {
    mist = []; sparks = [];
    buf.set(bBuf);
    const fl = Math.floor(t / 3);
    for (let k = 0; k < bFire.length; k++) {
      buf[bFire[k]] = ((k + fl) % 2 === 0) ? fB : fA;
    }
    steam([-1.0, 11.2, 14.2], 11, t, 0, true);
    steam([9.8, 3.0, 16.0], 11, t, 2, false);
    steam([0.0, 0.0, 35.6], 7, t, 1, true);
    if (t % 12 < 6) {
      const sp = scr(1.5, 6.2, 6.5);
      put(sp[0], sp[1], hx("#ffe480"));
    }
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, STEAM_L);
      }
    }
    for (const m of mist) put(m[0], m[1], m[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bamboo_tea_drying_hut_iso;
},
function(){
const dental_mouth_guard_iso = (() => {
  // 歯を守る透明なマウスピース 12fps・48コマ（2:1アイソメ立体・高速解析SDF）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const OX = 40, OY = 41, K = 1.12;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [30, 58, 92], L = [245, 253, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.34), mix(b, L, 0.72)].map(pack);
  }
  const OUT = hx("#1c344f"), WHITE = hx("#ffffff"), HI_CYAN = hx("#e8fbff");
  const shell = ramp("#7ccbf0", 0.48), trough = ramp("#4ea5d6", 0.52), rim = ramp("#a8e4fc", 0.36);

  const ca = Math.cos(0.45), sa = Math.sin(0.45);
  const cb = Math.cos(-0.28), sb = Math.sin(-0.28);
  const INV3 = 1 / Math.sqrt(3);
  function toLocalX(x, y) { return x * ca + y * sa; }
  function toLocalY(x, y, z) { const y1 = -x * sa + y * ca; return y1 * cb + z * sb; }
  function toLocalZ(x, y, z) { const y1 = -x * sa + y * ca; return -y1 * sb + z * cb; }
  const ldx = toLocalX(INV3, INV3), ldy = toLocalY(INV3, INV3, INV3), ldz = toLocalZ(INV3, INV3, INV3);

  let bestU = 0, bestSide = 0, bestZ = 0;
  function sdf(lx, ly, lz) {
    const ey = ly - 3.0;
    const rad = Math.hypot(lx, ey);
    if (rad > 28.0) return rad - 24.0;
    const a = Math.atan2(lx, -ey);
    const ca2 = a < -1.98 ? -1.98 : (a > 1.98 ? 1.98 : a);
    const bx = Math.sin(ca2) * 17.6;
    const by = -Math.cos(ca2) * 16.4 + 3.0;
    const dx = lx - bx, dy = ly - by;
    const r = Math.hypot(dx, dy);
    const u = ca2 / 1.98;
    const invR = rad > 1e-4 ? 1 / rad : 1;
    const side = dx * (bx * invR) + dy * ((by - 3.0) * invR);
    const taper = 1 - 0.18 * u * u;
    const halfW = 5.4 * taper, hWall = 6.2 * (1 - 0.12 * u * u);
    const az = lz < 0 ? -lz : lz;
    const qw = r - halfW, qh = az - hWall;
    const dOut = (qw > 0 && qh > 0 ? Math.hypot(qw, qh) : (qw > qh ? qw : qh)) - 1.1;
    const gw = r - 3.0 * taper, gh = 2.0 - lz;
    const dGroove = (gw > 0 && gh > 0 ? Math.hypot(gw, gh) : (gw > gh ? gw : gh)) - 0.9;
    const sum = dOut + dGroove;
    const h = sum < 1.1 && sum > -1.1 ? (1.1 - Math.abs(sum)) / 1.1 : 0;
    let d = (dOut > -dGroove ? dOut : -dGroove) + h * h * 0.275;
    if (lz > 1.0 && side > 1.0 && u > -0.86 && u < 0.86) d += 0.16 * Math.sin(u * 22.0);
    bestU = u; bestSide = side; bestZ = lz;
    return d;
  }

  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  const sLx = toLocalX(LX / LL, LY / LL), sLy = toLocalY(LX / LL, LY / LL, LZ / LL), sLz = toLocalZ(LX / LL, LY / LL, LZ / LL);

  // Precompute exact 3D raymarched surface fields once (rigid 3D geometry only bobs & shifts highlight!)
  const hitMask = new Uint8Array(len);
  const hitBase = new Uint32Array(len);
  const hitU = new Float32Array(len);
  const hitSide = new Float32Array(len);
  const hitZ = new Float32Array(len);
  const hitL = new Float32Array(len);

  for (let y = 7; y < size - 7; y++) {
    const sy = (y + 0.5 - OY) / K;
    for (let x = 7; x < size - 7; x++) {
      const sx = (x + 0.5 - OX) / K;
      const X0 = sy + sx * 0.5 + 32, Y0 = sy - sx * 0.5 + 32;
      const bx = toLocalX(X0, Y0), by = toLocalY(X0, Y0, 32), bz = toLocalZ(X0, Y0, 32);
      const proj = bx * ldx + by * ldy + bz * ldz;
      const d2 = bx * bx + by * by + bz * bz - proj * proj;
      if (d2 > 680) continue;

      let s = proj - 27, hitOk = false, lx = 0, ly = 0, lz = 0;
      if (s < 0) s = 0;
      const sMax = proj + 27;
      for (let step = 0; step < 22; step++) {
        lx = bx - ldx * s; ly = by - ldy * s; lz = bz - ldz * s;
        const d = sdf(lx, ly, lz);
        if (d < 0.24) { hitOk = true; break; }
        if (s > sMax) break;
        s += d > 0.25 ? d * 0.94 : 0.25;
      }
      if (!hitOk) continue;
      const hu = bestU, hside = bestSide, hz = bestZ;
      const e = 0.45;
      const nx = sdf(lx + e, ly, lz) - sdf(lx - e, ly, lz);
      const ny = sdf(lx, ly + e, lz) - sdf(lx, ly - e, lz);
      const nz = sdf(lx, ly, lz + e) - sdf(lx, ly, lz - e);
      const nl = Math.hypot(nx, ny, nz) || 1;
      const l = (nx * sLx + ny * sLy + nz * sLz) / nl;
      const sh = l > 0.88 ? 4 : l > 0.58 ? 3 : l > 0.16 ? 2 : l > -0.35 ? 1 : 0;
      let mat = shell;
      if (hz > 0.5 && Math.abs(hside) < 2.9 && l < 0.72) mat = trough;
      else if (hz > 4.2 || Math.abs(hu) > 0.92) mat = rim;
      const i = y * size + x;
      hitMask[i] = 1; hitBase[i] = mat[sh]; hitU[i] = hu; hitSide[i] = hside; hitZ[i] = hz; hitL[i] = l;
    }
  }

  function render(t) {
    col.fill(0); buf.fill(0);
    const dyBob = Math.round(Math.sin(t * Math.PI / 24) * 1.6);
    const hiPos = -1.25 + (t / N) * 2.5;
    const hiPos2 = hiPos - 2.5;

    for (let y = 7; y < size - 7; y++) {
      const ty = y + dyBob;
      if (ty < 4 || ty >= size - 4) continue;
      for (let x = 7; x < size - 7; x++) {
        const si = y * size + x;
        if (!hitMask[si]) continue;
        let c = hitBase[si];
        const hu = hitU[si], hs2 = hitSide[si], hz = hitZ[si], l = hitL[si];
        const du1 = Math.abs(hu - hiPos), du2 = Math.abs(hu - hiPos2);
        const du = du1 < du2 ? du1 : du2;
        if (hs2 > -0.8 && l > 0.18 && du < 0.24) c = du < 0.10 ? WHITE : HI_CYAN;
        else if (hz > 4.9 && (hs2 > 2.2 || hs2 < -2.2) && du < 0.45) c = HI_CYAN;
        const di = ty * size + x;
        col[di] = c; buf[di] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    const spPhase = t % 24;
    if (spPhase < 10) {
      const gx = 28 + Math.round((spPhase / 10) * 24);
      const gy = 38 + dyBob + Math.round(Math.sin(spPhase / 10 * Math.PI) * 9);
      const r = spPhase < 5 ? Math.min(2, Math.floor(spPhase / 2)) : Math.max(0, 2 - Math.floor((spPhase - 4) / 2));
      if (gy > 3 && gy < size - 3 && col[gy * size + gx]) {
        buf[gy * size + gx] = WHITE;
        for (let k = 1; k <= r; k++) {
          buf[gy * size + gx - k] = WHITE; buf[gy * size + gx + k] = WHITE;
          buf[(gy - k) * size + gx] = WHITE; buf[(gy + k) * size + gx] = WHITE;
        }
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
return dental_mouth_guard_iso;
},
function(){
const botanical_bonsai_master_iso = (() => {
  // 小さな鋏で松を整える盆栽師 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 56, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#231926"), WHITE = hx("#ffffff"), SPARK = hx("#ffe97d"), LEAF_CHIP = hx("#5cb856");

  let prims = [], stamps = [], sparks = [], gid = 0, nid = 0, strong = false;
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const steps = 4;
        for (let j = 0; j <= steps; j++) {
          const u = j / steps;
          const r = r0 + (r1 - r0) * ((i + u) / (pts.length - 1));
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    });
  }
  function stamp(p, rows, pal, tol, dx, dy) { const s = scr(p[0], p[1], p[2]); stamps.push([0, s[0] + (dx || 0), s[1] + (dy || 0), s[2] + (tol || 4), rows, pal]); }
  function line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); }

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
  function shade(l) { return l > 0.92 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.40 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const floorWood = ramp("#9a7248", 0.5), tableWood = ramp("#6d462e", 0.52), tableTop = ramp("#8b5c3c", 0.45);
  const pot = ramp("#3b556b", 0.52), soil = ramp("#4a3324", 0.58), bark = ramp("#6b4932", 0.55);
  const pine = ramp("#3e9244", 0.48), pineHi = ramp("#68c456", 0.35), pineDark = ramp("#286434", 0.52);
  const samue = ramp("#2f6e52", 0.52), samueDark = ramp("#224938", 0.55), obi = ramp("#4d3f32", 0.55);
  const skin = ramp("#f2c8a2", 0.32), hair = ramp("#e8ecf0", 0.35), shoe = ramp("#2f2a33", 0.52);
  const steel = hx("#dce8f0"), steelDark = hx("#697d8e"), whiteCloth = hx("#eef4f2");

  function build(t) {
    // 1) Compact warm wooden garden platform base
    box(0, 0, 1.0, 19.5, 11.2, 1.0, floorWood, (x, y, z, i, nz) => {
      if (nz > 0.5 && (Math.abs(y % 4.0) < 0.35)) return tableWood;
      return floorWood;
    });

    // 2) Wooden bonsai table on left (-x side: screen-left!)
    const tx = -8.5, ty = 0.0;
    grp(() => {
      box(tx, ty, 12.2, 8.2, 6.2, 1.0, tableTop);
      for (const sx of [-6.4, 6.4]) for (const sy of [-4.4, 4.4]) {
        box(tx + sx, ty + sy, 6.8, 1.0, 1.0, 5.0, tableWood);
      }
      box(tx, ty, 4.8, 6.8, 0.7, 0.7, tableWood);
    }, true);

    // Bonsai ceramic pot on tabletop
    grp(() => {
      box(tx, ty, 14.8, 5.6, 4.0, 1.8, pot, (x, y, z, i, nz) => (nz > 0.5 && Math.abs(x - tx) < 4.8 && Math.abs(y - ty) < 3.2) ? soil : pot);
      box(tx, ty, 16.5, 6.1, 4.4, 0.5, pot);
    }, true);

    // Snip timing: 0..47, snip occurs around t=14..18 and t=36..40
    const phase = t % 24;
    const snip = phase >= 6 && phase <= 10;
    const rustle = snip ? Math.sin((phase - 6) * 1.4) * 1.1 : Math.sin(t * Math.PI / 24) * 0.25;

    // Gnarled pine bonsai trunk + branches
    grp(() => {
      chain([
        [tx + 0.2, ty + 0.1, 16.5],
        [tx - 2.0, ty - 0.5, 20.0],
        [tx + 0.4, ty + 0.4, 23.5],
        [tx - 1.2, ty - 0.4, 27.6],
        [tx - 0.2, ty + 0.2, 30.8]
      ], 1.5, 0.85, bark);
      chain([[tx - 0.5, ty - 0.2, 23.0], [tx - 5.2, ty + 1.0, 24.4]], 0.9, 0.6, bark);
      chain([[tx + 0.0, ty + 0.2, 25.0], [tx + 4.4, ty - 0.6, 26.2]], 0.85, 0.55, bark);
    }, true);

    // Lush sculpted pine needle cloud pads
    const needlePat = (x, y, z) => {
      const n = (Math.floor(x * 2 + 40) * 3 + Math.floor(y * 2 + 40) * 5 + Math.floor(z * 2)) % 7;
      return n < 2 ? pineHi : n === 5 ? pineDark : pine;
    };
    grp(() => {
      ell(tx - 6.0, ty + 1.0, 25.4 + rustle * 0.3, 4.6, 3.6, 2.2, pine, needlePat);
      ell(tx - 1.2, ty - 0.6, 32.0 + rustle * 0.5, 5.2, 3.8, 2.5, pine, needlePat);
      ell(tx + 4.8 + rustle * 0.6, ty - 0.5, 27.0 + rustle * 0.8, 4.4, 3.4, 2.2, pine, needlePat);
      ell(tx + 5.6 + rustle * 0.8, ty + 0.5, 27.6 + rustle * 0.8, 2.4, 2.0, 1.4, pineHi);
    }, true);

    // 3) Charming Bonsai Master standing on right (+x side: screen-right!)
    const mx = 10.5, my = -0.2;
    // Tabi shoes / feet
    grp(() => {
      box(mx - 1.6, my + 0.8, 2.6, 1.5, 2.4, 0.9, shoe);
      box(mx + 2.2, my + 0.8, 2.6, 1.5, 2.4, 0.9, shoe);
    });
    // Loose deep-green samue trousers
    grp(() => {
      cyl(mx - 1.6, my + 0.2, 3.4, 12.2, 2.3, 2.5, samueDark);
      cyl(mx + 2.1, my + 0.2, 3.4, 12.2, 2.3, 2.5, samueDark);
    });
    // Deep-green samue jacket torso with crisp white collar + obi belt
    grp(() => {
      box(mx + 0.2, my + 0.2, 17.6, 4.4, 3.2, 5.6, samue, (x, y, z) => {
        if (z < 13.6 && z > 12.1) return obi;
        if (z > 20.6 && y > my + 2.6 && Math.abs(x - (mx + 0.2)) < 1.6 && z - 20.6 > Math.abs(x - (mx + 0.2)) * 1.1) return ramp("#f2f6f4", 0.15);
        return samue;
      });
    }, true);
    // Left arm gently tucked at side
    ell(mx + 5.2, my + 0.2, 18.2, 1.6, 2.2, 3.8, samue);
    ell(mx + 5.3, my + 1.1, 14.5, 1.4, 1.4, 1.4, skin);

    // Animated right arm reaching toward the right pine pad with shears!
    const armReach = snip ? 1.4 : Math.sin(t * Math.PI / 12) * 0.6;
    const hx0 = mx - 5.2 - armReach;
    const hy0 = my + 1.5;
    const hz0 = 20.5 + (snip ? 1.2 : Math.sin(t * Math.PI / 12) * 0.5);
    grp(() => {
      chain([[mx - 3.6, my + 0.4, 21.0], [hx0 + 2.0, hy0 - 0.3, hz0 - 0.6], [hx0, hy0, hz0]], 2.1, 1.4, samue);
      ell(hx0 - 0.8, hy0 + 0.3, hz0 + 0.2, 1.4, 1.4, 1.3, skin);
    }, true);

    // Master's head with warm face, neat silver hair & short white beard
    grp(() => {
      ell(mx + 0.2, my + 0.2, 26.8, 4.1, 3.9, 4.1, skin);
      ell(mx + 0.0, my - 0.5, 28.4, 4.3, 4.0, 2.9, hair);
      ell(mx + 0.2, my + 2.8, 24.4, 2.7, 1.5, 1.7, hair); // short neat beard
    }, true);
    // Calm pixel eyes + eyebrows on visible face
    stamp([mx - 0.5, my + 3.6, 27.0], [
      "w.w",
      "k.k"
    ], { w: hx("#f0f4f8"), k: hx("#261c24") }, 6);

    // Little silver bonsai shears snipping near the pine tip
    const open = snip ? 0.5 : 2.1;
    line([hx0 - 1.2, hy0 + 0.4, hz0 + 0.2], [hx0 - 5.2, hy0 - 0.5, hz0 + 1.2 + open], WHITE, 12);
    line([hx0 - 1.2, hy0 + 0.4, hz0 + 0.2], [hx0 - 5.2, hy0 - 0.5, hz0 + 0.0 - open * 0.6], steel, 12);
    line([hx0 - 0.8, hy0 + 0.6, hz0 + 0.1], [hx0 - 1.8, hy0 + 0.2, hz0 + 0.6], hx("#2a242c"), 12);

    // Snip spark + falling pine needle bits
    if (phase >= 7 && phase <= 11) {
      const sp = scr(tx + 7.2, ty + 0.4, 28.0);
      sparks.push([sp[0], sp[1], WHITE]);
      if (phase === 8 || phase === 9) {
        sparks.push([sp[0] - 2, sp[1] - 2, SPARK]);
        sparks.push([sp[0] + 2, sp[1] - 1, SPARK]);
      }
      const drop = (phase - 6) * 2;
      sparks.push([sp[0] - 2, sp[1] + drop, LEAF_CHIP]);
      sparks.push([sp[0] + 1, sp[1] + drop - 2, LEAF_CHIP]);
    }
  }

  function render(t) {
    prims = []; stamps = []; sparks = []; gid = 0; nid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, false, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
      if (s[0] === 0) {
        const rows = s[4], w = rows[0].length, h = rows.length;
        for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) {
          const ch = rows[j][k];
          if (ch === ".") continue;
          const x = s[1] - (w >> 1) + k, y = s[2] - (h >> 1) + j, i = y * size + x;
          if (col[i] && dep[i] <= s[3]) put(x, y, s[5][ch]);
        }
      } else {
        const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
        for (let k = 0; k <= n; k++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
          if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
        }
      }
    }
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return botanical_bonsai_master_iso;
},
function(){
const silver_olive_branch_duo_iso = (() => {
  // 緑と黒の実が付くオリーブの小枝 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 30, 44], L = [248, 255, 240];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#232528"), WHITE = hx("#ffffff"), SPARK = hx("#f4ffe4");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, gid = 0, nid = 0, strong = false;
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
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function chain(pts, r0, r1, mat) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j <= 5; j++) {
          const u = j / 5;
          const r = r0 + (r1 - r0) * ((i + u) / (pts.length - 1));
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, mat);
        }
      }
    });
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
    const c = p.c, e = p.e;
    const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
    const ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / e[0], ny = (y + hs * ey) / e[1], nz = (z + hs * ez) / e[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.90 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }

  const stem = ramp("#7d6852", 0.52);
  const leafTop = ramp("#88ab92", 0.42), leafVein = ramp("#c0d8c6", 0.25);
  const oliveG = ramp("#9fc638", 0.46), oliveP = ramp("#56336a", 0.55);

  function addLeaf(base, dirYaw, dirPitch, lenL, widL, swayM) {
    const M = mul(swayM, mul(Rz(dirYaw), Ry(dirPitch)));
    curM = M; curT = base;
    grp(() => {
      ell(lenL * 0.5, 0, 0, lenL * 0.58, widL, 0.85, leafTop, (x, y) => {
        if (Math.abs(y) < 0.42) return leafVein;
        return leafTop;
      });
    }, true);
  }

  function addOlive(pos, tilt, rx, ry, rz, mat, t, glintSeed) {
    const M = mul(Ry(tilt), Rx(0.2));
    curM = M; curT = pos;
    grp(() => {
      ell(0, 0, 0, rx, ry, rz, mat);
    }, true);
    // Tiny woody cap dimple at stem attach
    curM = null; curT = null;
    const sp = scr(pos[0] - 1.5, pos[1] + 1.8, pos[2] + 2.2);
    const pulse = Math.sin((t + glintSeed * 12) * Math.PI / 12);
    sparks.push([sp[0], sp[1], WHITE]);
    if (pulse > 0.3) {
      sparks.push([sp[0] + 1, sp[1], SPARK]);
      sparks.push([sp[0], sp[1] + 1, WHITE]);
    }
  }

  function build(t) {
    const sway = Math.sin(t * Math.PI / 24) * 0.08;
    const swayM = mul(Rz(sway * 0.7), Ry(sway * 0.5));
    const piv = [-14, 8, -9];

    // Main curved woody olive branch climbing diagonally across iso space
    setRot(swayM, piv);
    chain([
      [-14, 8, -9],
      [-5, 2, -2],
      [4, -3, 5],
      [13, -8, 13],
      [18, -11, 20]
    ], 1.15, 0.7, stem);
    // Left sub-twig & right sub-twig
    chain([[-5, 2, -2], [-9, 7, 6]], 0.85, 0.55, stem);
    chain([[4, -3, 5], [10, 4, 3]], 0.85, 0.55, stem);
    // Olive fruit stems
    chain([[-5, 2, -2], [-4.5, 4.5, -5.5]], 0.55, 0.45, stem);
    chain([[4, -3, 5], [5.8, -0.2, -2.0]], 0.55, 0.45, stem);
    chain([[10, 4, 3], [11.2, 6.2, 1.5]], 0.5, 0.42, stem);
    curM = null; curT = null;

    // Silvery-sage slender olive leaves angled naturally in 3D
    const leafDefs = [
      [[-10, 5, -5], 2.2, -0.5, 11, 2.9],
      [[-6, 3, -1], 0.9, -0.9, 10, 2.7],
      [[-9, 7, 6], 2.4, -0.6, 12, 3.0],
      [[-1, -1, 2], 1.8, -1.1, 11, 2.8],
      [[5, -3, 6], 0.3, -0.7, 12, 3.0],
      [[10, 4, 3], 0.6, 0.25, 10, 2.6],
      [[13, -8, 13], 1.9, -0.9, 11, 2.8],
      [[15, -9, 16], -0.4, -0.5, 11, 2.7],
      [[18, -11, 20], 0.7, -1.0, 10, 2.6]
    ];
    for (const [p, yaw, pitch, ll, wl] of leafDefs) {
      const wp = [
        swayM[0] * (p[0] - piv[0]) + swayM[1] * (p[1] - piv[1]) + swayM[2] * (p[2] - piv[2]) + piv[0],
        swayM[3] * (p[0] - piv[0]) + swayM[4] * (p[1] - piv[1]) + swayM[5] * (p[2] - piv[2]) + piv[1],
        swayM[6] * (p[0] - piv[0]) + swayM[7] * (p[1] - piv[1]) + swayM[8] * (p[2] - piv[2]) + piv[2]
      ];
      addLeaf(wp, yaw, pitch, ll, wl, swayM);
    }

    // Glossy 3D olive fruits: plump yellow-green + dark black-purple + side green
    const fruits = [
      [[-4.8, 5.2, -9.8], 0.22, 4.9, 4.9, 6.4, oliveG, 0],
      [[5.2, -1.2, -7.8], -0.18, 5.1, 5.1, 6.6, oliveP, 1],
      [[12.6, 4.8, 0.2], 0.28, 3.7, 3.7, 4.7, oliveG, 2]
    ];
    for (const [p, tilt, rx, ry, rz, mat, sd] of fruits) {
      const wp = [
        swayM[0] * (p[0] - piv[0]) + swayM[1] * (p[1] - piv[1]) + swayM[2] * (p[2] - piv[2]) + piv[0],
        swayM[3] * (p[0] - piv[0]) + swayM[4] * (p[1] - piv[1]) + swayM[5] * (p[2] - piv[2]) + piv[1],
        swayM[6] * (p[0] - piv[0]) + swayM[7] * (p[1] - piv[1]) + swayM[8] * (p[2] - piv[2]) + piv[2]
      ];
      addOlive(wp, tilt, rx, ry, rz, mat, t, sd);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; gid = 0; nid = 0; strong = false;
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return silver_olive_branch_duo_iso;
},
function(){
const hot_peppermint_cocoa_iso = (() => {
  // 赤白杖飴を添えたミントココア 12fps・48コマ（2:1アイソメ立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 38, OY = 60, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [36, 22, 42], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#201824"), STEAM = hx("#f6f8ff"), STEAML = hx("#9aa2be"), WHITE = hx("#ffffff");

  let prims = [], mist = [], sparks = [], gid = 0, nid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
  }
  function chain(pts, r0, r1, matFn) {
    grp(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        for (let j = 0; j <= 4; j++) {
          const u = j / 4;
          const idx = (i * 4 + j) / ((pts.length - 1) * 4);
          const r = r0 + (r1 - r0) * idx;
          ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, typeof matFn === "function" ? matFn(idx) : matFn);
        }
      }
    });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0;
    hin = false;
    let s;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0, D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = sa > q[2] ? sa : q[2];
      if (sb >= q[3]) {
        if (q[3] < lo) return false;
        s = q[3]; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s, y = uy + s, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux + uy - kk * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = q[7];
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s, wy = uy + s, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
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

  const mugG = ramp("#237f5f", 0.52), band = ramp("#e8e4c8", 0.28), cocoa = ramp("#562c1a", 0.55);
  const whip = ramp("#f5f3fa", 0.22), candyR = ramp("#e33b44", 0.42), candyW = ramp("#faf6f6", 0.22);
  const mint = ramp("#49c470", 0.40);

  function steam(p, h, t, seed) {
    const s = scr(p[0], p[1], p[2]);
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(t / 2) + seed * 5 + 48) % 12 >= 7) continue;
      const x = Math.round(s[0] + Math.sin(k * 0.48 - t * Math.PI / 12 + seed) * 1.6);
      const y = s[1] - k;
      if (y < 5 || y > size - 4) continue;
      mist.push([x, y]);
      if (k < h - 3) mist.push([x + 1, y]);
    }
  }

  function build(t) {
    // Subtle grounded base rim
    const wob = Math.sin(t * Math.PI / 12) * 0.55;

    // 1) Rich 3D cylindrical forest-green mug filled with dark cocoa
    tube(0, 0, 1.5, 25.5, 12.6, 13.8, 2.0, 22.8, mugG, (x, y, z, isIn, nz) => {
      if (isIn && nz > 0.5) return cocoa;
      if (!isIn && z > 24.4) return mugG;
      if (!isIn && z > 4.2 && z < 6.0) return band;
      if (!isIn && z < 2.2) return band;
      // Front-left snowflake emblem!
      const ang = Math.atan2(y, x);
      const da = Math.abs(ang - 1.15);
      const dz = z - 14.5;
      if (!isIn && da < 0.34 && Math.abs(dz) < 4.5) {
        const u = da * 12.5, v = Math.abs(dz);
        if (u < 0.7 || v < 0.7 || Math.abs(u - v) < 0.75) return band;
      }
      return mugG;
    });

    // 2) Thick 3D handle arcing out toward +x / -y (screen-right silhouette)
    grp(() => {
      chain([
        [10.2, -7.2, 20.5],
        [15.4, -10.8, 20.5],
        [16.8, -11.6, 14.2],
        [15.2, -10.5, 8.2],
        [9.8, -6.9, 8.0]
      ], 2.15, 2.15, mugG);
    }, true);

    // 3) Swirling 3D whipped cream mound gently jiggling on top of hot cocoa
    grp(() => {
      ell(0.0, 0.0, 24.2 + wob * 0.25, 11.2, 11.2, 4.0, whip);
      ell(-0.8, 0.6, 28.0 + wob * 0.4, 8.4, 8.4, 3.6, whip);
      ell(0.4, -0.4, 31.4 + wob * 0.6, 5.5, 5.5, 3.2, whip);
      ell(-0.6, -0.2, 34.4 + wob * 0.8, 3.1, 2.9, 2.9, whip);
      ell(-1.6, -0.6, 36.6 + wob * 0.9, 1.8, 1.7, 1.8, whip);
    }, true);

    // Tiny green mint leaves perched on the front-left rim of whipped cream
    grp(() => {
      ell(-7.2, 5.8, 25.4 + wob * 0.2, 3.4, 1.8, 1.3, mint);
      ell(-4.8, 8.0, 24.8 + wob * 0.2, 2.9, 1.6, 1.2, mint);
    }, true);

    // 4) Iconic red-and-white striped curved candy cane poking out toward right-top
    grp(() => {
      chain([
        [5.2, -2.5, 24.0],
        [7.4, -5.0, 31.0],
        [9.2, -7.2, 37.8],
        [11.4, -9.0, 41.2],
        [14.2, -10.8, 40.6],
        [15.4, -11.5, 37.2]
      ], 2.1, 1.95, (u) => {
        const s = Math.floor(u * 13);
        return s % 2 === 0 ? candyR : candyW;
      });
    }, true);

    // Tiny festive red/mint sprinkles on whipped cream
    const sp1 = scr(-4.5, 3.2, 30.8 + wob * 0.4);
    const sp2 = scr(1.5, 4.8, 28.0 + wob * 0.2);
    const sp3 = scr(-2.0, -3.5, 33.4 + wob * 0.6);
    sparks.push([sp1[0], sp1[1], hx("#e33b44")]);
    sparks.push([sp2[0], sp2[1], hx("#42b86d")]);
    sparks.push([sp3[0], sp3[1], hx("#e33b44")]);
    if (t % 24 < 6) sparks.push([sp1[0] + 1, sp1[1] - 2, WHITE]);

    // 5) Rising sweet white steam wisps
    steam([-9.0, 2.5, 32.0], 11, t, 0);
    steam([-2.5, -8.5, 36.5], 10, t, 2);
  }

  function render(t) {
    prims = []; mist = []; sparks = []; gid = 0; nid = 0; strong = false;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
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
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) put(x, y, STEAML);
      }
    }
    for (const m of mist) put(m[0], m[1], STEAM);
    for (const sp of sparks) put(sp[0], sp[1], sp[2]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return hot_peppermint_cocoa_iso;
}
]);
