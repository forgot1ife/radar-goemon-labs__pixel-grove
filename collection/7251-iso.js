window.pixelBatch("7251-iso",[
function(){
const sumo_kesho_mawashi_iso = (() => {
  // 金刺繍の華やかな化粧まわし　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [36, 16, 54], L = [255, 246, 212];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,-s,0, s,c,0, 0,0,1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.9));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const navy = ramp("#243b85", 0.54);
  const navyDark = ramp("#19275e", 0.5);
  const gold = ramp("#dfa126", 0.44);
  const goldBright = ramp("#ffe270", 0.3);
  const crimson = ramp("#c42538", 0.48);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const gleam = ((t / N) * 44) - 22;

    // 1. Thick curved 3D ceremonial silk waist belt loop wrapping behind the apron!
    const beltPts = [];
    for (let i = 0; i <= 11; i++) {
      const ang = -Math.PI * 0.82 + (i / 11) * Math.PI * 1.64;
      beltPts.push([Math.sin(ang) * 13.0, Math.cos(ang) * 9.6, 22.8]);
    }
    S.chain(beltPts, 2.4, 2.4, (k) => (Math.floor(k * 12) % 2 === 0 ? navy : navyDark));
    // Braided gold waist rope resting over the front of the belt
    const ropePts = [];
    for (let i = 0; i <= 8; i++) {
      const ang = -Math.PI * 0.48 + (i / 8) * Math.PI * 0.96;
      ropePts.push([Math.sin(ang) * 13.8, Math.cos(ang) * 10.6, 23.0 + Math.sin(ang * 8) * 0.35]);
    }
    S.chain(ropePts, 1.35, 1.35, gold);

    // Subtle crimson & gold knot medallions flanking the waist apron
    S.ell(-12.6, 4.2, 23.0, 2.1, 1.9, 2.6, crimson);
    S.ell(12.6, 4.2, 23.0, 2.1, 1.9, 2.6, crimson);

    // 2. Curved 3D heavy embroidered front apron (arched around a cylindrical radius!)
    const segs = 8;
    const apronMat = (u, z) => {
      // Bold gold outer border trim
      if (Math.abs(u) > 10.6 || z < 2.2 || z > 20.6) {
        return Math.abs(u - gleam) < 2.6 ? goldBright : gold;
      }
      // Solid heroic golden rising sun + clean upper radiating sun rays
      const dz = z - 12.2;
      const dist = Math.hypot(u, dz);
      if (dist < 4.3) {
        return Math.abs(u - gleam) < 2.4 ? flat("#fff8b8") : goldBright;
      }
      if (dz > 0.0 && dist < 9.8) {
        const ang = Math.atan2(dz, u);
        const ray = Math.floor((ang / Math.PI) * 7);
        if ((ray & 1) === 0 && dist > 5.4) return gold;
      }
      // Two clean bold sweeping golden ocean waves along lower apron
      const w1 = 6.2 + Math.sin(u * 0.42) * 1.4;
      const w2 = 3.9 + Math.cos(u * 0.42) * 1.1;
      if ((z > w1 - 1.0 && z < w1 + 0.9) || (z > w2 - 0.85 && z < w2 + 0.75)) {
        return Math.abs(u - gleam) < 2.4 ? goldBright : gold;
      }
      return navy;
    };

    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const q = (i + 0.5) / segs - 0.5;
        const u = q * 24.4;
        const ang = q * 0.9;
        const px = Math.sin(ang) * 14.8;
        const py = Math.cos(ang) * 11.8 - 0.4;
        S.rot(mul(Rz(-ang * 0.75), Rx(-0.12)), [px, py, 11.4]);
        S.box(px, py, 11.4, 2.3, 1.8, 10.2, navy, (lx, ly, lz) => apronMat(u + (lx - px) * 0.75, lz));
        S.end();
      }
    }, true);

    // 3. Row of 6 crisp distinct swaying 3D golden fringe tassels!
    for (let i = 0; i < 6; i++) {
      const q = i / 5 - 0.5;
      const u = q * 22.8;
      const ang = q * 0.9;
      const bx = Math.sin(ang) * 14.8;
      const by = Math.cos(ang) * 11.8;
      const sway = Math.sin(a * 2 - q * 2.8) * 2.0;
      const swayY = Math.cos(a * 2 - q * 2.2) * 0.6;
      S.chain([
        [bx, by, 1.2],
        [bx + sway * 0.5, by + swayY * 0.5, -5.2],
        [bx + sway, by + swayY, -11.2]
      ], 0.95, 0.78, () => (Math.abs(u - gleam) < 3.5 ? goldBright : gold));
    }

    // Traveling golden sparkles on the embroidery & swinging fringe tips
    if (t % 16 < 6) S.spark([gleam * 0.65, 14.5, 14.2], [0, 1, 2, 2, 1, 0][t % 16], hx("#fff29e"));
    if ((t + 8) % 24 < 6) S.spark([-7.5, 13.5, -5.5], [0, 1, 2, 1, 1, 0][(t + 8) % 24], hx("#ffe86b"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 41; OY = 43; K = 1.07;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return sumo_kesho_mawashi_iso;
},
function(){
const bent_plywood_sheet_iso = (() => {
  // 美しく曲がる積層合板の波板　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 41, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.45 : dk, D = [52, 24, 44], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }

  let prims = [], curM = null, curT = null, nid = 0, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = false;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
      if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
      else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
      else if (num < 0) return false;
      if (hi < lo) return false;
    }
    if (bi < 0) return false;
    hs = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    hlx = ox+hs*dx; hly = oy+hs*dy; hlz = oz+hs*dz;
    return true;
  }

  const face = ramp("#e8c38c", 0.44);
  const grain = ramp("#cfa168", 0.44);
  const sheen = ramp("#fff7df", 0.16);
  // 7 crisp laminated birch veneer plies alternating light pale maple & dark walnut glue lines!
  const plies = [
    ramp("#f5dfb4", 0.35),
    ramp("#854e29", 0.48),
    ramp("#edd09e", 0.35),
    ramp("#6e3d20", 0.50),
    ramp("#f0d7aa", 0.35),
    ramp("#91572f", 0.48),
    ramp("#fae6be", 0.32)
  ];

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const amp = 8.4 + Math.sin(a) * 1.65;
    const tilt = Math.sin(a - 0.5) * 1.0;
    const sheenU = ((t / N) * 1.45) - 0.22;

    const halfT = 4.2; // crisp thick laminated edge showing 7 distinct veneer plies!
    const halfW = 10.6; // generous isometric sheet width
    const segs = 11;

    function waveZ(u) {
      return Math.cos(u * Math.PI * 1.55 - 0.2) * amp * 0.45 + Math.sin(u * Math.PI * 2.0) * amp * 0.65 - (u - 0.5) * tilt;
    }

    // Build seamless continuous curved S-wave plywood sheet using tangent-aligned 3D boxes in one group
    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const u = (i + 0.5) / segs;
        const wx = -20.5 + u * 41.0;
        const wz = waveZ(u);
        const dz = waveZ(u + 0.015) - waveZ(u - 0.015);
        const dx = 41.0 * 0.03;
        const ang = -Math.atan2(dz, dx);
        const isEnd = (i === 0 || i === segs - 1);
        S.rot(Ry(ang), [wx, 0, wz]);
        S.box(wx, 0, wz, 2.55, halfW, halfT, face, (lx, ly, lz, inp, lnz) => {
          // Front/back cut cross-section edge (+y / -y) or left/right ends display 7 crisp wood plies!
          if (Math.abs(ly) > halfW - 0.15 || (isEnd && Math.abs(lx - wx) > 2.05)) {
            const pNorm = (lz - wz + halfT) / (halfT * 2);
            const pIdx = Math.max(0, Math.min(6, Math.floor(pNorm * 7)));
            return plies[pIdx];
          }
          // Silky upper/lower birch face grain + gliding specular sheen highlight
          const su = u + (lx - wx) / 41.0 + ly * 0.008;
          if (Math.abs(su - sheenU) < 0.075 && lnz > 0.3) return sheen;
          const gWave = Math.sin(ly * 1.15 + Math.sin(su * 6.0) * 1.4);
          return gWave > 0.72 ? grain : face;
        });
        S.end();
      }
    });
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0;
    OX = 40; OY = 41; K = 0.90;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat(hlx, hly, hlz, false, hnz);
          dep[i] = dv; oid[i] = p.id; hard[i] = 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return bent_plywood_sheet_iso;
},
function(){
const rotifer_wheel_microbe_iso = (() => {
  // 頭頂の輪が回るワムシ微生物　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  let OX = 40, OY = 41, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.48 : dk, D = [28, 36, 62], L = [240, 252, 255];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728");

  let inner = [], outer = [], parts = [], nid = 0, gid = 0;
  function add(list, k, o) {
    o.k = k; o.id = gid || ++nid; o.bc = o.c;
    list.push(o);
  }
  const S = {
    grp(list, fn) { const g = gid; gid = g || ++nid; fn(); gid = g; },
    ell(list, cx, cy, cz, rx, ry, rz, mat, pat) { add(list, 2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(list, p, r, mat) { S.ell(list, p[0], p[1], p[2], r, r, r, mat); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0;
  function hit(p, X0, Y0) {
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (X0 - c[0]) / rx, y = (Y0 - c[1]) / ry, z = -c[2] / rz;
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs * ex) / rx, ny = (y + hs * ey) / ry, nz = (z + hs * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx / l; hny = ny / l; hnz = nz / l;
    return true;
  }

  function blendRGB(dst, src, alpha) {
    const dr = dst & 255, dg = (dst >> 8) & 255, db = (dst >> 16) & 255;
    const sr = src & 255, sg = (src >> 8) & 255, sb = (src >> 16) & 255;
    const nr = Math.round(dr + (sr - dr) * alpha);
    const ng = Math.round(dg + (sg - dg) * alpha);
    const nb = Math.round(db + (sb - db) * alpha);
    return (0xff000000 | (nb << 16) | (ng << 8) | nr) >>> 0;
  }

  const mem = ramp("#72c8e3", 0.44);
  const memRim = ramp("#a8e9f7", 0.25);
  const ciliaL = ramp("#d6f9ff", 0.15);
  const ciliaD = ramp("#5ab0cc", 0.45);
  const gut = ramp("#6db878", 0.48);
  const jaw = ramp("#bc9ad4", 0.42);
  const eye = ramp("#e83354", 0.35);
  const pBright = hx("#ffffff"), pAqua = hx("#92ebff");

  function render(t) {
    inner = []; outer = []; parts = []; nid = 0; gid = 0;
    OX = 42; OY = 42; K = 1.04;
    const a = t * Math.PI * 2 / N;
    const bob = Math.sin(a * 2) * 1.1;
    const spin = a * 2; // smooth continuous counter-rotation of both wheel coronas

    // 1. Internal organs inside translucent aqua body (green coiled gut, chewing mastax jaw, ruby eyespots!)
    S.grp(inner, () => {
      S.ell(inner, 4.2, -1.2, -0.5 + bob, 5.2, 4.2, 4.8, gut);
      S.ell(inner, 8.2, -0.4, -3.2 + bob, 3.6, 3.2, 3.4, gut);
      S.ell(inner, -0.8, 1.5, 2.2 + bob, 2.6, 2.3, 2.1, jaw);
    });
    S.ball(inner, [-7.2, 2.6, 7.2 + bob], 1.55, eye);
    S.ball(inner, [-4.0, -2.5, 7.8 + bob], 1.35, eye);

    // 2. Translucent pale-aqua tapered body lorica + segmented telescoping foot & twin toes toward back-right!
    S.grp(outer, () => {
      S.ell(outer, -2.2, 0.2, 3.2 + bob, 9.6, 8.4, 9.0, mem);
      S.ell(outer, 4.8, -0.6, -1.6 + bob, 9.2, 7.4, 8.2, mem);
      S.ell(outer, 12.2, -1.2, -6.2 + bob, 5.6, 4.4, 4.8, mem);
      S.ell(outer, 16.8, -1.6, -9.8 + bob, 3.8, 2.8, 3.0, mem);
      // Twin cute microbe toes fanning at tail tip
      S.ell(outer, 19.8, -0.4, -12.6 + bob, 2.4, 1.1, 1.2, memRim);
      S.ell(outer, 18.6, -3.0, -12.4 + bob, 2.4, 1.1, 1.2, memRim);
    });

    // 3. Twin circular spinning corona cilia wheels crowning the head (-x, +z)
    const wheels = [
      { cx: -12.8, cy: 4.5, cz: 10.6 + bob, dir: 1 },
      { cx: -7.5,  cy: -4.2, cz: 12.6 + bob, dir: -1 }
    ];
    for (const w of wheels) {
      // Disc rim base
      S.grp(outer, () => {
        S.ell(outer, w.cx, w.cy, w.cz, 5.6, 5.6, 2.3, memRim);
      });
      // Spinning radiating curved cilia blades orbiting each wheel
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + spin * w.dir;
        const rx = Math.cos(ang) * 6.5;
        const ry = Math.sin(ang) * 6.5;
        S.ball(outer, [w.cx + rx, w.cy + ry, w.cz + 0.6], 1.25, (i & 1) ? ciliaL : ciliaD);
      }
    }

    // 4. Tiny swirling water particles drawn down into the twin spinning cilia wheels!
    for (let i = 0; i < 6; i++) {
      const q = ((t + i * 8) % N) / N;
      const sx = -21.5 + q * 12.0;
      const sy = -1.5 + Math.sin(q * 8 + i) * 3.8 + (i & 1 ? 5.0 : -4.0);
      const sz = 20.5 - q * 8.5;
      parts.push([
        Math.round(OX + K * (sx - sy)),
        Math.round(OY + K * ((sx + sy) * 0.5 - sz)),
        q < 0.5 ? pBright : pAqua
      ]);
    }

    // Render pass 1: internal organs
    const inCol = new Uint32Array(len), inDep = new Float32Array(len);
    inDep.fill(-1e9);
    for (const p of inner) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= inDep[i]) continue;
          inDep[i] = dv;
          inCol[i] = p.mat[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        }
      }
    }

    // Render pass 2: translucent glass-aqua outer microbe shell & spinning wheels
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    for (const p of outer) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          const i = y * size + x;
          if (dep[i] >= far || !hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          dep[i] = dv; oid[i] = p.id;
          const sh = shade((hnx * LX + hny * LY + hnz * LZ) / LL);
          const oc = p.mat[sh];
          // If an organ lies behind this translucent shell pixel, blend crisply in RGB space!
          col[i] = inCol[i] ? blendRGB(inCol[i], oc, 0.42) : oc;
        }
      }
    }

    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) buf[i] = col[i];
        else if (inCol[i]) buf[i] = inCol[i];
        else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [pxx, pyy, pc] of parts) {
      if (pxx >= 4 && pxx <= size - 5 && pyy >= 4 && pyy <= size - 5 && !col[pyy * size + pxx]) {
        buf[pyy * size + pxx] = pc;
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
return rotifer_wheel_microbe_iso;
},
function(){
const ceramic_tea_bag_dish_iso = (() => {
  // 急須形の小さなティーバッグ受け皿　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 46, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.44 : dk, D = [52, 26, 62], L = [255, 252, 244];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  const OUT = hx("#251728"), MIST = hx("#f4f8ff"), MISTL = hx("#9ca8bf");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,-s,0, s,c,0, 0,0,1]; }
  let prims = [], mist = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    tube(cx, cy, z0, z1, r0, r1, w, zf, mat, pat) {
      add(3, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0), w, zf], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 0.85));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    },
    steam(x, y, z, h, f, seed) {
      const sx = OX + K * (x - y), sy = OY + K * ((x + y) * 0.5 - z);
      for (let k = 0; k < h; k++) {
        if ((k - Math.floor(f / 2) + seed * 5 + 48) % 12 >= 7) continue;
        mist.push([Math.round(sx + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.4), Math.round(sy - k)]);
      }
    }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hin = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 3) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
        const x = ux+s*dx, y = uy+s*dy, ri = q[4]+kk*(q[3]-q[2])-q[6];
        if (x*x + y*y < ri*ri) {
          hin = true;
          const v0 = w0-q[6], Bi = ux*dx+uy*dy-kk*dz*v0, Ci = ux*ux+uy*uy-v0*v0, Di = Bi*Bi-A*Ci;
          const wall = Di > 0 ? (-Bi-Math.sqrt(Di))/A : -1e9, sf = (q[7]-oz)/dz;
          if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
          else { s = wall; const wx = ux+s*dx, wy = uy+s*dy, l = Math.hypot(wx, wy)||1; hnx = -wx/l; hny = -wy/l; hnz = 0.2; }
        }
      } else {
        if (sb < lo) return false;
        s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }

  const porc = ramp("#eaf0f8", 0.34);
  const trimBlue = ramp("#4a82bd", 0.42);
  const tea = ramp("#a85524", 0.46);
  const bag = ramp("#dbbf96", 0.4);
  const bagWet = ramp("#96653c", 0.44);
  const stringMat = ramp("#f5ecd8", 0.28);
  const tagGreen = ramp("#4ca374", 0.42);
  const gold = ramp("#f0bf3d", 0.36);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const sway = Math.sin(a * 2) * 1.9;
    const swayY = Math.cos(a * 2) * 0.9;

    // 1. Charming white porcelain teapot-shaped mini saucer dish!
    S.grp(() => {
      // Main hollow flared porcelain dish bowl with crisp blue rim stripe and amber tea pool inside
      S.tube(0, 0, 0, 5.2, 12.2, 16.0, 2.2, 2.5, porc, (x, y, z, inp) => {
        if (inp && z <= 2.65) return tea;
        if (z > 4.4) return trimBlue;
        return porc;
      });
      // Sculpted stubby curved teapot spout projecting forward-left (-x, +y)!
      S.chain([[-14.5, 4.0, 2.8], [-19.5, 6.5, 3.8], [-22.6, 8.2, 5.2]], 3.2, 2.2, porc);
      S.ball([-22.8, 8.3, 5.4], 1.6, trimBlue);
      // Curved porcelain ear-handle loop projecting back-right (+x, -y)!
      S.chain([
        [13.5, -5.5, 4.4], [19.5, -8.5, 5.2], [22.0, -5.5, 3.6], [19.2, -1.5, 2.2], [14.5, -0.5, 2.8]
      ], 2.0, 1.8, porc);
      // Cute teapot lid finial scallop bump on back-top edge
      S.ell(-1.0, -16.2, 4.2, 3.6, 2.8, 2.0, porc);
      S.ball([-1.0, -18.5, 5.2], 2.2, trimBlue);
    });

    // 2. Plump damp teabag resting snugly inside the saucer basin
    S.line_(() => {
      S.rot(Rz(0.45), [-1.2, 1.2, 4.0]);
      S.ell(-1.2, 1.2, 4.0, 7.6, 6.2, 2.5, bag, (x, y, z) => (z < 3.6 ? bagWet : bag));
      S.end();
    });

    // 3. Arched cotton teabag string draping up over front-right rim -> dangling swaying green tag!
    const tagX = 11.2 + sway;
    const tagY = 17.5 + swayY;
    const tagZ = -2.2 + Math.abs(sway) * 0.25;
    S.chain([
      [2.2, 3.6, 6.1], [6.5, 9.2, 7.6], [9.8, 13.8, 5.8], [10.6 + sway * 0.4, 16.0, 2.0], [tagX, tagY, tagZ + 1.8]
    ], 0.65, 0.6, stringMat);

    // Little swaying forest-green paper tag with gleaming gold corner emblem
    S.rot(Rz(sway * 0.14), [tagX, tagY, tagZ]);
    S.box(tagX, tagY, tagZ, 2.8, 0.9, 3.3, tagGreen, (lx, ly, lz) => {
      if (Math.hypot(lx - tagX, lz - (tagZ + 0.5)) < 1.1) return gold;
      return tagGreen;
    });
    S.end();

    // Gentle curls of warm tea steam rising lazily from the damp bag
    S.steam(-2.5, 1.5, 7.6, 13, t, 0);
    S.steam(2.0, -1.0, 7.2, 10, t, 2);
  }

  function render(t) {
    prims = []; mist = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 46; K = 1.04;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x = mx + dx, y = my + dy;
        if (x >= 4 && x <= size - 5 && y >= 4 && y <= size - 5 && !buf[y * size + x]) buf[y * size + x] = MISTL;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 4 && mx <= size - 5 && my >= 4 && my <= size - 5) buf[my * size + mx] = MIST;
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ceramic_tea_bag_dish_iso;
},
function(){
const elastic_bandage_clip_iso = (() => {
  // 包帯を留める小さな金属クリップ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 42, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 54], L = [255, 250, 236];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.58)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.15));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const band = ramp("#b87d56", 0.48);
  const bandDark = ramp("#8f5c3c", 0.5);
  const metal = ramp("#b8c8dc", 0.46);
  const metalBright = ramp("#edf4ff", 0.22);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    // Gentle rhythmic stretch & recoil of the brown elastic bandage strap!
    const stretch = Math.sin(a * 2) * 2.2;
    const archH = 7.4 - stretch * 0.42;
    const halfSpan = 13.8 + stretch;
    const sheenX = ((t / N) * 40) - 20;

    // 1. Arched woven brown elastic strap bridging between both metallic end clasps
    const segs = 12;
    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const u = (i + 0.5) / segs * 2 - 1; // -1..1
        const wx = u * halfSpan;
        const wz = (1 - u * u) * archH;
        const slope = Math.atan2(-2 * u * archH, halfSpan);
        S.rot(Ry(slope), [wx, 0, wz]);
        S.box(wx, 0, wz, 2.4, 9.8, 1.8, band, (lx, ly) => {
          // Ribbed woven elastic texture + subtle darker border stitching
          if (Math.abs(ly) > 8.1) return bandDark;
          return ((Math.floor(i) + Math.floor((ly + 10) * 0.6)) % 2 === 0) ? band : bandDark;
        });
        S.end();
      }
    });

    // 2. Folded stamped shiny steel end-plates clamping both ends of the ribbon + 4 sharp inward claws!
    for (const dir of [-1, 1]) {
      const ex = dir * (halfSpan + 2.2);
      const plateMat = () => (Math.abs(ex - sheenX) < 3.5 ? metalBright : metal);
      S.line_(() => {
        S.rot(Ry(dir * 0.35), [ex, 0, 0.2]);
        // Thick folded metal clamp bar
        S.box(ex, 0, 0.6, 3.6, 10.6, 2.6, metal, (lx, ly, lz) => {
          if (Math.abs(lx - sheenX) < 3.0) return metalBright;
          if (Math.abs(lx - ex) < 1.0 && Math.abs(ly) < 7.8 && lz > 2.2) return bandDark;
          return metal;
        });
        // Crimped decorative grip ridge
        S.box(ex - dir * 1.1, 0, 2.7, 0.9, 9.2, 0.8, plateMat());
        S.end();
      });

      // 4 sharp curved inward-biting metallic claw hooks protruding under each end plate!
      const pinch = Math.sin(a * 2) * 0.7;
      for (const cy of [-7.5, -2.5, 2.5, 7.5]) {
        const rx = ex + dir * 2.8;
        S.chain([
          [rx, cy, 0.0],
          [rx + dir * 2.6, cy, -2.2 - pinch * 0.5],
          [rx + dir * 0.8, cy, -5.2 - pinch],
          [rx - dir * 1.8, cy, -4.4 - pinch * 0.6]
        ], 1.15, 0.85, metal);
      }
    }

    // Crisp traveling steel glints
    if (t % 24 < 6) S.spark([-halfSpan - 2, -5.5, 3.4], [0, 1, 2, 2, 1, 0][t % 24], hx("#ffffff"));
    if ((t + 12) % 24 < 6) S.spark([halfSpan + 2, 5.0, 3.4], [0, 1, 2, 2, 1, 0][(t + 12) % 24], hx("#dceeff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 41; K = 0.93;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return elastic_bandage_clip_iso;
},
function(){
const handheld_geiger_wand_iso = (() => {
  // 持ち手と棒センサーの携帯線量計　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 42, OY = 50, K = 1.0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 54], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);
    return o;
  }

  let prims = [], stamps = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.0));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    },
    line(p, q, c, tol) { stamps.push([1, scr(p[0], p[1], p[2]), scr(q[0], q[1], q[2]), c, tol === undefined ? 5 : tol]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const yel = ramp("#ebae23", 0.48);
  const yelTrim = ramp("#c28618", 0.5);
  const blk = ramp("#404657", 0.55);
  const metal = ramp("#919cb5", 0.45);
  const dialBg = ramp("#f7f4e8", 0.2);
  const ledOff = ramp("#8c1e2e", 0.5);
  const ledOn = flat("#ff4f5e");
  const ledPeak = flat("#ffc7cc");
  const meshG = ramp("#8cd973", 0.35);
  const needleCol = hx("#251728");

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const warnOn = (t >= 4 && t <= 12) || (t >= 26 && t <= 34);
    const warnPeak = (t >= 6 && t <= 9) || (t >= 28 && t <= 31);
    const jitter = Math.sin(a * 5) * 0.42 + Math.sin(a * 9 + 0.8) * 0.34 + Math.cos(a * 13) * 0.24;
    const nAng = (warnOn ? 0.5 : 0.05) + jitter * 0.45;

    // 1. Sturdy yellow steel Geiger counter meter box (left-center in iso space)
    S.grp(() => {
      S.box(-6.5, 1.5, 9.0, 9.2, 6.2, 9.2, yel, (x, y, z) => {
        if (z < 1.8 || z > 16.4) return yelTrim;
        return yel;
      });
    }, true);

    // Recessed white analog dial pane on the front-left face (+y = 7.7)
    S.box(-6.8, 7.6, 12.6, 6.6, 0.7, 3.8, blk);
    S.box(-6.8, 7.9, 12.6, 5.5, 0.5, 2.8, dialBg, (x, y, z) => {
      if (z > 13.7 && Math.abs(Math.sin((x + 6.8) * 1.1)) > 0.82) return blk;
      return dialBg;
    });
    // Live twitching black meter needle drawn in crisp 3D screen space across dial face!
    S.line([-6.8, 8.6, 10.4], [-6.8 + Math.sin(nAng) * 4.0, 8.6, 10.4 + Math.cos(nAng) * 3.8], needleCol, 8);

    // Rotary selector knob & pulsing red warning LED dome on front-left panel!
    S.rot(Rx(-Math.PI / 2), [-11.0, 7.8, 5.6]);
    S.cyl(-11.0, 7.8, 5.6, 8.2, 2.2, 1.9, blk);
    S.end();
    // Pulsing warning LED beacon
    S.ball([-2.5, 8.2, 6.2], 1.75, warnPeak ? ledPeak : (warnOn ? ledOn : ledOff));
    // Metallic protective collar around LED
    S.rot(Rx(-Math.PI / 2), [-2.5, 7.6, 6.2]);
    S.cyl(-2.5, 7.6, 6.2, 7.4, 2.1, 2.1, metal);
    S.end();

    // 2. Top chunky dark arch carrying handle bolted onto meter top!
    S.chain([
      [-12.2, 1.5, 18.2], [-11.2, 1.5, 23.0], [-6.5, 1.5, 24.4], [-1.8, 1.5, 23.0], [-0.8, 1.5, 18.2]
    ], 1.85, 1.85, blk);

    // 3. Real 3D helical coiled springy black cord linking box side to sensor wand base!
    const cordPts = [];
    for (let i = 0; i <= 24; i++) {
      const q = i / 24;
      const bx = 2.6 + q * 11.4;
      const by = 1.5 - q * 5.0;
      const bz = 5.0 - Math.sin(q * Math.PI) * 7.8 + q * 1.2;
      const loop = q * Math.PI * 10;
      cordPts.push([bx + Math.sin(loop) * 1.2, by + Math.cos(loop) * 1.6, bz + Math.cos(loop) * 1.1]);
    }
    S.chain(cordPts, 1.05, 1.05, blk);

    // 4. Angled black cylindrical Geiger probe wand with metallic grille & glowing green tip!
    S.rot(mul(Ry(-0.22), Rx(-0.14)), [15.5, -4.2, 11.0]);
    S.line_(() => {
      // Lower grip shaft
      S.cyl(15.5, -4.2, -1.5, 10.5, 2.9, 2.6, blk);
      // Yellow collar transition ring
      S.cyl(15.5, -4.2, 10.0, 12.2, 3.3, 3.3, yel);
      // Slatted metal sensor barrel housing
      S.cyl(15.5, -4.2, 12.0, 23.0, 3.1, 3.1, metal, (x, y, z) => {
        if (z > 14.0 && z < 21.6 && Math.floor(z * 1.1) % 2 === 0) return meshG;
        return metal;
      });
      // Rounded black probe end cap
      S.ball([15.5, -4.2, 23.2], 2.9, blk);
    });
    S.end();
  }

  function render(t) {
    prims = []; stamps = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 42; OY = 52; K = 1.19;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
      }
    }
    for (const s of stamps) {
      const a = s[1], b = s[2], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
      for (let k = 0; k <= n; k++) {
        const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n);
        if (!col[y * size + x] || dep[y * size + x] <= a[2] + (b[2] - a[2]) * k / n + s[4]) put(x, y, s[3]);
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
return handheld_geiger_wand_iso;
},
function(){
const garden_dibber_wooden_iso = (() => {
  // 種まき穴を開ける先尖り木製棒　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 56, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [46, 20, 52], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 0.85));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const wood = ramp("#e0b67e", 0.46);
  const woodGrain = ramp("#b8824d", 0.48);
  const brass = ramp("#e6b032", 0.44);
  const brassBright = ramp("#fff09e", 0.25);
  const soil = ramp("#754934", 0.54);
  const hole = ramp("#331e18", 0.6);
  const leaf = ramp("#6db846", 0.42);
  const cord = ramp("#bf5236", 0.45);

  function build(t, S) {
    // Double rhythmic tapping straight down into the garden soil mound!
    let dz = 0, crumb = -1;
    if (t >= 6 && t < 13) { dz = -[1, 3, 5.2, 5.2, 3, 1, 0][t - 6]; if (t >= 8) crumb = t - 8; }
    else if (t >= 24 && t < 31) { dz = -[1, 3, 5.2, 5.2, 3, 1, 0][t - 24]; if (t >= 26) crumb = t - 26; }
    else dz = Math.sin(t * Math.PI * 2 / N) * 0.7;

    // 1. Compact sculptural warm garden loam mound w/ pressed seed hole & sprouting seedling!
    S.grp(() => {
      S.ell(0, 0, 1.8, 17.5, 13.5, 6.2, soil, (x, y, z) => {
        if (Math.hypot(x, y) < 4.2 && z > 4.2) return hole;
        return soil;
      });
    });
    // Tiny cute 2-leaf seedling sprouting to the back-right of the planting hole
    S.chain([[10.5, -5.5, 5.0], [11.0, -5.5, 9.8]], 0.9, 0.75, leaf);
    S.ell(8.2, -5.2, 10.6, 3.0, 1.5, 1.2, leaf);
    S.ell(13.6, -5.8, 10.8, 2.8, 1.5, 1.2, leaf);

    // 2. Flying soil crumbs bouncing out on each brass-tip tap!
    if (crumb >= 0 && crumb < 5) {
      const spread = 4.2 + crumb * 2.1;
      const h = 7.6 + (2 - Math.abs(crumb - 2)) * 2.2;
      S.ball([-spread, 2.2, h], 1.2, soil);
      S.ball([spread * 0.85, -1.8, h + 0.8], 1.05, soil);
      S.ball([-1.5, spread * 0.75, h - 0.5], 0.95, soil);
    }

    // 3. L-shaped pale birch wooden dibber with shiny pointed brass cone ferrule!
    const zOff = dz + 11.5;
    S.line_(() => {
      // Gleaming pointed brass cone tip
      S.cyl(0, 0, zOff - 4.2, zOff + 6.2, 0.75, 4.4, brass, (x, y, z) => {
        if ((t + Math.floor(z * 0.8)) % 18 < 4) return brassBright;
        return brass;
      });
      // Brass collar rim ring
      S.cyl(0, 0, zOff + 5.8, zOff + 7.4, 4.7, 4.7, brass);
      // Thick tapered pale birch vertical shaft
      S.grp(() => {
        S.cyl(0, 0, zOff + 7.2, zOff + 26.8, 4.3, 4.9, wood, (x, y) => {
          return Math.sin(x * 1.45 + y * 1.2) > 0.78 ? woodGrain : wood;
        });
        // Ergonomic rounded horizontal L-grip wooden handle projecting along +x
        S.rot(Ry(Math.PI / 2), [0, 0, zOff + 26.8]);
        S.cyl(0, 0, zOff + 26.8, zOff + 42.2, 4.1, 3.7, wood, (x, y) => {
          return Math.sin(y * 1.4 + x * 1.1) > 0.78 ? woodGrain : wood;
        });
        S.ball([0, 0, zOff + 42.2], 3.7, wood);
        S.ball([0, 0, zOff + 26.8], 4.4, wood);
        S.end();
      }, true);
    });

    // Red-brown leather hanging cord loop draped off the grip end!
    S.chain([
      [2.6, 0, zOff + 29.8], [6.6, 1.5, zOff + 30.8], [8.8, 1.0, zOff + 27.6],
      [6.4, -0.5, zOff + 25.2], [2.4, 0, zOff + 26.4]
    ], 0.95, 0.95, cord);

    // Crisp gleaming sparkle on the pointed brass tip
    if (t % 16 < 6) S.spark([-3.5, 4.0, zOff + 1.8], [0, 1, 2, 2, 1, 0][t % 16], hx("#fff6b0"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 57; K = 1.09;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return garden_dibber_wooden_iso;
},
function(){
const treasure_clue_map_play_iso = (() => {
  // 赤いバツ印の宝探し地図遊び　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 43, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [48, 22, 48], L = [255, 248, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.52)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,-s,0, s,c,0, 0,0,1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const pap = ramp("#d9a86e", 0.45);
  const papDark = ramp("#9c683a", 0.52);
  const sea = ramp("#6ab0bf", 0.36);
  const hill = ramp("#a87846", 0.46);
  const tree = ramp("#4e9144", 0.45);
  const trailOff = ramp("#694028", 0.48);
  const trailLit = flat("#ffe559");
  const red = ramp("#e3293e", 0.42);
  const shadow = ramp("#7d5636", 0.3);

  const dots = [
    [-11.0, 5.2], [-7.5, 2.0], [-4.2, -1.8], [-0.5, -2.5], [3.2, -0.5], [6.5, 1.5], [9.5, -0.8]
  ];

  function build(t, S) {
    const activeDot = Math.floor((t / N) * (dots.length + 5));
    // Playful X hop when golden glowing trail arrives!
    let xHop = 0, showSpark = false;
    if (t >= 26 && t < 38) {
      const k = t - 26;
      xHop = Math.sin((k / 12) * Math.PI) * 5.2;
      showSpark = (k >= 2 && k < 10);
    }

    // 1. Gently arched 3D unrolled parchment sheet lying diagonally in true isometric space!
    const segs = 8;
    S.grp(() => {
      for (let i = 0; i < segs; i++) {
        const u = (i + 0.5) / segs * 2 - 1;
        const wx = u * 16.5;
        const wz = Math.sin(u * Math.PI) * 1.3;
        const slope = -Math.cos(u * Math.PI) * 0.14;
        S.rot(Ry(slope), [wx, 0, wz]);
        S.box(wx, 0, wz, 2.8, 13.8, 1.4, pap, (lx, ly, lz, inp, lnz) => {
          if (lnz < 0.3) return papDark;
          // Border weathered frame
          if (Math.abs(ly) > 11.8) return papDark;
          // Turquoise ocean bay corner
          if ((lx < -6.5 && ly < -2.5) || (lx > 9.5 && ly > 5.0)) return sea;
          // Shadow cast beneath the bouncing red X-mark!
          if (xHop > 0.4 && Math.hypot(lx - 10.6, ly + 1.8) < 4.5 - xHop * 0.25) return shadow;
          return pap;
        });
        S.end();
      }
    });

    // 2. Sculpted spiral rolled cylindrical parchment scroll curls on BOTH left (-x) & right (+x) ends!
    for (const dir of [-1, 1]) {
      const rx = dir * 18.0;
      S.rot(Rx(Math.PI / 2), [rx, 0, 1.8]);
      S.cyl(rx, 0, -14.2, 14.2, 3.6, 3.6, pap, (lx, ly, lz) => {
        if (Math.abs(lz) > 13.7 && Math.hypot(lx - rx, ly) < 1.9) return papDark;
        return pap;
      });
      S.end();
    }

    // 3. Cute miniature 3D island hills & green palm trees popping slightly off the parchment!
    S.ell(-2.0, 5.5, 2.0, 3.6, 3.0, 2.2, hill);
    S.ell(2.5, 6.2, 1.8, 2.6, 2.4, 1.8, hill);
    S.ball([-10.5, -5.0, 2.8], 2.0, tree);
    S.ball([-7.2, -7.2, 2.4], 1.65, tree);
    S.ball([4.2, -7.5, 2.6], 1.85, tree);

    // 4. Stepped golden trail dots lighting up one by one toward the X!
    for (let i = 0; i < dots.length; i++) {
      const [dx, dy] = dots[i];
      const dz = Math.sin((dx / 16.5) * Math.PI) * 1.3 + 1.6;
      const lit = (i === activeDot || i === activeDot - 1);
      S.ell(dx, dy, dz, lit ? 1.55 : 1.2, lit ? 1.55 : 1.2, lit ? 0.9 : 0.65, lit ? trailLit : trailOff);
    }

    // 5. Chunky raised 3D crimson X-mark oriented diagonally on screen so X reads unmistakably!
    const xz = 2.6 + xHop;
    S.line_(() => {
      S.grp(() => {
        S.box(10.6, -1.8, xz, 4.8, 1.4, 1.15, red);
        S.box(10.6, -1.8, xz, 1.4, 4.8, 1.15, red);
      }, true);
    });

    if (showSpark) {
      S.spark([10.6, -1.8, xz + 4.8], 2, hx("#ffe85a"));
      S.spark([6.2, -4.5, xz + 2.5], 1, hx("#ffffff"));
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 43; K = 0.89;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return treasure_clue_map_play_iso;
},
function(){
const key_lime_pie_slice_iso = (() => {
  // 爽やかな緑のキーライムパイ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 49, K = 1.04;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 24, 50], L = [255, 252, 232];
    return [mix(b, D, d), mix(b, D, d * 0.46), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function hash(a, b) {
    let n = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263) | 0;
    n = (n ^ (n >> 13)) * 1274126177;
    return ((n ^ (n >> 16)) >>> 0) / 4294967295;
  }

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0, 0,c,-s, 0,s,c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,s, 0,1,0, -s,0,c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if(p[0]<a)a=p[0]; if(p[0]>d)d=p[0];
      if(p[1]<b)b=p[1]; if(p[1]>e)e=p[1];
      if(p[2]<c)c=p[2]; if(p[2]>f)f=p[2];
    }
    return [[(a+d)/2,(b+e)/2,(c+f)/2], Math.hypot(d-a,e-b,f-c)/2];
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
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
  function polyPlanes(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i+1)%n];
      let ex = q[0]-p[0], ey = q[1]-p[1], l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([ey, -ex, 0, ey*p[0]-ex*p[1]]);
    }
    return out;
  }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0,0,1,z1],[0,0,-1,-z0]];
      const [c, r] = bounds(pts.map(p => [p[0],p[1],z0]).concat(pts.map(p => [p[0],p[1],z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    spark(p, r, c) { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }
  function put(x, y, c) { if (x >= 3 && y >= 3 && x <= size - 4 && y <= size - 4) buf[y * size + x] = c; }

  const crust = ramp("#c27e3a", 0.5);
  const crustDark = ramp("#8f5222", 0.5);
  const lime = ramp("#b4e364", 0.44);
  const sheen = ramp("#f4ffcf", 0.16);
  const cream = ramp("#eef3fa", 0.28);
  const rind = ramp("#3a913d", 0.46);
  const pulp = ramp("#daf590", 0.28);
  const zest = ramp("#6ec74a", 0.4);

  // Triangular curved-back wedge slice polygon (tip toward front-right +x, wide back arc toward -x/-y)
  const slicePts = [
    [16.5, 11.5], // pointy front tip
    [-11.5, 10.5],
    [-15.5, 2.5],
    [-14.5, -7.5],
    [-8.5, -13.5]
  ];
  const crustRimPts = [
    [-11.5, 10.5], [-16.8, 3.0], [-16.0, -8.5], [-9.2, -14.8], [-5.2, -11.2], [-9.8, 7.2]
  ];

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    const zestBob = Math.sin(a * 2) * 0.65;
    const sheenPos = ((t / N) * 44) - 18;

    // 1. Crunchy graham cracker cookie bottom slab & raised back outer crust wall!
    S.grp(() => {
      S.vpr(0, 3.2, slicePts, crust, (x, y) => (hash(x * 1.1 + 10, y * 1.1 + 10) > 0.72 ? crustDark : crust));
      S.vpr(2.8, 12.6, crustRimPts, crust, (x, y, z) => (hash(x + z, y * 1.2) > 0.68 ? crustDark : crust));
    });

    // 2. Smooth velvety pale key lime custard filling wedge!
    S.vpr(3.0, 11.4, slicePts, lime, (x, y, z, inp, nz) => {
      if (nz > 0.5) {
        const d = (x * 0.7 + y * 0.5) - sheenPos;
        if (d > -2.5 && d < 2.2) return sheen;
        if (hash(x * 0.9 + 5, y * 0.9 + 5) > 0.91) return zest;
      }
      return lime;
    });

    // 3. Fluted piped white whipped cream rosette sitting plushly near back arc!
    S.grp(() => {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        S.ell(-6.8 + Math.cos(ang) * 3.8, -1.6 + Math.sin(ang) * 3.8, 13.0, 3.0, 3.0, 2.4, cream);
      }
      S.ell(-6.8, -1.6, 15.6, 4.2, 4.2, 2.8, cream);
      S.ell(-6.8, -1.6, 18.2, 2.5, 2.5, 2.2, cream);
    }, true);

    // 4. Fresh tilted lime wheel slice perched jauntily in the whipped cream!
    S.rot(mul(Ry(0.45), Rx(-0.25)), [-9.0, -5.0, 18.8 + zestBob]);
    S.line_(() => {
      S.cyl(-9.0, -5.0, 17.8 + zestBob, 19.6 + zestBob, 5.6, 5.6, rind, (x, y, z, inp, nz) => {
        if (Math.abs(nz) > 0.5) {
          const dx = x + 9.0, dy = y + 5.0;
          const r = Math.hypot(dx, dy);
          if (r < 4.4) {
            if (r < 0.85) return cream;
            const ang = Math.atan2(dy, dx);
            if (Math.abs(Math.sin(ang * 3)) < 0.14) return cream;
            return pulp;
          }
        }
        return rind;
      });
    });
    S.end();

    // Cute curly green lime zest shavings resting near the front point & bobbing subtly!
    S.ell(4.0, 4.8, 12.2 + zestBob * 0.5, 2.4, 0.9, 0.85, zest);
    S.ell(6.2, 6.0, 12.1 + zestBob * 0.5, 1.9, 0.85, 0.8, zest);

    if (t % 20 < 6) S.spark([3.5, 2.5, 13.8], [0, 1, 2, 2, 1, 0][t % 20], hx("#f8ffe0"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 42; OY = 56; K = 1.32;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return key_lime_pie_slice_iso;
},
function(){
const park_exercise_twister_iso = (() => {
  // 公園の健康ひねり運動ボード　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  let OX = 40, OY = 60, K = 1.02;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 20, 56], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,-s,0, s,c,0, 0,0,1]; }
  let prims = [], curM = null, curT = null;
  let nid = 0, gid = 0, strong = false;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x+m[1]*y+m[2]*z+t[0], m[3]*x+m[4]*y+m[5]*z+t[1], m[6]*x+m[7]*y+m[8]*z+t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, p, v) {
      v = v || [0,0,0]; curM = M;
      curT = [p[0]-(M[0]*p[0]+M[1]*p[1]+M[2]*p[2])+v[0], p[1]-(M[3]*p[0]+M[4]*p[1]+M[5]*p[2])+v[1], p[2]-(M[6]*p[0]+M[7]*p[1]+M[8]*p[2])+v[2]];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0+z1)/2], q: [cx, cy, z0, z1, r0, (r1-r0)/(z1-z0)], r: Math.hypot(Math.max(r0,r1), (z1-z0)/2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat }); },
    ball(p, r, mat) { S.ell(p[0], p[1], p[2], r, r, r, mat); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1], pts[i+1][2]-pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.ceil(tot / 1.0));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i+1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k, r, r, r, mat);
        }
      });
    }
  };

  let LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(-0.25, 0.5, 0.8);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.16 ? 2 : l > -0.4 ? 1 : 0; }
  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0-t[0], ay = Y0-t[1], az = -t[2];
      ox = M[0]*ax+M[3]*ay+M[6]*az; oy = M[1]*ax+M[4]*ay+M[7]*az; oz = M[2]*ax+M[5]*ay+M[8]*az;
      dx = M[0]+M[3]+M[6]; dy = M[1]+M[4]+M[7]; dz = M[2]+M[5]+M[8];
    }
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i]*dx+P[i+1]*dy+P[i+2]*dz, num = P[i+3]-(P[i]*ox+P[i+1]*oy+P[i+2]*oz);
        if (den > 1e-9) { const v = num/den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num/den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]); hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox-q[0], uy = oy-q[1], kk = q[5], w0 = q[4]+kk*(oz-q[2]);
      const A = dx*dx+dy*dy-kk*kk*dz*dz, B = ux*dx+uy*dy-kk*dz*w0, C = ux*ux+uy*uy-w0*w0, D = B*B-A*C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B-sq)/A, sb = (-B+sq)/A;
      let za = (q[2]-oz)/dz, zb = (q[3]-oz)/dz; if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { if (sb < lo) return false; s = sb; const x = ux+s*dx, y = uy+s*dy, r = q[4]+kk*(oz+s*dz-q[2]), l = Math.hypot(x, y, kk*r)||1; hnx = x/l; hny = y/l; hnz = -kk*r/l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox-c[0])/rx, y = (oy-c[1])/ry, z = (oz-c[2])/rz, ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex+ey*ey+ez*ez, B = x*ex+y*ey+z*ez, C = x*x+y*y+z*z-1, D = B*B-A*C;
      if (D < 0) return false;
      s = (-B+Math.sqrt(D))/A;
      const nx = (x+s*ex)/rx, ny = (y+s*ey)/ry, nz = (z+s*ez)/rz, l = Math.hypot(nx, ny, nz)||1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox+s*dx; hly = oy+s*dy; hlz = oz+s*dz;
    return true;
  }

  const steel = ramp("#8b99ad", 0.48);
  const blu = ramp("#3078db", 0.5);
  const yel = ramp("#f0b829", 0.44);
  const grip = ramp("#3a4252", 0.5);
  const white = ramp("#eff5fc", 0.28);

  function build(t, S) {
    const a = t * Math.PI * 2 / N;
    // Continuous smooth back-and-forth waist-twist oscillation (±52°!)
    const spin = Math.sin(a) * 0.92;

    // 1. Bolted grey steel ground flange & 4 anchor bolts
    S.grp(() => {
      S.cyl(2.0, 2.0, 0, 2.0, 14.8, 14.2, steel);
      for (const [bx, by] of [[-8.5, 2], [12.5, 2], [2, -8.5], [2, 12.5]]) {
        S.ball([bx, by, 2.4], 1.15, white);
      }
      // Cobalt-blue pedestal bearing column
      S.cyl(2.0, 2.0, 2.0, 6.2, 8.8, 8.0, blu);
    });

    // 2. Rotating blue circular foot step disc w/ raised yellow non-slip footpads & directional chevron!
    S.rot(Rz(spin), [2.0, 2.0, 7.6]);
    S.line_(() => {
      S.cyl(2.0, 2.0, 6.2, 9.0, 13.6, 13.4, blu, (x, y, z, inp, nz) => {
        if (nz > 0.4) {
          const d = Math.hypot(x - 2.0, y - 2.0);
          if (d > 10.6 && d < 12.2) return yel;
        }
        return blu;
      });
      // Twin sculpted raised yellow footpad treads rotating together on the disc!
      S.ell(-2.4, 2.0, 9.5, 2.5, 6.6, 0.85, yel);
      S.ell(6.4, 2.0, 9.5, 2.5, 6.6, 0.85, yel);
      // Center white pivot hub cap
      S.cyl(2.0, 2.0, 9.0, 9.9, 2.2, 2.0, white);
      // Front pointer ridge dot so spin reads unmistakably at a glance!
      S.ball([2.0, 11.4, 9.5], 1.15, white);
    });
    S.end();

    // 3. Sturdy sunny-yellow steel main post rising behind the step disc
    S.grp(() => {
      S.cyl(-8.2, -8.2, 0, 2.0, 5.2, 4.8, steel);
      S.cyl(-8.2, -8.2, 2.0, 44.5, 2.6, 2.4, yel);
      S.ball([-8.2, -8.2, 44.8], 2.7, blu);
    }, true);
    // Horizontal lower support strut linking pedestal flange to main post
    S.chain([[-8.2, -8.2, 4.0], [-3.0, -3.0, 4.0], [2.0, 2.0, 4.0]], 2.0, 2.0, yel);

    // 4. Dual curved ergonomic park handrails fanning symmetrically left (+y) and right (+x)!
    const rails = [
      [[-8.2, -8.2, 41.0], [-14.0, -2.5, 42.2], [-15.2, 6.2, 40.2], [-12.5, 11.2, 35.8]],
      [[-8.2, -8.2, 41.0], [-2.5, -14.0, 42.2], [6.2, -15.2, 40.2], [11.2, -12.5, 35.8]]
    ];
    for (const pts of rails) {
      S.chain(pts, 1.75, 1.6, blu);
      S.chain([pts[2], pts[3]], 2.0, 1.95, grip);
    }
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    OX = 40; OY = 59; K = 0.94;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(4, Math.floor(bx - rx)), xb = Math.min(size - 5, Math.ceil(bx + rx));
      const ya = Math.max(4, Math.floor(by - ry)), yb = Math.min(size - 5, Math.ceil(by + ry));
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
          if (M) { nx = M[0]*hnx+M[1]*hny+M[2]*hnz; ny = M[3]*hnx+M[4]*hny+M[5]*hnz; nz = M[6]*hnx+M[7]*hny+M[8]*hnz; }
          const r = p.pat ? p.pat(hlx, hly, hlz, false, hnz) : p.mat;
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -size, size];
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 4.2)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 3; y < size - 3; y++) {
      for (let x = 3; x < size - 3; x++) {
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
return park_exercise_twister_iso;
}
]);
