window.pixelBatch("6621-iso",[
function(){
const vintage_sidecar_moto_iso = (() => {
  // サイドカー付きの深緑バイク　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 46;
  const K = 1.15;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [36, 18, 44], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#757e9b");

  const green = ramp("#28704e", 0.55);
  const greenHi = ramp("#4ea870", 0.42);
  const rubber = ramp("#322a3a", 0.62);
  const chrome = ramp("#c2cfe0", 0.44);
  const brass = ramp("#e0aa42", 0.46);
  const leather = ramp("#965531", 0.55);
  const darkIron = ramp("#4f5266", 0.55);
  const glass = ramp("#bfe6f7", 0.34);
  const lamp = flat("#fff2a6");
  const lampRim = ramp("#d9a33d", 0.5);

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    puff(x, y, r) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r + 0.5) mist.push([Math.round(x + i), Math.round(y + j)]);
      }
    }
  };

  function drawWheel(wx, wy, wz, rad, halfT, spin) {
    S.grp(() => {
      S.rot(mul(Rx(Math.PI / 2), Rz(spin)), [wx, wy, wz]);
      S.cyl(wx, wy, wz - halfT, wz + halfT, rad, rad, rubber, (lx, ly) => {
        const d = Math.hypot(lx - wx, ly - wy);
        if (d < 1.55) return chrome;
        if (d < rad - 1.95) {
          const a = Math.atan2(ly - wy, lx - wx);
          return Math.abs(Math.sin(a * 4)) < 0.24 ? chrome : darkIron;
        }
        return d < rad - 1.15 ? chrome : rubber;
      });
      S.end();
    });
  }

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const spin = ph * 2.0;
    const vib = Math.sin(ph * 6) * 0.4;

    // 3 spinning spoked rubber tires (2 inline bike wheels + 1 foreground sidecar wheel)
    drawWheel(-12.5, -7.2, -3.5, 5.8, 1.85, spin);
    drawWheel(11.8, -7.2, -3.5, 5.8, 1.85, spin);
    drawWheel(-4.5, 11.4, -3.5, 5.2, 1.65, spin);

    // Steel chassis struts joining bike and sidecar
    S.line_(() => {
      S.box(-5.5, 2.2, -3.2, 2.0, 9.2, 1.0, darkIron);
      S.box(4.5, 1.6, -3.0, 1.6, 8.6, 1.0, darkIron);
    });

    // Rear & front green fenders + vintage bike body (at y = -7.2, nose facing +x)
    S.grp(() => {
      S.box(-12.2, -7.2, 1.8 + vib, 5.2, 2.4, 1.4, green);
      S.box(11.2, -7.2, 1.8 + vib, 4.6, 2.4, 1.4, green);
      // Engine block & chrome cylinder fins
      S.box(-1.5, -7.2, -1.2 + vib, 5.8, 2.8, 3.2, darkIron, (x, y, z) => (Math.floor(z * 1.4 + 20) % 2 === 0 && x > -5 && x < 3) ? chrome : darkIron);
      // Frame backbone & classic teardrop racing fuel tank
      S.box(-2.0, -7.2, 3.6 + vib, 10.5, 2.2, 1.8, green);
      S.ell(2.0, -7.2, 6.2 + vib, 6.4, 3.4, 3.2, green, (x, y, z) => z > 7.4 + vib ? greenHi : (Math.abs(y + 7.2) > 2.6 && Math.abs(z - 6.0 - vib) < 0.7 ? brass : green));
      // Brown leather saddle + rear luggage trunk box
      S.ell(-7.2, -7.2, 5.8 + vib, 4.4, 3.1, 1.8, leather);
      S.box(-13.8, -7.2, 4.8 + vib, 2.8, 3.2, 2.6, leather);
      // Chrome exhaust pipe trailing backward-left
      S.rot(Ry(-0.08), [-9.0, -4.6, -1.2 + vib]);
      S.box(-10.5, -4.2, -1.6 + vib, 7.6, 1.0, 1.0, chrome);
      S.end();
    });

    // Front forks, chrome handlebars, and glowing warm brass headlight
    S.line_(() => {
      S.rot(Ry(-0.32), [9.0, -7.2, 3.0 + vib]);
      S.box(10.2, -7.2, 3.2 + vib, 1.2, 1.2, 6.8, chrome);
      S.end();
      S.box(7.8, -7.2, 10.2 + vib, 1.1, 6.8, 1.0, chrome);
      S.ell(7.8, -1.0, 10.2 + vib, 1.4, 1.5, 1.2, rubber);
      S.ell(7.8, -13.4, 10.2 + vib, 1.4, 1.5, 1.2, rubber);
      S.ell(11.8, -7.2, 7.2 + vib, 2.4, 2.6, 2.5, lampRim);
      S.ell(13.2, -7.2, 7.2 + vib, 1.0, 1.9, 1.9, lamp);
    });

    // Iconic foreground rounded bullet sidecar at y = +5.2 (clear view of both bike & car!)
    S.line_(() => {
      S.grp(() => {
        S.box(-2.8, 5.0, -0.4 + vib, 9.0, 4.8, 3.2, green, (x, y, z) => (z > -0.9 + vib && z < 0.0 + vib) ? brass : green);
        S.ell(6.2, 5.0, -0.4 + vib, 6.6, 4.7, 3.2, green, (x, y, z) => z > 1.8 + vib ? greenHi : (Math.abs(z + 0.4 - vib) < 0.55 ? brass : green));
        S.ell(-11.2, 5.0, -0.4 + vib, 3.6, 4.7, 3.1, green);
        // Sidecar wheel fender
        S.box(-4.5, 11.2, 1.6 + vib, 5.2, 2.0, 1.2, green);
      });
      // Cockpit leather seat + angled pale blue windshield
      S.box(-6.8, 5.0, 2.4 + vib, 2.8, 3.8, 2.4, leather);
      S.box(-1.8, 5.0, 1.8 + vib, 4.2, 3.8, 1.2, leather);
      S.rot(Ry(-0.42), [2.6, 5.0, 3.4 + vib]);
      S.box(2.6, 5.0, 4.4 + vib, 0.7, 3.8, 2.1, glass);
      S.end();
      // Tiny brass headlamp on sidecar fender
      S.ell(0.6, 11.2, 2.4 + vib, 1.2, 1.1, 1.0, lamp);
    });

    // Animated chugging exhaust smoke puffs drifting behind & upward
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      if (u > 0.72) continue;
      const p = scr(-19.5 - u * 14, -4.2, -0.8 + u * 20);
      const rad = u < 0.25 ? 2 : u < 0.52 ? 3 : 2;
      S.puff(p[0], p[1] - Math.sin(u * 4) * 1.5, rad);
    }

    // Subtle sparkle on warm headlight
    if (t % 24 < 6) {
      const s = scr(14.5, -7.2, 8.2 + vib);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0][t % 24], WHITE]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (let k = 0; k < 4; k++) {
        const mx = m[0] + (k === 0 ? 1 : k === 1 ? -1 : 0), my = m[1] + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return vintage_sidecar_moto_iso;
},
function(){
const timber_watermill_hut_iso = (() => {
  // 大きな水車が回る木造粉ひき小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 49;
  const K = 0.88;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [48, 20, 50], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#757e9b");

  const tile = ramp("#cf423a", 0.52);
  const tileAlt = ramp("#b53133", 0.55);
  const plaster = ramp("#f0e1c4", 0.42);
  const timber = ramp("#6e432b", 0.56);
  const stone = ramp("#948fa0", 0.52);
  const stoneDark = ramp("#6b6478", 0.58);
  const wheelWood = ramp("#ab6b39", 0.54);
  const wheelLight = ramp("#cc8a4e", 0.48);
  const water = ramp("#3ea6ed", 0.4);
  const foam = flat("#eef9ff");
  const winGlow = flat("#ffe48c");
  const doorWood = ramp("#8a522f", 0.55);

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    prismX(x0, x1, pts, mat, pat) {
      const pl = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ey = q[0] - p[0], ez = q[1] - p[1], l = Math.hypot(ey, ez);
        const a = ez / l, b = -ey / l;
        pl.push(0, a, b, a * p[0] + b * p[1]);
      }
      pl.push(1, 0, 0, x1, -1, 0, 0, -x0);
      add(0, { pl, c: [(x0+x1)/2, 0, 14], r: 16, mat, pat });
    },
    puff(x, y, r) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i*i + j*j <= r*r + 0.5) mist.push([Math.round(x + i), Math.round(y + j)]);
      }
    }
  };

  const stonePat = (x, y, z) => {
    const row = Math.floor((z + 20) / 2.2);
    const brick = Math.floor((x + y + (row % 2) * 1.9 + 40) / 3.8);
    if (Math.abs(((z + 20) % 2.2)) < 0.35 || Math.abs(((x + y + (row % 2) * 1.9 + 40) % 3.8)) < 0.35) return stoneDark;
    return (brick + row) % 3 === 0 ? stoneDark : stone;
  };

  const wallPat = (x, y, z) => {
    if (z < 1.8) return stonePat(x, y, z);
    // Half-timber frame beams + arched door on +x face + warm lit casement
    if (x > 10.6) {
      if (Math.abs(y) < 3.0 && z < 8.4) {
        if (Math.abs(y) > 2.4 || z > 7.8) return timber;
        return doorWood;
      }
      if (Math.abs(y + 5.6) < 2.2 && z > 4.2 && z < 8.2) {
        if (Math.abs(y + 5.6) > 1.7 || z < 4.7 || z > 7.7 || Math.abs(y + 5.6) < 0.3 || Math.abs(z - 6.2) < 0.3) return timber;
        return winGlow;
      }
      if (Math.abs(y) > 8.6 || Math.abs(z - 11.4) < 1.0 || Math.abs(z - 1.9) < 0.9 || Math.abs(y - 3.0) < 0.8) return timber;
      return plaster;
    }
    // +y left-front wall behind the spinning waterwheel
    if (Math.abs(x + 2.0) < 2.6 && z > 4.6 && z < 8.8) {
      if (Math.abs(x + 2.0) > 2.0 || z < 5.1 || z > 8.2) return timber;
      return winGlow;
    }
    if (Math.abs(x - 1.5) > 9.0 || Math.abs(z - 11.4) < 1.0 || Math.abs(z - 1.9) < 0.9 || Math.abs(x + 5.8) < 0.8) return timber;
    return plaster;
  };

  const tilePat = (x, y, z) => {
    const row = Math.floor((z + 10) / 2.2);
    const colIdx = Math.floor((x + (row % 2) * 1.4 + 40) / 2.8);
    return (Math.abs((z + 10) % 2.2) < 0.32 || (colIdx + row) % 3 === 0) ? tileAlt : tile;
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const wAng = -ph; // 1 seamless full rotation per 48 frames!

    // Millrace water channel + sparkling flowing water along the +y side wall
    S.grp(() => {
      S.box(1.5, 13.8, -5.8, 13.5, 5.2, 2.0, stone, stonePat);
      S.box(1.5, 13.8, -4.4, 12.2, 3.8, 1.3, water, (x, y) => {
        const wave = Math.sin(x * 0.55 - ph * 4 + y * 0.4);
        return wave > 0.65 ? foam : water;
      });
    });

    // Main half-timbered stone cottage (shifted back-right so waterwheel shines foreground-left)
    S.box(1.5, -2.5, 4.0, 9.8, 9.8, 7.6, plaster, wallPat);

    // Gable wall triangles under the steep pitched red-clay tile roof
    S.prismX(-8.3, 11.3, [[7.3, 11.2], [-2.5, 22.8], [-12.3, 11.2]], plaster, wallPat);

    // Overhanging pitched red-clay roof slabs
    S.line_(() => {
      S.rot(Rx(0.86), [1.5, -2.5, 22.8]);
      S.box(1.5, -9.0, 22.8, 11.4, 8.8, 1.1, tile, tilePat);
      S.end();
      S.rot(Rx(-0.86), [1.5, -2.5, 22.8]);
      S.box(1.5, 4.0, 22.8, 11.4, 8.8, 1.1, tile, tilePat);
      S.end();
      // Terracotta roof ridge beam
      S.box(1.5, -2.5, 23.4, 11.6, 1.2, 1.0, tileAlt);
    });

    // Stone chimney rising on rear roof + gentle white smoke puffs
    S.box(-5.2, -7.8, 22.2, 2.4, 2.4, 4.2, stone, stonePat);
    S.box(-5.2, -7.8, 26.8, 2.9, 2.9, 0.9, stoneDark);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      if (u > 0.72) continue;
      const p = scr(-5.2, -7.8, 29.0 + u * 12);
      S.puff(p[0] - Math.sin(u * 3) * 1.8, p[1], u < 0.3 ? 1 : 2);
    }

    // Thick wooden mill axle poking out of the +y wall into the huge spinning waterwheel
    const wx = 1.5, wy = 13.6, wz = 4.2;
    S.rot(Rx(Math.PI / 2), [wx, 10.6, wz]);
    S.cyl(wx, 10.6, wz - 5.2, wz + 5.2, 1.8, 1.8, timber);
    S.end();

    // Giant rotating 3D spoked wooden waterwheel with 8 dipping paddles
    S.line_(() => {
      for (let i = 0; i < 8; i++) {
        const a = wAng + i * Math.PI / 4;
        S.rot(Ry(a), [wx, wy, wz]);
        // Spoke spoke beam
        S.box(wx + 5.6, wy, wz, 5.4, 0.7, 0.75, wheelWood);
        // Rim segment tangent block joining outer hoop
        S.box(wx + 9.2, wy + 1.6, wz, 1.2, 0.9, 3.8, wheelLight);
        S.box(wx + 9.2, wy - 1.6, wz, 1.2, 0.9, 3.8, wheelWood);
        // Wide bucket paddle blade splashing into water
        S.box(wx + 11.2, wy, wz, 1.8, 2.7, 0.65, wheelLight);
        S.end();
      }
      // Hub boss cap
      S.ell(wx, wy + 2.6, wz, 2.1, 1.0, 2.1, timber);
    });

    // Animated white water splash droplets bursting where paddles leave the channel
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9) % 24) / 24;
      const sx = wx - 8.5 + u * 5.0 + (k % 2) * 2.2;
      const sz = -3.8 + Math.sin(u * Math.PI) * (5.2 + (k % 3) * 1.4);
      const p = scr(sx, wy + (k % 2 ? 1.8 : -1.5), sz);
      sparks.push([p[0], p[1], u < 0.35 ? 1 : 0, WHITE]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (let k = 0; k < 4; k++) {
        const mx = m[0] + (k === 0 ? 1 : k === 1 ? -1 : 0), my = m[1] + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return timber_watermill_hut_iso;
},
function(){
const winged_bronze_greaves_iso = (() => {
  // 羽飾り付きの青銅すね当て　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 46;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.56) => {
    const b = rgb(h), D = [42, 16, 44], L = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const bronze = ramp("#b87234", 0.58);
  const goldTrim = ramp("#f0be52", 0.48);
  const bronzeDark = ramp("#663722", 0.62);
  const leather = ramp("#3b2126", 0.68);
  const wingWhite = ramp("#f4f7ff", 0.34);
  const wingShade = ramp("#b1c3e0", 0.44);
  const sheen = flat("#fff7bf");
  const windCol = hx("#47d8ff"), windHi = hx("#e3fbff");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], sparks = [], dots = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  function drawGreave(ox, oy, oz, side, shinSweep, flap) {
    const shinPat = (x, y, z) => {
      if (Math.abs(z - (oz + shinSweep)) < 1.5 && (x > ox + 1.0 || y > oy + 1.0)) return sheen;
      if (Math.abs(z - (oz + 15.2)) < 1.2 || Math.abs(z - (oz + 1.0)) < 1.0) return goldTrim;
      if (Math.abs(z - (oz + 7.6)) < 1.1 && x < ox + 0.2) return leather;
      return bronze;
    };

    S.grp(() => {
      // Wide armored bronze sabaton boot pointing forward-down (+x/+y)
      S.box(ox + 2.4, oy + 2.0, oz - 10.6, 5.2, 3.6, 1.3, leather);
      S.box(ox + 1.8, oy + 1.6, oz - 8.2, 4.6, 3.3, 2.0, bronzeDark);
      S.ell(ox + 5.6, oy + 3.2, oz - 8.0, 3.6, 3.2, 2.4, bronze);
      S.ell(ox + 6.4, oy + 3.8, oz - 7.8, 2.2, 2.0, 1.8, goldTrim);
      // Tapered sculpted bronze shin guard cylinder + bright vertical gold crest
      S.cyl(ox, oy, oz - 6.8, oz + 15.8, 3.8, 5.0, bronze, shinPat);
      S.box(ox + 3.2, oy + 2.6, oz + 4.5, 1.2, 1.2, 10.2, goldTrim);
      // Dark interior cuff hollow + raised gold-rimmed knee guard cap
      S.cyl(ox, oy, oz + 14.8, oz + 16.4, 3.6, 3.6, leather);
      S.ell(ox + 2.6, oy + 2.6, oz + 17.0, 3.8, 3.8, 4.2, goldTrim, (x, y, z) => Math.abs(z - (oz + shinSweep)) < 1.3 ? sheen : goldTrim);
    });

    // Dramatic fanned white feathered ankle wings spreading cleanly outward in screen space!
    // side = -1 fans left (toward -x, +y), side = +1 fans right (toward +x, -y)
    S.line_(() => {
      S.grp(() => {
        for (let i = 0; i < 4; i++) {
          const ang = -0.35 - i * 0.25 - flap * 0.1;
          const ax = side * 0.72;
          const ay = -side * 0.72;
          const fl = 7.0 - i * 0.9;
          const px3 = ox + ax * (3.6 + fl * 0.6);
          const py3 = oy + ay * (3.6 + fl * 0.6);
          const pz3 = oz - 2.6 + i * 2.5 + Math.sin(flap) * 0.5;
          S.rot(mul(Rz(side > 0 ? -0.78 : 2.35), Ry(ang)), [px3, py3, pz3]);
          S.ell(px3, py3, pz3, fl, 1.25, 2.2 - i * 0.2, i >= 2 ? wingShade : wingWhite);
          S.end();
        }
      });
    });
  }

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 2);
    const shinSweep = -6 + ((t * 1.2) % 28);
    const bob = Math.sin(ph) * 0.6;

    // Distinct left/right pair staggered cleanly so BOTH boots, knees, and outer wings shine!
    drawGreave(-7.6, 1.4, 2.0 + bob, -1, shinSweep - 3, flap);
    drawGreave(6.4, -2.4, -2.0 + bob, 1, shinSweep, -flap * 0.85);

    // Graceful swirling cyan-white wind ribbons wrapping smoothly around both boots
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < 20; i++) {
        const u = ((i / 20) + t / 48 * (s === 0 ? 1 : -1) + 1) % 1;
        const a = u * Math.PI * 2 + s * Math.PI;
        const rad = 14.8 + Math.sin(u * Math.PI * 2) * 1.5;
        const p = scr(Math.cos(a) * rad, Math.sin(a) * rad, -3 + s * 10 + Math.sin(a * 2) * 4.0 + bob);
        dots.push([p[0], p[1], i % 3 === 0 ? windHi : windCol]);
      }
    }

    // Crisp bronze specular glints on knee plates
    const sp1 = (t + 6) % 48;
    if (sp1 < 8) {
      const s = scr(11.4, 0.2, 16.5 + bob);
      sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][sp1], WHITE]);
    }
    const sp2 = (t + 28) % 48;
    if (sp2 < 7) {
      const s = scr(-6.8, 5.2, 20.8 + bob);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0][sp2], hx("#ffeeb3")]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; dots = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.44 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const d of dots) {
      if (d[0] >= 3 && d[1] >= 3 && d[0] < size - 3 && d[1] < size - 3 && !buf[d[1] * size + d[0]]) put(d[0], d[1], d[2]);
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return winged_bronze_greaves_iso;
},
function(){
const glowing_lotus_bud_iso = (() => {
  // 朝露を宿す淡紅の蓮つぼみ　12fps・48コマ（アイソメトリック立体）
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

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.48) => {
    const b = rgb(h), D = [46, 20, 50], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const padGreen = ramp("#42ad60", 0.48);
  const padBright = ramp("#72cf7a", 0.42);
  const padVein = ramp("#246945", 0.52);
  const stemGreen = ramp("#2d7d4d", 0.52);
  const petalOut = ramp("#eb759c", 0.46);
  const petalIn = ramp("#ffa6c4", 0.36);
  const petalTip = ramp("#ffd8e6", 0.3);
  const coreGlow = flat("#fff096");
  const dew = ramp("#b8f0ff", 0.25);

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    tw(f, at, p, c) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][dt], c || WHITE]);
      }
    }
  };

  // Sculpted wide green lily pad with classic front V-notch cutout & radial leaf veins
  const padPat = (x, y, z, nz) => {
    const a = Math.atan2(y, x);
    const d = Math.hypot(x, y);
    // Crisp triangular notch facing lower-right front
    if (a > 0.35 && a < 0.92 && d > 1.8) return null;
    if (nz > 0.5) {
      if (d > 19.2) return padBright;
      const vein = Math.abs(Math.sin(a * 5.0));
      if (d > 2.5 && d < 18.8 && vein < 0.08) return padVein;
      return d > 14.5 ? padBright : padGreen;
    }
    return padVein;
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const bloom = 0.5 - 0.5 * Math.cos(ph); // smoothly opens & closes once per loop
    const bob = Math.sin(ph) * 0.4;

    // Wide lush floating emerald lily pad
    S.cyl(0, 0, -4.5 + bob, -1.2 + bob, 20.5, 21.4, padGreen, padPat);

    // Dewdrops resting delicately on the lily pad lobes
    S.ell(-9.5, 11.2, 0.1 + bob, 1.8, 1.8, 1.35, dew);
    S.ell(8.2, -10.5, 0.0 + bob, 1.6, 1.6, 1.2, dew);
    S.ell(-13.8, -3.0, -0.1 + bob, 1.25, 1.25, 1.0, dew);

    // Sturdy stem & green sepal calyx cradling the lotus bud
    S.cyl(0, 0, -1.4 + bob, 8.2 + bob, 2.0, 1.5, stemGreen);
    S.ell(0, 0, 8.6 + bob, 5.2, 5.2, 2.6, stemGreen);

    // Warm golden glowing heart peeking from inside the gently parting lotus petals
    S.ell(0, 0, 14.5 + bob, 3.6 + bloom * 1.4, 3.6 + bloom * 1.4, 5.2, coreGlow);

    // Two sculpted rings of curved lotus petals breathing gently open & shut
    S.line_(() => {
      // 6 outer cupped rose-pink petals
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.25;
        const tilt = 0.44 + bloom * 0.26;
        S.rot(mul(Rz(a), Ry(tilt)), [0, 0, 8.6 + bob]);
        S.ell(4.8, 0, 16.5 + bob, 2.2, 4.6, 9.2, petalOut, (lx, ly, lz) => lz > 21.5 + bob ? petalTip : petalOut);
        S.end();
      }
      // 5 inner plump blush-pink petals curling closer around the warm core
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        const tilt = 0.16 + bloom * 0.18;
        S.rot(mul(Rz(a), Ry(tilt)), [0, 0, 9.8 + bob]);
        S.ell(2.8, 0, 18.8 + bob, 1.9, 3.6, 9.0, petalIn, (lx, ly, lz) => lz > 23.0 + bob ? petalTip : petalIn);
        S.end();
      }
    });

    // Morning dewdrop glistening on front lotus petal
    S.ell(4.8, 5.8, 17.5 + bob, 1.2, 1.2, 1.3, dew);

    // Twinkling dewdrop & warm pollen sparkles
    S.tw(t, 4, [-9.5, 11.2, 1.6 + bob], WHITE);
    S.tw(t, 18, [4.8, 5.8, 18.9 + bob], WHITE);
    S.tw(t, 30, [0, 0, 26.5 + bob], hx("#fff3a3"));
    S.tw(t, 40, [8.2, -10.5, 1.4 + bob], WHITE);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.44 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return glowing_lotus_bud_iso;
},
function(){
const carpenters_chalk_line_iso = (() => {
  // 大工の墨つぼと巻き糸道具　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 43;
  const K = 1.2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [46, 18, 48], L = [255, 246, 222];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const OUT = hx("#251728"), INK_DOT = hx("#20142a"), INK_HI = hx("#69648a");

  const keyaki = ramp("#9e5a30", 0.54);
  const keyakiHi = ramp("#cf8a4c", 0.46);
  const walnut = ramp("#572c1e", 0.6);
  const inlay = ramp("#e8bf5c", 0.42);
  const inkWell = ramp("#24192e", 0.65);
  const inkSheen = ramp("#5e5a82", 0.42);
  const steel = ramp("#bcc9d9", 0.42);
  const pegWood = ramp("#d9a362", 0.48);

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], lines = [], drops = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  function build(t) {
    // Twang rhythm: string draws up smoothly (0..18), snaps sharply & vibrates (18..34), rests (34..48)
    let twang = 0, snapSpin = 0;
    if (t >= 8 && t < 18) twang = (t - 8) / 10 * 5.2;
    else if (t >= 18 && t < 36) {
      const dt = t - 18;
      twang = Math.cos(dt * 1.9) * Math.exp(-dt * 0.22) * 5.2;
      snapSpin = 0.08 * Math.sin(dt * 0.4);
    }

    // Carved wooden boat-shaped sumitsubo body
    const woodPat = (x, y, z) => {
      if (Math.abs(z + 1.4) < 0.7 && x > -18 && x < -1) return inlay;
      return Math.sin(x * 0.35 + y * 0.4) > 0.55 ? keyakiHi : keyaki;
    };

    S.grp(() => {
      // Wide rounded wooden hull base
      S.ell(-11.0, 0, -2.5, 11.2, 7.6, 5.2, keyaki, woodPat);
      S.box(-10.5, 0, -5.2, 9.8, 5.8, 2.2, walnut);
      // Forward ink-well basin wall + glossy jet-black ink cotton pad inside
      S.cyl(-3.8, 0, -2.5, 3.8, 6.2, 6.6, keyaki, woodPat);
      S.cyl(-3.8, 0, 1.2, 4.1, 4.7, 4.7, inkWell, (x, y) => Math.hypot(x + 2.4, y + 1.2) < 1.8 ? inkSheen : inkWell);
      // Side walls rising behind the ink well to hold the spoked reel wheel
      S.box(-14.2, 4.4, 2.8, 5.8, 1.3, 4.6, keyaki, woodPat);
      S.box(-14.2, -4.4, 2.8, 5.8, 1.3, 4.6, keyaki, woodPat);
    });

    // Spoked wooden reel wheel mounted upright between the side cheeks
    S.line_(() => {
      S.rot(mul(Rx(Math.PI / 2), Rz(snapSpin)), [-14.2, 0, 6.2]);
      S.cyl(-14.2, 0, 3.0, 9.4, 6.4, 6.4, keyakiHi, (lx, ly) => {
        const d = Math.hypot(lx + 14.2, ly);
        if (d < 1.6) return inlay;
        if (d < 4.8) {
          const a = Math.atan2(ly, lx + 14.2);
          return Math.abs(Math.sin(a * 3)) < 0.25 ? walnut : inkWell;
        }
        return keyakiHi;
      });
      S.end();
      // Small wooden crank knob protruding from the front cheek (+y side)
      S.ell(-14.2, 6.8, 6.2, 1.3, 1.6, 1.3, walnut);
      S.ell(-10.8, 8.2, 6.2, 1.2, 1.1, 1.2, inlay);
    });

    // Upright carved wooden karuko pin / steel awl anchored at the front right (+x)
    S.line_(() => {
      S.cyl(21.5, 0, -0.2, 10.2, 1.9, 2.3, pegWood);
      S.ell(21.5, 0, 10.6, 2.4, 2.4, 1.5, keyaki);
      S.cyl(21.5, 0, -7.2, -0.1, 0.35, 1.2, steel);
    });

    // Taut black inked string bending smoothly during pluck & twang vibration
    const pA = [-3.8, 0, 3.6];
    const pMid = [8.8, 0, 3.4 + twang];
    const pB = [21.5, 0, 3.2];
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const u0 = i / segs, u1 = (i + 1) / segs;
      const b0 = [(1-u0)*(1-u0)*pA[0]+2*(1-u0)*u0*pMid[0]+u0*u0*pB[0], 0, (1-u0)*(1-u0)*pA[2]+2*(1-u0)*u0*pMid[2]+u0*u0*pB[2]];
      const b1 = [(1-u1)*(1-u1)*pA[0]+2*(1-u1)*u1*pMid[0]+u1*u1*pB[0], 0, (1-u1)*(1-u1)*pA[2]+2*(1-u1)*u1*pMid[2]+u1*u1*pB[2]];
      lines.push([scr(b0[0], b0[1], b0[2]), scr(b1[0], b1[1], b1[2])]);
    }

    // Tiny glossy black ink droplets flung off when the string snaps at frame 18!
    if (t >= 18 && t < 31) {
      const u = (t - 18) / 13;
      const dList = [[5, 3, 1.2], [9, 4, -0.8], [13, 3.5, 2.1], [7.5, 2, -2.0]];
      for (const d of dList) {
        const sp = scr(d[0] + u * d[2] * 3, d[2] * u * 2, d[1] + Math.sin(u * Math.PI) * 8.5 - u * 4.5);
        drops.push([sp[0], sp[1], u < 0.4]);
      }
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; lines = []; drops = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    // Render taut inked string on top of empty space or unoccluded front pixels
    for (const seg of lines) {
      const a = seg[0], b = seg[1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n);
        const y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) {
          const z = a[2] + (b[2] - a[2]) * k / n;
          if (!col[y * size + x] || dep[y * size + x] <= z + 3) {
            put(x, y, INK_DOT);
            if (!buf[(y - 1) * size + x]) put(x, y - 1, INK_HI);
          }
        }
      }
    }
    for (const d of drops) {
      put(d[0], d[1], INK_DOT);
      if (d[2]) put(d[0], d[1] - 1, INK_HI);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return carpenters_chalk_line_iso;
},
function(){
const lantern_jelly_sprite_iso = (() => {
  // 提灯を灯す浮遊クラゲ魔物　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 40;
  const K = 1.08;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.48) => {
    const b = rgb(h), D = [44, 18, 60], L = [245, 245, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const bellTop = ramp("#7d73e3", 0.46);
  const bellMid = ramp("#5b4eb8", 0.5);
  const bellGlow = ramp("#c289f5", 0.34);
  const bellAmber = ramp("#ffba78", 0.36);
  const skirt = ramp("#8f7cf0", 0.44);
  const lantern = ramp("#ff9933", 0.38);
  const lanternHot = flat("#ffe885");
  const lanternRib = ramp("#c44c23", 0.55);
  const tentA = ramp("#7054d4", 0.5);
  const tentB = ramp("#a584f7", 0.42);
  const tentTip = ramp("#f7c26d", 0.32);
  const eyeCol = hx("#28142b"), moteCol = hx("#ffd96e");

  let prims = [], sparks = [], stamps = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, matFn) {
      S.grp(() => {
        for (let j = 0; j < pts.length; j++) {
          const u = j / (pts.length - 1);
          const p = pts[j], r = r0 + (r1 - r0) * u;
          S.ell(p[0], p[1], p[2], r, r, r, matFn(u));
        }
      });
    },
    tw(f, at, p, c) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0, 0][dt], c || moteCol]);
      }
    }
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const bob = Math.sin(ph) * 2.4;
    const pulse = Math.sin(ph * 2);
    const bellR = 13.8 + pulse * 0.9;
    const bellH = 11.4 - pulse * 0.6;

    // Warm paper lantern glowing prominently inside the lower translucent jellyfish umbrella
    const lanternPat = (x, y, z) => {
      if (Math.abs((z - (2.2 + bob)) % 2.6) < 0.42) return lanternRib;
      if (Math.hypot(x - 2.2, y - 2.2, z - (3.0 + bob)) < 4.4 + pulse * 0.5) return lanternHot;
      return lantern;
    };
    S.line_(() => {
      S.ell(1.4, 1.4, 2.8 + bob, 7.2, 7.2, 6.2, lantern, lanternPat);
    });

    // Translucent scalloped blue-violet umbrella bell lifted higher so the lantern shines warmly below
    const bellPat = (x, y, z) => {
      const lz = z - (9.2 + bob);
      if (lz < -0.8) return null;
      const d = Math.hypot(x, y);
      if (lz < 2.2 && d < 10.6) return bellAmber;
      if (lz < 3.4) return bellGlow;
      const a = Math.atan2(y, x);
      if (Math.abs(Math.sin(a * 4)) < 0.14) return bellMid;
      return lz > 6.5 ? bellTop : bellMid;
    };

    S.grp(() => {
      S.ell(0, 0, 9.2 + bob, bellR, bellR, bellH, bellTop, bellPat);
      // Scalloped luminous bell skirt lobes circling the lower rim
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + Math.sin(ph) * 0.08;
        const rx = Math.cos(a) * (bellR - 1.6);
        const ry = Math.sin(a) * (bellR - 1.6);
        S.ell(rx, ry, 6.8 + bob, 3.6, 3.6, 2.5, i % 2 === 0 ? skirt : bellGlow);
      }
    });

    // Cute tiny dark spirit eyes on the front glow lantern core
    const eyePos = scr(4.2, 4.2, 2.8 + bob);
    stamps.push([eyePos[0] - 2, eyePos[1], eyePos[2] + 6]);
    stamps.push([eyePos[0] + 2, eyePos[1], eyePos[2] + 6]);

    // 5 smooth continuous swaying ribbon tentacles trailing gracefully downward
    const baseT = [
      [-6.8, 4.2, 0],
      [-2.6, 7.6, 1.3],
      [2.0, 5.8, 2.6],
      [6.8, 2.6, 3.9],
      [-1.0, -5.8, 5.1]
    ];
    for (let i = 0; i < baseT.length; i++) {
      const b = baseT[i], lenZ = i === 2 ? 24.0 : i % 2 === 0 ? 20.5 : 18.0;
      const pts = [];
      for (let s = 0; s < 10; s++) {
        const u = s / 9;
        const sway = Math.sin(ph * 2 - u * 3.1 + b[2]) * (1.4 + u * 3.2);
        pts.push([b[0] + sway * 0.65, b[1] - sway * 0.65, 2.6 + bob - u * lenZ]);
      }
      S.chain(pts, 2.3, 1.2, u => u > 0.78 ? tentTip : i % 2 === 0 ? tentA : tentB);
    }

    // Orbiting warm amber firefly sparkles
    S.tw(t, 0, [13.5, -6.5, 13.5 + bob], moteCol);
    S.tw(t, 16, [-12.5, 8.5, 5.5 + bob], WHITE);
    S.tw(t, 32, [9.0, 12.0, -8.5 + bob], moteCol);
    S.tw(t, 40, [-10.0, -10.5, 16.5 + bob], hx("#ffd8f0"));
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    const nx = (x + hs*ex) / rx, ny = (y + hs*ey) / ry, nz = (z + hs*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.88 ? 4 : l > 0.56 ? 3 : l > 0.14 ? 2 : l > -0.45 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; stamps = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx*LX + hny*LY + hnz*LZ) / LL)];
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const e of stamps) {
      if (e[0] >= 2 && e[1] >= 2 && e[0] < size - 2 && e[1] < size - 2 && col[e[1] * size + e[0]]) {
        put(e[0], e[1], eyeCol);
        put(e[0], e[1] - 1, eyeCol);
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return lantern_jelly_sprite_iso;
},
function(){
const beehive_beekeeper_iso = (() => {
  // 防護網帽子の陽気な養蜂家　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 49;
  const K = 1.09;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.5) => {
    const b = rgb(h), D = [48, 22, 50], L = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.44), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f5f8ff"), MISTL = hx("#757e9b");

  const suit = ramp("#eef2fa", 0.42);
  const suitShade = ramp("#c6d0e3", 0.48);
  const veil = ramp("#d9e3f2", 0.36);
  const veilGrid = ramp("#95a2bd", 0.5);
  const skin = ramp("#f7c4a6", 0.45);
  const straw = ramp("#e0b85c", 0.48);
  const strawAlt = ramp("#c99842", 0.52);
  const band = ramp("#6e442b", 0.56);
  const glove = ramp("#ffd038", 0.46);
  const boot = ramp("#5c3528", 0.6);
  const brass = ramp("#e8b84a", 0.42);
  const steel = ramp("#b4c0d6", 0.46);
  const beeY = ramp("#ffd642", 0.38);
  const beeK = ramp("#2b1e2e", 0.68);
  const eyeK = hx("#261529"), blush = hx("#eb8a8a");

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };

  let prims = [], mist = [], stamps = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    puff(x, y, r) {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i*i + j*j <= r*r + 0.5) mist.push([Math.round(x + i), Math.round(y + j)]);
      }
    }
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const bob = Math.abs(Math.sin(ph)) * 1.1;
    const pump = Math.sin(ph * 2) * 0.9;

    // Sturdy brown boots
    S.grp(() => {
      S.box(-2.8, 3.6, -11.4, 3.1, 2.5, 1.9, boot);
      S.box(3.8, -1.6, -11.4, 3.1, 2.5, 1.9, boot);
    });

    // White protective beekeeper suit legs & plump torso
    S.grp(() => {
      S.cyl(-2.6, 3.2, -9.6, -2.5 + bob * 0.5, 2.7, 2.9, suit);
      S.cyl(3.2, -1.6, -9.6, -2.5 + bob * 0.5, 2.7, 2.9, suit);
      S.ell(0.2, 0.8, 1.8 + bob, 7.6, 7.2, 7.4, suit, (x, y, z) => {
        if (Math.abs(z - (-1.4 + bob)) < 1.15) return (x > 2 && y > 2) ? brass : band;
        return Math.abs(x - y) < 0.8 && z > -1 + bob ? suitShade : suit;
      });
    });

    // Left arm with bright yellow protective glove waving softly
    S.line_(() => {
      S.cyl(-6.2, 6.2, 1.0 + bob, 6.2 + bob, 2.4, 2.6, suit);
      S.ell(-7.0, 7.2, 0.2 + bob, 2.9, 2.9, 2.8, glove);
    });

    // Right arm holding the metal bee smoker forward
    S.line_(() => {
      S.cyl(6.2, -5.2, 0.8 + bob, 6.2 + bob, 2.4, 2.6, suit);
      S.ell(8.2, -6.2, 2.0 + bob + pump * 0.5, 2.7, 2.7, 2.5, glove);
    });

    // Head + translucent-effect woven white protective mesh veil showing cheerful face peeking inside!
    const veilPat = (x, y, z) => {
      const front = x > 0.5 && y > 0.5;
      if (front && z > 10.6 + bob && z < 16.4 + bob) {
        const gx = Math.floor((x - y + 40) / 1.9);
        const gz = Math.floor((z + 40) / 1.9);
        return ((Math.abs((x - y + 40) % 1.9) < 0.48) || (Math.abs((z + 40) % 1.9) < 0.48)) ? veilGrid : skin;
      }
      return ((Math.floor((z + 40) / 2.2) + Math.floor((x + y + 40) / 2.2)) % 2 === 0) ? veil : veilGrid;
    };
    S.line_(() => {
      S.cyl(0.2, 0.8, 8.2 + bob, 17.8 + bob, 7.6, 6.8, veil, veilPat);
    });

    // Cheerful little eyes & rosy cheeks peeking from behind the veil mesh
    const fp = scr(5.5, 5.5, 13.6 + bob);
    stamps.push([fp[0] - 2, fp[1], eyeK]);
    stamps.push([fp[0] + 2, fp[1], eyeK]);
    stamps.push([fp[0] - 3, fp[1] + 2, blush]);
    stamps.push([fp[0] + 3, fp[1] + 2, blush]);

    // Iconic wide-brimmed woven straw sunhat with dark ribbon band
    const hatPat = (x, y, z) => {
      if (z > 19.2 + bob && z < 21.0 + bob) return band;
      return Math.sin(Math.hypot(x, y) * 1.45 + Math.atan2(y, x) * 2) > 0.45 ? strawAlt : straw;
    };
    S.line_(() => {
      S.grp(() => {
        S.cyl(0.2, 0.8, 17.8 + bob, 19.3 + bob, 12.6, 12.2, straw, hatPat);
        S.cyl(0.2, 0.8, 19.2 + bob, 23.6 + bob, 7.4, 5.8, straw, hatPat);
        S.ell(0.2, 0.8, 23.6 + bob, 5.8, 5.8, 2.2, straw);
      });
    });

    // Classic metallic bee smoker canister + angled spout nozzle + leather bellows
    const sx = 12.8, sy = -4.2, sz = 1.6 + bob + pump * 0.4;
    S.line_(() => {
      S.cyl(sx, sy, sz - 4.0, sz + 3.2, 3.2, 3.2, steel);
      // Conical spout pointing slightly up-forward
      S.rot(Ry(0.28), [sx, sy, sz + 3.0]);
      S.cyl(sx, sy, sz + 3.0, sz + 7.2, 3.0, 1.3, steel);
      S.end();
      // Brown leather bellows tucked behind smoker can
      S.box(sx - 3.6, sy - 1.2, sz - 1.2, 1.4, 2.6, 3.2, band);
    });

    // Soft white smoke clouds puffing upward out of the smoker nozzle
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48;
      if (u > 0.72) continue;
      const sp = scr(sx + 1.8 + u * 6.5, sy - u * 4.5, sz + 8.5 + u * 16.0);
      S.puff(sp[0] + Math.sin(u * 5) * 1.4, sp[1], u < 0.28 ? 2 : 3);
    }

    // Adorable striped honeybee orbiting playfully around the straw hat
    const ba = ph;
    const bx = 0.2 + Math.cos(ba) * 13.8;
    const by = 0.8 + Math.sin(ba) * 13.8;
    const bz = 24.0 + Math.sin(ba * 2) * 3.0;
    S.ell(bx, by, bz, 2.1, 1.7, 1.6, beeY, (x) => ((Math.floor((x - bx + 10) * 1.2) % 2 === 0) ? beeK : beeY));
    const wp = scr(bx, by, bz + 2.1);
    mist.push([wp[0], wp[1]]);
    mist.push([wp[0] + 1, wp[1] - 1]);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz;
        const num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; mist = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] >= 2 && s[1] >= 2 && s[0] < size - 2 && s[1] < size - 2 && col[s[1] * size + s[0]]) put(s[0], s[1], s[2]);
    }
    for (const m of mist) {
      for (let k = 0; k < 4; k++) {
        const mx = m[0] + (k === 0 ? 1 : k === 1 ? -1 : 0), my = m[1] + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return beehive_beekeeper_iso;
},
function(){
const toggle_switch_pill_iso = (() => {
  // 滑らかに切り替わるトグルスイッチ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 42;
  const K = 1.12;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.5) => {
    const b = rgb(h), D = [44, 24, 54], L = [255, 255, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), ON_GLOW = hx("#bfffcf");

  const shell = ramp("#b4bfd6", 0.52);
  const shellDark = ramp("#6f7a96", 0.56);
  const knobMat = ramp("#f4f7ff", 0.34);
  const knobRing = ramp("#c6d1e8", 0.42);
  const glyphOff = ramp("#d9e1f0", 0.28);
  const glyphOn = ramp("#e8ffee", 0.24);
  const offRGB = rgb("#7e88a3");
  const onRGB = rgb("#2fd46d");
  const D_RGB = [40, 26, 52], L_RGB = [248, 255, 248];

  // Dynamic interpolated color ramp buffer for smooth gray -> vibrant green track transition
  const trackRamp = [0, 0, 0, 0, 0];
  function updateTrackRamp(u) {
    const b = mix(offRGB, onRGB, u);
    trackRamp[0] = pack(mix(b, D_RGB, 0.48));
    trackRamp[1] = pack(mix(b, D_RGB, 0.22));
    trackRamp[2] = pack(b);
    trackRamp[3] = pack(mix(b, L_RGB, 0.24));
    trackRamp[4] = pack(mix(b, L_RGB, 0.54));
  }

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      add(0, { pl: [1,0,0,cx+a,-1,0,0,-(cx-a),0,1,0,cy+b,0,-1,0,-(cy-b),0,0,1,cz+c,0,0,-1,-(cz-c)], c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    }
  };

  function easeInOut(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function build(t) {
    // Smooth switch cycle: OFF hold (0..6) -> slide ON (6..18) -> ON hold (18..30) -> slide OFF (30..42) -> OFF hold (42..48)
    let u = 0;
    if (t >= 6 && t < 18) u = easeInOut((t - 6) / 12);
    else if (t >= 18 && t < 30) u = 1;
    else if (t >= 30 && t < 42) u = 1 - easeInOut((t - 30) / 12);

    updateTrackRamp(u);
    const knobX = -10.0 + u * 20.0;
    const bob = Math.sin(t * Math.PI * 2 / 48) * 0.4;

    // Outer tactile metallic pill bezel oriented in classic 2:1 iso
    S.grp(() => {
      S.box(0, 0, -2.5 + bob, 10.6, 12.6, 4.8, shell, (x, y, z) => z < -5.2 + bob ? shellDark : shell);
      S.cyl(-10.2, 0, -7.3 + bob, 2.3 + bob, 12.6, 12.6, shell, (x, y, z) => z < -5.2 + bob ? shellDark : shell);
      S.cyl(10.2, 0, -7.3 + bob, 2.3 + bob, 12.6, 12.6, shell, (x, y, z) => z < -5.2 + bob ? shellDark : shell);
    });

    // Recessed colorful capsule track transitioning smoothly gray -> green
    const trackPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // ON indicator bar "|" on the left end when switched ON
        if (Math.abs(x + 11.2) < 1.1 && Math.abs(y) < 3.6 && u > 0.25) return glyphOn;
        // OFF indicator ring "O" on the right end when switched OFF
        const rd = Math.hypot(x - 11.0, y);
        if (rd > 2.2 && rd < 3.5 && u < 0.75) return glyphOff;
      }
      return trackRamp;
    };
    S.line_(() => {
      S.grp(() => {
        S.box(0, 0, 1.8 + bob, 9.8, 9.9, 1.6, trackRamp, trackPat);
        S.cyl(-9.8, 0, 0.2 + bob, 3.4 + bob, 9.9, 9.9, trackRamp, trackPat);
        S.cyl(9.8, 0, 0.2 + bob, 3.4 + bob, 9.9, 9.9, trackRamp, trackPat);
      });
    });

    // Plump glossy white sliding capsule knob with domed top & subtle shadow base ring
    S.line_(() => {
      S.grp(() => {
        S.cyl(knobX, 0, 2.9 + bob, 6.9 + bob, 8.2, 7.6, knobMat, (x, y, z) => z < 4.0 + bob ? knobRing : knobMat);
        S.ell(knobX, 0, 6.8 + bob, 7.6, 7.6, 2.5, knobMat);
      });
    });

    // Crisp pop sparkle when snapping smoothly to ON or OFF
    if (t >= 17 && t < 25) {
      const s = scr(13.5, -5.5, 9.5 + bob);
      sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][t - 17], ON_GLOW]);
    }
    if (t >= 20 && t < 27) {
      const s = scr(4.0, 9.5, 5.2 + bob);
      sparks.push([s[0], s[1], [0, 1, 2, 2, 1, 0, 0][t - 20], WHITE]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] + P[i+1] + P[i+2];
        const num = P[i+3] - (P[i]*X0 + P[i+1]*Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = P[bi]; hny = P[bi+1]; hnz = P[bi+2];
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] + kk * (-q[2]);
      const A = 2 - kk*kk, B = ux + uy - kk*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = q[2], zb = q[3];
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
      const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 2, ry = K * p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx*LX + hny*LY + hnz*LZ) / LL)];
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return toggle_switch_pill_iso;
},
function(){
const red_panda_apple_munch_iso = (() => {
  // リンゴをかじるレッサーパンダ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 42, OY = 48;
  const K = 1.2;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [46, 20, 44], L = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.54)].map(pack);
  };
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  const fur = ramp("#e0632c", 0.5);
  const furLight = ramp("#f58d42", 0.42);
  const cream = ramp("#fff0d4", 0.34);
  const darkFur = ramp("#452726", 0.62);
  const apple = ramp("#e62e47", 0.5);
  const appleBite = ramp("#fff0be", 0.28);
  const leaf = ramp("#55bf4c", 0.45);
  const stem = ramp("#6b3f24", 0.58);
  const eyeK = hx("#231326"), crumbCol = hx("#ffe9a8"), noseK = hx("#331a24");

  let prims = [], stamps = [], crumbs = [], nid = 0, gid = 0, strong = false;
  const scr = (x, y, z) => [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z))];
  const add = (k, o) => { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); };
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, matFn) {
      S.grp(() => {
        for (let j = 0; j < pts.length; j++) {
          const u = j / (pts.length - 1);
          const p = pts[j], r = r0 + (r1 - r0) * u;
          S.ell(p[0], p[1], p[2], r, r, r, matFn(u, j));
        }
      });
    }
  };

  function build(t) {
    const ph = t * Math.PI * 2 / 48;
    const chew = Math.max(0, Math.sin(ph * 4));
    const wag = Math.sin(ph * 2) * 3.0;
    const headBob = -chew * 1.1;
    const puff = chew * 0.65;

    // Big fluffy striped orange-and-cream ring tail curling playfully behind-left
    const tailPts = [];
    for (let j = 0; j < 7; j++) {
      const u = j / 6;
      const x = -5.5 - u * 11.2 + Math.sin(u * 2.1) * 1.6;
      const y = -1.5 + u * 10.5 + wag * u;
      const z = -6.2 + Math.sin(u * 2.3) * 12.2 + u * 4.0;
      tailPts.push([x, y, z]);
    }
    S.chain(tailPts, 4.4, 5.2, (u, j) => j === 6 ? darkFur : (j % 2 === 0 ? fur : cream));

    // Chunky sitting espresso feet & plump dark-belly body
    S.grp(() => {
      S.ell(5.5, 4.0, -10.5, 3.8, 3.0, 2.2, darkFur);
      S.ell(-1.2, 6.2, -10.5, 3.4, 3.6, 2.2, darkFur);
      S.ell(0.5, 0.5, -2.5, 8.6, 8.2, 8.8, fur, (x, y, z) => (x > 1.8 && y > 1.8 && z < 3.5) ? darkFur : fur);
    });

    // Plump shiny crimson apple cradled in both dark-brown paws right in front of the chest
    const ay = 7.4, ax = 6.8, az = 1.6 + chew * 0.8;
    S.line_(() => {
      S.ell(ax, ay, az, 4.8, 4.8, 4.5, apple, (x, y, z) => {
        if (x < ax - 0.8 && z > az + 1.2 && t % 24 < 12) return appleBite;
        if (Math.hypot(x - (ax + 1.4), y - (ay + 1.4), z - (az + 1.8)) < 1.35) return cream;
        return apple;
      });
      S.ell(ax - 0.5, ay - 0.5, az + 4.8, 0.8, 0.8, 1.8, stem);
      S.ell(ax + 1.8, ay - 0.4, az + 4.9, 2.6, 1.4, 0.8, leaf);
    });

    // Both dark espresso paws gripping the sides of the apple
    S.grp(() => {
      S.ell(ax + 2.8, ay - 3.6, az + 0.5, 3.0, 2.8, 2.6, darkFur);
      S.ell(ax - 3.6, ay + 2.6, az + 0.5, 3.0, 2.8, 2.6, darkFur);
    });

    // Adorable wide round red-panda head with crisp white mask markings & munching cheeks
    const headPat = (x, y, z) => {
      const hz = z - (12.8 + headBob);
      if (x > 3.0 && y > 2.0 && hz < -0.5) return cream; // snowy cheek/muzzle mask
      if (x > 2.2 && y > 4.2 && hz > 1.2 && hz < 4.2) return cream; // eyebrow tuft
      if (x > 4.2 && y > 1.8 && hz > 1.2 && hz < 4.2) return cream;
      if (Math.hypot(x - 5.5, y - 5.5, hz + 0.6) < 1.5) return cream;
      return hz > 4.2 ? furLight : fur;
    };
    S.line_(() => {
      S.grp(() => {
        S.ell(1.4, 1.8, 12.8 + headBob, 9.6 + puff * 0.4, 9.2 + puff * 0.4, 8.0, fur, headPat);
        // Puffy munching cheeks
        S.ell(6.2, 6.6, 11.2 + headBob, 3.4 + puff, 2.8 + puff, 2.6, cream);
        // Rounded triangular ears with snowy cream inner fur
        S.ell(-3.6, 7.6, 19.6 + headBob, 2.6, 3.6, 3.8, fur, (x, y) => x > -2.8 && y > 6.8 ? cream : fur);
        S.ell(7.2, -3.4, 19.6 + headBob, 3.6, 2.6, 3.8, fur, (x, y) => y > -2.6 && x > 6.4 ? cream : fur);
      });
    });

    // Cute expressive face stamps (happy wink while munching!)
    const fp = scr(7.6, 7.6, 13.4 + headBob);
    const wink = chew > 0.55;
    if (wink) {
      stamps.push([fp[0] - 3, fp[1] - 1, eyeK]);
      stamps.push([fp[0] - 2, fp[1] - 2, eyeK]);
      stamps.push([fp[0] + 2, fp[1] - 1, eyeK]);
      stamps.push([fp[0] + 3, fp[1] - 2, eyeK]);
    } else {
      stamps.push([fp[0] - 3, fp[1] - 1, eyeK]);
      stamps.push([fp[0] - 3, fp[1] - 2, eyeK]);
      stamps.push([fp[0] + 3, fp[1] - 1, eyeK]);
      stamps.push([fp[0] + 3, fp[1] - 2, eyeK]);
    }
    stamps.push([fp[0], fp[1] + 1, noseK]);

    // Tiny golden-cream apple crunch crumbs hopping away as the panda munches!
    const mt = t % 12;
    if (mt >= 2 && mt < 9) {
      const u = (mt - 2) / 7;
      const cp = scr(ax + 3.2, ay + 4.0, az + 4.2 + Math.sin(u * Math.PI) * 5.0);
      crumbs.push([cp[0] + Math.round(u * 4), cp[1]]);
      crumbs.push([cp[0] - Math.round(u * 3), cp[1] + 2]);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    hlx = X0 + hs; hly = Y0 + hs; hlz = hs;
    const nx = (x + hs*ex) / rx, ny = (y + hs*ey) / ry, nz = (z + hs*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; stamps = []; crumbs = []; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.44 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = (x + 0.5 - OX) / K, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((hnx*LX + hny*LY + hnz*LZ) / LL)];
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
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      if (s[0] >= 2 && s[1] >= 2 && s[0] < size - 2 && s[1] < size - 2 && col[s[1] * size + s[0]]) put(s[0], s[1], s[2]);
    }
    for (const c of crumbs) {
      if (c[0] >= 3 && c[1] >= 3 && c[0] < size - 3 && c[1] < size - 3) {
        if (!buf[c[1] * size + c[0]]) put(c[0], c[1], crumbCol);
        put(c[0], c[1] - 1, WHITE);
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
return red_panda_apple_munch_iso;
},
function(){
const glazed_apple_tarte_iso = (() => {
  // 照り艶あふれる林檎タルト　12fps・48コマ（アイソメトリック立体）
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

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pack = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const hx = h => pack(rgb(h));
  const ramp = (h, dk = 0.5) => {
    const b = rgb(h), D = [62, 22, 42], L = [255, 250, 222];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  };
  const flat = h => { const c = hx(h); return [c, c, c, c, c]; };
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#fff6f0"), MISTL = hx("#b8a3a3");

  const crust = ramp("#d48e3b", 0.54);
  const crustRim = ramp("#e8b058", 0.46);
  const crustDark = ramp("#8f4b23", 0.58);
  const custard = ramp("#f5c267", 0.42);
  const peelRed = ramp("#d94148", 0.5);
  const appleCoral = ramp("#f28255", 0.44);
  const appleGold = ramp("#ffcf6b", 0.36);
  const glazeHi = flat("#fff8c7");
  const mint = ramp("#4dbf5b", 0.45);
  const mintHi = ramp("#84e077", 0.36);

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c] + A[r*3+1]*B[3+c] + A[r*3+2]*B[6+c]);
    return o;
  };

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => { o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.bc = world(o.c[0], o.c[1], o.c[2]); prims.push(o); };
  const S = {
    rot(M, p) {
      curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    steam(p, h, f, seed) {
      const s = scr(p[0], p[1], p[2]);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        const x = Math.round(s[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.6);
        mist.push([x, s[1] - k]);
      }
    },
    tw(f, at, p, c) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const s = scr(p[0], p[1], p[2]);
        sparks.push([s[0], s[1], [0, 1, 2, 3, 2, 1, 0, 0][dt], c || WHITE]);
      }
    }
  };

  function build(t) {
    const sh = (t % 24) * 2.4 - 22;

    // Fluted golden-baked French tart crust cylinder + scalloped crimped rim bumps
    const crustPat = (x, y, z) => {
      const a = Math.atan2(y, x);
      const flute = Math.sin(a * 16);
      if (z < -3.0) return crustDark;
      return flute > 0.35 ? crustRim : flute < -0.45 ? crustDark : crust;
    };
    S.grp(() => {
      S.cyl(0, 0, -5.0, 2.6, 17.8, 19.6, crust, crustPat);
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8;
        S.ell(Math.cos(a) * 19.2, Math.sin(a) * 19.2, 2.2, 3.1, 3.1, 3.2, i % 2 === 0 ? crustRim : crust);
      }
    });

    // Warm glossy custard filling bed peeking at the rim
    S.cyl(0, 0, 1.8, 3.3, 16.5, 16.5, custard);

    // Sweeping caramelized apricot syrup sheen shader across the apple rosette
    const slicePat = (x, y, z) => {
      const d = x + y * 0.65 - sh;
      if (d > -1.3 && d < 1.1 && z > 3.5) return glazeHi;
      const r = Math.hypot(x, y);
      if (r > 12.2 || (r > 6.8 && r < 8.4)) return peelRed;
      return r < 4.5 ? appleCoral : appleGold;
    };

    // Sculpted 3D spiral rosette of overlapping glazed apple slices
    S.line_(() => {
      // Base mound of baked sliced apples
      S.ell(0, 0, 3.6, 15.2, 15.2, 4.2, appleCoral, slicePat);

      // Outer ring of 9 tilted caramelized crimson-gold apple slices
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9;
        S.rot(mul(Rz(a), Ry(0.55)), [Math.cos(a) * 10.6, Math.sin(a) * 10.6, 4.8]);
        S.ell(Math.cos(a) * 10.6, Math.sin(a) * 10.6, 4.9, 5.2, 6.2, 1.4, appleCoral, (lx, ly, lz) => {
          const d = lx + ly * 0.65 - sh;
          if (d > -1.3 && d < 1.1) return glazeHi;
          return lz > 6.0 ? peelRed : appleGold;
        });
        S.end();
      }
      // Inner ring of 6 tightly curled blush rose-apple slices
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.35;
        S.rot(mul(Rz(a), Ry(0.85)), [Math.cos(a) * 5.2, Math.sin(a) * 5.2, 6.2]);
        S.ell(Math.cos(a) * 5.2, Math.sin(a) * 5.2, 6.4, 3.8, 4.6, 1.3, peelRed, (lx, ly) => {
          const d = lx + ly * 0.65 - sh;
          return (d > -1.2 && d < 1.0) ? glazeHi : peelRed;
        });
        S.end();
      }
      // Center coiled rosebud swirl
      S.ell(0, 0, 7.6, 3.4, 3.4, 3.0, peelRed, (x, y) => (Math.abs(x + y * 0.6 - sh) < 1.3) ? glazeHi : (Math.hypot(x, y) < 1.5 ? appleGold : peelRed));
    });

    // Fresh bright green mint leaf pair nestled on the front rim
    S.line_(() => {
      S.rot(mul(Rz(0.6), Ry(0.35)), [11.5, 9.5, 5.2]);
      S.ell(12.8, 10.2, 5.5, 4.4, 2.2, 0.9, mintHi);
      S.end();
      S.rot(mul(Rz(1.4), Ry(0.35)), [10.0, 11.2, 5.2]);
      S.ell(10.5, 13.0, 5.4, 4.2, 2.0, 0.9, mint);
      S.end();
    });

    // Delicate warm sweet aroma steam rising gracefully from the tart
    S.steam([-5.5, -2.5, 12.0], 14, t, 0);
    S.steam([2.0, -5.5, 12.5], 16, t, 2);
    S.steam([6.5, 1.5, 12.0], 12, t, 4);

    // Sparkling glaze glints across the apple rosette
    S.tw(t, 6, [4.5, 4.0, 9.2], glazeHi[0]);
    S.tw(t, 20, [-6.0, 5.5, 8.2], WHITE);
    S.tw(t, 34, [1.5, -6.5, 8.6], glazeHi[0]);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk * (oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz;
      const ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex) / rx, ny = (y + s*ey) / ry, nz = (z + s*ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.93 ? 4 : l > 0.65 ? 3 : l > 0.18 ? 2 : l > -0.42 ? 1 : 0;
  const put = (x, y, c) => { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; };

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.44 + 2, ry = p.r * 1.25 + 2;
      const xa = Math.max(3, Math.floor(bx - rx)), xb = Math.min(size - 4, Math.ceil(bx + rx));
      const ya = Math.max(3, Math.floor(by - ry)), yb = Math.min(size - 4, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.8;
      for (let y = ya; y <= yb; y++) {
        const sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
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
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) buf[i] = OUT;
      }
    }
    for (const m of mist) {
      for (let k = 0; k < 4; k++) {
        const mx = m[0] + (k === 0 ? 1 : k === 1 ? -1 : 0), my = m[1] + (k === 2 ? 1 : k === 3 ? -1 : 0);
        if (mx >= 2 && my >= 2 && mx < size - 2 && my < size - 2 && !buf[my * size + mx]) put(mx, my, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
    for (const q of sparks) {
      const r = q[2];
      put(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHITE;
        put(q[0]-k, q[1], c); put(q[0]+k, q[1], c); put(q[0], q[1]-k, c); put(q[0], q[1]+k, c);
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
return glazed_apple_tarte_iso;
}
]);
