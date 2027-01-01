window.pixelBatch("9201-iso",[
function(){
const ui_zoom_reset_iso = (() => {
  // 倍率リセット　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 39, OY = 40;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.5) => {
    const b = rgb(h), D = [44, 20, 58], B = [255, 250, 234];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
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
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz, hin;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
          s = ia; hin = true;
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

  const rimBlue = ramp("#3b82e6", 0.56);
  const rimEdge = ramp("#224f9c", 0.58);
  const silver  = ramp("#b9cde8", 0.45);
  const lens    = ramp("#50b5ff", 0.36);
  const lensHi  = flat("#dcf6ff");
  const lensSh  = ramp("#2b7ed8", 0.42);
  const gold    = ramp("#f0b53e", 0.52);
  const grip    = ramp("#2855a8", 0.58);
  const frameW  = flat("#ffffff");
  const frameG  = flat("#fff08a");
  const sparkY  = pk(rgb("#ffe66d"));

  // Base 3D orientation: tilt lens face cleanly toward viewer (local +z -> front-left/up)
  const BASE_M = mul(Rz(-0.18), Rx(-1.12));

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 1.2;
    let snap = 0, locked = 0;
    if (t < 10) snap = Math.sin((t / 10) * Math.PI * 0.5) * 1.6;
    else if (t < 15) snap = 1.6 * (1 - (t - 10) / 5);
    else if (t < 24) { snap = -0.3 * Math.sin(((t - 15) / 9) * Math.PI); locked = 1; }
    else if (t < 36) locked = Math.max(0, 1 - (t - 24) / 12);
    const sweep = ((t % 24) / 24) * 48 - 24;

    const M = mul(BASE_M, Ry(Math.sin(phase) * 0.04));
    setRot(M, [0, 0, 0], [-1, 0, 0 + bob]);

    const lc = [-5.0, -4.5, 0];

    // Outer blue housing ring (deep rich isometric bezel)
    grp(() => {
      ring(lc[0], lc[1], -4.0, 4.0, 17.8, 13.4, rimBlue, (x, y, z) => {
        const d = Math.hypot(x - lc[0], y - lc[1]);
        if (Math.abs(z) > 2.9 && d > 15.0 && d < 16.9) return rimEdge;
        return rimBlue;
      });
      ring(lc[0], lc[1], 3.1, 4.6, 14.0, 12.6, silver);
    }, true);

    // Glossy sky-blue curved glass lens disc inside
    grp(() => {
      cyl(lc[0], lc[1], -1.6, 2.0, 13.0, 13.0, lens, (x, y, z, i, nz) => {
        if (nz < 0.5) return lensSh;
        const u = x - lc[0], v = y - lc[1];
        const band = u * 0.72 - v * 0.68 - sweep * 0.8;
        if (band > -2.0 && band < 1.1) return lensHi;
        const rr = Math.hypot(u, v);
        if (rr > 10.6) return lensSh;
        if (Math.hypot(u + 5.2, v + 5.0) < 3.4) return lensHi;
        return lens;
      });
    }, false);

    // 4 crisp thin 3D square reset corner brackets floating cleanly over the blue lens
    const s = 6.2 + snap;
    const arm = 3.9, th = 0.82, bz0 = 2.0, bz1 = 3.7;
    const bMat = locked > 0.55 ? frameG : frameW;
    grp(() => {
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          box(lc[0] + sx * (s - arm * 0.5), lc[1] + sy * s, (bz0 + bz1) * 0.5, arm * 0.5, th, (bz1 - bz0) * 0.5, bMat);
          box(lc[0] + sx * s, lc[1] + sy * (s - arm * 0.5), (bz0 + bz1) * 0.5, th, arm * 0.5, (bz1 - bz0) * 0.5, bMat);
        }
      }
      box(lc[0], lc[1], 2.8, 1.1, 1.1, 0.8, locked > 0.35 ? frameG : frameW);
    }, false);

    // Metallic gold ferrule collar + blue ergonomic handle extending down-right (hAngle = +0.58)
    const hAngle = 0.58;
    const hx = Math.cos(hAngle), hy = Math.sin(hAngle);
    const H_M = mul(M, mul(Rz(hAngle), Ry(Math.PI / 2)));
    setRot(H_M, [0, 0, 0], world(lc[0] + hx * 16.9, lc[1] + hy * 16.9, 0));
    grp(() => {
      cyl(0, 0, 0, 4.6, 4.0, 4.5, gold, (x, y, z) => (z > 1.8 && z < 2.8) ? silver : gold);
      cyl(0, 0, 4.4, 17.5, 4.1, 4.9, grip, (x, y, z) => {
        if (z > 7.6 && z < 9.0) return rimBlue;
        if (z > 11.8 && z < 13.2) return rimBlue;
        return grip;
      });
      ell(0, 0, 17.5, 4.9, 4.9, 3.2, rimBlue);
    }, true);

    setRot(M, [0, 0, 0], [-1, 0, 0 + bob]);
    const tw1 = (t - 15 + N) % N;
    if (tw1 < 9) star([lc[0] - 9.5, lc[1] - 9.5, 6.2], [0, 1, 2, 3, 3, 2, 1, 0, 0][tw1], WHT);
    const tw2 = (t - 20 + N) % N;
    if (tw2 < 8) star([lc[0] + 9.0, lc[1] + 8.5, 5.8], [0, 1, 2, 3, 2, 1, 0, 0][tw2], sparkY);
    const tw3 = (t - 34 + N) % N;
    if (tw3 < 7) star([lc[0] + 10.5, lc[1] - 9.0, 5.6], [0, 1, 2, 2, 1, 0, 0][tw3], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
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
return ui_zoom_reset_iso;
},
function(){
const ui_pin_remove_iso = (() => {
  // ピン留め解除　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), D = [46, 18, 54], B = [255, 248, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.28), mix(b, B, 0.62)].map(pk);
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
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.28, LY = 0.52, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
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

  const pinRed  = ramp("#ef4b54", 0.56);
  const pinHi   = flat("#ffd4d8");
  const steel   = ramp("#c6d1e0", 0.50);
  const slashG  = ramp("#9ba3b4", 0.52);
  const slashHi = flat("#f4f8ff");
  const sparkC  = pk(rgb("#e8f2ff"));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const lift = Math.sin(ph) * 2.2;
    const sweep = ((t % 24) / 24) * 76 - 38;

    // 1. Red 3D pushpin tilted diagonally (head upper-right, needle pointing lower-left)
    const pinM = mul(Rz(-0.68), Ry(0.36));
    setRot(pinM, [0, 0, 0], [3, -3, 1 + lift]);
    grp(() => {
      cyl(0, 0, -29, -12, 0.35, 2.2, steel);
      cyl(0, 0, -12, -5.5, 11.4, 8.2, pinRed, (x, y, z) => {
        if (y > 4 && x < 2 && z > -10) return pinHi;
        return pinRed;
      });
      ell(0, 0, -11.5, 11.3, 11.3, 2.6, pinRed);
      cyl(0, 0, -6.0, 9.0, 6.2, 5.4, pinRed, (x, y, z) => (y > 2.2 && x < 1.5 && z > -3) ? pinHi : pinRed);
      cyl(0, 0, 8.5, 14.5, 9.4, 10.2, pinRed, (x, y, z) => {
        if (z > 13.4 && Math.hypot(x + 2, y - 2) < 4.5) return pinHi;
        return pinRed;
      });
      ell(0, 0, 14.2, 10.2, 10.2, 3.0, pinRed);
    }, true);

    // 2. Bold metallic-gray 3D cancel slash bar running diagonally across screen (upper-left -> lower-right)
    const barM = mul(Rz(-0.785), Ry(2.356));
    setRot(barM, [0, 0, 0], [9, 9, 1]);
    const barPat = (x, y, z) => {
      const b = z - sweep;
      if (b > -3.6 && b < 2.4) return slashHi;
      return slashG;
    };
    grp(() => {
      cyl(0, 0, -25.0, 25.0, 4.4, 4.4, slashG, barPat);
      ell(0, 0, -25.0, 4.4, 4.4, 4.0, slashG, barPat);
      ell(0, 0, 25.0, 4.4, 4.4, 4.0, slashG, barPat);
    }, true);

    // Sparkles on slash highlight & pushpin cap
    setRot(barM, [0, 0, 0], [9, 9, 1]);
    const tw1 = (t - 8 + N) % N;
    if (tw1 < 8) star([0, 4.5, -18], [0, 1, 2, 3, 2, 1, 0, 0][tw1], WHT);
    const tw2 = (t - 22 + N) % N;
    if (tw2 < 8) star([0, 4.5, 16], [0, 1, 2, 3, 2, 1, 0, 0][tw2], sparkC);
    setRot(pinM, [0, 0, 0], [3, -3, 1 + lift]);
    const tw3 = (t - 35 + N) % N;
    if (tw3 < 7) star([0, 0, 19], [0, 1, 2, 2, 1, 0, 0][tw3], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return ui_pin_remove_iso;
},
function(){
const gui_auto_save_iso = (() => {
  // オートセーブ　12fps・36コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), D = [40, 20, 56], B = [255, 250, 236];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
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
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      pl.push(a, 0, b, d);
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
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };

  const LX = -0.25, LY = 0.55, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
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

  const diskBlue = ramp("#3b73df", 0.56);
  const diskDark = ramp("#24428d", 0.56);
  const shutter  = ramp("#c6d2e6", 0.45);
  const labelW   = ramp("#f4f7ff", 0.22);
  const lineBlue = flat("#8ca8dc");
  const ledOff   = ramp("#1c5842", 0.5);
  const ledOn    = flat("#62ff9f");
  const ledCore  = flat("#eafff0");
  const arrowW   = ramp("#eef4ff", 0.40);
  const arrowHi  = flat("#ffffff");

  // Floppy disk profile with classic chamfered upper-right corner
  const bodyPts = [[-12.0, -12.6], [12.0, -12.6], [12.0, 9.2], [8.6, 12.6], [-12.0, 12.6]];

  function drawArcArrow(angleOff, tiltM) {
    const R = 23.0, segs = 16, span = Math.PI * 0.62;
    const th = 2.3;
    setRot(tiltM, [0, 0, 0], [0, 0, 0]);
    grp(() => {
      for (let i = 0; i < segs; i++) {
        const a0 = angleOff + (i / segs) * span - 0.03;
        const a1 = angleOff + ((i + 1) / segs) * span + 0.03;
        const cy = 2.0 + Math.sin((a0 + a1) * 0.5) * 3.8;
        const rInner = R - th, rOuter = R + th;
        ypr(cy - 1.9, cy + 1.9, [
          [Math.cos(a0)*rInner, Math.sin(a0)*rInner],
          [Math.cos(a0)*rOuter, Math.sin(a0)*rOuter],
          [Math.cos(a1)*rOuter, Math.sin(a1)*rOuter],
          [Math.cos(a1)*rInner, Math.sin(a1)*rInner]
        ], i > segs - 4 ? arrowHi : arrowW);
      }
      const ae = angleOff + span;
      const tipA = ae + 0.30;
      const ey = 2.0 + Math.sin(ae) * 3.8;
      ypr(ey - 2.1, ey + 2.1, [
        [Math.cos(ae)*(R - 5.4), Math.sin(ae)*(R - 5.4)],
        [Math.cos(ae)*(R + 5.4), Math.sin(ae)*(R + 5.4)],
        [Math.cos(tipA)*R, Math.sin(tipA)*R]
      ], arrowHi);
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 0.8;
    const blink = (t % 12) < 6;

    // 1. Sturdy true-isometric blue floppy disk centered at origin
    curM = null; curT = [0, 0, bob];
    grp(() => {
      ypr(-3.4, 3.4, bodyPts, diskBlue, (x, y, z) => {
        if (Math.abs(x) > 11.2 || z < -11.6 || z > 11.6) return diskDark;
        return diskBlue;
      });
      box(-1.0, 3.6, 8.2, 7.2, 0.9, 4.3, shutter, (x, y, z) => {
        if (x > 1.8 && x < 4.2 && z > 6.0 && z < 10.2 && y > 3.9) return diskDark;
        return shutter;
      });
      box(0, 3.5, -5.2, 8.8, 0.75, 5.6, labelW, (x, y, z) => {
        if (y > 3.7) {
          if (z > -2.2 && z < -0.9 && x > -6.4 && x < 6.0) return lineBlue;
          if (z > -5.2 && z < -3.9 && x > -6.4 && x < 4.5) return lineBlue;
          if (z > -8.2 && z < -6.9 && x > -6.4 && x < 6.4) return lineBlue;
        }
        return labelW;
      });
      box(-9.2, 3.6, -9.6, 1.3, 0.7, 1.3, diskDark);
    }, true);

    box(9.2, 3.8, -9.4, 1.6, 0.9, 1.6, blink ? ledOn : ledOff);
    if (blink) ell(9.2, 4.7, -9.4, 1.1, 0.65, 1.1, ledCore);

    // 2. Two smooth 3D white curved arrow arcs orbiting around the floppy disk
    const tiltM = mul(Rx(0.22), Rz(-0.08));
    const spin = ph;
    drawArcArrow(spin, tiltM);
    drawArcArrow(spin + Math.PI, tiltM);
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return cv;
  };
})();
return gui_auto_save_iso;
},
function(){
const gui_fast_travel_iso = (() => {
  // ファストトラベル　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 46;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.50) => {
    const b = rgb(h), D = [44, 20, 56], B = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.28), mix(b, B, 0.62)].map(pk);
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

  const paper   = ramp("#f2d2a0", 0.44);
  const paperEd = ramp("#c69760", 0.50);
  const river   = ramp("#48a4f0", 0.35);
  const grass   = ramp("#56b85a", 0.40);
  const trail   = ramp("#d44f38", 0.42);
  const portalA = flat("#7ef6ff");
  const portalB = ramp("#2898f2", 0.38);
  const shaft   = ramp("#36a6ff", 0.44);
  const wingB   = ramp("#4ac2ff", 0.42);
  const wingHi  = flat("#e8fbff");
  const gold    = ramp("#ffcf4a", 0.42);
  const goldHi  = flat("#fff6be");
  const sparkC  = pk(rgb("#9ff8ff"));
  const sparkY  = pk(rgb("#ffe66d"));

  const mapPat = (x, y, z, i, nz) => {
    if (nz < 0.5) return paperEd;
    const d = Math.hypot(x, y);
    if (d < 5.0) return portalA;
    if (d < 7.6) return portalB;
    if (Math.abs(x - 8.5 + Math.sin(y * 0.28) * 2.6) < 1.8) return river;
    if (Math.abs(y + 3.5 + Math.sin(x * 0.25) * 2.2) < 1.1 && ((Math.floor(x + 30) % 4) < 2)) return trail;
    if (Math.hypot(x + 9.5, y - 4) < 3.4 || Math.hypot(x + 7, y + 7.5) < 3.0 || Math.hypot(x + 12, y - 1) < 2.6) return grass;
    if (Math.abs(x) > 15.8 || Math.abs(y) > 11.4) return paperEd;
    return paper;
  };

  function drawWing(side, flap, zLift) {
    // Spread wings purely left-right across viewer; reverse polygon order for side=-1 to keep CCW normals outward!
    const pivot = [side * 2.2, 0, 14 + zLift];
    const M = mul(Rz(-0.785), Ry(side * flap));
    setRot(M, pivot, [0, 0, zLift]);
    const fix = pts => side < 0 ? pts.slice().reverse() : pts;
    grp(() => {
      ypr(-1.2, 1.2, fix([
        [side * 2.0, 11.5], [side * 12.2, 17.0],
        [side * 19.6, 26.8], [side * 12.8, 25.6], [side * 2.0, 19.2]
      ]), wingB, (x, y, z) => (Math.abs(x) > 12.8 && z > 21.5) ? wingHi : wingB);
      ypr(-1.0, 1.0, fix([
        [side * 2.0, 9.2], [side * 10.6, 12.0],
        [side * 15.8, 19.2], [side * 9.8, 17.2], [side * 2.0, 14.0]
      ]), wingB);
      ypr(-0.8, 0.8, fix([
        [side * 2.0, 6.8], [side * 8.0, 7.6],
        [side * 11.8, 12.2], [side * 7.2, 11.0], [side * 2.0, 10.2]
      ]), wingHi);
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const flap = 0.28 * Math.sin(ph * 2);
    const lift = Math.sin(ph * 2) * 1.8;
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;

    // 1. Folded true 3D parchment map laid on the isometric ground plane (3 gentle V-fold panels!)
    curM = null; curT = null;
    grp(() => {
      box(0, 0, -0.5, 6.2, 12.2, 1.4, paper, mapPat);
      setRot(Ry(-0.18), [-6.0, 0, 0.9], [0, 0, 0]);
      box(-11.8, 0, -0.5, 6.2, 12.2, 1.4, paper, mapPat);
      setRot(Ry(0.18), [6.0, 0, 0.9], [0, 0, 0]);
      box(11.8, 0, -0.5, 6.2, 12.2, 1.4, paper, mapPat);
    }, true);

    // 2. Glowing concentric warp ring floating right on the map surface
    curM = null; curT = null;
    ring(0, 0, 1.0, 2.3 + pulse * 1.0, 7.8 + pulse * 1.2, 5.2 + pulse * 0.8, portalB, (x, y, z) => z > 1.6 ? portalA : portalB);

    // 3. Flying sleek cyan-and-gold winged arrow rising cleanly above the portal
    const arrM = Rz(-0.785);
    setRot(arrM, [0, 0, 0], [0, 0, lift]);
    grp(() => {
      box(0, 0, 13.5, 2.3, 2.1, 10.6, shaft, (x, y, z) => z < 7.2 ? portalA : shaft);
      box(0, 0, 23.6, 3.6, 2.5, 1.3, gold);
      ypr(-2.4, 2.4, [[-7.2, 24.0], [7.2, 24.0], [0, 35.6]], gold, (x, y, z) => z > 30.0 ? goldHi : gold);
    }, true);

    // 4. Flapping 3D wings spread wide left & right
    drawWing(-1, flap, lift);
    drawWing(1, flap, lift);

    // 5. Rising magic light motes & sparkles
    curM = null; curT = null;
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 9) % N) / N;
      const a = u * Math.PI * 2 + k * 1.57;
      const rr = 8.0 - u * 2.5;
      const pz = 3.5 + u * 26;
      if (u < 0.85) ell(Math.cos(a) * rr, Math.sin(a) * rr, pz, 1.15, 1.15, 1.15, k % 2 ? goldHi : portalA);
    }
    const tw1 = (t - 4 + N) % N;
    if (tw1 < 8) star([-10, -5, 27], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 18 + N) % N;
    if (tw2 < 8) star([10, 4, 23], [0, 1, 2, 3, 2, 1, 0, 0][tw2], sparkC);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return gui_fast_travel_iso;
},
function(){
const gui_inventory_bag_iso = (() => {
  // アイテム袋　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 39, OY = 54;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [46, 20, 48], B = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.55)].map(pk);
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
  const box = (cx, cy, cz, a, b, c, mat, pat) => {
    add(0, {
      pl: [1,0,0,cx+a, -1,0,0,-(cx-a), 0,1,0,cy+b, 0,-1,0,-(cy-b), 0,0,1,cz+c, 0,0,-1,-(cz-c)],
      c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat
    });
  };
  const cyl = (cx, cy, z0, z1, r0, r1, mat, pat) => {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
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

  const leather = ramp("#9a5a30", 0.56);
  const darkL   = ramp("#66381e", 0.56);
  const trimL   = ramp("#bf7e45", 0.48);
  const rope    = ramp("#f4ca54", 0.44);
  const stitch  = flat("#e8c88c");
  const potionR = ramp("#ee3248", 0.52);
  const potionH = flat("#ffd8de");
  const glass   = ramp("#c6e6ff", 0.34);
  const cork    = ramp("#c89358", 0.48);
  const scroll  = ramp("#efe2c6", 0.38);

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph)) * 3.2;
    const tilt = Math.sin(ph) * 0.05;
    const M = mul(Ry(tilt), Rx(Math.sin(ph) * 0.04));

    setRot(M, [0, 0, 0], [-1, 0, hop]);

    // 1. Main plump rounded leather backpack body (standing upright in true 3D iso)
    grp(() => {
      box(0, 0, 11, 14.5, 10.2, 11, leather, (x, y, z) => {
        if (z < 2.6) return darkL;
        if (Math.abs(y - 10.2) < 0.5 && Math.abs(z - 15.8) < 0.8 && (Math.floor(x + 20) % 3) === 0) return stitch;
        return leather;
      });
      ell(0, 0, 21.5, 14.5, 10.6, 12.2, leather);
      ell(0, 0, 1.5, 14.5, 10.2, 3.0, darkL);
      // Gathered cloth mouth tied with gold drawstring cord + puffy dome sack crest
      cyl(0, 0, 28.0, 32.0, 9.2, 10.6, trimL);
      ell(0, 0, 32.8, 10.6, 8.8, 5.2, trimL);
      cyl(0, 0, 27.6, 30.2, 10.0, 10.0, rope);
      // Top leather handle loop behind the cinched mouth
      ell(-4.0, -3.5, 37.2, 2.2, 2.2, 4.0, darkL);
      ell(4.0, -3.5, 37.2, 2.2, 2.2, 4.0, darkL);
      box(0, -3.5, 40.4, 5.0, 1.6, 1.6, darkL);
      // Gold cord bow loops hanging down front-left face
      ell(-2.6, 10.5, 28.0, 3.3, 1.8, 2.0, rope);
      ell(2.6, 10.5, 28.0, 3.3, 1.8, 2.0, rope);
      cyl(-2.0, 10.8, 20.5, 27.4, 1.0, 1.2, rope);
      cyl(2.0, 10.8, 21.5, 27.4, 1.0, 1.2, rope);
    }, true);

    // 2. Front pocket pouch on left-front face with stitching & leather buckle strap
    grp(() => {
      box(0, 11.6, 8.8, 10.6, 3.4, 6.8, trimL, (x, y, z) => {
        if (y > 14.5 && Math.abs(z - 10.2) < 0.6 && (Math.floor(x + 20) % 3) === 0) return stitch;
        return trimL;
      });
      box(0, 12.0, 14.2, 11.0, 3.7, 2.1, darkL);
      box(-5.8, 14.8, 11.6, 1.6, 0.9, 3.8, rope);
      box(5.8, 14.8, 11.6, 1.6, 0.9, 3.8, rope);
    }, true);

    // 3. Left side pocket with tucked rolled parchment scroll
    grp(() => {
      box(-16.0, 1.0, 8.0, 3.8, 5.6, 6.4, darkL);
      cyl(-16.2, 0.8, 14.0, 26.8, 3.1, 3.2, scroll);
    }, true);

    // 4. Right side leather pocket holding the bright gleaming RED POTION bottle!
    grp(() => {
      box(16.4, 0.5, 7.2, 4.7, 6.2, 6.4, trimL);
      const pBob = Math.sin(ph) * 0.6;
      ell(16.6, 0.5, 17.0 + pBob, 6.1, 6.1, 6.3, potionR, (x, y, z) => {
        if (y > 3.2 && x < 16.0 && z > 18.2 + pBob) return potionH;
        return potionR;
      });
      cyl(16.6, 0.5, 22.4 + pBob, 26.8 + pBob, 2.8, 3.1, glass);
      cyl(16.6, 0.5, 26.4 + pBob, 30.2 + pBob, 2.4, 2.9, cork);
    }, true);

    const tw1 = (t - 6 + N) % N;
    if (tw1 < 8) star([17.5, 6.8, 21.0], [0, 1, 2, 3, 2, 1, 0, 0][tw1], WHT);
    const tw2 = (t - 22 + N) % N;
    if (tw2 < 7) star([15.2, 4.8, 28.5], [0, 1, 2, 2, 1, 0, 0][tw2], pk(rgb("#ffe885")));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.38 + 1, ry = p.r * 1.18 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.74;
      const m0=M?M[0]:1,m1=M?M[1]:0,m2=M?M[2]:0,m3=M?M[3]:0,m4=M?M[4]:1,m5=M?M[5]:0,m6=M?M[6]:0,m7=M?M[7]:0,m8=M?M[8]:1;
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
          const nx = M ? (m0*hnx + m1*hny + m2*hnz) : hnx;
          const ny = M ? (m3*hnx + m4*hny + m5*hnz) : hny;
          const nz = M ? (m6*hnx + m7*hny + m8*hnz) : hnz;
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
return gui_inventory_bag_iso;
},
function(){
const gui_equipment_slot_iso = (() => {
  // 装備画面アイコン　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), D = [40, 18, 52], B = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.46), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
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

  const gold    = ramp("#edb840", 0.52);
  const goldHi  = flat("#fff6ba");
  const navy    = ramp("#1e2d62", 0.54);
  const shieldB = ramp("#2e73df", 0.50);
  const shieldH = flat("#a8d8ff");
  const silver  = ramp("#dce6f4", 0.44);
  const bladeH  = flat("#ffffff");
  const gripBr  = ramp("#6e3c24", 0.54);
  const ruby    = ramp("#ec2e4e", 0.48);
  const sparkY  = pk(rgb("#ffe66d"));

  // Base orientation: circular golden medallion upright in xz plane tilted slightly back
  const RING_M = mul(Rx(0.24), Rx(-Math.PI / 2));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.9;
    const sweep = ((t % 24) / 24) * 54 - 27;

    // 1. Thick circular golden medallion ring + recessed deep navy inner field
    setRot(RING_M, [0, 0, 0], [0, 0, bob]);
    grp(() => {
      ring(0, 0, -3.5, 3.5, 22.8, 17.6, gold);
      cyl(0, 0, -2.5, 0.8, 18.0, 18.0, navy);
    }, true);

    // 4 ruby studs mounted at cardinal positions on the golden rim
    setRot(Rx(0.24), [0, 0, 0], [0, 0, bob]);
    for (const [rx, rz] of [[0, 20.2], [0, -20.2], [20.2, 0], [-20.2, 0]]) {
      ell(rx, 3.8, rz, 2.2, 1.5, 2.2, ruby);
    }

    // 2. Royal-blue 3D heraldic heater shield with gold rim and cross
    const shPat = (x, y, z) => {
      const sh = x + z - sweep * 0.9;
      if (sh > -2.0 && sh < 1.2 && y > 3.2) return shieldH;
      if (Math.abs(x) < 1.7 && z > -8.2 && z < 9.2 && y > 3.0) return gold;
      if (Math.abs(z - 2.0) < 1.7 && Math.abs(x) < 7.2 && y > 3.0) return gold;
      return shieldB;
    };
    const shieldPts = [[-10.4, 10.4], [10.4, 10.4], [9.6, -2.6], [0, -13.0], [-9.6, -2.6]];
    grp(() => {
      ypr(0.8, 3.6, [[-11.8, 11.8], [11.8, 11.8], [11.0, -3.0], [0, -14.6], [-11.0, -3.0]].slice().reverse(), gold);
      ypr(1.6, 4.4, shieldPts.slice().reverse(), shieldB, shPat);
    }, true);

    // 3. Diagonal gleaming silver broadsword crossing proudly in front of the shield
    const swM = mul(Rx(0.24), Ry(-0.76));
    setRot(swM, [0, 0, 0], [0, 6.8, bob]);
    const bladePat = (x, y, z) => {
      const b = z - sweep;
      if (b > -2.5 && b < 1.8) return bladeH;
      if (Math.abs(x) < 0.85) return bladeH;
      return silver;
    };
    grp(() => {
      ypr(-1.6, 1.6, [[-3.4, -7.2], [3.4, -7.2], [2.7, 16.5], [0, 23.5], [-2.7, 16.5]], silver, bladePat);
      box(0, 0, -7.8, 8.2, 2.3, 1.8, gold);
      cyl(0, 0, -17.8, -9.2, 1.9, 2.1, gripBr);
      ell(0, 0, -19.2, 3.1, 2.8, 2.9, gold, (x, y, z) => z < -20.2 ? goldHi : gold);
    }, true);

    // Sparkles on sword tip & rim gem
    const tw1 = (t - 6 + N) % N;
    if (tw1 < 8) star([0, 2.5, 22.0], [0, 1, 2, 3, 2, 1, 0, 0][tw1], WHT);
    setRot(Rx(0.24), [0, 0, 0], [0, 0, bob]);
    const tw2 = (t - 24 + N) % N;
    if (tw2 < 8) star([16, 4.5, 14], [0, 1, 2, 3, 2, 1, 0, 0][tw2], sparkY);
    const tw3 = (t - 36 + N) % N;
    if (tw3 < 7) star([-16, 4.5, -13], [0, 1, 2, 2, 1, 0, 0][tw3], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return gui_equipment_slot_iso;
},
function(){
const gui_magic_book_ui_iso = (() => {
  // 魔法メニュー　12fps・48コマ（2:1アイソメトリック立体）
  const S = 80, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 40, OY = 52;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [44, 18, 56], B = [255, 248, 228];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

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

  const cover  = ramp("#5d2b8a", 0.56);
  const coverD = ramp("#3b1a5c", 0.58);
  const gold   = ramp("#f4c44e", 0.45);
  const goldH  = flat("#fff6b6");
  const page   = ramp("#faf0d8", 0.34);
  const pageE  = ramp("#d4be98", 0.46);
  const inkP   = flat("#7b58a6");
  const ribbon = ramp("#e8365c", 0.50);
  const cyanH  = flat("#9cf4ff");
  const pinkH  = flat("#ff9ee2");
  const sparkY = pk(rgb("#ffe66d"));
  const sparkC = pk(rgb("#9ff8ff"));

  const pagePat = (x, y, z, i, nz) => {
    if (nz < 0.5) return (Math.floor(z * 2) % 2 === 0) ? page : pageE;
    if (Math.abs(y) < 9.5 && Math.abs(x) > 3.2 && Math.abs(x) < 12.2) {
      const row = Math.floor(y + 10);
      if (row % 3 === 1) return inkP;
    }
    return page;
  };

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph * 2) * 1.3;
    // Flip a single creamy page cleanly from right side to left side over frames 0..32
    const flipU = t < 32 ? t / 32 : 0;
    const flipAng = 0.25 + flipU * (Math.PI - 0.5);

    const YAW = Rz(-0.74);

    // Central spine block & red silk bookmark ribbon draping forward
    setRot(YAW, [0, 0, 0], [0, 0, bob]);
    grp(() => {
      box(0, 0, 0.5, 2.8, 15.6, 2.2, coverD);
      box(0, 16.4, 0.2, 2.0, 2.4, 2.8, ribbon);
      box(0, 17.6, -3.6, 1.9, 0.9, 3.0, ribbon);
    }, true);

    // Left cover & thick arched ivory page block (angled upward slightly)
    const L_M = mul(YAW, Ry(-0.22));
    setRot(L_M, [-1.8, 0, 1.2], [0, 0, bob]);
    grp(() => {
      box(-10.8, 0, 0.2, 10.4, 15.6, 1.5, cover, (x, y) => (Math.abs(x + 19.0) < 2.5 && Math.abs(y) > 12.6) ? gold : cover);
      box(-10.0, 0, 3.6, 9.2, 13.8, 2.5, page, pagePat);
    }, true);

    // Right cover & thick arched ivory page block
    const R_M = mul(YAW, Ry(0.22));
    setRot(R_M, [1.8, 0, 1.2], [0, 0, bob]);
    grp(() => {
      box(10.8, 0, 0.2, 10.4, 15.6, 1.5, cover, (x, y) => (Math.abs(x - 19.0) < 2.5 && Math.abs(y) > 12.6) ? gold : cover);
      box(10.0, 0, 3.6, 9.2, 13.8, 2.5, page, pagePat);
    }, true);

    // Smoothly flipping single glowing magic page
    if (t < 32) {
      const F_M = mul(YAW, Ry(-flipAng + 0.1));
      setRot(F_M, [0, 0, 5.6], [0, 0, bob]);
      box(8.8, 0, 5.6, 8.6, 13.2, 0.5, page, (x, y) => (Math.abs(y) < 9 && Math.abs(x - 8.8) < 5.0 && (Math.floor(y + 10) % 3 === 1)) ? inkP : page);
    }

    // Floating radiant golden magic stars & colorful particles rising above the open grimoire!
    setRot(YAW, [0, 0, 0], [0, 0, 0]);
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 9.6) % N) / N;
      const mx = Math.sin(u * Math.PI * 2 + k * 1.4) * 10.5;
      const my = Math.cos(u * Math.PI * 2 + k * 1.8) * 5.0;
      const mz = 9.0 + u * 25.0;
      const r = u < 0.15 ? 1.1 : u > 0.85 ? 0.9 : 1.7;
      if (k % 3 === 0) ell(mx, my, mz, r, r, r, goldH);
      else if (k % 3 === 1) ell(mx, my, mz, r * 0.9, r * 0.9, r * 0.9, cyanH);
      else ell(mx, my, mz, r * 0.9, r * 0.9, r * 0.9, pinkH);
    }
    const tw1 = (t - 4 + N) % N;
    if (tw1 < 10) star([-4, 0, 26], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 20 + N) % N;
    if (tw2 < 10) star([8, -2, 22], [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][tw2], sparkC);
    const tw3 = (t - 34 + N) % N;
    if (tw3 < 9) star([0, 3, 31], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw3], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return gui_magic_book_ui_iso;
},
function(){
const gui_map_compass_iso = (() => {
  // 全体マップ印　12fps・48コマ（2:1アイソメトリック立体）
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
  const ramp = (h, dk = 0.50) => {
    const b = rgb(h), D = [44, 20, 50], B = [255, 250, 230];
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

  const paper  = ramp("#f4dca6", 0.44);
  const edgeP  = ramp("#c6985e", 0.50);
  const river  = ramp("#48a4f0", 0.36);
  const pine   = ramp("#4a9e48", 0.46);
  const trail  = ramp("#d44536", 0.42);
  const brass  = ramp("#edb842", 0.50);
  const dial   = ramp("#fff7e2", 0.25);
  const tickD  = flat("#5b4a3a");
  const redN   = ramp("#ee3444", 0.46);
  const silN   = ramp("#dce5f2", 0.42);
  const sparkY = pk(rgb("#ffe66d"));

  const mapPat = (x, y, z) => {
    if (y < 0.8) return edgeP;
    if (Math.abs(x - 1 + Math.sin(z * 0.28) * 3.0) < 1.8 && z < 8 && z > -10) return river;
    if (Math.abs(z - 2 + Math.sin(x * 0.25) * 2.5) < 1.1 && ((Math.floor(x + 30) % 4) < 2)) return trail;
    if (Math.hypot(x + 11, z - 6) < 3.4 || Math.hypot(x + 12, z + 2) < 3.0 || Math.hypot(x + 8, z - 1) < 2.6) return pine;
    if (Math.abs(z) > 12.2 || Math.abs(x) > 20.0) return edgeP;
    return paper;
  };

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const sweep = ((t % 24) / 24) * 50 - 25;
    // Needle twirls swiftly then settles with a damped spring wobble back to NE
    let na = 0.72;
    if (t < 24) na = 0.72 + (t / 24) * Math.PI * 2;
    else na = 0.72 + Math.sin(((t - 24) / 24) * Math.PI * 4) * 0.42 * (1 - (t - 24) / 24);

    // 1. Tri-fold accordion parchment map standing gently angled in 3D isometric view
    const mapBase = mul(Rz(-0.56), Rx(0.20));
    grp(() => {
      setRot(mapBase, [0, 0, 0], [-5.5, -2, 3]);
      box(0, 0, 0, 7.6, 1.3, 13.8, paper, mapPat);
      setRot(mul(mapBase, Rz(0.42)), [-7.6, 0, 0], [-5.5, -2, 3]);
      box(-14.8, 0, 0, 7.6, 1.3, 13.8, paper, mapPat);
      setRot(mul(mapBase, Rz(-0.42)), [7.6, 0, 0], [-5.5, -2, 3]);
      box(14.8, 0, 0, 7.6, 1.3, 13.8, paper, mapPat);
    }, true);

    // 2. Chunky brass pocket compass overlapping the front-right corner of the map
    const cpPos = [9.0, 12.0, -5.5];
    const cpM = Rx(-1.18);
    setRot(mul(cpM, Ry(0)), [0, 0, 0], cpPos);
    grp(() => {
      ring(0, 0, -3.2, 3.2, 13.2, 9.8, brass, (x, y, z) => {
        const b = x - y - sweep * 0.6;
        return (z > 2.2 && b > -2 && b < 2) ? dial : brass;
      });
      cyl(0, 0, -2.5, 1.4, 10.2, 10.2, dial, (x, y) => {
        const d = Math.hypot(x, y);
        if (d > 7.2 && d < 9.4 && (Math.abs(x) < 1.1 || Math.abs(y) < 1.1)) return tickD;
        return dial;
      });
      // Top crown stem & suspension ring loop at local -y (screen up!)
      cyl(0, -14.2, -1.6, 1.6, 2.2, 2.2, brass);
      ring(0, -16.8, -1.2, 1.2, 3.6, 2.1, brass);
    }, true);

    // 3. Rotating 3D red & silver double-ended compass needle hovering over dial face
    const ndM = mul(cpM, Rz(na));
    setRot(ndM, [0, 0, 0], cpPos);
    grp(() => {
      // Build needle in xy plane (local +y = screen down, so -y = North red pointer!)
      for (let i = 0; i < 6; i++) {
        const y0 = -i * 1.45, w = 2.6 - i * 0.36;
        box(0, y0 - 0.7, 2.4, w, 0.9, 0.75, redN);
        box(0, -y0 + 0.7, 2.4, w, 0.9, 0.75, silN);
      }
      ell(0, 0, 2.8, 1.9, 1.9, 1.2, brass);
    }, true);

    // Sparkles on brass bezel & map corner
    const tw1 = (t - 10 + N) % N;
    if (tw1 < 8) star([7, -7, 4.5], [0, 1, 2, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 28 + N) % N;
    if (tw2 < 8) star([-8, 7, 4.5], [0, 1, 2, 3, 2, 1, 0, 0][tw2], WHT);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return gui_map_compass_iso;
},
function(){
const gui_daily_mission_iso = (() => {
  // デイリー任務　12fps・48コマ（2:1アイソメトリック立体）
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
    const b = rgb(h), D = [40, 20, 56], B = [255, 250, 232];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, B, 0.25), mix(b, B, 0.58)].map(pk);
  };
  const flat = h => { const c = pk(rgb(h)); return [c, c, c, c, c]; };
  const OUT = pk(rgb("#251728")), WHT = pk(rgb("#ffffff"));

  const Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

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
    }
    hs = s; hlx = ox + s*dx; hly = oy + s*dy; hlz = oz + s*dz;
    return true;
  }

  const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c; };

  const boardB  = ramp("#3470dc", 0.54);
  const boardDk = ramp("#204796", 0.56);
  const paper   = ramp("#f8fbff", 0.24);
  const silver  = ramp("#c6d2e4", 0.48);
  const clipDk  = ramp("#667696", 0.54);
  const starOff = ramp("#a4b0c6", 0.48);
  const starOn  = ramp("#ffb81c", 0.44);
  const starHi  = ramp("#ffda38", 0.30);
  const barOff  = ramp("#9cb0ce", 0.42);
  const barOn   = ramp("#4cb6ff", 0.36);
  const sparkY  = pk(rgb("#ffe66d"));

  // Rounded-corner clipboard silhouette in xz plane (CCW order)
  const boardPts = [[-15.2, -20.5], [15.2, -20.5], [17.4, -18.3], [17.4, 18.3], [15.2, 20.5], [-15.2, 20.5], [-17.4, 18.3], [-17.4, -18.3]];

  // Crisp raised 3D diamond/star badge built from two overlapping extruded bars/wedges
  function drawStarBadge(cx, cz, lit, pop) {
    const mat = lit > 0.7 ? starHi : lit > 0.2 ? starOn : starOff;
    const r = 4.2 + pop * 0.7;
    const y1 = 4.8 + pop * 1.4;
    grp(() => {
      ypr(2.8, y1, [[cx - r, cz - r * 0.48], [cx + r, cz - r * 0.48], [cx, cz + r * 1.05]], mat);
      ypr(2.8, y1, [[cx, cz - r * 1.05], [cx + r, cz + r * 0.48], [cx - r, cz + r * 0.48]], mat);
    }, true);
  }

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bob = Math.sin(ph) * 0.8;
    const M = Rx(0.20);
    setRot(M, [0, 0, 0], [0, 0, bob]);

    // 1. Thick blue isometric clipboard backing + crisp ivory sheet held on front
    grp(() => {
      ypr(-2.6, 2.3, boardPts, boardB, (x, y, z) => (Math.abs(x) > 15.6 || Math.abs(z) > 18.6) ? boardDk : boardB);
      box(0, 2.6, -1.0, 14.0, 0.9, 17.0, paper);
    }, true);

    // 2. Chunky chamfered silver spring clip clamped across top edge
    grp(() => {
      box(0, 2.9, 18.6, 8.4, 2.2, 3.3, silver);
      box(0, 2.7, 22.6, 3.9, 1.6, 2.4, silver, (x, y, z) => (Math.abs(x) < 1.3 && z > 21.8 && z < 23.8) ? clipDk : silver);
      box(0, 4.7, 16.8, 6.8, 0.9, 1.2, clipDk);
    }, true);

    // 3. Three golden mission star badges lighting cleanly top-to-bottom (with first 2 lit at frame 0!)
    const tt = (t + 16) % N;
    const zs = [8.2, -1.4, -11.0];
    for (let k = 0; k < 3; k++) {
      const start = k * 9 + 4;
      const lit = tt >= start && tt < 39 ? (tt < start + 5 ? 1 : 0.6) : 0;
      const pop = tt >= start && tt < start + 6 ? Math.sin(((tt - start) / 6) * Math.PI) : 0;
      drawStarBadge(-7.5, zs[k], lit, pop);
      box(5.0, 3.7, zs[k] + 1.2, 6.5, 0.75, 1.25, lit > 0.2 ? barOn : barOff);
      box(3.8, 3.6, zs[k] - 1.8, 5.2, 0.65, 0.95, barOff);
      if (tt >= start && tt < start + 7) {
        star([-7.5, 6.6, zs[k]], [1, 2, 3, 3, 2, 1, 0][tt - start], k === 2 ? WHT : sparkY);
      }
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
return gui_daily_mission_iso;
},
function(){
const gui_event_banner_iso = (() => {
  // イベント告知　12fps・36コマ（2:1アイソメトリック立体）
  const S = 80, N = 36;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const L = S * S;
  const col = new Uint32Array(L), lin = new Uint32Array(L), buf = new Uint32Array(L);
  const dep = new Float32Array(L), oid = new Int16Array(L), hard = new Uint8Array(L);
  const OX = 37, OY = 43;

  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const pk = c => (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0;
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const ramp = (h, dk = 0.54) => {
    const b = rgb(h), D = [44, 18, 52], B = [255, 248, 228];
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
  const tube = (cx, cy, z0, z1, r0, r1, w, zf, mat, pat) => {
    add(3, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0), w, zf], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  };
  const ell = (cx, cy, cz, rx, ry, rz, mat, pat) => {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  };
  const star = (p, r, c) => { const s = scr(p[0], p[1], p[2]); sparks.push([s[0], s[1], r, c]); };

  const LX = -0.26, LY = 0.54, LZ = 0.80, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.90 ? 4 : l > 0.60 ? 3 : l > 0.16 ? 2 : l > -0.40 ? 1 : 0;

  let hs, hnx, hny, hnz, hlx, hly, hlz, hin;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M; hin = false;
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
    } else if (p.k === 1 || p.k === 3) {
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
        if (p.k === 3) {
          const x = ux + s*dx, y = uy + s*dy, ri = q[4] + kk*(q[3] - q[2]) - q[6];
          if (x*x + y*y < ri*ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux*dx + uy*dy - kk*dz*v0, Ci = ux*ux + uy*uy - v0*v0;
            const Di = Bi*Bi - A*Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else {
              s = wall;
              const wx = ux + s*dx, wy = uy + s*dy, l = Math.hypot(wx, wy) || 1;
              hnx = -wx/l; hny = -wy/l; hnz = 0.15;
            }
          }
        }
      } else {
        if (sb < lo) return false;
        s = sb;
        const x = ux + s*dx, y = uy + s*dy, r = q[4] + kk*(oz + s*dz - q[2]);
        const l = Math.hypot(x, y, kk*r) || 1;
        hnx = x/l; hny = y/l; hnz = -kk*r/l;
      }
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

  const megaRed = ramp("#ee3b44", 0.54);
  const cream   = ramp("#fff0d4", 0.36);
  const coneIn  = ramp("#a62632", 0.55);
  const handle  = ramp("#363b4e", 0.55);
  const gold    = ramp("#ffd13a", 0.42);
  const goldHi  = flat("#fff6be");
  const cyan    = ramp("#48d4ff", 0.42);
  const pink    = ramp("#ff62c0", 0.42);
  const lime    = ramp("#78ec56", 0.42);
  const sparkY  = pk(rgb("#ffe66d"));

  // Aim megaphone bell mouth diagonally toward screen upper-right!
  const MEGA_M = mul(Rz(-0.785), Ry(1.12));

  function build(t) {
    const ph = (t / N) * Math.PI * 2;
    const bounce = Math.sin(ph * 3) * 1.4;
    const recoil = -Math.abs(Math.sin(ph * 3)) * 1.2;

    const M = mul(MEGA_M, Rx(Math.sin(ph * 3) * 0.04));
    setRot(M, [0, 0, 0], [-6 + recoil, 0, -2 + bounce]);

    // 1. Hollow flared red conical megaphone horn bell + crisp cream rim & rear cap
    grp(() => {
      tube(0, 0, -10, 12, 4.6, 13.8, 2.0, -6.0, megaRed, (x, y, z, inn) => {
        if (inn) return coneIn;
        if (z > 9.5) return cream;
        if (z < -7.5) return cream;
        return megaRed;
      });
      // Rounded dome rear cap with speaker grille ring
      ell(0, 0, -10.5, 4.8, 4.8, 3.6, handle);
      // Center acoustic bullet cone peeking inside hollow bell mouth
      ell(0, 0, -2.5, 3.2, 3.2, 2.8, gold);
    }, true);

    // 2. Dark charcoal ergonomic pistol grip handle & red trigger button cleanly UNDERNEATH horn (+x side points down!)
    grp(() => {
      box(9.2, 0, -2.5, 5.4, 2.7, 2.6, handle);
      box(14.2, 0, -0.5, 2.5, 2.5, 2.5, megaRed);
    }, true);

    // 3. Bursting 3D golden stars & spinning confetti ribbons shooting cleanly out of the bell mouth!
    const confMats = [gold, cyan, pink, lime];
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 6) % N) / N;
      const dist = 14.5 + u * 16.0;
      const spreadY = Math.sin(k * 2.1) * (2.8 + u * 6.5);
      const spreadX = Math.cos(k * 2.7) * (2.8 + u * 6.5);
      const cm = mul(M, mul(Ry(u * Math.PI * 2 + k), Rz(u * Math.PI * 3)));
      setRot(cm, [spreadX, spreadY, dist], [-6 + recoil, 0, -2 + bounce]);
      if (k % 2 === 0) box(spreadX, spreadY, dist, 2.1, 1.0, 2.1, confMats[k % 4]);
      else ell(spreadX, spreadY, dist, 2.0, 2.0, 2.0, k === 1 ? goldHi : confMats[k % 4]);
    }
    setRot(M, [0, 0, 0], [-6 + recoil, 0, -2 + bounce]);
    const tw1 = (t - 2 + N) % N;
    if (tw1 < 10) star([3, -6, 23], [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][tw1], sparkY);
    const tw2 = (t - 14 + N) % N;
    if (tw2 < 9) star([-5, 5, 20], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw2], WHT);
    const tw3 = (t - 25 + N) % N;
    if (tw3 < 9) star([8, 4, 27], [0, 1, 2, 3, 2, 1, 0, 0, 0][tw3], sparkY);
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      const bx = OX + (p.bc[0] - p.bc[1]), by = OY + (p.bc[0] + p.bc[1]) * 0.5 - p.bc[2];
      const rx = p.r * 1.42 + 2, ry = p.r * 1.24 + 2;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(S - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(S - 3, Math.ceil(by + ry));
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.78;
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
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin); if (!r) continue; }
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
return gui_event_banner_iso;
}
]);
