window.pixelBatch("9211-iso",[
function(){
const gui_ranking_podium_iso = (() => {
  // 順位表彰台　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 54;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [44, 18, 52], B = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const plinth = ramp("#4a3a44", 0.56);
  const gold   = ramp("#f2be3e", 0.48);
  const goldHi = flat("#fff6ba");
  const silver = ramp("#c6d4e6", 0.48);
  const bronze = ramp("#c87c42", 0.52);
  const velvet = ramp("#c82644", 0.52);
  const ruby   = flat("#ff405e");
  const aqua   = flat("#54e4ff");
  const sparkY = pk(rgb("#ffe66d"));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = ((t % 24) / 24) * 56 - 28;
    const bob = Math.sin(ph * 2) * 1.6;
    const yaw = Rz(-0.56);

    // 1. Sturdy dark plinth base grounding all three podium tiers
    setRot(yaw, [0, 0, 0], [0, 0, 0]);
    grp(() => {
      box(0, 0, 1.3, 21.0, 8.2, 1.4, plinth);
    }, true);

    // 2. Three gleaming metallic podium tiers: #2 Silver (left), #1 Gold (center), #3 Bronze (right)
    const tierPat = (base, cx, h) => (x, y, z, i, nz) => {
      if (nz < 0.5 && x + z - sweep * 1.1 > -1.8 && x + z - sweep * 1.1 < 1.8) return goldHi;
      if (nz > 0.5 && (Math.abs(x - cx) > 5.4 || Math.abs(y) > 5.2)) return base;
      return base;
    };
    grp(() => {
      // #2 Silver (left)
      box(-13.4, 0, 9.4, 6.6, 6.6, 7.2, silver, tierPat(silver, -13.4, 16.6));
      box(-13.4, 0, 17.0, 7.2, 7.2, 0.85, silver);
      box(-14.8, 6.8, 10.2, 0.85, 0.5, 3.2, goldHi);
      box(-12.0, 6.8, 10.2, 0.85, 0.5, 3.2, goldHi);
    }, true);

    grp(() => {
      // #1 Gold (center, tallest)
      box(0, 0, 12.8, 7.2, 7.2, 10.6, gold, tierPat(gold, 0, 23.4));
      box(0, 0, 23.9, 7.8, 7.8, 0.9, gold);
      box(0, 7.4, 14.5, 1.3, 0.6, 4.6, goldHi);
      box(-1.3, 7.4, 18.0, 1.15, 0.55, 0.9, goldHi);
      box(0, 7.4, 10.2, 2.8, 0.55, 0.85, goldHi);
    }, true);

    grp(() => {
      // #3 Bronze (right)
      box(13.4, 0, 7.1, 6.6, 6.6, 4.9, bronze, tierPat(bronze, 13.4, 12.0));
      box(13.4, 0, 12.4, 7.2, 7.2, 0.85, bronze);
      box(11.1, 6.8, 7.2, 0.78, 0.5, 2.2, goldHi);
      box(13.4, 6.8, 7.2, 0.78, 0.5, 2.2, goldHi);
      box(15.7, 6.8, 7.2, 0.78, 0.5, 2.2, goldHi);
    }, true);

    // 3. Floating jewel-studded 3D golden royal crown levitating & spinning above #1!
    const crM = mul(yaw, Rz(ph));
    setRot(crM, [0, 0, 0], [0, 0, 30.8 + bob]);
    grp(() => {
      ring(0, 0, -2.2, 2.0, 6.5, 4.4, gold);
      ell(0, 0, -0.4, 4.5, 4.5, 3.0, velvet);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const px = Math.cos(a) * 5.4, py = Math.sin(a) * 5.4;
        cyl(px, py, 1.6, 5.5, 1.5, 0.65, gold);
        ell(px, py, 6.0, 1.2, 1.2, 1.2, goldHi);
        ell(Math.cos(a) * 6.5, Math.sin(a) * 6.5, -0.2, 0.9, 0.9, 0.9, k % 2 ? aqua : ruby);
      }
    }, true);

    setRot(yaw, [0, 0, 0], [0, 0, 0]);
    const tw1 = (t - 4 + N) % N;
    if (tw1 < 9) star([-8, 4, 37], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw1], sparkY);
    const tw2 = (t - 22 + N) % N;
    if (tw2 < 9) star([9, -2, 35], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, 0, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_ranking_podium_iso;
},
function(){
const gui_gacha_ticket_iso = (() => {
  // 召喚チケット　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [44, 18, 56], B = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const bounds = pts => {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if (p[0]<a) a=p[0]; if (p[0]>d) d=p[0];
      if (p[1]<b) b=p[1]; if (p[1]>e) e=p[1];
      if (p[2]<c) c=p[2]; if (p[2]>f) f=p[2];
    }
    return [[(a+d)/2, (b+e)/2, (c+f)/2], Math.hypot(d-a, e-b, f-c)/2];
  };
  const ypr = (y0, y1, pts, mat, pat) => {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl, c, r, mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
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
    hs = hi; const l = Math.hypot(P[bi], P[bi+1], P[bi+2]);
    hnx = P[bi]/l; hny = P[bi+1]/l; hnz = P[bi+2]/l;
    hlx = ox + hs*dx; hly = oy + hs*dy; hlz = oz + hs*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const gold   = ramp("#f4c244", 0.46);
  const goldHi = flat("#fff8c2");
  const violet = ramp("#7d42dc", 0.50);
  const vioDk  = ramp("#52269e", 0.54);
  const sheen  = flat("#ffeba0");
  const speck  = flat("#e8c8ff");
  const sparkY = pk(rgb("#ffe66d"));

  // Build ticket as notched top & bottom strips + thick center so end-notches are true 3D cutouts!
  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.14;
    const bob = Math.sin(ph * 2) * 1.1;
    const sweep = ((t % 24) / 24) * 70 - 35;

    const M = mul(Rz(-0.24), mul(Rx(0.20 + sway * 0.4), Ry(-0.34 + sway * 0.6)));
    setRot(M, [0, 0, 0], [0, 0, bob]);

    const tPat = (x, y, z) => {
      const band = x * 0.8 + z * 0.6 - sweep;
      if (y > 1.8 && band > -2.5 && band < 1.8) return sheen;
      if (Math.abs(x) > 19.6 || Math.abs(z) > 10.6) return gold;
      if (Math.abs(x) > 18.2 || Math.abs(z) > 9.2) return goldHi;
      if (Math.abs(x - 10.8) < 0.8 && (Math.floor(z + 20) % 3) === 0 && y > 1.4) return gold;
      if (y > 1.6 && ((Math.floor(x * 7 + z * 13 + 90) % 19) === 0)) return speck;
      return Math.abs(x) > 11.4 ? vioDk : violet;
    };

    // Ticket body with genuine stepped 3D semicircular notches on left & right short edges
    grp(() => {
      box(0, 0, 0, 17.5, 2.5, 12.2, violet, tPat);
      box(0, 0, 8.2, 21.8, 2.5, 4.0, violet, tPat);
      box(0, 0, -8.2, 21.8, 2.5, 4.0, violet, tPat);
      box(-18.6, 0, 4.2, 2.0, 2.5, 1.4, gold, tPat);
      box(-18.6, 0, -4.2, 2.0, 2.5, 1.4, gold, tPat);
      box(18.6, 0, 4.2, 2.0, 2.5, 1.4, gold, tPat);
      box(18.6, 0, -4.2, 2.0, 2.5, 1.4, gold, tPat);
    }, true);

    // Bold raised 3D golden emblem star in the center of the ticket!
    const sMat = (sweep > -8 && sweep < 10) ? goldHi : gold;
    grp(() => {
      ypr(2.3, 4.4, [[-8.6, -2.8], [3.6, -2.8], [-2.5, 7.6]], sMat);
      ypr(2.3, 4.4, [[-2.5, -7.6], [3.6, 2.8], [-8.6, 2.8]], sMat);
      box(-2.5, 3.6, 0, 2.8, 1.1, 2.8, goldHi);
    }, true);

    // Twinkling corner sparkles
    const tw1 = (t - 6 + N) % N;
    if (tw1 < 9) star([-16, 4.2, 13], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw1], sparkY);
    const tw2 = (t - 22 + N) % N;
    if (tw2 < 9) star([16, 4.2, -11], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_gacha_ticket_iso;
},
function(){
const gui_stamina_bolt_iso = (() => {
  // 行動力ボルト　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [34, 20, 52], B = [255, 250, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const bounds = pts => {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if (p[0]<a) a=p[0]; if (p[0]>d) d=p[0];
      if (p[1]<b) b=p[1]; if (p[1]>e) e=p[1];
      if (p[2]<c) c=p[2]; if (p[2]>f) f=p[2];
    }
    return [[(a+d)/2, (b+e)/2, (c+f)/2], Math.hypot(d-a, e-b, f-c)/2];
  };
  const ypr = (y0, y1, pts, mat, pat) => {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl, c, r, mat, pat });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const steel   = ramp("#9bb6d2", 0.54);
  const gold    = ramp("#f4be3a", 0.48);
  const chamber = ramp("#162c52", 0.50);
  const glowC   = flat("#68ecff");
  const glowB   = ramp("#2898dc", 0.40);
  const boltY   = ramp("#ffca1e", 0.38);
  const boltO   = ramp("#f27616", 0.46);
  const boltHi  = flat("#fff288");
  const sparkY  = pk(rgb("#ffe66d"));
  const sparkC  = pk(rgb("#9ff8ff"));

  const RING_M = mul(Rx(0.22), Rx(-Math.PI / 2));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;
    const jolt = (t % 9 < 2) ? 1.8 : 0;

    // 1. Heavy metallic circular bezel ring with pulsing concentric cyan energy chamber
    setRot(RING_M, [0, 0, 0], [0, 0, 0]);
    grp(() => {
      ring(0, 0, -3.8, 3.8, 24.4 + pulse * 0.8, 18.8, steel);
      cyl(0, 0, -2.6, 0.8, 19.2, 19.2, chamber, (x, y) => {
        const d = Math.hypot(x, y);
        const w = (d - pulse * 14 + 36) % 10;
        if (d < 6.4) return glowB;
        if (w < 1.8 && d < 17.5) return glowC;
        if (d > 15.2) return glowB;
        return chamber;
      });
    }, true);

    // 4 gold stud rivets around cardinal points
    setRot(Rx(0.22), [0, 0, 0], [0, 0, 0]);
    for (const [rx, rz] of [[0, 21.6], [0, -21.6], [21.6, 0], [-21.6, 0]]) {
      ell(rx, 4.1, rz, 2.3, 1.5, 2.3, gold);
    }

    // 2. Sculpted 3D vivid yellow-orange lightning bolt floating cleanly in front!
    const boltPat = (x, y, z) => {
      if (jolt > 0) return boltHi;
      if (z > 6.5 && x < 1.0) return boltHi;
      if (z < -3.0 || x > 3.2) return boltO;
      return boltY;
    };
    setRot(Rx(0.22), [0, 0, 0], [0, 3.2 + jolt * 0.9, 0]);
    grp(() => {
      // Upper jagged half (CCW in xz)
      ypr(-1.8, 2.6, [[-7.6, -1.8], [3.2, -1.8], [6.6, 15.8]], boltY, boltPat);
      // Lower jagged half (CCW in xz)
      ypr(-1.8, 2.6, [[-5.6, -16.8], [8.8, 1.4], [-2.0, 1.4]], boltO, boltPat);
    }, true);

    // Electric crackle sparkles
    const tw1 = (t - 2 + N) % N;
    if (tw1 < 7) star([9, 5.5, 13], [1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 14 + N) % N;
    if (tw2 < 7) star([-9, 5.5, -10], [1, 2, 3, 2, 1, 0, 0][tw2], sparkC);
    const tw3 = (t - 26 + N) % N;
    if (tw3 < 6) star([12, 5.0, -4], [1, 2, 2, 1, 0, 0][tw3], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_stamina_bolt_iso;
},
function(){
const gui_friend_heart_iso = (() => {
  // フレンド好感度　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 41;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [52, 16, 48], B = [255, 246, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const gold   = ramp("#f4c442", 0.45);
  const redH   = ramp("#ef3450", 0.52);
  const pinkH  = ramp("#ff7ca4", 0.46);
  const hiW    = flat("#ffe8f0");
  const sparkY = pk(rgb("#ffe66d"));

  // Plump sculpted 3D heart built from overlapping lobes and smooth tapered tail chain
  function heart(cx, cy, cz, sc, mat, tilt) {
    setRot(mul(Rx(0.20), Rz(tilt)), [cx, cy, cz], [0, 0, 0]);
    grp(() => {
      // Twin rounded glossy upper lobes
      ell(cx - 5.2 * sc, cy, cz + 4.4 * sc, 5.8 * sc, 4.6 * sc, 5.4 * sc, mat, (x, y, z) =>
        (x < cx - 5.0 * sc && y > cy + 2.0 * sc && z > cz + 5.6 * sc) ? hiW : mat);
      ell(cx + 5.2 * sc, cy, cz + 4.4 * sc, 5.8 * sc, 4.6 * sc, 5.4 * sc, mat);
      // Tapered plump belly & tip
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const rz = (5.0 - u * 3.8) * sc;
        const ry = (4.6 - u * 2.8) * sc;
        const rx = (8.8 - u * 7.2) * sc;
        ell(cx, cy, cz + (2.4 - u * 10.4) * sc, rx, ry, rz, mat);
      }
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const b1 = Math.sin(ph * 2) * 2.2;
    const b2 = Math.sin(ph * 2 + Math.PI) * 2.2;
    const haloScale = 1.0 + Math.sin(ph * 2) * 0.04;

    // 1. Radiant tilted golden halo ring framing both hearts with real 3D Z-buffer wrap!
    const hM = mul(Rz(-0.22), Rx(-1.12));
    setRot(hM, [0, 0, 0], [0, 0, 0]);
    ring(0, 0, -1.8, 1.8, 22.8 * haloScale, 19.6 * haloScale, gold);

    // 2. Back-left warm-pink plush heart (spread clearly left inside the halo)
    heart(-10.2, 4.0, -0.6 + b2, 0.88, pinkH, 0.16);

    // 3. Front-right larger ruby-crimson plush heart (spread clearly right inside the halo)
    heart(7.6, -1.6, 0.4 + b1, 1.08, redH, -0.10);

    // Sparkles around halo & hearts
    curM = null; curT = null;
    const tw1 = (t - 4 + N) % N;
    if (tw1 < 8) star([-14, 2, 16], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 20 + N) % N;
    if (tw2 < 8) star([15, 2, -13], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_friend_heart_iso;
},
function(){
const gui_craft_hammer_iso = (() => {
  // クラフト製作　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [44, 20, 50], B = [255, 248, 226];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const gear   = ramp("#d49238", 0.50);
  const gearIn = ramp("#3b445e", 0.54);
  const wood   = ramp("#9c6036", 0.54);
  const steel  = ramp("#b9c8dc", 0.48);
  const ironDk = ramp("#68768c", 0.54);
  const shine  = flat("#ffffff");
  const sparkY = pk(rgb("#ffe66d"));

  const FACE = mul(Rx(0.22), Rx(-Math.PI / 2));

  function build(t) {
    const spin = (t / N) * (Math.PI * 2 / 8); // advances exactly 1 tooth pitch = seamless loop!
    const sweep = ((t % 24) / 24) * 52 - 26;

    // 1. Thick rotating bronze/gold 8-tooth 3D gear wheel facing viewer
    const GM = mul(FACE, Rz(spin));
    grp(() => {
      setRot(GM, [0, 0, 0], [0, 0, 0]);
      ring(0, 0, -3.2, 3.2, 18.8, 12.6, gear);
      cyl(0, 0, -2.2, 0.5, 13.0, 13.0, gearIn);
      for (let k = 0; k < 8; k++) {
        const a = spin + (k / 8) * Math.PI * 2;
        setRot(mul(FACE, Rz(a)), [0, 0, 0], [0, 0, 0]);
        box(20.4, 0, 0, 3.0, 3.1, 3.0, gear);
      }
    }, true);

    // 2. Silver open-end wrench / spanner diagonal lower-left -> upper-right
    const wrM = mul(Rx(0.22), Ry(0.76));
    setRot(wrM, [0, 0, 0], [0, 4.2, 0]);
    const stPat = (x, y, z) => (Math.abs(z - sweep * 0.8) < 2.0 ? shine : steel);
    grp(() => {
      box(0, 0, 0, 2.5, 1.5, 16.5, steel, stPat);
      // C-jaw upper-left end (built from twin prongs + collar)
      box(0, 0, 17.5, 5.2, 1.7, 2.4, steel, stPat);
      box(-3.6, 0, 21.0, 1.8, 1.7, 2.8, steel, stPat);
      box(3.6, 0, 21.0, 1.8, 1.7, 2.8, steel, stPat);
      // Lower closed ring collar
      cyl(0, 0, -19.0, -15.6, 4.6, 4.6, steel);
    }, true);

    // 3. Wooden-handle steel smithing hammer crossed proudly in front (lower-right -> upper-left)
    const hmM = mul(Rx(0.22), Ry(-0.76));
    setRot(hmM, [0, 0, 0], [0, 6.8, 0]);
    grp(() => {
      cyl(0, 0, -18.5, 13.0, 2.1, 2.1, wood);
      // Heavy forged steel hammer head perpendicular to shaft
      box(0, 0, 15.2, 8.6, 3.6, 4.2, ironDk, (x, y, z) => (Math.abs(x - sweep * 0.4) < 2.0 && y > 2.2) ? shine : ironDk);
      box(-9.4, 0, 15.2, 1.6, 4.0, 4.6, steel, stPat);
      box(9.4, 0, 15.2, 1.6, 4.0, 4.6, steel, stPat);
    }, true);

    setRot(Rx(0.22), [0, 0, 0], [0, 0, 0]);
    const tw1 = (t - 8 + N) % N;
    if (tw1 < 8) star([11, 7.5, 13], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 26 + N) % N;
    if (tw2 < 8) star([-10, 7.5, 14], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_craft_hammer_iso;
},
function(){
const gui_sound_bgm_iso = (() => {
  // BGM設定アイコン　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [30, 18, 52], B = [255, 250, 234];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const bounds = pts => {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if (p[0]<a) a=p[0]; if (p[0]>d) d=p[0];
      if (p[1]<b) b=p[1]; if (p[1]>e) e=p[1];
      if (p[2]<c) c=p[2]; if (p[2]>f) f=p[2];
    }
    return [[(a+d)/2, (b+e)/2, (c+f)/2], Math.hypot(d-a, e-b, f-c)/2];
  };
  const ypr = (y0, y1, pts, mat, pat) => {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, 0, -ex, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 1, 0, y1, 0, -1, 0, -y0);
    const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
    add(0, { pl, c, r, mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const bezel  = ramp("#5d74a8", 0.56);
  const dish   = ramp("#1b2e64", 0.50);
  const groove = ramp("#2e55a8", 0.42);
  const noteC  = ramp("#58d6ff", 0.42);
  const noteHi = flat("#e8fbff");
  const waveC  = flat("#80f0ff");
  const sparkC = pk(rgb("#a6f6ff"));

  const RING_M = mul(Rx(0.22), Rx(-Math.PI / 2));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 2) * 2.1;
    const tilt = Math.sin(ph * 2) * 0.08;
    const wPulse = (Math.sin(ph * 2) + 1) * 0.5;

    // 1. Sleek circular cobalt-navy 3D audio button with concentric speaker groove rings
    setRot(RING_M, [0, 0, 0], [0, 0, 0]);
    grp(() => {
      ring(0, 0, -4.0, 4.0, 23.6, 18.2, bezel);
      cyl(0, 0, -2.6, 1.0, 18.6, 18.6, dish, (x, y) => {
        const d = Math.hypot(x, y);
        if ((d > 7.5 && d < 9.0) || (d > 13.0 && d < 14.6)) return groove;
        if (d < 4.5 && x < 0 && y < 0) return groove;
        return dish;
      });
    }, true);

    // 2. Plump sky-blue beamed eighth note bouncing joyfully in front of the button!
    setRot(mul(Rx(0.22), Ry(tilt)), [0, 0, 0], [-0.5, 4.5, bounce]);
    grp(() => {
      // Left & right angled glossy ellipsoidal noteheads
      ell(-7.2, 0, -7.8, 4.6, 2.7, 3.6, noteC, (x, y, z) => (y > 1.2 && z > -6.5) ? noteHi : noteC);
      ell(5.8, 0, -5.0, 4.6, 2.7, 3.6, noteC, (x, y, z) => (y > 1.2 && z > -3.8) ? noteHi : noteC);
      // Thick upright stems
      box(-3.8, 0, 1.6, 1.5, 1.7, 9.2, noteC);
      box(9.2, 0, 4.4, 1.5, 1.7, 9.2, noteC);
      // Bold slanted connecting beam bar (CCW in xz)
      ypr(-1.8, 1.8, [[-5.3, 8.2], [10.7, 11.2], [10.7, 15.8], [-5.3, 12.8]], noteC, (x, y, z) => z > 13.2 ? noteHi : noteC);
    }, true);

    // 3. Pulsing curved soundwave bars on left & right of note
    setRot(Rx(0.22), [0, 0, 0], [0, 3.5, 0]);
    for (const s of [-1, 1]) {
      const dx = s * (13.0 + wPulse * 1.4);
      box(dx, 0, 0.5, 1.0, 1.0, 3.6 + wPulse * 1.8, waveC);
    }
    const tw1 = (t - 6 + N) % N;
    if (tw1 < 8) star([12, 5.5, 13], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkC);
    const tw2 = (t - 24 + N) % N;
    if (tw2 < 8) star([-13, 5.5, -9], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_sound_bgm_iso;
},
function(){
const fx_water_splash_iso = (() => {
  // 水しぶき輪　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 47;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.48) => {
    const b = rgb(h), D = [28, 36, 78], B = [248, 254, 255];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.30), mix(b, B, 0.72)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#222648")), WHT = pk(rgb("#ffffff"));

  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ring = (cx, cy, z0, z1, ro, ri, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, ro, ri], r: Math.hypot(ro, (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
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
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
    } else if (p.k === 2) {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], ro = q[4], ri = q[5];
      const A = dx*dx + dy*dy, B = ux*dx + uy*dy, Co = ux*ux + uy*uy - ro*ro, Do = B*B - A*Co;
      if (Do < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(Do), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      const zSign = dz > 0 ? 1 : -1;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) {
        if (zb < lo) return false;
        const hx = ux + zb*dx, hy = uy + zb*dy;
        if (hx*hx + hy*hy >= ri*ri) { s = zb; hnx = 0; hny = 0; hnz = zSign; }
        else {
          const Ci = ux*ux + uy*uy - ri*ri, Di = B*B - A*Ci;
          if (Di < 0) return false;
          const ia = (-B - Math.sqrt(Di)) / A;
          if (ia < za || ia > zb) return false;
          s = ia;
          const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
          hnx = -wx/l; hny = -wy/l; hnz = 0;
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, l = Math.hypot(x, y) || 1;
        hnx = x/l; hny = y/l; hnz = 0;
      }
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const waterD = ramp("#2886dc", 0.48);
  const waterB = ramp("#56c4ff", 0.36);
  const foam   = ramp("#e8fbff", 0.24);
  const dropHi = flat("#ffffff");

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const ripple = Math.sin(ph * 2) * 1.6;

    // 1. Concentric churning isometric water pool & rising translucent-look splash collar
    curM = null; curT = null;
    grp(() => {
      cyl(0, 0, -2.5, 1.2, 17.8 + ripple * 0.6, 17.8 + ripple * 0.6, waterD, (x, y) => {
        const d = Math.hypot(x, y);
        if (d > 14.5) return foam;
        if (d > 8.5 && d < 11.5) return waterB;
        return waterD;
      });
      ring(0, 0, 0.8, 7.6 + ripple * 0.5, 15.8 + ripple * 0.4, 11.2, waterB, (x, y, z) => z > 5.8 ? foam : (z < 2.6 ? waterD : waterB));
    }, true);

    // 2. Crown of 8 organic outward-arching tapered water plumes rising 360° around the rim!
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.18;
      const wave = Math.sin(ph * 2 + k * 0.9) * 2.8;
      const h = 16.0 + (k % 2 ? 3.5 : 0) + wave;
      const outR = 13.0;
      setRot(mul(Rz(a), Ry(0.50 + wave * 0.02)), [Math.cos(a) * outR, Math.sin(a) * outR, 2.0], [0, 0, 0]);
      grp(() => {
        cyl(Math.cos(a) * outR, Math.sin(a) * outR, 1.2, h, 5.4, 0.9, waterB, (x, y, z) => z > h - 3.8 ? foam : (z < 4.5 ? waterD : waterB));
        ell(Math.cos(a) * outR, Math.sin(a) * outR, h + 0.2, 1.45, 1.45, 1.9, foam);
      }, true);

      // Leaping glossy water droplet flying off the tip along a parabolic arc!
      const u = ((t + k * 4.5) % N) / N;
      const dr = 14.5 + u * 8.0;
      const dz = 11.0 + Math.sin(u * Math.PI) * 15.0;
      curM = null; curT = null;
      const sz = u > 0.82 ? 1.3 : 1.95;
      ell(Math.cos(a) * dr, Math.sin(a) * dr, dz, sz, sz, sz * 1.18, u < 0.5 ? dropHi : waterB);
    }

    const tw1 = (t - 4 + N) % N;
    if (tw1 < 8) star([-10, -8, 26], [0, 1, 2, 3, 2, 1, 0, 0][tw1], WHT);
    const tw2 = (t - 18 + N) % N;
    if (tw2 < 8) star([12, 8, 23], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return fx_water_splash_iso;
},
function(){
const fx_leaf_burst_iso = (() => {
  // 木の葉の舞　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 41;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [22, 46, 36], B = [242, 255, 200];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.55)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#1f2e24")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const bounds = pts => {
    let a=1e9,b=1e9,c=1e9,d=-1e9,e=-1e9,f=-1e9;
    for (const p of pts) {
      if (p[0]<a) a=p[0]; if (p[0]>d) d=p[0];
      if (p[1]<b) b=p[1]; if (p[1]>e) e=p[1];
      if (p[2]<c) c=p[2]; if (p[2]>f) f=p[2];
    }
    return [[(a+d)/2, (b+e)/2, (c+f)/2], Math.hypot(d-a, e-b, f-c)/2];
  };
  const vpr = (z0, z1, pts, mat, pat) => {
    const pl = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      pl.push(ey, -ex, 0, ey * p[0] - ex * p[1]);
    }
    pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
    const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
    add(0, { pl, c, r, mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const leafG  = ramp("#3eb846", 0.50);
  const leafL  = ramp("#86e84a", 0.44);
  const leafM  = ramp("#56cc52", 0.48);
  const vein   = flat("#d8ff98");
  const mint   = flat("#b8ffd4");

  const leafPts = [[-6.2, 0], [-1.8, -3.4], [2.4, -3.0], [6.4, 0], [2.4, 3.0], [-1.8, 3.4]];
  const leafPat = base => (x, y) => Math.abs(y) < 0.7 && x > -4.8 && x < 4.8 ? vein : base;

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const mats = [leafG, leafL, leafM];

    // 1. Soft helical breeze swirl motes spiraling through the 3D vortex
    curM = null; curT = null;
    for (let k = 0; k < 12; k++) {
      const a = ph * 1 + (k / 12) * Math.PI * 2;
      const r = 10.0 + (k % 3) * 4.0;
      const z = -10.0 + k * 2.0 + Math.sin(ph + k) * 2.5;
      ell(Math.cos(a) * r, Math.sin(a) * r, z, 1.0, 1.0, 1.0, mint);
    }

    // 2. Ten sculpted 3D leaves swirling & tumbling along a true helical wind vortex!
    for (let k = 0; k < 10; k++) {
      const a = ph + (k / 10) * Math.PI * 2;
      const rr = 14.5 + Math.sin(k * 1.9 + ph) * 5.2;
      const lx = Math.cos(a) * rr;
      const ly = Math.sin(a) * rr;
      const lz = Math.sin(a * 1.0 + k * 0.8) * 14.5;
      const rot = mul(Rz(a + Math.PI * 0.5), mul(Rx(0.65 * Math.sin(ph * 2 + k)), Ry(0.75 * Math.cos(ph + k * 1.3))));
      setRot(rot, [0, 0, 0], [lx, ly, lz]);
      const m = mats[k % 3];
      vpr(-0.85, 0.85, leafPts, m, leafPat(m));
    }

    curM = null; curT = null;
    const tw1 = (t - 6 + N) % N;
    if (tw1 < 8) star([-10, -4, 15], [0, 1, 2, 3, 2, 1, 0, 0][tw1], WHT);
    const tw2 = (t - 24 + N) % N;
    if (tw2 < 8) star([12, 6, -9], [0, 1, 2, 3, 2, 1, 0, 0][tw2], mint[0]);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return fx_leaf_burst_iso;
},
function(){
const fx_heart_pop_iso = (() => {
  // ハート弾け　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.50) => {
    const b = rgb(h), D = [56, 16, 48], B = [255, 246, 248];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#2b1428")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, sparks, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const scr = (x, y, z) => {
    const w = world(x, y, z);
    return [Math.round(OX + w[0] - w[1]), Math.round(OY + (w[0] + w[1]) * 0.5 - w[2])];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0]*ax + M[3]*ay + M[6]*az; oy = M[1]*ax + M[4]*ay + M[7]*az; oz = M[2]*ax + M[5]*ay + M[8]*az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
    const ex = dx/rx, ey = dy/ry, ez = dz/rz;
    const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
    if (D < 0) return false;
    hs = (-B + Math.sqrt(D)) / A;
    const nx = (x + hs*ex)/rx, ny = (y + hs*ey)/ry, nz = (z + hs*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
    hnx = nx/l; hny = ny/l; hnz = nz/l;
    hlx = ox + hs*dx; hly = oy + hs*dy; hlz = oz + hs*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const redH   = ramp("#ee2f4c", 0.50);
  const roseH  = ramp("#ff5e8c", 0.44);
  const pinkH  = ramp("#ff8db6", 0.42);
  const hiW    = flat("#ffe8f2");
  const sparkY = pk(rgb("#ffe66d"));

  function heart(cx, cy, cz, sc, mat, tilt, detail) {
    setRot(mul(Rx(0.18), Rz(tilt)), [cx, cy, cz], [0, 0, 0]);
    grp(() => {
      ell(cx - 5.0 * sc, cy, cz + 4.2 * sc, 5.6 * sc, 4.4 * sc, 5.2 * sc, mat, (x, y, z) =>
        (x < cx - 4.8 * sc && y > cy + 1.8 * sc && z > cz + 5.2 * sc) ? hiW : mat);
      ell(cx + 5.0 * sc, cy, cz + 4.2 * sc, 5.6 * sc, 4.4 * sc, 5.2 * sc, mat);
      const n = detail ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1);
        ell(cx, cy, cz + (2.0 - u * 9.8) * sc, (8.5 - u * 6.8) * sc, (4.4 - u * 2.5) * sc, (4.6 - u * 3.2) * sc, mat);
      }
    }, true);
  }

  const orbs = [
    [-19, -2, 16, 0.42, 0.25, 0],
    [19, 1, 14, 0.46, -0.22, 6],
    [-21, 5, -2, 0.38, 0.30, 12],
    [20, 6, -3, 0.40, -0.32, 18],
    [-12, -5, -16, 0.36, 0.18, 24],
    [12, 4, -15, 0.42, -0.20, 30],
    [0, -4, 21, 0.38, 0.08, 15],
    [0, 6, -18, 0.34, -0.10, 3]
  ];

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const pulse = 1.0 + Math.sin(ph * 2) * 0.08;

    // 1. Center plump ruby-crimson 3D heart pulsing joyfully
    heart(0, 1.5, 0.5, 1.25 * pulse, redH, Math.sin(ph) * 0.06, true);

    // 2. Eight radial popping smaller pink & rose hearts expanding around in 3D!
    const mats = [pinkH, roseH];
    for (let k = 0; k < orbs.length; k++) {
      const [ox, oy, oz, sc, tilt, delay] = orbs[k];
      const u = ((t + delay) % N) / N;
      const spread = 0.68 + Math.sin(u * Math.PI) * 0.40;
      const s = sc * (0.82 + Math.sin(u * Math.PI) * 0.26);
      heart(ox * spread, oy * spread, oz * spread, s, mats[k % 2], tilt + Math.sin(ph + k) * 0.12, false);
    }

    curM = null; curT = null;
    const tw1 = (t - 4 + N) % N;
    if (tw1 < 8) star([-13, 3, 18], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 19 + N) % N;
    if (tw2 < 8) star([14, 3, -15], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        const row = y * S, sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      if (!r) continue;
      put(q[0], q[1], WHT);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? q[3] : WHT;
        put(q[0] - k, q[1], c); put(q[0] + k, q[1], c); put(q[0], q[1] - k, c); put(q[0], q[1] + k, c);
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return fx_heart_pop_iso;
},
function(){
const fx_anger_mark_iso = (() => {
  // 怒りマーク　12fps・24コマ（2:1アイソメトリック立体）
  const S = 80, N = 24;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.52) => {
    const b = rgb(h), D = [62, 16, 40], B = [255, 224, 220];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.56)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#2b1222"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const mul = (A, B) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return o;
  };

  let prims, curM, curT, nid, gid, strong;
  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0]*x + m[1]*y + m[2]*z + t[0], m[3]*x + m[4]*y + m[5]*z + t[1], m[6]*x + m[7]*y + m[8]*z + t[2]];
  };
  const add = (k, o) => {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  };
  const setRot = (M, pv, mv) => {
    const v = mv || [0, 0, 0];
    curM = M;
    curT = [
      pv[0] - (M[0]*pv[0] + M[1]*pv[1] + M[2]*pv[2]) + v[0],
      pv[1] - (M[3]*pv[0] + M[4]*pv[1] + M[5]*pv[2]) + v[1],
      pv[2] - (M[6]*pv[0] + M[7]*pv[1] + M[8]*pv[2]) + v[2]
    ];
  };
  const grp = (fn, ln) => { const g = gid, s = strong; gid = g || ++nid; strong = ln || s; fn(); gid = g; strong = s; };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz;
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
      const x = (ox - c[0])/rx, y = (oy - c[1])/ry, z = (oz - c[2])/rz;
      const ex = dx/rx, ey = dy/ry, ez = dz/rz;
      const A = ex*ex + ey*ey + ez*ez, B = x*ex + y*ey + z*ez, C = x*x + y*y + z*z - 1, D = B*B - A*C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s*ex)/rx, ny = (y + s*ey)/ry, nz = (z + s*ez)/rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx/l; hny = ny/l; hnz = nz/l;
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const redV  = ramp("#ee343c", 0.54);
  const redHi = flat("#ffd0cc");

  function build(t) {
    // Double snappy comic twitch pulse ("piku! piku!") per 24 frames!
    let sc = 1.0, glow = 0;
    if (t >= 1 && t <= 4) { sc = 1.13 - Math.abs(t - 2.5) * 0.05; glow = 1; }
    else if (t >= 7 && t <= 10) { sc = 1.18 - Math.abs(t - 8.5) * 0.06; glow = 1; }
    else sc = 1.0 + Math.sin((t / N) * Math.PI * 2) * 0.025;

    const M = mul(Rx(0.24), Rz(glow ? 0.05 * (t % 2 ? 1 : -1) : 0));
    setRot(M, [0, 0, 0], [0, 0, 0]);

    const gap = 5.4 * sc, armLen = 13.5 * sc, r = 4.2 * sc, depth = 3.9;

    // 4 smooth plump bent L-shaped crimson anger vein tubes framing a crisp center cross gap!
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        grp(() => {
          const pat = (x, y, z) => (y > 2.6 && glow) || (y > 3.3 && x < sx * gap + 2 && z > sz * gap + 2 && z > 0) ? redHi : redV;
          // Smooth corner bend knee cap
          ell(sx * gap, 0, sz * gap, r, depth, r, redV, pat);
          // Smooth horizontal arm bar + rounded outer cap
          box(sx * (gap + armLen * 0.5), 0, sz * gap, armLen * 0.5, depth, r * 0.94, redV, pat);
          ell(sx * (gap + armLen), 0, sz * gap, r * 0.94, depth, r * 0.94, redV, pat);
          // Smooth vertical arm bar + rounded outer cap
          box(sx * gap, 0, sz * (gap + armLen * 0.5), r * 0.94, depth, armLen * 0.5, redV, pat);
          ell(sx * gap, 0, sz * (gap + armLen), r * 0.94, depth, r * 0.94, redV, pat);
        }, true);
      }
    }

    // Small pulsing comic tension beads radiating at cardinal peaks during twitch
    if (glow) {
      ell(0, 0, 22.8, 1.8, 1.8, 1.8, redHi);
      ell(23.5, 0, 0, 1.8, 1.8, 1.8, redHi);
      ell(-23.5, 0, 0, 1.8, 1.8, 1.8, redHi);
      ell(0, 0, -22.8, 1.8, 1.8, 1.8, redHi);
    }
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.40 + 1, ry = p.r * 1.22 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.76;
      for (let y = ya; y <= yb; y++) {
        const row = y * S, sy = y + 0.5 - OY;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dep[i] >= far) continue;
          const sx = x + 0.5 - OX;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0]*hnx + M[1]*hny + M[2]*hnz;
            ny = M[3]*hnx + M[4]*hny + M[5]*hnz;
            nz = M[6]*hnx + M[7]*hny + M[8]*hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = r[shade((nx*LX + ny*LY + nz*LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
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
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) buf[i] = OUT;
      }
    }
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return fx_anger_mark_iso;
}
]);
