window.pixelBatch("7041-iso",[
function(){
const striped_tiger_tail_iso = (() => {
  // 力強く揺れるトラの尻尾　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 58, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 18, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.26), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
    const ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1;
    const D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz;
    const l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const orange = ramp("#ec7a22", 0.48), gold = ramp("#f5a63a", 0.36);
  const cream = ramp("#f8dcb0", 0.32), stripe = ramp("#2f1f26", 0.58);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const count = 28;

    // 1. Anchored fluffy hip/root fur tuft cluster on bottom-front
    S.grp(() => {
      S.ell(-2.5, 4.5, 0.2, 6.8, 6.2, 5.2, orange, (x, y, z, nz) => (nz < -0.15 ? cream : orange));
      S.ell(2.0, 2.0, 2.0, 5.6, 5.4, 4.8, gold, (x, y, z) => (x + y > 3.5 ? cream : orange));
      // Cute subtle jagged fur cheeks sticking from the base
      S.ell(-6.2, 7.2, -1.2, 3.2, 2.5, 2.4, cream);
      S.ell(3.8, 5.8, -1.4, 2.8, 2.6, 2.2, cream);
    });

    // 2. Smooth fluid 3D S-curving tiger tail with travelling wave lag from root to tip!
    S.grp(() => {
      for (let i = 0; i <= count; i++) {
        const u = i / count;
        // Graceful travelling S-wave sweeping wide left-to-right across 48 frames
        const wave = Math.sin(ph - u * 2.4) * (u * 13.5);
        const sCurve = Math.sin(u * Math.PI * 2.0 - 0.5) * 9.5;
        const cx = -2.0 + sCurve + wave * 0.72;
        const cy = 4.0 - u * 16.5 - wave * 0.52;
        const cz = 1.5 + Math.pow(u, 0.85) * 41.0 + Math.cos(u * Math.PI * 1.5) * 3.2;

        // Thick muscular tiger tail tapering gradually to a plump dark-tipped end
        const r = 5.4 - u * 1.55 + Math.sin(u * Math.PI) * 0.45;
        const isTip = u > 0.83;
        // Bold dark espresso tiger stripes wrapping around the 3D cylinder
        const bandPhase = (u * 7.5) % 1;
        const isStripe = isTip || (u > 0.10 && bandPhase > 0.52 && bandPhase < 0.86);

        const pat = (x, y, z, nz) => {
          // Cream fur underside along lower belly of tail
          if (!isTip && nz < -0.22 && !isStripe) return cream;
          if (isStripe) return stripe;
          if (u < 0.25 && nz > 0.15) return gold;
          return orange;
        };
        S.ell(cx, cy, cz, r, r * 0.96, r * 0.94, isStripe ? stripe : orange, pat);
      }
    });
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return striped_tiger_tail_iso;
},
function(){
const electric_pepper_grinder_iso = (() => {
  // 片手で挽く電動ペッパーミル　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [44, 18, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const bodyBlk = ramp("#383848", 0.55), bodyMid = ramp("#525468", 0.48);
  const silver = ramp("#b4bed0", 0.42), silverHi = flat("#edf2fc");
  const glass = ramp("#8ea6c8", 0.30), glassHi = flat("#e8f4ff");
  const cornDk = ramp("#4a3228", 0.55), cornMd = ramp("#885838", 0.46), cornLt = ramp("#b68452", 0.36);
  const redBtn = ramp("#df343a", 0.46), redHi = flat("#ff8a84");
  const ledOn = flat("#fff4a0"), ledWarm = flat("#f6c446"), ledOff = ramp("#6e6c5a", 0.40);
  const speckBlk = hx("#2e2022"), speckTan = hx("#b6844e");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const grindCycle = (t % 24);
    const pressing = grindCycle < 14;
    const btnDrop = pressing ? -1.4 : 0;
    const R = 10.6;

    // 1. Brushed metal bottom collar & LED illumination ring
    const ledPat = (x, y, z) => (pressing ? (z < 2.2 ? ledOn : ledWarm) : ledOff);
    S.line_(() => {
      S.grp(() => {
        // Bottom glowing burr ring
        S.cyl(0, 0, 0.2, 2.4, R - 1.4, R - 0.6, bodyBlk, ledPat);
        // Dark matte lower collar housing
        S.cyl(0, 0, 2.4, 9.6, R - 0.4, R, bodyBlk);
        // Brushed silver trim ring
        S.cyl(0, 0, 9.6, 13.0, R + 0.15, R + 0.15, silver, (x, y, z) => {
          const ang = Math.atan2(y, x);
          return (ang > 1.7 && ang < 2.15) ? silverHi : silver;
        });
      });
    });

    // 2. Transparent cylindrical acrylic peppercorn chamber (showing packed mixed peppercorns inside!)
    const chamberPat = (x, y, z) => {
      const ang = Math.atan2(y, x);
      // Crisp specular highlight streak down left side of clear acrylic
      if (ang > 1.75 && ang < 2.02) return glassHi;
      if (ang > 2.25 && ang < 2.40) return glass;
      // Voronoi-ish peppercorn texture visible through clear cylinder
      const u = Math.floor((ang + Math.PI) * 5.2);
      const v = Math.floor((z - 13.0) * 0.72);
      const h = (u * 37 + v * 17 + (pressing ? Math.floor(t * 0.5) : 0)) % 11;
      if (h === 0 || h === 3) return cornLt;
      if (h === 1 || h === 5 || h === 8) return cornMd;
      return cornDk;
    };
    S.grp(() => {
      S.cyl(0, 0, 13.0, 26.8, R - 0.2, R - 0.2, glass, chamberPat);
    });

    // 3. Upper brushed silver collar + matte black electric motor head
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 26.8, 30.0, R + 0.15, R + 0.15, silver, (x, y, z) => {
          const ang = Math.atan2(y, x);
          return (ang > 1.7 && ang < 2.15) ? silverHi : silver;
        });
        S.cyl(0, 0, 30.0, 41.2, R, R - 0.4, bodyMid, (x, y, z) => {
          const ang = Math.atan2(y, x);
          return (ang > 1.65 && ang < 1.98) ? silver : bodyBlk;
        });
        // Subtle bevel cap collar
        S.cyl(0, 0, 41.2, 43.2, R - 0.4, R - 2.0, bodyBlk);
      });
    });

    // 4. Chunky glossy red one-hand top power button (animates press down!)
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 42.6 + btnDrop, 45.2 + btnDrop, 5.8, 5.2, redBtn);
        S.ell(0, 0, 45.2 + btnDrop, 5.2, 5.2, 2.2, redBtn, (x, y, z) => (x < -1.0 && y > 1.2 && z > 46.2 + btnDrop) ? redHi : redBtn);
      });
    });

    // 5. Falling ground black & tan pepper grains drifting out below the bottom burr!
    for (let i = 0; i < 16; i++) {
      const life = ((t + i * 3) % 18) / 18;
      const spread = ((i * 7) % 11 - 5) * 1.15;
      const depth = ((i * 5) % 9 - 4) * 0.9;
      const pz = -1.2 - life * 11.5;
      const px = spread * (0.45 + life * 0.95);
      const py = depth * (0.45 + life * 0.95);
      if (pressing || i % 3 === 0) {
        const s = scr(px, py, pz);
        if (s[0] >= 4 && s[0] < size - 4 && s[1] >= 4 && s[1] < size - 4) {
          const c = (i % 3 === 0) ? speckTan : speckBlk;
          const r = life < 0.65 ? 1 : 0;
          sparks.push([s[0], s[1], r, c]);
        }
      }
    }

    // Crisp bright sparkles around the lit LED lamp ring while grinding!
    if (pressing) {
      S.tw(t % 24, 2, [0, R + 0.5, 1.5], ledOn[0]);
      S.tw(t % 24, 8, [R * 0.65, R * 0.65, 1.2], WHITE);
    }
    void ph;
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return electric_pepper_grinder_iso;
},
function(){
const cranberry_rosemary_fizz_iso = (() => {
  // 赤い実とハーブのクランベリー炭酸　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [52, 18, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), FIZZ = hx("#ffe8ee");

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
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.ceil(tot / st));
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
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
        s = zb; hnx = 0; hny = 0; hnz = 1;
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const glass = ramp("#b4cde8", 0.34), glassHi = flat("#f2f9ff"), glassRim = ramp("#d8e8fa", 0.25);
  const ruby = ramp("#b81e42", 0.52), rubyDk = ramp("#8a1432", 0.56), rubyIce = ramp("#f0a4b6", 0.30), rubyHi = flat("#ff8ea8"), rubyTop = ramp("#e84266", 0.30);
  const ice = ramp("#f4e8f0", 0.24), iceHi = flat("#ffffff");
  const berry = ramp("#c61c34", 0.48), berryHi = flat("#ff9aa2");
  const stem = ramp("#6b4c32", 0.50), leaf = ramp("#3c8c4c", 0.48), leafHi = ramp("#6cc072", 0.32);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.6;
    const sprigSway = Math.sin(ph) * 0.09;

    // Tall tapered clear glass with thick crystal bottom foot & crisp ruby soda visible through the wall!
    const glassPat = (x, y, z, hin, nz) => {
      if (z < 2.2) return nz > 0.5 ? glassHi : glass; // Thick clear glass base
      const r = Math.hypot(x, y);
      const wallR = 9.2 + (z / 34.0) * 3.0;
      const ang = Math.atan2(y, x);
      if (hin) {
        if (nz > 0.5) return rubyTop; // Inner ruby soda top surface (meniscus)
        return glass;
      }
      if (z > 32.0) return glassRim; // Crisp rounded upper glass rim lip
      // Transparent soda body seen through clear glass wall with vertical specular glints!
      if (z < 29.8) {
        if (ang > 1.72 && ang < 1.92 && z > 4.5 && z < 31.2) return glassHi; // Left crisp highlight
        if (ang > 0.22 && ang < 0.36 && z > 6.5 && z < 28.0) return glassHi; // Right thin glint
        // Subtle animated rising fizz bubbles directly against the inner glass wall
        for (let i = 0; i < 14; i++) {
          const u = ((t * 1.15 + i * 7.2) % 24) / 24;
          const bz = 4.0 + u * 25.2;
          const ba = (i * 0.88 - 0.6) % (Math.PI * 1.4) + 0.3;
          if (Math.abs(z - bz) < 0.85 && Math.abs(ang - ba) < 0.11) return flat(i % 2 ? "#fff4f8" : "#ffd2dc");
        }
        // Subtle chilled ruby highlight patches suggesting floating ice inside
        if ((z > 12.0 && z < 16.5 && ang > 0.88 && ang < 1.38) || (z > 20.5 && z < 24.8 && ang > 1.25 && ang < 1.78)) {
          return rubyIce;
        }
        // Embedded crimson cranberries pressed near glass wall
        if (Math.hypot((ang - 0.9) * wallR, z - 8.2) < 2.6 || Math.hypot((ang - 1.9) * wallR, z - 19.5) < 2.7) {
          return berry;
        }
        if (r > wallR - 0.6 && z > 29.0) return rubyHi;
        return z < 8.5 ? rubyDk : ruby;
      }
      // Clear glass upper collar above soda line
      if (ang > 1.72 && ang < 2.02) return glassHi;
      return glass;
    };

    S.line_(() => {
      S.tube(0, 0, -2.0, 34.5, 9.2, 12.2, 1.5, 29.6, glass, glassPat);
    });

    // Floating 3D frosted pale-pink ice cubes poking out above the ruby meniscus!
    S.line_(() => {
      S.rot(mul(Rx(0.28), Ry(0.22)), [-3.0, 1.8, 30.2 + bob], [0, 0, 0]);
      S.grp(() => S.box(-3.0, 1.8, 30.2 + bob, 3.6, 3.6, 3.2, ice, (x, y, z) => (x < -3.2 && z > 31.8 + bob) ? iceHi : ice));
      S.end();

      S.rot(mul(Rz(0.55), Rx(-0.24)), [3.8, -2.6, 29.4 - bob * 0.7], [0, 0, 0]);
      S.grp(() => S.box(3.8, -2.6, 29.4 - bob * 0.7, 3.2, 3.4, 2.8, ice));
      S.end();
    });

    // Plump glossy red cranberries floating atop the ruby soda
    const berries = [
      [-1.5, 5.2, 30.4 + bob * 0.5],
      [4.5, 2.8, 30.2 - bob * 0.5],
      [0.8, -5.0, 30.1 + bob * 0.3],
      [-5.2, -1.8, 30.3 - bob * 0.4]
    ];
    S.line_(() => {
      for (const [bx, by, bz] of berries) {
        S.ell(bx, by, bz, 2.7, 2.7, 2.5, berry, (x, y, z) => (x < bx - 0.5 && y > by + 0.5 && z > bz + 1.0) ? berryHi : berry);
      }
    });

    // Fresh aromatic green rosemary sprig rising gracefully diagonally out of the glass!
    S.rot(Ry(sprigSway), [3.8, -2.2, 29.5], [0, 0, 0]);
    S.line_(() => {
      const stalk = [[3.8, -2.2, 29.5], [5.8, -4.4, 36.2], [7.8, -6.5, 42.5], [9.2, -8.0, 47.0]];
      S.chain(stalk, 0.85, 0.55, stem, null, 1.0);
      for (let i = 1; i < 8; i++) {
        const u = i / 8;
        const sx = 3.8 + u * 5.4;
        const sy = -2.2 - u * 5.8;
        const sz = 29.5 + u * 17.5;
        const side = 1.0 - u * 0.32;
        S.chain([[sx, sy, sz], [sx - 3.0 * side, sy + 2.4 * side, sz + 2.6 * side]], 0.78, 0.42, i % 2 ? leafHi : leaf, null, 0.85);
        S.chain([[sx, sy, sz], [sx + 3.0 * side, sy - 1.0 * side, sz + 2.4 * side]], 0.78, 0.42, i % 2 ? leaf : leafHi, null, 0.85);
      }
    });
    S.end();

    // Energetic popping white fizz bubbles hovering right above the ruby meniscus
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 24) / 24;
      const ba = i * 1.1;
      const br = 2.0 + (i % 3) * 2.5;
      const bx = Math.cos(ba) * br, by = Math.sin(ba) * br;
      const bz = 30.2 + u * 5.2;
      const s = scr(bx, by, bz);
      if (u < 0.75) sparks.push([s[0], s[1], u > 0.45 ? 0 : 1, i % 2 ? WHITE : FIZZ]);
    }

    S.tw(t, 10, [-2.5, 4.2, 33.8], WHITE);
    S.tw(t, 34, [5.5, 1.8, 32.0], FIZZ);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cranberry_rosemary_fizz_iso;
},
function(){
const blue_agapanthus_globe_iso = (() => {
  // 水色の小花が球状に咲くアガパンサス　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [42, 20, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.42), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#d6eeff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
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
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.7, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || SPARK]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0;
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
    hs = s;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = p.mat[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const leaf = ramp("#3c8c4a", 0.52), leafHi = ramp("#66b85e", 0.40);
  const stalk = ramp("#4a9a54", 0.46), bud = ramp("#7a98d8", 0.42);
  const blueA = ramp("#5d7de4", 0.48), blueB = ramp("#84a8ff", 0.36), blueC = ramp("#bed6ff", 0.24);
  const stamen = ramp("#f4eeff", 0.20);

  // Precompute Fibonacci sphere directions for the lush fireworks-like agapanthus globe!
  const florets = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 28; i++) {
    const z = 1 - (i / 27) * 1.72; // slight open collar at bottom
    const rad = Math.sqrt(Math.max(0, 1 - z * z));
    const th = golden * i;
    florets.push([Math.cos(th) * rad, Math.sin(th) * rad, z, i]);
  }

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.8;
    const swayY = Math.cos(ph) * 1.1;

    // 1. Arching basal strap-leaf rosette fanning outward around the base
    S.line_(() => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const ca = Math.cos(a), sa = Math.sin(a);
        const breeze = Math.sin(ph + i * 0.7) * 0.7;
        const pts = [
          [ca * 1.5, sa * 1.5, -2.5],
          [ca * 7.0, sa * 7.0, 5.2],
          [ca * (12.8 + breeze), sa * (12.8 + breeze), 2.5],
          [ca * (16.5 + breeze), sa * (16.5 + breeze), -4.5]
        ];
        S.chain(pts, 2.2, 0.85, i % 2 ? leafHi : leaf, null, 1.5);
      }
    });

    // 2. Tall graceful upright stalk curving subtly with the summer breeze
    const headX = sway;
    const headY = swayY;
    const headZ = 31.0;
    S.line_(() => {
      S.chain([
        [0, 0, -3.5],
        [sway * 0.25, swayY * 0.25, 8.0],
        [sway * 0.65, swayY * 0.65, 20.0],
        [headX, headY, headZ - 3.0]
      ], 2.0, 1.45, stalk, null, 1.8);
      // Central receptacle hub bulb
      S.ell(headX, headY, headZ, 4.4, 4.4, 4.0, bud);
    });

    // 3. Spherical umbel burst of pale periwinkle & sky-blue star florets radiating on thin stems!
    const R = 12.2;
    S.grp(() => {
      for (const [ux, uy, uz, idx] of florets) {
        const fx = headX + ux * R;
        const fy = headY + uy * R;
        const fz = headZ + uz * R;
        // Thin green pedicel radiating from hub to star blossom
        S.ell(headX + ux * 6.5, headY + uy * 6.5, headZ + uz * 6.5, 0.9, 0.9, 0.9, stalk);
        // Star-like 3D flower bell head (layered plump base + lighter flared tip)
        const m = idx % 3 === 0 ? blueC : idx % 3 === 1 ? blueB : blueA;
        S.ell(fx, fy, fz, 2.9, 2.9, 2.7, m);
        // Bright pale-white/lavender inner star glow tip facing outward
        S.ell(fx + ux * 1.45, fy + uy * 1.45, fz + uz * 1.45, 1.35, 1.35, 1.35, stamen);
      }
    });

    // Soft shimmering breeze sparkles dancing among the star blooms
    S.tw(t, 6, [headX - 6.0, headY + 7.5, headZ + 9.5], WHITE);
    S.tw(t, 24, [headX + 8.5, headY + 4.5, headZ + 5.0], SPARK);
    S.tw(t, 38, [headX + 1.0, headY + 9.5, headZ - 2.0], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return blue_agapanthus_globe_iso;
},
function(){
const focus_zen_halo_ui_iso = (() => {
  // 集中モードを示す静かな同心円UI　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 45, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [22, 24, 48], L = [242, 255, 252];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], nid = 0, gid = 0, strong = false;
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
    // True 3D smooth sphere-traced torus ring (horizontal XY plane)
    torus(cx, cy, cz, R, r, mat, pat) {
      add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, r], r: R + r, mat, pat });
    }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  const INV_SQ3 = 1 / Math.sqrt(3);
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
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      // Exact bounding slab + cylinder entry followed by sphere-trace march from camera (+inf) toward (-inf)
      const q = p.q, cx = q[0], cy = q[1], cz = q[2], R = q[3], r = q[4];
      const ux = ox - cx, uy = oy - cy, uz = oz - cz, ro = R + r;
      const B = ux + uy, C = ux * ux + uy * uy - ro * ro;
      const D = B * B - 2 * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      const sHi = Math.min((-B + sq) * 0.5, cz + r - oz);
      const sLo = Math.max((-B - sq) * 0.5, cz - r - oz);
      if (sHi < sLo) return false;
      s = sHi;
      let hitIt = false;
      for (let i = 0; i < 18; i++) {
        const px = ux + s, py = uy + s, pz = uz + s;
        const rad = Math.hypot(px, py);
        const d = Math.hypot(rad - R, pz) - r;
        if (d < 0.06) {
          const qr = rad || 1, tt = rad - R;
          const nx = (px / qr) * tt, ny = (py / qr) * tt, nz = pz;
          const l = Math.hypot(nx, ny, nz) || 1;
          hnx = nx / l; hny = ny / l; hnz = nz / l;
          hitIt = true;
          break;
        }
        s -= Math.max(0.08, d * INV_SQ3);
        if (s < sLo - 0.1) return false;
      }
      if (!hitIt) return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const tealDk = ramp("#1b4c56", 0.52), tealMid = ramp("#28707d", 0.44), tealHi = ramp("#429aa4", 0.34);
  const pearl = ramp("#72e4de", 0.28), pearlGlow = flat("#dffffc"), pearlCore = flat("#ffffff");
  const halo = ramp("#edf6fa", 0.32), haloBright = flat("#ffffff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const breathA = Math.sin(ph);           // slow meditative breath
    const breathB = Math.sin(ph - 0.9);     // calm phase-lagged ripple

    // 1. Beveled deep blue-teal circular isometric zen UI puck base
    const basePat = (x, y, z, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r < 9.5) return pearl;
        if (r < 10.6 || (r > 16.5 && r < 17.6)) return tealHi;
        if (r > 21.8) return tealDk;
        return tealMid;
      }
      return z < -3.2 ? tealDk : tealMid;
    };
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, -5.8, -1.8, 22.8, 24.4, tealDk);
        S.cyl(0, 0, -1.8, 1.2, 24.4, 23.2, tealMid, basePat);
      });
    });

    // 2. Two crisp white concentric floating 3D torus rings gently breathing in & out!
    const rInner = 11.4 + breathA * 1.9;
    const zInner = 4.6 + breathA * 1.1;
    const rOuter = 17.8 + breathB * 2.2;
    const zOuter = 3.2 + breathB * 0.9;
    const haloPat = (x, y, z, nz) => (nz > 0.72 ? haloBright : halo);

    S.line_(() => {
      S.grp(() => S.torus(0, 0, zInner, rInner, 1.45, halo, haloPat));
      S.grp(() => S.torus(0, 0, zOuter, rOuter, 1.35, halo, haloPat));
    });

    // 3. Serene luminous pearl-aqua center orb floating softly above the center dimple
    const orbZ = 5.2 + breathA * 1.05;
    const orbR = 5.8 + breathA * 0.35;
    S.line_(() => {
      S.grp(() => {
        S.ell(0, 0, orbZ, orbR, orbR, orbR * 0.88, pearl, (x, y, z) => {
          const d = Math.hypot(x + 1.6, y - 1.6, z - (orbZ + 2.2));
          if (d < 2.2) return pearlCore;
          if (d < 4.0) return pearlGlow;
          return pearl;
        });
      });
    });
    void WHITE;
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return focus_zen_halo_ui_iso;
},
function(){
const autumn_vineyard_arch_iso = (() => {
  // 黄金のぶどう棚が続く秋の道　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 18, 48], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.54)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fffdf0"), SUN_SPARK = hx("#ffea7a");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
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
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.75), n = Math.max(1, Math.ceil(tot / st));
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 2, 1, 1, 0][t], c || SUN_SPARK]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const soilDk = ramp("#5e3c26", 0.55), soilMd = ramp("#865636", 0.48);
  const moss = ramp("#9ca23e", 0.46), mossGold = ramp("#c6b64c", 0.36);
  const path = ramp("#e8c87e", 0.34), pathSun = flat("#fff2b4");
  const wood = ramp("#724228", 0.52);
  const leafGold = ramp("#f0b636", 0.34), leafOrange = ramp("#e46e26", 0.44);
  const leafRed = ramp("#c63430", 0.48), leafWine = ramp("#822436", 0.54);
  const grapeA = ramp("#6c2a8c", 0.50), grapeB = ramp("#9a4cc4", 0.36);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const sunShift = Math.sin(ph) * 4.5;

    // 1. Isometric layered diorama soil plinth + mossy top + winding golden dirt footpath!
    const groundPat = (x, y, z, nz) => {
      if (nz > 0.6) {
        // Winding golden sunlit path running from front-left (+y) to back-right (-y) right through the arches!
        const cx = Math.sin(y * 0.14) * 2.4;
        if (Math.abs(x - cx) < 6.4) {
          // Dappled golden sunlight patches shifting gently across the dirt path
          const dap = Math.sin(y * 0.38 - ph) + Math.cos(x * 0.5 + sunShift * 0.2);
          return dap > 0.55 ? pathSun : path;
        }
        return ((Math.floor(x * 0.5 + y * 0.5) % 3) === 0) ? mossGold : moss;
      }
      if (z > 0.4) return moss;
      if (z > -2.4) return soilMd;
      return soilDk;
    };
    S.grp(() => {
      S.box(0, 0, -2.5, 16.5, 17.5, 4.4, soilMd, groundPat);
    });

    // 2. Three pairs of sturdy wooden arched trellis frames spanning the golden path!
    const ys = [-11.5, 0.0, 11.5];
    S.line_(() => {
      for (const py of ys) {
        S.grp(() => {
          // Left & right vertical wooden posts planted along path borders
          S.box(-8.6, py, 10.6, 1.35, 1.35, 9.2, wood);
          S.box(8.6, py, 10.6, 1.35, 1.35, 9.2, wood);
          // Vaulted curved wooden trellis arch connecting posts overhead
          const arch = [];
          for (let i = 0; i <= 10; i++) {
            const a = (i / 10) * Math.PI;
            arch.push([Math.cos(a) * 8.6, py, 19.2 + Math.sin(a) * 9.8]);
          }
          S.chain(arch, 1.25, 1.25, wood, null, 1.8);
        });
      }
      // Horizontal longitudinal wooden lattice rails joining the 3 arches along Y
      for (const a of [0.35, 0.9, 1.57, 2.24, 2.79]) {
        const lx = Math.cos(a) * 8.6;
        const lz = 19.2 + Math.sin(a) * 9.8;
        S.chain([[lx, -13.0, lz], [lx, 13.0, lz]], 0.85, 0.85, wood, null, 2.4);
      }
    });

    // 3. Hanging plump purple grape clusters dangling cleanly underneath the sunlit trellis!
    const grapeSpots = [
      [-5.2, 6.2, 20.8], [5.4, 6.8, 21.2],
      [-5.0, -5.2, 21.6], [5.2, -4.8, 21.0],
      [-0.5, 1.2, 24.4]
    ];
    S.grp(() => {
      for (const [gx, gy, gz] of grapeSpots) {
        const sway = Math.sin(ph + gy * 0.3) * 0.45;
        S.ell(gx + sway, gy, gz, 2.1, 2.1, 1.8, grapeB);
        S.ell(gx + sway * 1.2 - 1.1, gy + 0.6, gz - 1.4, 1.4, 1.4, 1.3, grapeA);
        S.ell(gx + sway * 1.2 + 1.1, gy - 0.5, gz - 1.5, 1.4, 1.4, 1.3, grapeB);
        S.ell(gx + sway * 1.5, gy + 0.1, gz - 2.9, 1.25, 1.25, 1.35, grapeA);
      }
    });

    // 4. Lush autumn vineyard foliage canopy blanketing the top & sides of the wooden arch!
    const leaves = [
      // Left side wall & shoulder foliage
      [-10.8, 8.5, 17.5, 4.4, leafOrange], [-11.5, 1.0, 19.5, 4.6, leafRed], [-10.8, -7.8, 18.0, 4.6, leafWine],
      [-8.8, 11.2, 23.8, 4.2, leafGold], [-9.2, 4.2, 25.5, 4.6, leafOrange], [-8.8, -3.5, 25.2, 4.8, leafRed], [-9.0, -10.5, 23.5, 4.5, leafGold],
      // Right side wall & shoulder foliage
      [10.8, 8.5, 17.8, 4.4, leafGold], [11.5, 1.0, 19.8, 4.6, leafOrange], [10.8, -7.5, 18.2, 4.6, leafRed],
      [8.8, 11.2, 24.0, 4.2, leafRed], [9.2, 4.0, 25.8, 4.6, leafGold], [8.8, -3.8, 25.5, 4.8, leafOrange], [9.0, -10.8, 23.8, 4.4, leafWine],
      // Crown canopy roof arching cleanly over the golden sunlit tunnel
      [-4.2, 10.2, 29.8, 4.4, leafGold], [4.2, 10.0, 29.5, 4.4, leafOrange], [0.0, 8.0, 31.4, 4.5, leafGold],
      [-4.5, 1.8, 30.8, 4.8, leafOrange], [4.5, 2.0, 30.6, 4.6, leafRed], [0.0, 0.2, 32.2, 4.8, leafGold],
      [-4.2, -6.8, 30.4, 4.6, leafRed], [4.2, -6.6, 30.2, 4.6, leafGold], [0.0, -8.5, 31.2, 4.6, leafOrange]
    ];
    S.grp(() => {
      for (const [lx, ly, lz, lr, mat] of leaves) {
        S.ell(lx, ly, lz, lr, lr * 1.05, lr * 0.72, mat);
      }
    });

    // 5. Gently tumbling falling autumn leaves drifting down through the sunlit arch!
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % N) / N;
      const fx = Math.sin(u * Math.PI * 2 + i * 1.7) * 4.5;
      const fy = 4.5 - i * 3.0;
      const fz = 21.0 - u * 18.0;
      const s = scr(fx, fy, fz);
      if (s[0] >= 4 && s[0] < size - 4 && s[1] >= 4 && s[1] < size - 4) {
        sparks.push([s[0], s[1], 1, i % 2 ? hx("#f2b638") : hx("#e46828")]);
      }
    }

    // Dappled golden autumn sunlight sparkles shimmering through the canopy!
    S.tw(t, 4, [0, 8.8, 25.0], SUN_SPARK);
    S.tw(t, 19, [2.2, 1.5, 14.5], WHITE);
    S.tw(t, 34, [-3.0, -4.5, 29.8], SUN_SPARK);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return autumn_vineyard_arch_iso;
},
function(){
const leather_stitching_pony_iso = (() => {
  // 革を挟んで縫う木製レーシングポニー　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [48, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }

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
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.65, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const wood = ramp("#ba7a3e", 0.48), woodDk = ramp("#8a5226", 0.52);
  const redKnob = ramp("#d83034", 0.48), redHi = flat("#ff847c");
  const leather = ramp("#b42a38", 0.50), stitch = flat("#fff2cf");
  const steel = ramp("#c0cce0", 0.36), steelDk = ramp("#7d8ba4", 0.48);
  const thread = ramp("#f6ead0", 0.25);

  const woodPat = (x, y, z) => (Math.sin(x * 0.9 + z * 0.25) < -0.55 ? woodDk : wood);

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    const stitchSlide = Math.sin(ph) * 6.5; // silver needle gliding smoothly in & out!

    // 1. Sturdy rectangular oak base board
    S.line_(() => {
      S.grp(() => S.box(0, 0, -2.5, 16.5, 10.2, 2.2, wood, woodPat));
    });

    // 2. Two upright tapered clamping jaws pinching neatly together at the top!
    S.line_(() => {
      // Back jaw (-x leaning slightly inward)
      S.grp(() => {
        S.ypr(-5.6, 5.6, [[-7.2, -0.4], [-3.2, -0.4], [-1.0, 29.0], [-4.2, 29.0]], wood, woodPat);
      });
      // Front jaw (+x leaning slightly inward toward the leather)
      S.grp(() => {
        S.ypr(-5.6, 5.6, [[3.2, -0.4], [7.2, -0.4], [4.2, 29.0], [1.0, 29.0]], wood, woodPat);
      });
    });

    // 3. Horizontal threaded steel clamping bolt + chunky red wing tightening knob on +x side!
    S.line_(() => {
      S.grp(() => {
        S.chain([[-10.2, 0, 14.2], [11.6, 0, 14.2]], 1.45, 1.45, steel, (x) => (Math.abs(x * 1.6 % 1) < 0.42 ? steelDk : steel), 1.1);
        // Hex nut clamping against left jaw
        S.box(-8.6, 0, 14.2, 1.6, 2.5, 2.5, steelDk);
        // Big glossy red star tightening knob on right side!
        S.ell(11.6, 0, 14.2, 2.5, 4.6, 4.6, redKnob, (x, y, z) => (x > 11.4 && z > 16.0) ? redHi : redKnob);
        S.ell(11.8, 0, 14.2, 3.2, 2.2, 2.2, redKnob);
        // 4 subtle knob lobes
        S.ell(11.5, 4.0, 14.2, 2.2, 1.9, 1.9, redKnob);
        S.ell(11.5, -4.0, 14.2, 2.2, 1.9, 1.9, redKnob);
        S.ell(11.5, 0, 18.2, 2.2, 1.9, 1.9, redKnob);
        S.ell(11.5, 0, 10.2, 2.2, 1.9, 1.9, redKnob);
      });
    });

    // 4. Clamped crimson-red leather patch held vertically at top with cream saddle-stitch row!
    const leatherPat = (x, y, z) => {
      if (z > 31.8 && Math.abs((y + 12) % 3.0 - 1.5) < 0.48) return stitch;
      return leather;
    };
    S.line_(() => {
      S.grp(() => S.box(0, 0, 31.8, 1.35, 6.2, 6.2, leather, leatherPat));
    });

    // 5. Animated gleaming silver sewing needle gliding straight through the red leather seam!
    const nx = stitchSlide;
    const ny = 1.4;
    const nz = 34.4;
    S.line_(() => {
      S.grp(() => {
        S.rot(Ry(0.18), [nx, ny, nz], [0, 0, 0]);
        S.chain([[nx - 7.5, ny, nz], [nx + 7.8, ny, nz]], 1.05, 0.45, steel, null, 1.3);
        S.end();
      });
      // Soft trailing curved loop of waxed cream thread pulled by the needle eye
      S.chain([
        [nx - 7.0, ny, nz],
        [nx - 9.8, ny + 1.5, nz - 2.2],
        [-3.5, ny + 1.8, nz - 3.6],
        [-1.2, ny + 0.6, nz - 1.8]
      ], 0.52, 0.52, thread, null, 1.0);
    });

    // Crisp sparkle glint twinkling at the silver needle tip
    S.tw(t, 12, [nx + 7.8, ny, nz - 1.0], WHITE);
    S.tw(t, 36, [nx - 6.8, ny, nz + 1.2], stitch[0]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return leather_stitching_pony_iso;
},
function(){
const wooden_spice_mill_duo_iso = (() => {
  // 丸頭の白木と茶木の塩胡椒挽き　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [46, 20, 52], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), SPARK = hx("#ffeaa0");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 1, 0][t], c || SPARK]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const birch = ramp("#ebd5af", 0.36), birchGrain = ramp("#d2b07a", 0.42), birchShine = flat("#fff8e8");
  const walnut = ramp("#7a462a", 0.52), walnutGrain = ramp("#522a18", 0.56), walnutShine = flat("#b87c54");
  const metal = ramp("#c0cae0", 0.38), brass = ramp("#e6b648", 0.40);

  function drawMill(cx, cy, woodMat, grainMat, shineMat, rotAngle, collarMat) {
    const grainPat = (x, y, z) => {
      const ang = Math.atan2(y - cy, x - cx);
      if (ang > 1.72 && ang < 2.02) return shineMat;
      const g = Math.sin(ang * 5.0 + z * 0.25);
      return g > 0.65 ? grainMat : woodMat;
    };
    // Rotating round head pattern so wood grain & specular visibly turn smoothly!
    const headPat = (x, y, z) => {
      const ang = Math.atan2(y - cy, x - cx) - rotAngle;
      if (Math.sin(ang * 3.0) > 0.62) return grainMat;
      if (Math.cos(ang) > 0.92) return shineMat;
      return woodMat;
    };

    S.line_(() => {
      // Turned hourglass lathe wooden body stacked smoothly from foot to neck collar
      S.grp(() => {
        S.cyl(cx, cy, -1.5, 2.2, 8.2, 7.6, woodMat, grainPat);  // flared foot base
        S.cyl(cx, cy, 2.2, 9.5, 7.6, 5.2, woodMat, grainPat);   // lower taper
        S.cyl(cx, cy, 9.5, 16.5, 5.2, 4.6, woodMat, grainPat);  // slim waist
        S.cyl(cx, cy, 16.5, 24.5, 4.6, 6.4, woodMat, grainPat); // upper shoulder flare
        S.cyl(cx, cy, 24.5, 28.0, 6.4, 5.6, woodMat, grainPat); // tapered neck
        S.cyl(cx, cy, 28.0, 29.8, 5.8, 5.8, collarMat);         // crisp metal separator ring
      });

      // Rotating round wooden ball knob head + tiny top finial nut
      S.grp(() => {
        S.ell(cx, cy, 34.4, 6.8, 6.8, 6.0, woodMat, headPat);
        S.cyl(cx, cy, 39.8, 42.2, 1.8, 1.4, collarMat);
      });
    });
  }

  function build(t, S) {
    const spin = (t / N) * Math.PI * 2;
    // Pale birch salt mill in front-left (+y/-x)
    drawMill(-8.5, 5.5, birch, birchGrain, birchShine, spin, metal);
    // Rich dark walnut pepper mill in back-right (+x/-y)
    drawMill(9.2, -5.2, walnut, walnutGrain, walnutShine, -spin, brass);

    // Subtle glints gleaming on the turning round knob heads
    S.tw(t, 6, [-10.5, 10.5, 38.5], WHITE);
    S.tw(t, 30, [7.2, -0.5, 38.2], SPARK);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return wooden_spice_mill_duo_iso;
},
function(){
const rotary_dial_encoder_iso = (() => {
  // 大きな銀ノブの映像編集ダイヤル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 0.88;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [28, 22, 46], L = [248, 250, 255];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.28), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), LED_SPARK = hx("#8ee4ff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = [o.c[0], o.c[1], o.c[2]];
    prims.push(o);
  }
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    oct(z0, z1, r, cut, mat, pat) {
      // Strictly CCW points in XY plane so polyPlanes([ey, -ex, 0]) points OUTWARD!
      const pts = [
        [r - cut, r], [-r + cut, r], [-r, r - cut], [-r, -r + cut],
        [-r + cut, -r], [r - cut, -r], [r, -r + cut], [r, r - cut]
      ];
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c: [0, 0, (z0 + z1) / 2], r: Math.hypot(r, (z1 - z0) / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][t], c || LED_SPARK]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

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

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const bodyDk = ramp("#2b2e3a", 0.54), bodyMid = ramp("#3c4252", 0.46), bodyTop = ramp("#4a5064", 0.40);
  const silver = ramp("#bac6d8", 0.40), silverDk = ramp("#8694ae", 0.48), silverHi = flat("#f2f6ff");
  const ledOff = ramp("#34445a", 0.40), ledOn = flat("#42b8ff"), ledHot = flat("#d4f4ff");
  const blueDot = flat("#2aa4ff");

  function build(t, S) {
    const ph = (t / N) * Math.PI * 2;
    // Smooth back-and-forth rotary oscillation spanning front LED arc!
    const norm = (Math.sin(ph) + 1) * 0.5;          // 0..1
    const dialAng = 0.65 + norm * 1.95;              // sweeps around front-left / front arc

    // 1. Heavy chamfered octagonal desktop encoder base block
    S.line_(() => {
      S.grp(() => {
        S.oct(-7.5, -1.2, 22.8, 7.2, bodyDk);
        S.oct(-1.2, 2.2, 21.8, 7.0, bodyMid, (x, y, z, nz) => {
          if (nz < 0.5) return bodyDk;
          const r = Math.hypot(x, y);
          if (r > 13.8 && r < 15.2) return bodyDk;
          return bodyTop;
        });
      });
    });

    // 2. Curved arc of 7 glowing blue LED tick lights embedded cleanly in the front bezel!
    for (let i = 0; i < 7; i++) {
      const a = 0.65 + (i / 6) * 1.95;
      const lx = Math.cos(a) * 17.8;
      const ly = Math.sin(a) * 17.8;
      const active = Math.abs(dialAng - a) < 0.22;
      const lit = a <= dialAng + 0.08;
      S.ell(lx, ly, 2.4, 1.45, 1.45, 0.85, lit ? (active ? ledHot : ledOn) : ledOff);
    }

    // 3. Massive brushed-silver knurled rotary dial knob sitting centrally inside the recess!
    const knobPat = (x, y, z, nz) => {
      const ang = Math.atan2(y, x);
      const rel = ang - dialAng;
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        // Subtle radial brushed aluminum highlight wedge spinning gently
        if (Math.cos(rel) > 0.86 && r > 3.2 && r < 10.6) return silverHi;
        if (r > 11.4) return silverDk;
        return silver;
      }
      // Crisp vertical knurled grip ridges rotating with the dial!
      const ridge = Math.sin(rel * 16.0);
      if (ridge > 0.55) return silverHi;
      if (ridge < -0.5) return silverDk;
      return silver;
    };
    S.line_(() => {
      S.grp(() => {
        // Recessed shadow collar ring around base of knob
        S.cyl(0, 0, 2.2, 4.0, 14.0, 13.6, bodyDk);
        // Big chunky knurled silver jog/shuttle drum
        S.cyl(0, 0, 4.0, 13.6, 13.0, 12.6, silver, knobPat);
        // Beveled upper cap surface
        S.cyl(0, 0, 13.6, 15.2, 12.6, 11.2, silver, knobPat);
      });
    });

    // 4. Recessed finger-dimple indicator dot on the silver knob top turning smoothly with it!
    const dx = Math.cos(dialAng) * 7.2;
    const dy = Math.sin(dialAng) * 7.2;
    S.ell(dx, dy, 15.2, 2.7, 2.7, 0.85, bodyDk);
    S.ell(dx, dy, 15.45, 1.9, 1.9, 0.75, blueDot, () => (Math.cos(ph) > 0.35 ? ledOn : blueDot));

    // Tiny crisp highlight sparkle dancing on the active blue tick
    const ax = Math.cos(dialAng) * 17.8, ay = Math.sin(dialAng) * 17.8;
    S.tw(t % 24, 6, [ax, ay, 3.6], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rotary_dial_encoder_iso;
},
function(){
const coral_branch_ring_holder_iso = (() => {
  // 赤い珊瑚枝の指輪ディスプレイ　12fps・48コマ（アイソメトリック立体）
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
    const b = rgb(h), d = dk === undefined ? 0.50 : dk, D = [52, 18, 52], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), GEM_SPARK = hx("#b4f4ff");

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
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    torus(cx, cy, cz, R, r, mat, pat) {
      add(4, { c: [cx, cy, cz], q: [cx, cy, cz, R, r], r: R + r, mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.72), n = Math.max(1, Math.ceil(tot / st));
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
    tw(f, at, p, c) { const t = (f - at + N) % N; if (t < 8) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 2, 1, 0][t], c || WHITE]); } }
  };

  const LX = -0.25, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0; }

  const INV_SQ3 = 1 / Math.sqrt(3);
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
    if (p.k === 3) {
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
        const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
        if (x * x + y * y < ri * ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
          const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else {
            s = wall;
            const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1;
            hnx = -wx / l; hny = -wy / l; hnz = 0.25;
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else {
      const q = p.q, cx = q[0], cy = q[1], cz = q[2], R = q[3], r = q[4];
      const ux = ox - cx, uy = oy - cy, uz = oz - cz, ro = R + r;
      const ddx = dx * dx + dy * dy, B = ux * dx + uy * dy, C = ux * ux + uy * uy - ro * ro;
      const D = B * B - ddx * C;
      if (D < 0 || ddx < 1e-9) return false;
      const sq = Math.sqrt(D);
      const sCa = (-B - sq) / ddx, sCb = (-B + sq) / ddx;
      let szA = (cz - r - oz) / dz, szB = (cz + r - oz) / dz;
      if (szA > szB) { const w = szA; szA = szB; szB = w; }
      const sHi = Math.min(sCb, szB), sLo = Math.max(sCa, szA);
      if (sHi < sLo) return false;
      s = sHi;
      let hitIt = false;
      for (let i = 0; i < 18; i++) {
        const px = ux + s * dx, py = uy + s * dy, pz = uz + s * dz;
        const rad = Math.hypot(px, py);
        const d = Math.hypot(rad - R, pz) - r;
        if (d < 0.06) {
          const qr = rad || 1, tt = rad - R;
          const nx = (px / qr) * tt, ny = (py / qr) * tt, nz = pz;
          const l = Math.hypot(nx, ny, nz) || 1;
          hnx = nx / l; hny = ny / l; hnz = nz / l;
          hitIt = true;
          break;
        }
        s -= Math.max(0.08, d * INV_SQ3);
        if (s < sLo - 0.1) return false;
      }
      if (!hitIt) return false;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) buf[y * size + x] = c; }
  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t, S);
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
          const idx = y * size + x;
          if (dep[idx] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[idx]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[idx] = dv; oid[idx] = p.id; hard[idx] = p.s ? 1 : 0;
          col[idx] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[idx] = r[0];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5.5)) { c = lin[j]; break; }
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

  const dish = ramp("#eff3fc", 0.30), dishRim = ramp("#c2d4ea", 0.38), dishShine = flat("#ffffff");
  const coral = ramp("#dc3834", 0.48), coralHi = ramp("#f66c56", 0.34);
  const gold = ramp("#ebb838", 0.42), gem = ramp("#64dcff", 0.24), gemHi = flat("#ffffff");

  function build(t, S) {
    const sheenPos = ((t % 24) / 24) * 44 - 22;

    // 1. Glossy round white porcelain catchall dish with sweeping pearl-white rim sheen!
    const dishPat = (x, y, z, hin, nz) => {
      const r = Math.hypot(x, y);
      if (Math.abs((x + y * 0.4) - sheenPos) < 2.1 && nz > 0.45) return dishShine;
      if (r > 19.6 && z > 1.2) return dishRim;
      return dish;
    };
    S.line_(() => {
      S.tube(0, 0, -2.5, 2.4, 17.8, 22.0, 2.8, 0.2, dish, dishPat);
    });

    // 2. Organic vibrant vermilion-red branching coral tree rising from dish center
    S.line_(() => {
      S.grp(() => {
        // Sturdy main coral trunk curving upward & slightly right
        S.chain([[0, 0, 0.2], [0.8, -0.5, 8.5], [1.6, -1.2, 18.0], [1.0, -0.8, 28.5], [2.4, -2.2, 36.5]], 3.6, 1.55, coral, null, 1.5);
        // Primary left ring-hanging coral arm!
        S.chain([[0.4, -0.2, 12.2], [-6.8, 4.4, 18.2], [-12.0, 7.6, 22.8]], 2.6, 1.45, coralHi, null, 1.4);
        // Small upward fork twig near left ring arm
        S.chain([[-6.8, 4.4, 18.2], [-7.8, 3.2, 26.8]], 1.9, 1.15, coral, null, 1.3);
        // Sweeping right upper coral branch
        S.chain([[1.4, -1.0, 19.5], [8.8, -4.6, 26.2], [13.2, -6.2, 32.8]], 2.4, 1.35, coralHi, null, 1.4);
        // Secondary small right fork twig
        S.chain([[8.8, -4.6, 26.2], [12.0, -2.0, 21.8]], 1.8, 1.15, coral, null, 1.3);
        // High crown left twig
        S.chain([[1.1, -0.9, 27.5], [-4.2, -2.5, 34.5]], 1.9, 1.15, coralHi, null, 1.3);
        // Flared coral base foot gripping the white porcelain dish
        S.ell(0, 0, 0.8, 5.2, 5.2, 2.0, coral);
      });
    });

    // 3. True 3D gold band ring draped smoothly onto the left coral branch!
    const rx = -8.6, ry = 5.4, rz = 19.0;
    S.rot(mul(Rx(0.55), Ry(-0.35)), [rx, ry, rz], [0, 0, 0]);
    S.line_(() => {
      S.grp(() => {
        S.torus(rx, ry, rz, 4.2, 1.05, gold);
        // Bezel & sparkling aqua diamond gemstone pointing prominently toward camera!
        S.ell(rx, ry + 4.9, rz + 0.8, 1.65, 1.65, 1.45, gold);
        S.ell(rx, ry + 5.6, rz + 1.4, 1.4, 1.4, 1.4, gem, (x, y, z) => (z > rz + 1.8 ? gemHi : gem));
      });
    });
    S.end();

    // Crisp dazzling sparkles twinkling off the ring's gemstone and glossy porcelain dish!
    S.tw(t, 4, [rx - 1.2, ry + 6.4, rz + 1.6], WHITE);
    S.tw(t, 20, [rx - 1.0, ry + 6.2, rz + 1.6], GEM_SPARK);
    S.tw(t, 36, [12.0, 10.5, 2.8], WHITE);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coral_branch_ring_holder_iso;
}
]);
