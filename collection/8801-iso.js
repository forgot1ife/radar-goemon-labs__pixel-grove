window.pixelBatch("8801-iso",[
function(){
const food_salmon_onigiri_iso = (() => {
  // 鮭のおにぎり　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 54, K = 1.08;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [44, 20, 48], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const GOLD = hx("#ffe885"), SHEENA = hx("#6f997e"), SHEENB = hx("#c4e8c4");

  let prims = [], noriPx = [], gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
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
  function prism(ax, u0, u1, pts, mat, pat, tag) {
    const cap = ax === 0 ? [[0,0,1,u1],[0,0,-1,-u0]] : ax === 1 ? [[0,1,0,u1],[0,-1,0,-u0]] : [[1,0,0,u1],[-1,0,0,-u0]];
    const to3 = (p, u) => ax === 0 ? [p[0], p[1], u] : ax === 1 ? [p[0], u, p[1]] : [u, p[0], p[1]];
    const [c, r] = bounds(pts.map(p => to3(p, u0)).concat(pts.map(p => to3(p, u1))));
    add(0, { pl: polyPlanes(pts, ax).concat(cap).flat(), c, r, mat, pat, tag });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, tag });
  }
  function rot(M, pivot) {
    const p = pivot; curM = M;
    curT = [p[0] - (M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1] - (M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2] - (M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
  }
  function end() { curM = null; curT = null; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  // Build rounded plump 3D triangular onigiri profile in x-z plane extruded along y (thickness)
  const riceR = ramp("#efe9dd", 0.34);
  const grainHi = ramp("#fffdf7", 0.2);
  const grainLo = ramp("#d5cbbd", 0.38);
  const noriR = ramp("#2d4739", 0.62);
  const noriDark = ramp("#1d2e25", 0.6);
  const salmonR = ramp("#ed6b4a", 0.45);
  const salmonHi = ramp("#ff9a73", 0.35);
  const salmonChar = ramp("#b83a28", 0.55);

  function roundedTri(rBase, hTop, steps) {
    // 3 plump rounded vertices in x-z (CCW in x-z plane)
    const verts = [[-19, 0], [19, 0], [0, 31]];
    const rad = [7.5, 7.5, 7.2];
    const pts = [];
    for (let i = 0; i < 3; i++) {
      const a = verts[i], b = verts[(i + 1) % 3], p = verts[(i + 2) % 3];
      const d1 = Math.atan2(p[1] - a[1], p[0] - a[0]);
      const d2 = Math.atan2(b[1] - a[1], b[0] - a[0]);
      // Outward arc angles
      let ang0 = d1 + Math.PI * 0.5, ang1 = d2 - Math.PI * 0.5;
      while (ang1 < ang0) ang1 += Math.PI * 2;
      while (ang1 - ang0 > Math.PI) ang0 += Math.PI * 2;
      if (i === 0) {
        for (let k = 0; k <= steps; k++) {
          const ang = Math.PI + k * (Math.PI * 0.5) / steps;
          pts.push([-12.5 + Math.cos(ang)*7.5, 7.0 + Math.sin(ang)*7.0]);
        }
      } else if (i === 1) {
        for (let k = 0; k <= steps; k++) {
          const ang = -Math.PI*0.5 + k * (Math.PI * 0.55) / steps;
          pts.push([12.5 + Math.cos(ang)*7.5, 7.0 + Math.sin(ang)*7.0]);
        }
      } else {
        for (let k = 0; k <= steps; k++) {
          const ang = 0.08 + k * (Math.PI - 0.16) / steps;
          pts.push([0 + Math.cos(ang)*8.5, 24.5 + Math.sin(ang)*7.8]);
        }
      }
    }
    return pts;
  }

  function ricePat(x, y, z) {
    const g = hsh(Math.floor(x * 0.7), Math.floor(z * 0.7 + y * 0.5));
    if (g > 0.78) return grainHi;
    if (g < 0.22) return grainLo;
    return riceR;
  }
  function noriPat(x, y, z) {
    const fiber = hsh(Math.floor(x * 0.9), Math.floor(z * 1.4 + y * 0.3));
    const weave = ((Math.round(x + y) + Math.round(z) * 2) & 7) === 0;
    return (fiber < 0.28 || weave) ? noriDark : noriR;
  }

  const tri = roundedTri(19, 31, 6);
  const tagMap = new Uint8Array(len);

  // Rotate slightly so both triangular face and plump side thickness read crisply
  rot(Rz(-0.22), [0, 0, 14]);
  // Main plump triangular rice body (multi-slice rounded pillow profile)
  grp(() => {
    prism(1, -10.5, 10.5, tri, riceR, ricePat, 0);
    // Softly bevelled front/back plump cheeks
    const innerTri = tri.map(([u, v]) => [u * 0.88, 12 + (v - 12) * 0.92]);
    prism(1, -12.6, 12.6, innerTri, riceR, ricePat, 0);
  });

  // Crispy roasted dark-green nori wrapper hugging bottom-center across front, back & base
  const noriTri = [];
  for (let k = 0; k <= 6; k++) {
    const t = k / 6;
    noriTri.push([-14.2 + t * 28.4, 15.8 - Math.pow((t - 0.5) * 2, 2) * 1.0]);
  }
  for (let k = 6; k >= 0; k--) {
    const t = k / 6;
    noriTri.push([-13.0 + t * 26.0, 0.2]);
  }
  grp(() => {
    // Wrap lower center slightly thicker than rice so it clearly seats on top of rice
    prism(1, -13.5, 13.5, [
      [-11.8, -0.5], [11.8, -0.5], [13.2, 16.0], [0, 15.2], [-13.2, 16.0]
    ], noriR, noriPat, 1);
  }, true);

  // Generous mound of flaky grilled salmon perched at the peak crest
  const salmonPt = [
    [-6.2, 0.5, 29.8, 4.4, 4.6, 3.8, salmonR],
    [0.0, -0.5, 31.8, 5.2, 4.8, 4.2, salmonHi],
    [5.8, 0.8, 29.2, 4.3, 4.4, 3.6, salmonR],
    [-2.5, 4.5, 29.4, 4.0, 4.2, 3.4, salmonHi],
    [2.8, 4.2, 28.8, 3.8, 4.0, 3.2, salmonChar],
    [0.0, -4.4, 29.5, 4.2, 3.8, 3.3, salmonR],
    [-4.8, -2.5, 28.2, 3.2, 3.4, 2.8, salmonChar],
    [5.2, -2.6, 28.0, 3.3, 3.3, 2.7, salmonHi],
    [-0.4, 2.0, 34.4, 3.4, 3.6, 2.6, salmonHi],
    [2.5, 1.5, 32.8, 2.8, 2.9, 2.4, salmonR]
  ];
  grp(() => {
    for (const [x, y, z, rx, ry, rz, m] of salmonPt) {
      ell(x, y, z, rx, ry, rz, m, (lx, ly, lz) => {
        const fl = Math.sin(lx * 1.1 + lz * 1.3 + ly * 0.6);
        return fl > 0.55 ? salmonHi : fl < -0.6 ? salmonChar : m;
      }, 2);
    }
  }, true);

  // Static raycast bake
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0); tagMap.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const rx = K * p.r * 1.45 + 1, ry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
    const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
        if (M) { nx = M[0]*hnx + M[1]*hny + M[2]*hnz; ny = M[3]*hnx + M[4]*hny + M[5]*hnz; nz = M[6]*hnx + M[7]*hny + M[8]*hnz; }
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && c !== lin[i]) noriPx.push([x, y]);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const steamAnchors = [scr(-9, 1, 33), scr(0, 0, 39), scr(9, 1, 32)];
  const sp1 = scr(-1, 3, 33), sp2 = scr(3, 12, 11);
  end();

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r, c) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.8);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Glossy diagonal sheen sweeping across roasted nori wrapper
    const sw = (f % 24) * 2.5 - 12;
    for (let k = 0; k < noriPx.length; k++) {
      const x = noriPx[k][0], y = noriPx[k][1];
      const d = (x - 24) + (y - 44) * 0.7 - sw;
      if (d >= 0 && d < 2.1) buf[y * size + x] = SHEENB;
      else if (d >= 2.1 && d < 4.0) buf[y * size + x] = SHEENA;
    }

    const t1 = (f - 6 + N) % N;
    if (t1 < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][t1], GOLD);
    const t2 = (f - 28 + N) % N;
    if (t2 < 8) star(sp2[0], sp2[1], [0, 1, 2, 3, 2, 1, 0, 0][t2], GOLD);

    const mist = [];
    drawSteam(mist, steamAnchors[0], 12, f, 0);
    drawSteam(mist, steamAnchors[1], 11, f, 2);
    drawSteam(mist, steamAnchors[2], 12, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salmon_onigiri_iso;
},
function(){
const food_tuna_mayo_onigiri_iso = (() => {
  // ツナマヨおにぎり　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 54, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 20, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 91.7 + b * 241.3) * 19483.23;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const GOLD = hx("#ffe885"), SHEEN1 = hx("#637d90"), SHEEN2 = hx("#b4d0e0");

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const riceR = ramp("#efe8dc", 0.34), riceHi = ramp("#fffef8", 0.2), riceLo = ramp("#cfc6b8", 0.38);
  const noriR = ramp("#24303a", 0.62), noriD = ramp("#161d24", 0.58);
  const mayoR = ramp("#f5ecd4", 0.26), mayoHi = ramp("#fffdf6", 0.18);
  const tunaR = ramp("#d49b7d", 0.4), tunaD = ramp("#b57d62", 0.45);
  const negiR = ramp("#5db34c", 0.45), pepR = ramp("#3b302b", 0.5);

  const tri = [];
  for (let k = 0; k <= 6; k++) {
    const a = Math.PI + k * Math.PI * 0.5 / 6;
    tri.push([-14 + Math.cos(a) * 7.8, 6.8 + Math.sin(a) * 6.8]);
  }
  for (let k = 0; k <= 6; k++) {
    const a = -Math.PI * 0.5 + k * Math.PI * 0.54 / 6;
    tri.push([14 + Math.cos(a) * 7.8, 6.8 + Math.sin(a) * 6.8]);
  }
  for (let k = 0; k <= 6; k++) {
    const a = 0.08 + k * (Math.PI - 0.16) / 6;
    tri.push([Math.cos(a) * 9.0, 23.8 + Math.sin(a) * 7.4]);
  }
  const innerTri = tri.map(([u, v]) => [u * 0.89, 12 + (v - 12) * 0.92]);
  const noriWrapTri = tri.map(([u, v]) => [u * 1.03, 12 + (v - 12) * 1.02]);

  function ricePat(x, y, z) {
    const g = hsh(Math.floor(x * 0.7), Math.floor(z * 0.7 + y * 0.4));
    return g > 0.77 ? riceHi : g < 0.2 ? riceLo : riceR;
  }
  function noriPat(x, y, z) {
    // Wrap snugly up to top shoulders with V-pocket opening for tuna mayo & exposed snowy bottom corners
    if (z > 22.8) return null;
    if (z > 16.5 && Math.abs(x) < 10.8 - (22.8 - z) * 0.52) return null;
    if (z < 6.5 && Math.abs(x) > 15.8 - (6.5 - z) * 0.28) return null;
    if (z > 19.5 && Math.abs(x) > 10.5) return null;
    const g = hsh(Math.floor(x * 0.9), Math.floor(z * 1.4));
    const weave = ((Math.round(x + y) + Math.round(z) * 2) & 7) === 0;
    return (g < 0.25 || weave) ? noriD : noriR;
  }

  let curM = null, curT = null;
  function rot(M, p) {
    curM = M;
    curT = [p[0] - (M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1] - (M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2] - (M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
  }
  function world(x, y, z) {
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  }
  function scr(x, y, z) {
    const w = world(x, y, z);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function polyPlanes(pts) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex;
      out.push(a, 0, b, a * p[0] + b * p[1]);
    }
    return out;
  }
  function bounds(pts, y0, y1) {
    let a = 1e9, c = 1e9, d = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < c) c = p[1]; if (p[1] > f) f = p[1];
    }
    return [[(a + d) / 2, (y0 + y1) / 2, (c + f) / 2], Math.hypot(d - a, y1 - y0, f - c) / 2];
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const M = p.M, t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
    const ox = M[0]*ax + M[3]*ay + M[6]*az, oy = M[1]*ax + M[4]*ay + M[7]*az, oz = M[2]*ax + M[5]*ay + M[8]*az;
    const dx = M[0] + M[3] + M[6], dy = M[1] + M[4] + M[7], dz = M[2] + M[5] + M[8];
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  function bakeState(dy, sq) {
    const prims = [];
    let gid = 0;
    rot(Rz(0.24), [0, 0, 14]);
    const pushPrism = (pts, y0, y1, mat, pat, id, s, tag) => {
      const [c, r] = bounds(pts, y0, y1);
      prims.push({ k: 0, pl: polyPlanes(pts).concat([0,1,0,y1,0,-1,0,-y0]), c, r, bc: world(c[0], c[1], c[2]), M: curM, t: curT, mat, pat, id, s, tag });
    };
    const pushEll = (cx, cy, cz, rx, ry, rz, mat, pat, id, s, tag) => {
      prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), bc: world(cx, cy, cz), M: curM, t: curT, mat, pat, id, s, tag });
    };

    // Main plump rice body
    gid++;
    pushPrism(tri, -10.5, 10.5, riceR, ricePat, gid, false, 0);
    pushPrism(innerTri, -12.6, 12.6, riceR, ricePat, gid, false, 0);

    // Snug rounded-triangle glossy black nori wrapper conforming tightly to rice body
    gid++;
    pushPrism(noriWrapTri, -11.4, 11.4, noriR, noriPat, gid, true, 1);
    pushPrism(tri.map(([u, v]) => [u * 0.93, 12 + (v - 12) * 0.94]), -13.3, 13.3, noriR, noriPat, gid, true, 1);

    // Creamy swirled tuna-mayo dollop perched at peak (animated jiggle!)
    gid++;
    const my = 26.8 + dy;
    const rx = 10.8 + sq * 0.65, ry = 9.2 + sq * 0.45, rz = 6.6 - sq * 0.45;
    const mayoPat = (lx, ly, lz) => {
      if (Math.hypot(lx + 4.8, ly - 5.2, lz - (my + 1.2)) < 3.4) return tunaR;
      if (Math.hypot(lx - 4.2, ly - 5.6, lz - (my + 0.8)) < 3.5) return tunaD;
      if (Math.hypot(lx + 1.5, ly - 7.0, lz - (my + 2.4)) < 2.8) return tunaR;
      if (Math.hypot(lx - 3.6, ly - 2.2, lz - (my + 4.6)) < 3.0) return tunaR;
      if (Math.hypot(lx + 4.0, ly + 1.2, lz - (my + 4.0)) < 2.6) return tunaD;
      if (Math.hypot(lx - 0.2, ly - 2.5, lz - (my + 7.2)) < 1.3) return negiR;
      if (Math.hypot(lx + 2.4, ly - 6.8, lz - (my + 3.6)) < 1.1) return negiR;
      if (Math.hypot(lx + 3.2, ly - 4.8, lz - (my + 2.4)) < 0.9) return pepR;
      if (Math.hypot(lx - 5.0, ly - 2.4, lz - (my + 1.6)) < 0.9) return pepR;
      return lz > my + 3.4 ? mayoHi : mayoR;
    };
    pushEll(0, 0, my, rx, ry, rz, mayoR, mayoPat, gid, true, 2);
    pushEll(-0.8, 0.5, my + 4.2 - sq * 0.3, rx * 0.68, ry * 0.66, rz * 0.68, mayoHi, mayoPat, gid, true, 2);
    pushEll(-0.3, 0.2, my + 7.2 - sq * 0.5, 3.6, 3.2, 2.8, mayoHi, mayoPat, gid, true, 2);

    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    const tbuf = new Uint8Array(len);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
      const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
      const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          if (!r) continue;
          const M = p.M;
          const nx = M[0]*hnx + M[1]*hny + M[2]*hnz, ny = M[3]*hnx + M[4]*hny + M[5]*hnz, nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tbuf[i] = p.tag;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    const noriPts = [];
    for (let y = 2; y < size - 2; y++) {
      for (let x = 2; x < size - 2; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
        }
        buf[i] = c;
        if (tbuf[i] === 1 && c !== lin[i]) noriPts.push(i);
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    return { img: new Uint32Array(buf), noriPts };
  }

  // Pre-bake 3 gentle elastic jiggle states for the tuna-mayo dollop
  const states = [bakeState(-0.6, 0.8), bakeState(0, 0), bakeState(0.9, -0.7)];
  rot(Rz(0.24), [0, 0, 14]);
  const sA = scr(-14, 0, 26), sB = scr(14, 0, 26);
  const sp1 = scr(-3, 5, 34), sp2 = scr(11, 13, 12);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GOLD : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.9);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const wave = Math.sin(f * Math.PI / 12);
    const st = states[wave > 0.5 ? 2 : wave < -0.5 ? 0 : 1];
    buf.set(st.img);

    // Sweeping gloss sheen across dark charcoal nori
    const sw = (f % 24) * 2.6 - 14;
    const np = st.noriPts;
    for (let k = 0; k < np.length; k++) {
      const i = np[k], x = i % size, y = (i / size) | 0;
      const d = (x - 22) * 0.85 + (y - 38) * 0.7 - sw;
      if (d >= 0 && d < 2.0) buf[i] = SHEEN2;
      else if (d >= 2.0 && d < 3.9) buf[i] = SHEEN1;
    }

    const t1 = (f - 10 + N) % N;
    if (t1 < 8) star(sp1[0], sp1[1] - (wave > 0.5 ? 1 : 0), [0, 1, 2, 3, 2, 1, 0, 0][t1]);
    const t2 = (f - 32 + N) % N;
    if (t2 < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][t2]);

    const mist = [];
    drawSteam(mist, sA, 13, f, 0);
    drawSteam(mist, sB, 13, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_tuna_mayo_onigiri_iso;
},
function(){
const food_fried_karaage_iso = (() => {
  // 鶏のから揚げ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 131.7 + b * 297.1) * 32419.7;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const GOLD = hx("#ffea82"), DROP_HI = hx("#d8f6ff"), DROP_RIM = hx("#3f2e3a");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong });
  }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }
  function prism(pts, z0, z1, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let ax = 0, ay = 0;
    for (const p of pts) { ax += p[0]; ay += p[1]; }
    ax /= pts.length; ay /= pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0]-ax, p[1]-ay, (z1-z0)/2));
    prims.push({ k: 0, pl, c: [ax, ay, (z0+z1)/2], r, mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const plateR = ramp("#e4ebf2", 0.36), cobaltR = ramp("#2c4c84", 0.45);
  const fryR = ramp("#cf7d24", 0.56), fryHi = ramp("#f5b842", 0.4), fryDk = ramp("#8f4416", 0.58);
  const cabR = ramp("#66b348", 0.5), cabHi = ramp("#9ee06f", 0.36);
  const lemRind = ramp("#ebaf1e", 0.42), lemPith = ramp("#fff7df", 0.25), lemPulp = ramp("#ffd840", 0.32);

  // Small Japanese glazed ceramic ko-zara dish with cobalt-blue dashed rim
  tube(0, 0, 0, 5.2, 16.5, 21.8, 3.0, 2.2, plateR, (x, y, z, i, nz) => {
    const r = Math.hypot(x, y);
    if (z > 4.6 && r > 19.0) {
      const a = Math.atan2(y, x);
      return (Math.floor((a + Math.PI) * 5) % 2 === 0) ? cobaltR : plateR;
    }
    if (i && nz > 0.7 && r < 15.5) return plateR;
    return plateR;
  });

  // Shredded fresh green cabbage pile tucked at back-left
  grp(() => {
    const cabPat = (x, y, z) => (Math.sin(x * 1.1 - y * 0.9 + z * 0.7) > 0.35 ? cabHi : cabR);
    ell(-9, -6, 6.2, 7.2, 6.5, 4.4, cabR, cabPat);
    ell(-5, -10, 6.8, 6.0, 5.5, 4.0, cabHi, cabPat);
    ell(-11, -1, 5.0, 5.2, 4.8, 3.2, cabR, cabPat);
  });

  // Craggy crispy golden fried karaage piece builder
  function karaage(cx, cy, cz, rx, ry, rz, seed) {
    const pat = (x, y, z) => {
      const crag = Math.sin(x * 0.95 + seed) * Math.cos(y * 0.85 - z * 0.7) + (hsh(x * 1.2 + seed, y * 1.2 + z) - 0.5) * 0.9;
      return crag > 0.48 ? fryHi : crag < -0.45 ? fryDk : fryR;
    };
    grp(() => {
      ell(cx, cy, cz, rx, ry, rz, fryR, pat);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + seed;
        ell(cx + Math.cos(a) * rx * 0.62, cy + Math.sin(a) * ry * 0.62, cz + (i % 2 ? 1.4 : -0.8),
            rx * 0.42, ry * 0.42, rz * 0.48, i % 3 === 0 ? fryHi : fryR, pat);
      }
      ell(cx - 1.2, cy - 0.8, cz + rz * 0.45, rx * 0.48, ry * 0.45, rz * 0.42, fryHi, pat);
    }, true);
  }

  // Three plump piled karaage nuggets
  karaage(-3.5, -2.5, 11.2, 7.2, 6.4, 5.8, 1.1);
  karaage(5.2, -5.0, 10.6, 6.8, 6.2, 5.5, 2.7);
  karaage(-2.2, 7.2, 9.6, 7.4, 6.6, 5.7, 4.3);

  // Fresh yellow lemon wedge perched front-right (3D prism cut slice)
  grp(() => {
    const lx0 = 9.5, ly0 = 9.0, lz0 = 4.6;
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const a = -0.35 + k * (Math.PI + 0.1) / 8;
      pts.push([lx0 + Math.cos(a) * 6.8, ly0 + Math.sin(a) * 5.8]);
    }
    prism(pts, lz0 - 1.6, lz0 + 3.2, lemRind, (x, y, z) => {
      const dx = x - lx0, dy = y - ly0, d = Math.hypot(dx / 6.8, dy / 5.8);
      if (z < lz0 + 2.8) return lemRind;
      if (d > 0.78) return lemRind;
      if (d > 0.65) return lemPith;
      const seg = Math.abs(Math.sin(Math.atan2(dy, dx) * 4));
      return seg < 0.2 ? lemPith : lemPulp;
    });
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const st1 = scr(-10, -4, 17), st2 = scr(1, -6, 18), st3 = scr(6, 5, 16);
  const sp1 = scr(-4, -2, 16), sp2 = scr(-2, 9, 14), sp3 = scr(10, 12, 8);
  const drp = scr(15, 11, 5);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r, c) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? c : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 1.9);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Glistening lemon juice droplet gently swelling and dropping at wedge rim
    const lt = f % 24;
    if (lt < 18) {
      const dy = Math.min(3, Math.floor(lt / 6));
      put(drp[0], drp[1] + dy - 1, DROP_RIM);
      put(drp[0], drp[1] + dy, lt < 12 ? DROP_HI : GOLD);
      if (lt < 10) put(drp[0], drp[1] + dy + 1, WHITE);
    }

    const tA = (f - 4 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA], GOLD);
    const tB = (f - 26 + N) % N;
    if (tB < 8) star(sp2[0], sp2[1], [0, 1, 2, 3, 2, 1, 0, 0][tB], GOLD);
    const tC = (f - 16 + N) % N;
    if (tC < 7) star(sp3[0], sp3[1], [0, 1, 2, 2, 1, 0, 0][tC], DROP_HI);

    const mist = [];
    drawSteam(mist, st1, 15, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 14, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_karaage_iso;
},
function(){
const food_ginger_pork_iso = (() => {
  // 豚の生姜焼き　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.87;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.24), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const SH_GOLD = hx("#ffe49e"), SH_HOT = hx("#fff8dc"), GL_Y = hx("#ffe37d");

  const LX = -0.26, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  const prims = [];
  let gid = 0, nid = 0, strong = false, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  }
  function scr(x, y, z) { const w = world(x, y, z); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function rot(M, p) {
    curM = M;
    curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2]), p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2]), p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])];
  }
  function end() { curM = null; curT = null; }
  function box(cx, cy, cz, a, b, c, mat, pat, tag) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), bc: world(cx, cy, cz), M: curM, t: curT, mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), bc: world(cx, cy, cz), M: curM, t: curT, mat, pat, id: gid || ++nid, s: strong, tag });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const plateR = ramp("#e8eef4", 0.36), rimR = ramp("#cfd9e3", 0.34);
  const sauceR = ramp("#702b14", 0.5), sauceD = ramp("#4a1a0d", 0.55);
  const cabR = ramp("#66b548", 0.48), cabHi = ramp("#a8e878", 0.34);
  const tomR = ramp("#e83d35", 0.46), leafR = ramp("#3b8a36", 0.48);
  const onionR = ramp("#dfb05c", 0.42), onionDk = ramp("#a66e2c", 0.48);
  const porkR = ramp("#b85322", 0.52), porkHi = ramp("#e68c3c", 0.38), porkChar = ramp("#6b2814", 0.55);
  const fatR = ramp("#f5dfc6", 0.28);

  // Classic crisp isometric white diner platter with raised lip walls and ginger-soy glaze pool
  grp(() => {
    box(0, 0, 2.0, 20.5, 16.5, 2.0, plateR, (x, y, z) => {
      if (z > 3.5 && Math.hypot((x - 4) / 12.5, y / 10.5) < 1) {
        return Math.hypot((x - 4) / 7.5, y / 6.2) < 1 ? sauceD : sauceR;
      }
      return plateR;
    });
    // Raised bevelled rim edges
    for (const s of [-1, 1]) {
      box(s * 19.6, 0, 4.6, 1.8, 17.4, 1.0, rimR);
      box(0, s * 15.6, 4.6, 21.4, 1.8, 1.0, rimR);
    }
  });

  // Crisp shredded cabbage mound at back-left
  grp(() => {
    const cabPat = (x, y, z) => Math.sin(x * 1.1 + y * 0.9 + z * 0.8) > 0.32 ? cabHi : cabR;
    ell(-10.5, -5.0, 7.6, 7.8, 7.2, 5.2, cabR, cabPat);
    ell(-12.5, 1.5, 6.2, 5.8, 6.0, 4.0, cabHi, cabPat);
    ell(-5.5, -9.5, 6.8, 6.2, 5.0, 4.2, cabR, cabPat);
  });

  // Glossy red cherry tomato with star green calyx perched front-left
  grp(() => {
    ell(-9.5, 9.2, 7.2, 4.4, 4.4, 4.0, tomR);
    ell(-9.5, 9.2, 11.1, 2.1, 0.7, 0.6, leafR);
    ell(-9.5, 9.2, 11.1, 0.7, 2.1, 0.6, leafR);
    ell(-9.5, 9.2, 11.9, 0.5, 0.5, 1.0, leafR);
  }, true);

  // Caramelized sautéed onion ribbons behind pork
  grp(() => {
    const oPat = (x, y) => Math.sin(x * 0.8 - y * 0.9) > 0.3 ? onionDk : onionR;
    ell(2.0, -7.8, 6.2, 8.2, 3.6, 2.4, onionR, oPat);
    ell(8.5, -5.2, 5.8, 5.8, 3.2, 2.1, onionR, oPat);
  });

  // Three overlapping glazed pork loin slices with ivory fat band & seared border
  function porkSlice(cx, cy, cz, ang, rx, ry, seed) {
    rot(Rz(ang), [cx, cy, cz]);
    grp(() => {
      const pPat = (x, y, z) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (v < -0.52 + Math.sin(u * 3 + seed) * 0.1) return fatR;
        const marb = Math.sin(x * 0.8 + y * 0.6 + seed * 2);
        if (u * u + v * v > 0.72 && u > -0.2) return porkChar;
        return marb > 0.45 ? porkHi : marb < -0.55 ? porkChar : porkR;
      };
      ell(cx, cy, cz, rx, ry, 2.3, porkR, pPat, 1);
    }, true);
    end();
  }
  porkSlice(3.5, -2.5, 7.6, -0.35, 10.2, 5.4, 1);
  porkSlice(8.2, 2.2, 6.9, -0.2, 10.4, 5.4, 2);
  porkSlice(2.8, 7.4, 6.4, -0.1, 10.8, 5.2, 3);

  const tagMap = new Uint8Array(len);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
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
        if (M) { nx = M[0]*hnx + M[1]*hny + M[2]*hnz; ny = M[3]*hnx + M[4]*hny + M[5]*hnz; nz = M[6]*hnx + M[7]*hny + M[8]*hnz; }
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
        col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
  }
  const near = [-1, 1, -size, size];
  const porkPx = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && c !== lin[i]) porkPx.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const st1 = scr(-8, -4, 14), st2 = scr(3, -1, 13), st3 = scr(10, 6, 12);
  const sp1 = scr(4, 3, 10), sp2 = scr(-11, 10, 10);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GL_Y : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Sweeping glossy teriyaki glaze shimmer across pork loin
    const sw = (f % 24) * 2.2 - 10;
    for (let k = 0; k < porkPx.length; k++) {
      const i = porkPx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 32) + (y - 36) * 0.8 - sw;
      if (d >= 0 && d < 1.5) buf[i] = SH_HOT;
      else if (d >= 1.5 && d < 3.1) buf[i] = SH_GOLD;
    }

    const tA = (f - 8 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 14, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_ginger_pork_iso;
},
function(){
const food_pork_miso_soup_iso = (() => {
  // 具だくさん豚汁　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 56, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 18, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const G_DK = hx("#235728"), G_MD = hx("#4ea140"), G_LT = hx("#9ae070"), G_HL = hx("#d8f5c1");
  const OIL_C = hx("#f0cc8b"), OIL_W = hx("#fff7df");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const lacR = ramp("#332238", 0.56), redR = ramp("#cc3830", 0.45), goldR = ramp("#dba03d", 0.35);
  const brothR = ramp("#9e6638", 0.46);
  const daikonR = ramp("#f5ecd8", 0.25), carrotR = ramp("#ed7226", 0.42), gobouR = ramp("#7d5236", 0.5);
  const porkR = ramp("#cf8370", 0.4), fatR = ramp("#f2cbc0", 0.25);

  // Pedestal foot ring of classic Japanese lacquerware soup bowl
  tube(0, 0, 0, 4.2, 10.6, 10.0, 2.0, 0, lacR);
  // Deep curved black lacquerware bowl body with vermilion inner lip & gold stripe
  tube(0, 0, 3.8, 22.0, 12.2, 20.5, 2.2, 18.6, lacR, (x, y, z, i, nz) => {
    if (i) return nz > 0.7 ? brothR : redR;
    if (z > 20.6) return Math.hypot(x, y) > 19.3 ? lacR : redR;
    if (z > 11.4 && z < 13.0) return goldR;
    return lacR;
  });

  // Hearty tonjiru chunks floating & peeking above the warm miso broth
  grp(() => {
    // Daikon quarter-moon slices
    ell(-8.2, -3.2, 19.4, 4.8, 4.2, 1.8, daikonR);
    ell(7.5, 3.6, 19.2, 4.4, 3.8, 1.7, daikonR);
    // Bright orange carrot slices
    ell(-1.0, -7.2, 19.8, 3.8, 3.4, 2.0, carrotR);
    ell(-8.8, 6.2, 19.3, 3.3, 3.0, 1.7, carrotR);
    ell(8.0, -5.2, 19.4, 3.4, 3.1, 1.8, carrotR);
    // Earthy brown burdock (gobou) ribbons
    ell(-3.0, 5.2, 19.1, 4.6, 2.0, 1.4, gobouR);
    ell(3.5, 7.6, 19.0, 4.0, 1.9, 1.3, gobouR);
    // Tender curled pork slices
    ell(1.6, 0.2, 20.2, 5.6, 3.5, 2.2, porkR, (x, y) => y < -0.5 ? fatR : porkR);
    ell(-4.5, 0.8, 19.6, 4.2, 2.8, 1.8, porkR, (x, y) => x < -4.8 ? fatR : porkR);
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const ng = [scr(-5, -5, 21), scr(2, 6, 20), scr(9, -1, 20.5), scr(-11, 2, 20)];
  const og = [scr(-12, -4, 19.5), scr(-1, 10, 19.5), scr(12, 3, 19.5)];
  const st1 = scr(-10, -3, 24), st2 = scr(0, 0, 26), st3 = scr(10, 1, 24);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function negi(x, y) {
    put(x - 1, y, G_LT); put(x, y - 1, G_LT); put(x + 1, y - 1, G_LT);
    put(x + 2, y, G_MD); put(x + 1, y + 1, G_MD); put(x, y + 1, G_MD);
    put(x, y, G_HL); put(x + 1, y, G_DK);
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.42 - f * Math.PI / 12 + seed) * 2.1);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Floating sliced green negi rings gently bobbing
    const b1 = Math.sin(f * Math.PI / 12) > 0.25 ? 1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.25 ? 1 : 0;
    const b3 = Math.sin(f * Math.PI / 12 + 4.2) > 0.25 ? 1 : 0;
    negi(ng[0][0], ng[0][1] + b1);
    negi(ng[1][0], ng[1][1] + b2);
    negi(ng[2][0], ng[2][1] + b3);
    negi(ng[3][0], ng[3][1] + b2);

    // Glistening broth oil droplets pulsing
    const p = f % 24;
    put(og[0][0], og[0][1], p < 12 ? OIL_W : OIL_C);
    put(og[1][0], og[1][1], p >= 8 && p < 20 ? OIL_W : OIL_C);
    put(og[2][0], og[2][1], p >= 14 ? OIL_W : OIL_C);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_pork_miso_soup_iso;
},
function(){
const food_chicken_nanban_iso = (() => {
  // チキン南蛮　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 113.3 + b * 271.7) * 38127.4;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const SH_C = hx("#fff5d4"), GL_Y = hx("#ffe780"), DRIP_E = hx("#54474a");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function prism(pts, z0, z1, mat, pat, tag) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let ax = 0, ay = 0;
    for (const p of pts) { ax += p[0]; ay += p[1]; }
    ax /= pts.length; ay /= pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0]-ax, p[1]-ay, (z1-z0)/2));
    prims.push({ k: 0, pl, c: [ax, ay, (z0+z1)/2], r, mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function ovalSlab(cx, cy, z0, z1, rx, ry, mat, pat, tag) {
    const pts = [];
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    prism(pts, z0, z1, mat, pat, tag);
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const plateR = ramp("#e6edf4", 0.36), sageR = ramp("#4a8272", 0.45);
  const glazePoolR = ramp("#783214", 0.52);
  const leafR = ramp("#5ab046", 0.48), leafHi = ramp("#9ee06f", 0.34);
  const fryR = ramp("#d98226", 0.55), fryHi = ramp("#f7c252", 0.38), fryDk = ramp("#8c3e14", 0.58);
  const tartarR = ramp("#f5efe2", 0.25), eggR = ramp("#f7c431", 0.32), parsR = ramp("#3d8f34", 0.48);

  // Oval ceramic dish with sage-teal rim stripe & sweet-vinegar glaze pool
  grp(() => {
    ovalSlab(0, 0, 0, 3.6, 20.5, 16.5, plateR, (x, y, z) => {
      if (z > 3.2 && Math.hypot(x / 18.5, y / 14.5) > 0.9) return sageR;
      if (z > 3.2 && Math.hypot(x / 13.5, y / 10.2) < 1) return glazePoolR;
      return plateR;
    });
    ovalSlab(0, 0, 3.2, 4.8, 22.8, 18.2, plateR, (x, y, z) => {
      const d = Math.hypot(x / 22.8, y / 18.2);
      if (d > 0.9 && z > 4.2) return sageR;
      if (d < 0.84) return null; // keep recessed interior open visually
      return plateR;
    });
  });
  // Smooth inner rim drop with glaze puddle over base
  ovalSlab(0, 0, 3.4, 3.9, 19.6, 15.2, plateR, (x, y) => Math.hypot(x / 14.5, y / 10.5) < 1 ? glazePoolR : plateR);

  // Ruffled crisp lettuce leaves peeking out around the cutlet
  grp(() => {
    const lfPat = (x, y) => Math.sin(Math.atan2(y, x) * 9) > 0.25 ? leafHi : leafR;
    ell(-13, -4, 6.2, 6.4, 5.2, 2.8, leafR, lfPat);
    ell(-7, -10.5, 6.8, 7.0, 4.8, 3.0, leafHi, lfPat);
    ell(11, -7.5, 6.2, 6.6, 4.8, 2.8, leafR, lfPat);
    ell(13.5, 2, 5.8, 5.6, 4.4, 2.4, leafHi, lfPat);
  });

  // Sliced golden glazed fried chicken cutlet slabs (4 visible rounded pillow slices)
  grp(() => {
    const cPat = (x, y, z) => {
      const cr = Math.sin(x * 0.9 + z * 0.8) * Math.cos(y * 0.85) + (hsh(x, y) - 0.5) * 0.5;
      return cr > 0.42 ? fryHi : cr < -0.45 ? fryDk : fryR;
    };
    ell(-8.4, 1.5, 7.8, 4.4, 8.6, 4.6, fryR, cPat);
    ell(-2.4, 0.8, 8.4, 4.6, 9.2, 5.0, fryR, cPat);
    ell(3.8, 0.2, 8.2, 4.5, 9.0, 4.8, fryR, cPat);
    ell(9.6, -0.5, 7.6, 4.2, 8.2, 4.4, fryR, cPat);
  }, true);

  // Thick draped creamy white tartar sauce with organic dripping lobes, chopped egg & parsley
  const tPat = (x, y, z) => {
    const eggs = [[-5,-2,13.6],[1,-4,14.2],[6,0,13.4],[-2,5,13.0],[4,4,13.0],[-8,3,12.2]];
    for (const e of eggs) if (Math.hypot(x - e[0], y - e[1], z - e[2]) < 1.8) return eggR;
    const ps = [[-3,0,14.1],[3,-1,14.1],[7,2,13.0],[-6,1,13.2],[0,6,12.4],[-1,-5,13.6],[5,-3,13.2]];
    for (const q of ps) if (Math.hypot(x - q[0], y - q[1], z - q[2]) < 1.15) return parsR;
    return tartarR;
  };
  grp(() => {
    ell(0.2, 0.2, 11.4, 11.8, 6.8, 3.6, tartarR, tPat, 1);
    ell(-6.8, 6.2, 9.2, 3.8, 3.4, 3.8, tartarR, tPat, 1);
    ell(-0.8, 7.6, 8.8, 3.4, 3.2, 4.0, tartarR, tPat, 1);
    ell(5.8, 6.8, 9.0, 3.5, 3.0, 3.6, tartarR, tPat, 1);
    ell(10.6, 3.8, 9.2, 2.8, 2.8, 2.8, tartarR, tPat, 1);
  }, true);

  const tagMap = new Uint8Array(len);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        if (!r) continue;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
  }
  const near = [-1, 1, -size, size];
  const tartarPx = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && c !== lin[i] && (c === tartarR[2] || c === tartarR[3] || c === tartarR[4])) tartarPx.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const drp = scr(-0.8, 10.6, 7.6);
  const sp1 = scr(-3, 0, 15.5), sp2 = scr(10, 4, 11);
  const st1 = scr(-10, -2, 16), st2 = scr(0, -1, 18), st3 = scr(9, 1, 16);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GL_Y : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Glossy tartar sauce sheen sweep
    const sw = (f % 24) * 2.2 - 12;
    for (let k = 0; k < tartarPx.length; k++) {
      const i = tartarPx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 28) + (y - 34) * 0.6 - sw;
      if (d >= 0 && d < 1.8) buf[i] = WHITE;
      else if (d >= 1.8 && d < 3.2) buf[i] = SH_C;
    }

    // Creamy drip bead gently pulsing down the front lobe
    const dy = Math.sin(f * Math.PI / 24) > 0.2 ? 1 : 0;
    put(drp[0], drp[1] + dy - 1, DRIP_E);
    put(drp[0], drp[1] + dy, WHITE);

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_chicken_nanban_iso;
},
function(){
const food_mackerel_miso_iso = (() => {
  // サバの味噌煮　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 49, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3");
  const SH_A = hx("#f7be60"), SH_W = hx("#fff7db");
  const NEGI_W = hx("#f5faf5"), NEGI_E = hx("#dae8da"), GING_A = hx("#f0d46a"), GING_B = hx("#fae88e");

  const LX = -0.25, LY = 0.52, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function box(cx, cy, cz, a, b, c, mat, pat, tag) {
    const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
    prims.push({ k: 0, pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function prism(pts, z0, z1, mat, pat, tag) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    let ax = 0, ay = 0;
    for (const p of pts) { ax += p[0]; ay += p[1]; }
    ax /= pts.length; ay /= pts.length;
    let r = 0;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0]-ax, p[1]-ay, (z1-z0)/2));
    prims.push({ k: 0, pl, c: [ax, ay, (z0+z1)/2], r, mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong, tag });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const dishR = ramp("#3b5470", 0.52), dishInR = ramp("#dbe4ec", 0.3);
  const misoR = ramp("#8f3f1b", 0.52), misoDk = ramp("#5c2410", 0.55), misoHi = ramp("#cf7430", 0.38);
  const skinR = ramp("#718ea8", 0.48), skinDk = ramp("#32485e", 0.55);
  const fleshR = ramp("#e0b084", 0.38);

  // Deep slate-indigo rectangular stoneware Japanese plate with glossy miso sauce pool
  grp(() => {
    box(0, 0, 2.2, 20.5, 14.5, 2.2, dishR, (x, y, z) => {
      if (z > 4.0) {
        if (Math.hypot(x / 18.0, y / 12.2) < 1) return Math.hypot(x / 13.0, y / 8.8) < 1 ? misoDk : misoR;
        return dishInR;
      }
      return dishR;
    }, 1);
    for (const s of [-1, 1]) {
      box(s * 19.8, 0, 5.2, 1.8, 15.2, 1.2, dishR);
      box(0, s * 13.8, 5.2, 21.4, 1.8, 1.2, dishR);
    }
  });

  // Thick flaky mackerel fillet (saba) with silvery striped skin + X-shaped miso score cuts + glaze drips
  const fishPat = (x, y, z, nz) => {
    // Miso sauce drips trickling down front-facing flaky flesh side
    if (nz < 0.45 && y > 3.5) {
      for (const dx of [-10, -3.5, 3, 9.5]) {
        if (Math.abs(x - dx) < 1.1 && z > 6.2 + Math.sin(dx) * 1.4) return z < 7.8 ? misoHi : misoR;
      }
      return fleshR;
    }
    if (nz > 0.35 || z > 9.6) {
      // Classic X-score cut glistening with dark caramel miso
      if (Math.abs(Math.abs(x) - Math.abs(y) * 1.35) < 1.0 && Math.abs(x) < 7.2 && Math.abs(y) < 5.6) return misoDk;
      // Wavy diagonal mackerel dorsal tiger stripes
      const stripe = Math.sin((x + y * 1.1) * 0.72 + Math.sin(y * 0.65) * 1.1);
      return stripe > 0.22 ? skinDk : skinR;
    }
    return fleshR;
  };
  grp(() => {
    // Flaky angled fillet body + softly rounded dorsal crown
    prism([
      [-15.5, -5.0], [15.5, -4.6], [16.8, 4.4], [12.0, 7.6], [-12.2, 7.8], [-16.8, 4.0]
    ], 4.4, 10.6, fleshR, (x, y, z) => fishPat(x, y, z, z > 10.2 ? 1 : 0.2), 2);
    ell(0, 0, 10.2, 16.0, 7.2, 3.8, skinR, (x, y, z) => fishPat(x, y, z, 0.9), 2);
  }, true);

  const tagMap = new Uint8Array(len);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
  }
  const near = [-1, 1, -size, size];
  const poolPx = [], skinPx = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && (c === misoR[2] || c === misoR[3] || c === misoDk[2])) poolPx.push(i);
      if (tagMap[i] === 2 && (c === skinR[3] || c === skinR[4])) skinPx.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  // Draw fine curled shiraga-negi & needle ginger directly on top of static fish crown
  function seg(target, a, b, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0]-a[0]), Math.abs(b[1]-a[1]))));
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b[0]-a[0])*k/n), y = Math.round(a[1] + (b[1]-a[1])*k/n);
      if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) target[y * size + x] = c;
    }
  }
  const garn = [
    [scr(-4,-2,15), scr(5,1,14), NEGI_W], [scr(-2,-3,16), scr(6,-1,15), NEGI_E],
    [scr(3,-2,16), scr(-5,2,14), NEGI_W], [scr(0,3,15), scr(7,-2,14), GING_B],
    [scr(-6,1,14), scr(4,2,15), GING_A], [scr(-3,-1,14), scr(5,3,14), GING_B]
  ];
  for (const [a, b, c] of garn) seg(sbuf, a, b, c);

  const st1 = scr(-11, -1, 15), st2 = scr(0, -1, 18), st3 = scr(11, 0, 15);
  const sp1 = scr(-8, 3, 13), sp2 = scr(9, 10, 5);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? SH_A : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Rich caramel sheen sweep over miso pool and glossy fish dorsal skin
    const sw = (f % 24) * 2.5 - 12;
    for (let k = 0; k < poolPx.length; k++) {
      const i = poolPx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 24) + (y - 46) * 0.6 - sw;
      if (d >= 0 && d < 1.8) buf[i] = SH_W;
      else if (d >= 1.8 && d < 3.4) buf[i] = SH_A;
    }
    for (let k = 0; k < skinPx.length; k++) {
      const i = skinPx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 26) + (y - 34) * 0.6 - sw;
      if (d >= 0 && d < 1.5) buf[i] = SH_W;
    }

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + N) % N;
    if (tB < 8) star(sp2[0], sp2[1], [0, 1, 2, 3, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_mackerel_miso_iso;
},
function(){
const food_fried_horse_mackerel_iso = (() => {
  // アジフライ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 39, OY = 50, K = 1.06;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 137.5 + b * 289.1) * 41231.9;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), GOLD = hx("#ffe87d");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong });
  }
  function prism(ax, u0, u1, pts, mat, pat) {
    const pl = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d);
      else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0,0,1,u1, 0,0,-1,-u0);
    else pl.push(0,1,0,u1, 0,-1,0,-u0);
    let sx = 0, sy = 0, r = 0;
    for (const p of pts) { sx += p[0]; sy += p[1]; }
    sx /= pts.length; sy /= pts.length;
    for (const p of pts) r = Math.max(r, Math.hypot(p[0]-sx, p[1]-sy, (u1-u0)/2));
    const c = ax === 0 ? [sx, sy, (u0+u1)/2] : [sx, (u0+u1)/2, sy];
    prims.push({ k: 0, pl, c, r, mat, pat, id: gid || ++nid, s: strong });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx + P[i+1]*dy + P[i+2]*dz, num = P[i+3] - (P[i]*ox + P[i+1]*oy + P[i+2]*oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const plateR = ramp("#e6edf4", 0.36);
  const cabR = ramp("#5fa845", 0.5), cabHi = ramp("#a6e672", 0.34);
  const pankoR = ramp("#da8b2c", 0.52), pankoHi = ramp("#ffd46a", 0.35), pankoDk = ramp("#94491a", 0.56);
  const tailR = ramp("#7d492e", 0.52), tailHi = ramp("#b3734d", 0.42);
  const ramekinR = ramp("#917d8e", 0.48), sauceR = ramp("#4a1e17", 0.58);

  // Round white rimmed diner plate
  tube(0, 0, 0, 4.6, 16.8, 21.6, 2.8, 2.2, plateR);

  // Shredded fresh green cabbage mound back-left
  grp(() => {
    const cabPat = (x, y, z) => Math.sin(x * 1.1 + y * 0.9 + z * 0.8) > 0.3 ? cabHi : cabR;
    ell(-10.0, -5.5, 6.4, 7.2, 6.2, 4.4, cabR, cabPat);
    ell(-5.5, -10.5, 6.2, 6.4, 5.2, 4.0, cabHi, cabPat);
    ell(-12.0, 0.8, 5.2, 4.8, 4.8, 3.2, cabR, cabPat);
  });

  // Little round ceramic sauce dish perched front-right with dark glossy tonkatsu sauce
  tube(9.2, 9.2, 2.2, 7.2, 5.2, 6.4, 1.3, 5.8, ramekinR, (x, y, z, i, nz) => {
    if (i && nz > 0.7) return sauceR;
    return ramekinR;
  });

  // Proud butterflied heart-shaped crispy ajifry body (twin plump breaded lobes + seam crease)
  const pPat = (x, y, z) => {
    const fl = (hsh(Math.floor(x * 1.3), Math.floor(y * 1.3 + z * 1.2)) - 0.5) * 0.9;
    const rg = Math.sin(x * 0.9 - y * 0.6) * 0.35;
    if (Math.abs(y - 1.2) < 0.75 && x < 2) return pankoDk;
    return (fl + rg) > 0.25 ? pankoHi : (fl + rg) < -0.35 ? pankoDk : pankoR;
  };
  grp(() => {
    ell(-5.2, -1.8, 8.2, 11.4, 6.2, 5.0, pankoR, pPat);
    ell(-4.0, 5.0, 8.0, 11.0, 6.0, 4.8, pankoR, pPat);
    ell(3.5, 1.4, 7.4, 6.8, 5.6, 4.4, pankoR, pPat);
    // Crispy protruding panko ridges along top
    ell(-6.8, -2.0, 12.2, 3.8, 2.3, 1.8, pankoHi, pPat);
    ell(-2.8, 5.2, 12.0, 4.0, 2.3, 1.8, pankoHi, pPat);
  }, true);

  // Proud fanned crispy horse mackerel tailfin angling boldly up-right with fin rays
  grp(() => {
    const tPat = (x, y, z) => Math.sin((z - y * 0.5) * 1.8 - x * 0.6) > 0.25 ? tailHi : tailR;
    prism(1, -1.6, 0.8, [[5.5, 7.6], [10.0, 6.0], [20.5, 14.5], [17.0, 21.0]], tailR, tPat);
    prism(1, 1.2, 3.6, [[5.8, 7.0], [10.2, 5.2], [21.0, 9.8], [19.8, 16.5]], tailR, tPat);
  }, true);

  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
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
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const sp1 = scr(-7, -2, 13.5), sp2 = scr(-2, 5, 13.0), sp3 = scr(9, 10, 7.6);
  const st1 = scr(-10, -2, 14), st2 = scr(-1, -1, 15), st3 = scr(7, 2, 13);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GOLD : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.45 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    const tA = (f - 4 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 24 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);
    const tC = (f - 36 + N) % N;
    if (tC < 6) star(sp3[0], sp3[1], [0, 1, 2, 1, 0, 0][tC]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 14, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_fried_horse_mackerel_iso;
},
function(){
const food_peperoncino_iso = (() => {
  // ペペロンチーノ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), GOLD = hx("#fff3ab");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, tag) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function coil(rBase, zBase, turns, rTube, mat) {
    const steps = turns * 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * Math.PI * 2 * turns;
      const rad = rBase * (1 - t * 0.68);
      const z = zBase + t * 8.2 + Math.sin(a * 3) * 0.5;
      ell(Math.cos(a) * rad, Math.sin(a) * rad, z, rTube, rTube, rTube * 0.9, mat, null, 1);
    }
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const bowlR = ramp("#e6edf5", 0.36), oilR = ramp("#cfa034", 0.42);
  const pastaR = ramp("#e8b842", 0.46), pastaHi = ramp("#f7d870", 0.36);
  const garlicR = ramp("#e5ba63", 0.42), garlicEdge = ramp("#9c5824", 0.5);
  const chiliR = ramp("#e0382e", 0.46), seedR = ramp("#ffe08c", 0.25);
  const parsR = ramp("#4ea83f", 0.48);

  // Wide shallow rimmed porcelain pasta bowl with glistening olive oil well
  tube(0, 0, 0, 7.6, 14.5, 22.8, 4.2, 4.6, bowlR, (x, y, z, i, nz) => {
    if (i && nz > 0.7 && Math.hypot(x, y) < 16.0) return oilR;
    return bowlR;
  });

  // Twirled golden spaghetti 3D helical nest mound
  grp(() => {
    ell(0, 0, 6.2, 14.0, 14.0, 3.6, pastaR, null, 1);
    coil(13.0, 6.2, 4, 2.1, pastaR);
    coil(11.4, 7.8, 3, 1.9, pastaHi);
  }, true);

  // Toasted golden sliced garlic chips
  grp(() => {
    const gPat = (x, y, z, cx, cy) => Math.hypot(x - cx, y - cy) > 2.6 ? garlicEdge : garlicR;
    ell(-6.8, 2.6, 13.6, 3.9, 3.2, 1.2, garlicR, (x, y, z) => gPat(x, y, z, -6.8, 2.6));
    ell(6.0, -3.2, 13.4, 3.8, 3.0, 1.2, garlicR, (x, y, z) => gPat(x, y, z, 6.0, -3.2));
    ell(0.2, -5.8, 15.2, 3.4, 2.7, 1.1, garlicR, (x, y, z) => gPat(x, y, z, 0.2, -5.8));
  }, true);

  // Vivid red sliced chili pepper rings with tiny pale seeds
  grp(() => {
    const cList = [[-2.0, 5.8, 14.8], [5.8, 3.5, 13.8], [-4.8, -3.8, 14.2]];
    for (const [cx, cy, cz] of cList) {
      ell(cx, cy, cz, 3.1, 2.8, 1.3, chiliR, (x, y) => Math.hypot(x - cx, y - cy) < 1.0 ? seedR : chiliR);
    }
  }, true);

  // Fresh chopped green parsley flecks sprinkled boldly over pasta
  grp(() => {
    for (const [x, y, z] of [[-1, 0, 16.5], [3.5, 0.5, 15.6], [-5.2, 5.2, 13.0], [7.2, -0.5, 12.6], [-1.8, -6.8, 13.2], [2.2, 7.0, 12.6], [-7.6, -1.6, 13.0], [1.2, 2.8, 15.8]]) {
      ell(x, y, z, 1.8, 1.6, 0.9, parsR);
    }
  });

  const tagMap = new Uint8Array(len);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
  }
  const near = [-1, 1, -size, size];
  const oilPx = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && (c === pastaR[3] || c === pastaR[4] || c === pastaHi[3] || c === pastaHi[4])) oilPx.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const sp1 = scr(-5, 1, 15), sp2 = scr(6, -2, 13);
  const st1 = scr(-10, -2, 17), st2 = scr(0, 0, 19), st3 = scr(10, 0, 16);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? GOLD : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Glistening olive oil shimmer gliding along the pasta coils
    const sw = (f % 24) * 2.2 - 12;
    for (let k = 0; k < oilPx.length; k++) {
      const i = oilPx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 24) + (y - 34) * 0.7 - sw;
      if (d >= 0 && d < 1.5) buf[i] = WHITE;
      else if (d >= 1.5 && d < 2.8) buf[i] = GOLD;
    }

    const tA = (f - 6 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + N) % N;
    if (tB < 8) star(sp2[0], sp2[1], [0, 1, 2, 3, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 16, f, 0);
    drawSteam(mist, st2, 17, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_peperoncino_iso;
},
function(){
const food_bolognese_pasta_iso = (() => {
  // ボロネーゼ　12fps・48コマ
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), sbuf = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 50, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 18, 46], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  function hsh(a, b) {
    const s = Math.sin(a * 89.3 + b * 211.7) * 29317.1;
    return s - Math.floor(s);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f6f8ff"), MISTL = hx("#968db3"), WARM = hx("#ffccb3");
  const B0 = hx("#102916"), B1 = hx("#2d7536"), B2 = hx("#56b04d"), B3 = hx("#9ee07e");

  const LX = -0.25, LY = 0.5, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }

  const prims = [];
  let gid = 0, nid = 0, strong = false;
  function scr(x, y, z) { return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z]; }
  function grp(fn, ln) { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; }
  function tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat, tag) {
    prims.push({ k: 3, c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1),(z1-z0)/2), mat, pat, id: gid || ++nid, s: strong, tag });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat, tag) {
    prims.push({ k: 2, c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, id: gid || ++nid, s: strong, tag });
  }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s; hin = false;
    if (p.k === 3) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx*dx + dy*dy - kk*kk*dz*dz, B = ux*dx + uy*dy - kk*dz*w0, C = ux*ux + uy*uy - w0*w0;
      const D = B*B - A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = 1;
        const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3]-q[2]) - q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
          const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]), l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const bowlR = ramp("#ebe3d5", 0.36), stripeR = ramp("#b56a38", 0.45);
  const pastaR = ramp("#e8b84e", 0.45);
  const sauceR = ramp("#a33524", 0.56), sauceDk = ramp("#5e1a18", 0.55), cheeseR = ramp("#fff4d1", 0.2);

  // Cream-ivory rimmed pasta plate with terracotta accent stripe
  tube(0, 0, 0, 7.6, 14.5, 22.8, 4.2, 4.6, bowlR, (x, y, z, i, nz) => {
    if (z > 6.8 && Math.hypot(x, y) > 19.8 && Math.hypot(x, y) < 21.6) return stripeR;
    return bowlR;
  });

  // Golden twirled spaghetti bed framing the meat sauce mound
  grp(() => {
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const a = i * Math.PI * 2 * 2 / steps;
      const rad = 14.2 - (i / steps) * 4.5;
      const z = 6.2 + Math.sin(a * 3) * 0.6 + (i / steps) * 2.2;
      ell(Math.cos(a) * rad, Math.sin(a) * rad, z, 2.5, 2.5, 2.0, pastaR);
    }
  }, true);

  // Chunky rich red-brown Bolognese meat sauce dome dusted with parmesan flecks
  const sPat = (x, y, z) => {
    const ch = Math.hypot((Math.abs(x * 1.3) % 3) - 1.5, (Math.abs(y * 1.3) % 3) - 1.5);
    const n = hsh(Math.floor(x * 1.1), Math.floor(y * 1.1 + z * 0.8));
    if (n > 0.87 && z > 10.2) return cheeseR;
    if (n < 0.24 || ch < 0.6) return sauceDk;
    return sauceR;
  };
  grp(() => {
    ell(0, 0, 10.2, 10.6, 10.2, 5.2, sauceR, sPat, 1);
    ell(-6.2, 5.8, 8.8, 3.6, 3.2, 2.6, sauceR, sPat, 1);
    ell(5.6, 6.2, 8.6, 3.4, 3.0, 2.4, sauceDk, sPat, 1);
    ell(6.2, -4.8, 9.0, 3.2, 2.8, 2.2, sauceR, sPat, 1);
  }, true);

  const tagMap = new Uint8Array(len);
  col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); sbuf.fill(0);
  for (const p of prims) {
    const bx = OX + K * (p.c[0] - p.c[1]), by = OY + K * ((p.c[0] + p.c[1]) * 0.5 - p.c[2]);
    const brx = K * p.r * 1.45 + 1, bry = K * p.r * 1.25 + 1;
    const xa = Math.max(2, Math.floor(bx - brx)), xb = Math.min(size - 3, Math.ceil(bx + brx));
    const ya = Math.max(2, Math.floor(by - bry)), yb = Math.min(size - 3, Math.ceil(by + bry));
    const far = p.c[0] + p.c[1] + p.c[2] + p.r * 1.75;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const i = y * size + x;
        if (dep[i] >= far || !hit(p, X0, Y0)) continue;
        const dv = X0 + Y0 + 3 * hs;
        if (dv <= dep[i]) continue;
        const r = p.pat ? p.pat(hlx, hly, hlz, hin, hnz) : p.mat;
        dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0; tagMap[i] = p.tag || 0;
        col[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        lin[i] = r[0];
      }
    }
  }
  const near = [-1, 1, -size, size];
  const saucePx = [];
  for (let y = 2; y < size - 2; y++) {
    for (let x = 2; x < size - 2; x++) {
      const i = y * size + x;
      if (!col[i]) continue;
      let c = col[i];
      for (let k = 0; k < 4; k++) {
        const j = i + near[k];
        if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.5 : 5)) { c = lin[j]; break; }
      }
      sbuf[i] = c;
      if (tagMap[i] === 1 && (c === sauceR[3] || c === sauceR[4])) saucePx.push(i);
    }
  }
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const i = y * size + x;
      if (col[i]) continue;
      if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) sbuf[i] = OUT;
    }
  }

  const bsAnchor = scr(0, 0, 16.5);
  const sp1 = scr(-4, 2, 14), sp2 = scr(6, 5, 11);
  const st1 = scr(-10, -2, 17), st2 = scr(0, 0, 20), st3 = scr(10, 0, 16);

  function put(x, y, c) { if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2) buf[y * size + x] = c; }
  function drawBasil(cx, cy, sw) {
    const tmp = [];
    const addLeaf = (ox, oy, rx, ry, ang) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let dy = -5; dy <= 5; dy++) for (let dx = -6; dx <= 6; dx++) {
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v > 1) continue;
        const col = Math.abs(v) < 0.22 && Math.abs(u) < 0.65 ? B3 : (u + v < 0 ? B2 : B1);
        tmp.push([cx + ox + sw + dx, cy + oy + dy, col]);
      }
    };
    addLeaf(-4, -1, 4.4, 2.3, -0.42);
    addLeaf(4, -1, 4.2, 2.3, 0.38);
    tmp.push([cx, cy + 1, B0], [cx, cy, B1]);
    for (const [x, y] of tmp) {
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 2 && ny >= 2 && nx < size - 2 && ny < size - 2) buf[ny * size + nx] = B0;
      }
    }
    for (const [x, y, c] of tmp) put(x, y, c);
  }
  function star(x, y, r) {
    if (r < 0) return;
    put(x, y, WHITE);
    for (let k = 1; k <= r; k++) {
      const q = k === r ? WARM : WHITE;
      put(x - k, y, q); put(x + k, y, q); put(x, y - k, q); put(x, y + k, q);
    }
  }
  function drawSteam(list, a, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 8) continue;
      const x = Math.round(a[0] + Math.sin(k * 0.44 - f * Math.PI / 12 + seed) * 2.0);
      const y = a[1] - k;
      if (y < 4) continue;
      list.push([x, y]);
      if (k < h - 3 && (k & 1) === 0) list.push([x + 1, y]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(sbuf);

    // Warm sauce gleam shimmer
    const sw = (f % 24) * 2.0 - 9;
    for (let k = 0; k < saucePx.length; k++) {
      const i = saucePx[k], x = i % size, y = (i / size) | 0;
      const d = (x - 28) + (y - 32) * 0.5 - sw;
      if (d >= 0 && d < 1.6) buf[i] = WARM;
    }

    // Fresh basil leaf pair swaying gently in the steam
    const sway = Math.round(Math.sin(f * Math.PI / 24) * 0.9);
    drawBasil(bsAnchor[0], bsAnchor[1], sway);

    const tA = (f - 10 + N) % N;
    if (tA < 8) star(sp1[0], sp1[1], [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 32 + N) % N;
    if (tB < 7) star(sp2[0], sp2[1], [0, 1, 2, 2, 1, 0, 0][tB]);

    const mist = [];
    drawSteam(mist, st1, 15, f, 0);
    drawSteam(mist, st2, 16, f, 2);
    drawSteam(mist, st3, 15, f, 1);
    for (const m of mist) {
      for (const d of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 2 && y >= 2 && x < size - 2 && y < size - 2 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_bolognese_pasta_iso;
}
]);
