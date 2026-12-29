window.pixelBatch("7011-iso",[
function(){
const vintage_fire_pumper_iso = (() => {
  // 真鍮ボイラーの馬引き蒸気消防車　12fps・48コマ（アイソメトリック立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [46, 18, 52], L = [255, 248, 222];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#9a92b8");

  let prims = [], mist = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2];
  }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) {
    o.k = k; o.id = gid || ++nid; o.s = strong;
    o.bc = o.c;
    prims.push(o);
  }
  function polyPlanesX(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([0, ey, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) {
      const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
      const [c, r] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: polyPlanesX(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff0a8")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][d], c); } }
  };

  const LX = -0.28, LY = 0.52, LZ = 0.81, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  const red = ramp("#c83333", 0.54);
  const redTrim = ramp("#a02226", 0.56);
  const brass = ramp("#dfb03e", 0.46);
  const brassLit = ramp("#f5d66b", 0.35);
  const brassDk = ramp("#9a6d20", 0.54);
  const iron = ramp("#3a394b", 0.56);
  const ironRim = ramp("#56566e", 0.48);
  const seatLeather = ramp("#66312a", 0.56);
  const lampGlow = flat("#fff0a8");
  const rivetDark = flat("#664416");

  // Polygon circle helper for 3D spoked wheel xpr
  function wheelPoly(cy, cz, R) {
    const pts = [];
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      pts.push([cy + Math.cos(a) * R, cz + Math.sin(a) * R]);
    }
    return pts;
  }

  function drawWheel(x0, x1, cy, cz, R, spin) {
    const pat = (x, y, z) => {
      const dy = y - cy, dz = z - cz;
      const r = Math.hypot(dy, dz);
      if (r > R - 1.35) return iron;
      if (r > R - 2.65) return red;
      if (r < 2.2) return brassLit;
      if (r < 3.0) return brassDk;
      const ang = Math.atan2(dz, dy) - spin;
      const spoke = Math.abs(Math.sin(ang * 4.0));
      if (spoke < 0.24) return brass;
      return null;
    };
    S.xpr(x0, x1, wheelPoly(cy, cz, R), iron, pat);
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const spin = phase * 2.0; // Two full wheel revolutions per loop
    const chug = Math.sin(phase * 4.0) * 0.65;

    // 1. Iron undercarriage axles connecting left & right wheels
    S.box(0, -10.0, 9.8, 10.5, 1.4, 1.3, iron);
    S.box(0, 12.2, 6.8, 10.0, 1.3, 1.2, iron);

    // 2. Main crimson wooden chassis deck & decorative gold pinstripe
    S.grp(() => {
      S.box(0, 1.5, 11.2 + chug, 8.2, 18.0, 2.2, red, (x, y, z) => {
        if (Math.abs(z - (11.2 + chug)) < 0.55) return brass;
        return red;
      });
      // Lower rear iron boiler skirt underframe
      S.box(0, -10.0, 9.2 + chug, 7.6, 7.6, 2.2, iron);
      // Front curving hitch tongue bars extending out lower-left
      S.box(-3.6, 21.5, 8.6 + chug * 0.6, 0.9, 5.2, 0.9, ironRim);
      S.box(3.6, 21.5, 8.6 + chug * 0.6, 0.9, 5.2, 0.9, ironRim);
      S.box(0, 25.0, 8.6 + chug * 0.6, 4.4, 0.85, 0.85, brassDk);
    });

    // 3. Red driver's seat box, backrest, hose reel box & side brass lamps
    S.line_(() => {
      S.grp(() => {
        // Front footboard step
        S.box(0, 17.5, 13.0 + chug, 7.4, 3.4, 1.1, redTrim);
        // Driver seat chest
        S.box(0, 11.6, 16.0 + chug, 7.0, 5.4, 3.6, red);
        S.box(0, 11.6, 19.6 + chug, 7.2, 5.2, 0.9, seatLeather);
        // Driver backrest & side arms
        S.box(0, 7.0, 22.0 + chug, 7.0, 1.2, 2.6, redTrim);
        // Center midship brass pump dome cylinder & side crank wheel
        S.cyl(0, 2.2, 13.0 + chug, 21.5 + chug, 3.4, 2.8, brass);
        S.ell(0, 2.2, 21.5 + chug, 3.1, 3.1, 2.4, brassLit);
        S.box(-6.6, 2.2, 16.2 + chug, 1.5, 3.0, 2.6, ironRim);
        S.box(6.6, 2.2, 16.2 + chug, 1.5, 3.0, 2.6, ironRim);
        // Glowing brass headlamps flanking the front seat
        for (const sx of [-7.8, 7.8]) {
          S.box(sx, 14.5, 19.0 + chug, 1.4, 1.8, 2.1, brass);
          S.ell(sx, 16.2, 19.0 + chug, 1.2, 0.9, 1.2, lampGlow);
        }
      });
    });

    // 4. Tall gleaming vertical brass steam boiler at rear + stepped dome + smokestack chimney
    const boilerZ = 12.2 + chug;
    S.line_(() => {
      S.grp(() => {
        const boilerPat = (x, y, z) => {
          const ang = Math.atan2(y + 9.8, x);
          // Riveted horizontal brass bands
          if (Math.abs(z - (boilerZ + 6.5)) < 0.7 || Math.abs(z - (boilerZ + 14.0)) < 0.7 || Math.abs(z - (boilerZ + 1.0)) < 0.8) {
            return Math.sin(ang * 12) > 0.72 ? rivetDark : brassDk;
          }
          // Bright specular gleam column curving around the brass drum
          if (ang > 1.35 && ang < 1.85) return brassLit;
          if (ang > -0.35 && ang < 0.25) return brassDk;
          return brass;
        };
        S.cyl(0, -9.8, boilerZ, boilerZ + 16.8, 7.6, 7.4, brass, boilerPat);
        // Stepped domed crown cap
        S.cyl(0, -9.8, boilerZ + 16.8, boilerZ + 19.2, 7.8, 6.2, brassDk);
        S.ell(0, -9.8, boilerZ + 19.2, 6.2, 6.2, 3.6, brassLit);
        // Slender tapered smokestack chimney with flared brass collar
        S.cyl(0, -9.8, boilerZ + 21.8, boilerZ + 30.8, 2.7, 2.2, iron);
        S.cyl(0, -9.8, boilerZ + 30.4, boilerZ + 32.8, 2.9, 3.6, brassLit);
        S.cyl(0, -9.8, boilerZ + 32.2, boilerZ + 33.4, 3.6, 2.9, iron);
      });
    });

    // 5. Four true 3D spoked wheels (large rear under boiler, smaller front under seat)
    S.line_(() => {
      // Near-side (+x) wheels
      drawWheel(8.2, 10.6, -10.0, 9.6, 9.4, spin);
      drawWheel(7.8, 9.9, 12.2, 6.8, 6.7, spin * 1.4);
      // Far-side (-x) wheels
      drawWheel(-10.6, -8.2, -10.0, 9.6, 9.4, spin);
      drawWheel(-9.9, -7.8, 12.2, 6.8, 6.7, spin * 1.4);
    });

    // 6. Puffy white steam clouds chugging steadily upward from the smokestack
    const tip = scr(0, -9.8, boilerZ + 33.5);
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % N) / N;
      const sx = Math.round(tip[0] + u * 11 + Math.sin(u * Math.PI * 2 + k) * 1.5);
      const sy = Math.round(tip[1] - 2 - u * 15);
      const r = u < 0.25 ? 2 : (u < 0.65 ? 3 : 2);
      if (u < 0.88) S.puff(sx, sy, r);
    }

    S.tw(t, 6, [4.5, -4.0, boilerZ + 12.0], hx("#fff3b0"));
    S.tw(t, 30, [2.0, -3.5, boilerZ + 20.0], hx("#fff3b0"));
  }

  function render(t) {
    prims = []; mist = []; sparks = []; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
      }
    }
    for (const m of mist) put(m[0], m[1], MIST);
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
return vintage_fire_pumper_iso;
},
function(){
const nesting_wooden_tables_iso = (() => {
  // 入れ子になる三連の木製小机　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 37, OY = 54, K = 0.92;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [44, 18, 46], L = [255, 244, 212];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.22), mix(b, L, 0.5)].map(pack);
  }
  const OUT = hx("#251728");

  let prims = [], nid = 0, gid = 0, strong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    }
  };

  const LX = -0.32, LY = 0.52, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let lo = -1e9, hi = 1e9, bi = -1;
    const P = p.pl;
    for (let i = 0; i < P.length; i += 4) {
      const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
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
    hlx = ox + hi * dx; hly = oy + hi * dy; hlz = oz + hi * dz;
    return true;
  }

  // Three warm wood species so all three nested tables separate crisply in depth
  const walnut = ramp("#8a4f28", 0.54);
  const walnutDk = ramp("#66381c", 0.56);
  const oak = ramp("#b47238", 0.5);
  const oakDk = ramp("#8a5324", 0.54);
  const pine = ramp("#d89a56", 0.45);
  const pineDk = ramp("#ae7538", 0.5);

  function woodPat(base, grain, cx, cy, zTop, shadowUnderY) {
    return (x, y, z, nz) => {
      if (nz > 0.5) {
        // Subtle shadow band cast on top surface when tucked under the larger table above
        if (shadowUnderY !== null && y < shadowUnderY) return grain;
        const plank = Math.sin((x - cx) * 1.45 + Math.sin((y - cy) * 0.25) * 1.4);
        if (plank > 0.72) return grain;
        return base;
      }
      // Subtle vertical wood grain streaks on legs & side aprons
      const streak = Math.sin((x + y) * 1.8 + z * 0.2);
      return streak > 0.75 ? grain : base;
    };
  }

  function buildTable(cx, cy, hw, hl, h, topT, legW, mainMat, darkMat, shadowUnderY) {
    S.grp(() => {
      const zBot = h - topT;
      // Sturdy tabletop slab
      S.box(cx, cy, h - topT * 0.5, hw, hl, topT * 0.5, mainMat, woodPat(mainMat, darkMat, cx, cy, h, shadowUnderY));
      // Recessed side and rear apron rails (open front face +y so nested table slides out smoothly!)
      const apH = 1.6;
      const apZ = zBot - apH * 0.5;
      S.box(cx - hw + legW + 0.5, cy, apZ, 0.75, hl - legW * 1.4, apH * 0.5, darkMat);
      S.box(cx + hw - legW - 0.5, cy, apZ, 0.75, hl - legW * 1.4, apH * 0.5, darkMat);
      S.box(cx, cy - hl + legW + 0.5, apZ, hw - legW * 1.4, 0.75, apH * 0.5, darkMat);
      // Four sturdy square corner legs grounded at z = 0
      const lx = hw - legW * 1.1;
      const ly = hl - legW * 1.1;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          S.box(cx + sx * lx, cy + sy * ly, zBot * 0.5, legW * 0.55, legW * 0.55, zBot * 0.5, mainMat, woodPat(mainMat, darkMat, cx, cy, h, null));
        }
      }
    }, true);
  }

  function build(t) {
    // Smooth eased slide-out and slide-back cycle for the smallest table
    const phase = (t / N) * Math.PI * 2;
    const raw = 0.5 - 0.5 * Math.cos(phase);
    const eased = raw * raw * (3 - 2 * raw);
    const slideY = eased * 11.5;

    // 1. Large walnut table (back upper)
    buildTable(0, -10.5, 14.5, 10.5, 31.0, 2.4, 2.1, walnut, walnutDk, null);

    // 2. Medium oak table (tucked halfway forward underneath)
    buildTable(0, -1.8, 11.4, 8.6, 22.8, 2.2, 1.9, oak, oakDk, -0.5);

    // 3. Small honey-pine table (smoothly glides forward & back out from under medium table)
    buildTable(0, 5.8 + slideY, 8.6, 6.8, 14.8, 2.0, 1.7, pine, pineDk, 6.8);
  }

  function render(t) {
    prims = []; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return nesting_wooden_tables_iso;
},
function(){
const carbon_transfer_sheet_iso = (() => {
  // 青く複写するカーボン紙セット　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 41, OY = 54, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [40, 22, 58], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.56)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) {
      const cap = [[0, 0, 1, z1], [0, 0, -1, -z0]];
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: polyPlanes(pts).concat(cap).flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#9ad6ff")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][d], c); } }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) {
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
        else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  const creamPaper = ramp("#efe5cc", 0.34);
  const carbon = ramp("#244292", 0.56);
  const carbonSheen = ramp("#3b6ad6", 0.42);
  const whitePaper = ramp("#f6f8ff", 0.24);
  const ruleLine = ramp("#9db8e6", 0.32);
  const marginRed = ramp("#d95962", 0.38);
  const copyBlue = flat("#2b66d4");
  const penRed = ramp("#d83b3a", 0.48);
  const penStripe = ramp("#ea6660", 0.4);
  const ferrule = ramp("#d8aa42", 0.44);
  const eraser = ramp("#e88ca0", 0.42);
  const woodCone = ramp("#dfbd8e", 0.38);
  const graphite = flat("#2f2a3d");

  const hexPts = [];
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    hexPts.push([Math.cos(a) * 3.1, Math.sin(a) * 3.1]);
  }

  function build(t) {
    // 48-frame writing progress (0..35 draws, 36..47 lifts & resets smoothly)
    const drawU = t < 36 ? t / 35 : 1.0 - (t - 36) / 12;
    const penLift = t < 36 ? 0 : Math.sin(((t - 36) / 12) * Math.PI) * 5.0;
    const drawX = -9.5 + drawU * 19.0;
    const drawY = -2.2 + Math.sin(drawU * Math.PI * 5.0) * 1.9;

    // 1. Bottom cream copy sheet angled cleanly showing blue carbon-transferred line
    S.rot(Rz(0.24), [0, 0, 0], [-2.0, 5.5, 0]);
    S.box(0, 0, 1.0, 15.0, 15.5, 1.0, creamPaper, (lx, ly, lz, nz) => {
      if (nz > 0.5 && t > 6 && t < 44) {
        const wave = Math.sin(lx * 0.65) * 1.8 + 8.8;
        if (Math.abs(ly - wave) < 0.7 && lx > -10 && lx < Math.min(9.5, -10 + drawU * 20)) return copyBlue;
      }
      return creamPaper;
    });
    S.end();

    // 2. Middle vivid deep-ultramarine carbon paper sheet peeking out diagonally
    const sheenShift = ((t / N) * 44) - 22;
    S.rot(Rz(-0.28), [0, 0, 0], [3.5, 1.2, 0]);
    S.box(0, 0, 3.0, 15.5, 16.0, 0.9, carbon, (lx, ly, lz, nz) => {
      if (nz > 0.5) {
        const band = Math.abs((lx - ly * 0.6) - sheenShift);
        if (band < 3.6) return carbonSheen;
      }
      return carbon;
    });
    S.end();

    // 3. Top white ruled stationery paper with red margin & crisp blue copy line drawn live!
    const lineProg = t < 36 ? drawX : 9.5;
    S.rot(Rz(-0.04), [0, 0, 0], [-2.5, -3.2, 0]);
    S.box(0, 0, 5.2, 15.5, 16.2, 1.0, whitePaper, (lx, ly, lz, nz) => {
      if (nz > 0.5) {
        // Red vertical margin line
        if (Math.abs(lx + 10.2) < 0.55) return marginRed;
        // Faint light-blue horizontal ruled lines
        const rule = ((ly + 14.0) % 4.4 + 4.4) % 4.4;
        if (rule < 0.5 && Math.abs(ly) < 13.0 && Math.abs(lx) < 13.6) return ruleLine;
        // Live dark-blue traced writing line on top paper matching pencil motion
        const waveY = -2.2 + Math.sin(((lx + 9.5) / 19.0) * Math.PI * 5.0) * 1.9;
        if (lx >= -9.5 && lx <= lineProg && Math.abs(ly - waveY) < 0.72) return copyBlue;
        // Already-completed upper transferred stroke
        const topWave = -7.6 + Math.sin((lx + 8.0) * 0.55) * 1.1;
        if (lx >= -8.0 && lx <= 9.0 && Math.abs(ly - topWave) < 0.65) return copyBlue;
      }
      return whitePaper;
    });
    S.end();

    // 4. Chunky 3D hexagonal red wooden pencil gliding smoothly over the stationery!
    const tipX = -2.5 + drawX;
    const tipY = -3.2 + drawY;
    const tipZ = 6.2 + penLift;
    const penM = mul(Rz(-0.52), Ry(0.56));
    S.rot(penM, [0, 0, 0], [tipX, tipY, tipZ]);
    S.grp(() => {
      // Graphite lead tip touching the top sheet
      S.cyl(0, 0, 0.0, 2.8, 0.3, 1.25, graphite);
      // Sharpened tan wood cone
      S.cyl(0, 0, 2.8, 8.2, 1.25, 3.05, woodCone);
      // Hexagonal painted red barrel with subtle highlight ridge
      S.vpr(8.2, 31.0, hexPts, penRed, (lx, ly, lz) => {
        if (lx < -1.2 && ly > 0.6) return penStripe;
        return penRed;
      });
      // Ribbed brass ferrule band
      S.cyl(0, 0, 31.0, 35.6, 3.15, 3.15, ferrule, (lx, ly, lz) => {
        return Math.abs(lz - 33.3) < 0.55 ? penRed : ferrule;
      });
      // Rounded pink rubber eraser dome
      S.cyl(0, 0, 35.6, 38.4, 2.9, 2.8, eraser);
      S.ell(0, 0, 38.4, 2.8, 2.8, 1.8, eraser);
    }, true);
    S.end();

    // Subtle blue magic sparkles as the carbon transfer appears below!
    S.tw(t, 12, [-1.5, 11.5, 2.6], hx("#88ccff"));
    S.tw(t, 28, [5.5, 6.2, 4.4], hx("#88ccff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
return carbon_transfer_sheet_iso;
},
function(){
const enamel_bread_bin_box_iso = (() => {
  // 丸蓋が開くクリーム色のブレッド缶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 53, K = 0.94;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [52, 24, 48], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  let prims = [], sparks = [], nid = 0, gid = 0, strong = false;
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    let sxa = 1e9, sxb = -1e9, sya = 1e9, syb = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
      const sx = p[0] - p[1], sy = (p[0] + p[1]) * 0.5 - p[2];
      if (sx < sxa) sxa = sx; if (sx > sxb) sxb = sx;
      if (sy < sya) sya = sy; if (sy > syb) syb = sy;
    }
    return [[(a + d) / 2, (b + e) / 2, (c + f) / 2], Math.hypot(d - a, e - b, f - c) / 2, [sxa, sxb, sya, syb]];
  }
  function scr(x, y, z) {
    return [Math.round(OX + K * (x - y)), Math.round(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = strong; o.bc = o.c; prims.push(o); }
  function polyPlanesX(pts) {
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      out.push([0, ey, -ex, ey * p[0] - ex * p[1]]);
    }
    return out;
  }
  const S = {
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const sx = cx - cy, sy = (cx + cy) * 0.5 - cz;
      const rx = a + b, ry = (a + b) * 0.5 + c;
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), bb: [sx - rx, sx + rx, sy - ry, sy + ry], mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) {
      const cap = [[1, 0, 0, x1], [-1, 0, 0, -x0]];
      const [c, r, bb] = bounds(pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])));
      add(0, { pl: polyPlanesX(pts).concat(cap).flat(), c, r, bb, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#fff0b8")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][d], c); } }
  };

  const LX = -0.3, LY = 0.54, LZ = 0.79, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    const ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  const cream = ramp("#f0e6d0", 0.38);
  const creamRim = ramp("#d8c8ab", 0.42);
  const creamLit = ramp("#faf6ea", 0.25);
  const innerCav = ramp("#4a332b", 0.58);
  const baseDark = ramp("#563b32", 0.56);
  const ventDark = flat("#3e2c26");
  const loaf = ramp("#c67830", 0.48);
  const loafScore = ramp("#e8aa54", 0.38);
  const knobRed = ramp("#d43838", 0.44);
  const chrome = ramp("#c6d2df", 0.45);
  const labelTeal = ramp("#5c8d8e", 0.45);

  // Rounded D-arch side cheek polygon in (y, z) plane (fast crisp curve)
  const sidePts = [[-13.5, 2.5], [13.5, 2.5], [13.5, 11.5]];
  const R = 17.5, CY = -4.0, CZ = 11.5;
  for (let i = 1; i <= 3; i++) {
    const a = (i / 4) * (Math.PI * 0.5);
    sidePts.push([CY + Math.cos(a) * R, CZ + Math.sin(a) * R]);
  }
  sidePts.push([CY, CZ + R]);
  sidePts.push([-13.5, 29.0]);

  const archBasePts = [[CY + 15.6, CZ], [CY + 17.6, CZ]];
  for (let i = 1; i <= 3; i++) {
    const a = (i / 4) * (Math.PI * 0.52);
    archBasePts.push([CY + Math.cos(a) * 17.6, CZ + Math.sin(a) * 17.6]);
  }
  archBasePts.push([CY - 1.2, CZ + 17.6]);
  archBasePts.push([CY - 1.5, CZ + 15.6]);
  const sidePlanes = polyPlanesX(sidePts).concat([[1, 0, 0, -15.6], [-1, 0, 0, 17.8]]).flat();
  const sidePlanesR = polyPlanesX(sidePts).concat([[1, 0, 0, 17.8], [-1, 0, 0, -15.6]]).flat();
  const [sideCL, sideRL, sideBBL] = bounds(sidePts.map(p => [-17.8, p[0], p[1]]).concat(sidePts.map(p => [-15.6, p[0], p[1]])));
  const [sideCR, sideRR, sideBBR] = bounds(sidePts.map(p => [15.6, p[0], p[1]]).concat(sidePts.map(p => [17.8, p[0], p[1]])));
  const archPlanes = polyPlanesX(archBasePts).concat([[1, 0, 0, 15.5], [-1, 0, 0, 15.5]]).flat();
  const [archC, archR, archBB] = bounds(archBasePts.map(p => [-15.5, p[0], p[1]]).concat(archBasePts.map(p => [15.5, p[0], p[1]])));

  // Cache static true-3D raycasted bread bin shell so moving door/knob/loaf stay blazing fast
  const statCol = new Uint32Array(len), statLin = new Uint32Array(len);
  const statDep = new Float32Array(len), statOid = new Int16Array(len), statHard = new Uint8Array(len);
  function buildStaticShell() {
    prims = []; nid = 0; gid = 0; strong = false;
    S.grp(() => {
      for (const sx of [-13.5, 13.5]) for (const sy of [-10.0, 10.0]) {
        S.box(sx, sy, 1.3, 2.3, 2.3, 1.3, baseDark);
      }
    });
    S.box(0, 0, 3.3, 17.8, 13.8, 1.3, baseDark);
    S.box(0, 0, 4.9, 17.2, 13.2, 0.7, creamRim);
    S.box(0, -12.6, 17.2, 17.4, 1.3, 12.2, cream, (x, y, z) => (y > -12.0 ? innerCav : cream));
    S.box(0, -8.8, 28.5, 17.4, 5.0, 1.3, cream);
    const cheekPat = (x, y, z) => {
      if (Math.abs(x) < 16.0) return innerCav;
      for (const vy of [-7.5, -3.5, 0.5]) if (Math.hypot(y - vy, z - 19.8) < 1.15) return ventDark;
      return z < 6.4 ? creamRim : cream;
    };
    S.line_(() => {
      add(0, { pl: sidePlanes, c: sideCL, r: sideRL, bb: sideBBL, mat: cream, pat: cheekPat });
      add(0, { pl: sidePlanesR, c: sideCR, r: sideRR, bb: sideBBR, mat: cream, pat: cheekPat });
    });
    statCol.fill(0); statDep.fill(-1e9); statOid.fill(0); statHard.fill(0);
    rasterPrims(statCol, statLin, statDep, statOid, statHard);
  }
  const baseNid = { n: 0 };

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(OX + K * p.bb[0] - 1));
        xb = Math.min(size - 3, Math.ceil(OX + K * p.bb[1] + 1));
        ya = Math.max(2, Math.floor(OY + K * p.bb[2] - 1));
        yb = Math.min(size - 3, Math.ceil(OY + K * p.bb[3] + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      const sx0 = (xa + 0.5 - OX) / K;
      const pl = p.pl, nP = pl ? pl.length : 0, pk = p.k;
      for (let y = ya; y <= yb; y++) {
        const sy = (y + 0.5 - OY) / K, row = y * size;
        for (let x = xa; x <= xb; x++) {
          const i = row + x;
          if (dArr[i] >= far) continue;
          const sx = sx0 + (x - xa) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (pk === 0) {
            let lo = -1e9, hi = 1e9, bi = -1;
            for (let j = 0; j < nP; j += 4) {
              const a = pl[j], b = pl[j + 1], c = pl[j + 2];
              const den = a + b + c, num = pl[j + 3] - (a * X0 + b * Y0);
              if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = j; } }
              else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
              else if (num < 0) { bi = -1; break; }
              if (hi < lo) { bi = -1; break; }
            }
            if (bi < 0) continue;
            hs = hi; hnx = pl[bi]; hny = pl[bi + 1]; hnz = pl[bi + 2];
            hlx = X0 + hi; hly = Y0 + hi; hlz = hi;
          } else if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          cArr[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
          lArr[i] = r[0];
        }
      }
    }
  }
  buildStaticShell();
  baseNid.n = nid;

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const wave = Math.max(0, Math.sin(phase - 0.3));
    const openAmt = wave * wave * (3 - 2 * wave);
    const doorMinA = 0.04 + openAmt * 0.9;
    if (doorMinA > 0.08) {
      S.line_(() => {
        S.grp(() => {
          S.box(0, -1.2, 7.6, 11.4, 6.2, 2.6, loaf);
          S.ell(0, -1.2, 10.6, 12.0, 6.4, 4.2, loaf, (x, y, z) => (((x + y * 0.45 + 24) % 5.4) < 1.1 && z > 11.4) ? loafScore : loaf);
        });
      });
    }
    S.line_(() => {
      add(0, { pl: archPlanes, c: archC, r: archR, bb: archBB, mat: cream, pat: (x, y, z) => {
        const dy = y - CY, dz = z - CZ;
        if (dy * dy + dz * dz < 237) return null;
        const a = Math.atan2(dz, dy);
        if (a < doorMinA) return null;
        const relA = a - doorMinA;
        if (relA > 0.32 && relA < 0.58) {
          if (Math.abs(x) < 6.8) return labelTeal;
          if (Math.abs(x) < 7.9) return creamRim;
        }
        const rib = ((relA * 9.0) % 1 + 1) % 1;
        if (rib < 0.14 && a < 0.95) return creamRim;
        return a > 0.85 ? creamLit : cream;
      } });
    });
    const knobR = 17.8;
    const ky = CY + Math.cos(doorMinA + 0.08) * knobR;
    const kz = CZ + Math.sin(doorMinA + 0.08) * knobR;
    S.line_(() => {
      S.grp(() => {
        S.ell(0, ky + 0.6, kz + 0.2, 2.2, 1.5, 2.2, chrome);
        S.ell(0, ky + 2.5, kz + 0.6, 3.1, 3.1, 3.1, knobRed);
      });
    });
    S.tw(t, 10, [-1.5, ky + 5.2, kz + 2.8], hx("#fff2d6"));
    S.tw(t, 34, [-10.0, 2.5, 26.8], hx("#fff9e8"));
  }

  function render(t) {
    prims = []; sparks = []; nid = baseNid.n; gid = 0; strong = false;
    build(t);
    col.set(statCol); lin.set(statLin); dep.set(statDep); oid.set(statOid); hard.set(statHard); buf.fill(0);
    rasterPrims(col, lin, dep, oid, hard);
    const near = [-1, 1, -size, size];
    for (let y = 10; y < 74; y++) {
      const row = y * size;
      for (let x = 8; x < 72; x++) {
        const i = row + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
return enamel_bread_bin_box_iso;
},
function(){
const convex_lens_ray_focus_iso = (() => {
  // 光を集める凸レンズ光路実験　12fps・48コマ（アイソメトリック立体）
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
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [38, 22, 58], L = [255, 250, 228];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.3), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    beam(p0, p1, halfR, mat, pat) {
      const tx = p1[0] - p0[0], ty = p1[1] - p0[1], tz = p1[2] - p0[2];
      const lenB = Math.hypot(tx, ty, tz) || 1;
      const yaw = Math.atan2(ty, tx);
      const pitch = -Math.asin(Math.max(-0.99, Math.min(0.99, tz / lenB)));
      const pm = [(p0[0] + p1[0]) * 0.5, (p0[1] + p1[1]) * 0.5, (p0[2] + p1[2]) * 0.5];
      const sxa = Math.min(p0[0] - p0[1], p1[0] - p1[1]) - halfR * 2;
      const sxb = Math.max(p0[0] - p0[1], p1[0] - p1[1]) + halfR * 2;
      const sya = Math.min((p0[0] + p0[1]) * 0.5 - p0[2], (p1[0] + p1[1]) * 0.5 - p1[2]) - halfR * 2;
      const syb = Math.max((p0[0] + p0[1]) * 0.5 - p0[2], (p1[0] + p1[1]) * 0.5 - p1[2]) + halfR * 2;
      S.rot(mul(Rz(yaw), Ry(pitch)), [0, 0, 0], pm);
      const hl = lenB * 0.52;
      const pl = [1, 0, 0, hl, -1, 0, 0, hl, 0, 1, 0, halfR, 0, -1, 0, halfR, 0, 0, 1, halfR, 0, 0, -1, halfR];
      add(0, { pl, c: [0, 0, 0], r: Math.hypot(hl, halfR, halfR), bb: [sxa, sxb, sya, syb], mat, pat });
      S.end();
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe666")]); }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      hnx = P[bi]; hny = P[bi + 1]; hnz = P[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  const rail = ramp("#414e6b", 0.54);
  const railTop = ramp("#5d6d90", 0.45);
  const tickWhite = flat("#dce8fa");
  const clamp = ramp("#333c54", 0.56);
  const lensBlue = ramp("#5ba8ea", 0.42);
  const lensSpec = flat("#e8f8ff");
  const lensEdge = ramp("#2e6db3", 0.48);
  const rayGold = ramp("#ffbe30", 0.25);
  const rayBright = flat("#fff4a0");
  const brass = ramp("#dfb040", 0.46);

  function build(t) {
    const pulse = ((t / N) * 2.0) % 1.0; // Two fast light pulses per 48f loop
    const rayZ = [14.0, 22.8, 31.6];
    const lensX = -2.0;
    const focusX = 24.5;
    const focusZ = 22.8;

    // 1. Dark slate graduated optical bench rail + feet along X axis
    S.grp(() => {
      S.box(1.0, 0, 1.8, 25.5, 4.4, 1.8, rail, (x, y, z, nz) => {
        if (nz > 0.5) return railTop;
        if (y > 3.9 && z > 1.2 && z < 3.0) {
          const tick = ((x + 26) % 5.0 + 5.0) % 5.0;
          if (tick < 0.7) return tickWhite;
        }
        return rail;
      });
      S.box(-20.0, 0, 0.7, 3.2, 6.2, 0.9, clamp);
      S.box(22.0, 0, 0.7, 3.2, 6.2, 0.9, clamp);
    });

    // 2. Central lens mount pedestal clamp + focal target pin on right
    S.box(lensX, 0, 5.2, 4.2, 4.8, 2.2, clamp);
    S.cyl(lensX, 0, 6.8, 9.6, 2.4, 2.1, clamp);
    // Focal target post & brass indicator tip
    S.box(focusX, 0, 5.2, 2.2, 4.2, 2.2, clamp);
    S.cyl(focusX, 0, 7.2, focusZ - 2.6, 1.15, 0.85, brass);

    // 3. Three incoming horizontal yellow 3D light beams from the left
    const pulseInX = -27.0 + pulse * 52.0;
    const beamPatIn = (x) => {
      return Math.abs(x - (pulseInX - 13)) < 3.2 ? rayBright : rayGold;
    };
    S.line_(() => {
      for (const rz of rayZ) {
        S.beam([-27.0, 0, rz], [lensX - 2.2, 0, rz], 1.35, rayGold, (lx, ly, lz) => {
          const wx = lx - 14.5;
          return Math.abs(wx - pulseInX + 22) < 3.2 ? rayBright : rayGold;
        });
      }
    });

    // 4. Chunky biconvex blue glass lens sculpted cleanly with smooth oblate ellipsoid + dark bezel ring
    S.line_(() => {
      S.grp(() => {
        S.ell(lensX, 0, 22.8, 4.1, 10.6, 14.8, lensBlue, (x, y, z) => {
          // Outer edge thickness ring
          if (Math.abs(x - lensX) < 1.15) return lensEdge;
          // Bright diagonal glass reflection streaks & light-beam entry glints
          const dRay = Math.min(Math.abs(z - rayZ[0]), Math.abs(z - rayZ[1]), Math.abs(z - rayZ[2]));
          if (dRay < 1.6) {
            return (pulse > 0.36 && pulse < 0.6) ? rayBright : rayGold;
          }
          const spec = Math.abs((y * 0.8 + (z - 22.8) * 0.5) + 4.8);
          if (spec < 1.4) return lensSpec;
          if (y < -4.2 && z > 27.0) return lensSpec;
          return lensBlue;
        });
        // Small upper metallic lens-cap crown
        S.cyl(lensX, 0, 36.2, 38.4, 2.2, 2.0, clamp);
      });
    });

    // 5. Three refracted yellow light beams converging cleanly onto the focal point!
    const pulseOutU = (pulse - 0.42 + 1.0) % 1.0;
    S.line_(() => {
      for (let i = 0; i < 3; i++) {
        const rz = rayZ[i];
        const p0 = [lensX + 2.2, 0, rz];
        const p1 = [focusX, 0, focusZ];
        S.beam(p0, p1, 1.25, rayGold, (lx, ly, lz) => {
          const halfL = 13.0;
          const u = (lx + halfL) / (halfL * 2);
          if (pulseOutU < 0.55 && Math.abs(u - pulseOutU * 1.9) < 0.17) return rayBright;
          return rayGold;
        });
      }
    });

    // 6. Dazzling golden-white focal point core & animated starburst right where all 3 beams converge!
    const fSize = 2.1 + Math.sin((t / N) * Math.PI * 8) * 0.55;
    S.ell(focusX, 0, focusZ, fSize, fSize, fSize, rayBright);
    const fs = scr(focusX, 0, focusZ);
    const spR = [3, 4, 5, 4, 3, 2, 3, 4][Math.floor((t % 16) / 2)];
    S.spark(fs[0], fs[1], spR, hx("#ffdd44"));
    // Extra diagonal mini burst pixels on peak flash frames
    if (spR >= 4) {
      S.spark(fs[0] - 2, fs[1] - 2, 0, WHITE);
      S.spark(fs[0] + 2, fs[1] + 2, 0, WHITE);
      S.spark(fs[0] + 2, fs[1] - 2, 0, WHITE);
      S.spark(fs[0] - 2, fs[1] + 2, 0, WHITE);
    }
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    for (const p of prims) {
      let xa, xb, ya, yb;
      if (p.bb) {
        xa = Math.max(2, Math.floor(OX + K * p.bb[0] - 1));
        xb = Math.min(size - 3, Math.ceil(OX + K * p.bb[1] + 1));
        ya = Math.max(2, Math.floor(OY + K * p.bb[2] - 1));
        yb = Math.min(size - 3, Math.ceil(OY + K * p.bb[3] + 1));
      } else {
        const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
        const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
        xa = Math.max(2, Math.floor(bx - rx)); xb = Math.min(size - 3, Math.ceil(bx + rx));
        ya = Math.max(2, Math.floor(by - ry)); yb = Math.min(size - 3, Math.ceil(by + ry));
      }
      const M = p.M, far = p.bc[0] + p.bc[1] + p.bc[2] + p.r * 1.75;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
return convex_lens_ray_focus_iso;
},
function(){
const iced_plum_syrup_water_iso = (() => {
  // 青梅が一粒沈む冷たい梅ジュース　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const subCol = new Uint32Array(len), subDep = new Float32Array(len);
  const OX = 40, OY = 62, K = 1;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function tintABGR(c, tintRGB, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(mix([r, g, b], tintRGB, k));
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [44, 22, 54], L = [255, 250, 232];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, curLayer = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.layer = curLayer;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    layer(l, fn) { const prev = curLayer; curLayer = l; fn(); curLayer = prev; },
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
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#e6f8ff")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][d], c); } }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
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
        if (p.k === 3) {
          const x = ux + s * dx, y = uy + s * dy, ri = q[4] + kk * (q[3] - q[2]) - q[6];
          if (x * x + y * y < ri * ri) {
            hin = true;
            const v0 = w0 - q[6], Bi = ux * dx + uy * dy - kk * dz * v0, Ci = ux * ux + uy * uy - v0 * v0;
            const Di = Bi * Bi - A * Ci, wall = Di > 0 ? (-Bi - Math.sqrt(Di)) / A : -1e9, sf = (q[7] - oz) / dz;
            if (sf >= wall) { s = sf; hnx = 0; hny = 0; hnz = 1; }
            else { s = wall; const wx = ux + s * dx, wy = uy + s * dy, l = Math.hypot(wx, wy) || 1; hnx = -wx / l; hny = -wy / l; hnz = 0.15; }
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

  const glassEdge = ramp("#8ab8e2", 0.42);
  const glassHi = flat("#eef9ff");
  const glassDeep = ramp("#5674a6", 0.48);
  const kirikoCut = flat("#dff2ff");
  const amber = ramp("#e8a434", 0.36);
  const amberDeep = ramp("#c67b1d", 0.42);
  const amberTop = ramp("#f7c962", 0.24);
  const plumGreen = ramp("#5ca138", 0.48);
  const plumStem = flat("#402a22");
  const ice = ramp("#c7ebff", 0.28);
  const iceTop = flat("#f2fcff");
  const bubble = flat("#fff5cf");
  const amberTintRGB = rgb("#eba533");

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const gleamA = phase;
    const bob1 = Math.sin(phase * 2) * 1.1;
    const bob2 = Math.cos(phase * 2 + 0.6) * 1.0;

    // Layer 0 (submerged interior): glossy green pickled plum + rising bubbles
    S.layer(1, () => {
      S.grp(() => {
        S.ell(2.0, 2.2, 11.4, 5.4, 5.2, 4.9, plumGreen, (x, y, z) => {
          if (Math.hypot(x - 0.5, y - 5.2, z - 14.5) < 1.8) return plumStem;
          return plumGreen;
        });
      });
      // Rising delicate chilled syrup micro-bubbles
      for (let k = 0; k < 5; k++) {
        const u = ((t + k * 9.5) % N) / N;
        const bx = Math.sin(k * 2.1 + u * 5) * 6.5;
        const by = Math.cos(k * 1.7 + u * 4) * 6.5;
        const bz = 8.5 + u * 23.0;
        S.ell(bx, by, bz, 0.95, 0.95, 0.95, bubble);
      }
    });

    // Layer 0 (main exterior): thick glass foot base + amber syrup cylinder (ray-tinted!)
    S.cyl(0, 0, 0.5, 5.6, 12.2, 13.0, glassEdge, (x, y, z, hin, nz) => {
      const ang = Math.atan2(y, x);
      const cut = Math.abs(Math.sin(ang * 5.0 + z * 0.45));
      if (z < 2.2) return glassDeep;
      if (cut < 0.14) return kirikoCut;
      return glassEdge;
    });

    // Amber plum syrup liquid volume (layer 2 signals volumetric tint blend with subCol!)
    S.layer(2, () => {
      S.cyl(0, 0, 5.6, 33.4, 11.6, 13.8, amber, (x, y, z, hin, nz) => {
        if (nz > 0.5) {
          const r = Math.hypot(x, y);
          if (r > 12.2) return amberTop;
          return Math.sin(r * 0.8 - phase * 2) > 0.65 ? amberTop : amber;
        }
        // Subtle vertical darker amber band toward bottom depth
        return z < 15.0 ? amberDeep : amber;
      });
    });

    // Two floating crisp chilled ice cubes bobbing at the top amber meniscus!
    S.line_(() => {
      S.rot(mul(Rz(0.45 + Math.sin(phase) * 0.12), Rx(0.18 + Math.sin(phase * 2) * 0.08)), [0, 0, 0], [-4.5, 2.5, 32.8 + bob1]);
      S.box(0, 0, 0, 4.4, 4.2, 3.8, ice, (lx, ly, lz, hin, nz) => (nz > 0.5 || lx < -2.6) ? iceTop : ice);
      S.end();

      S.rot(mul(Rz(-0.52 - Math.cos(phase) * 0.1), Rx(-0.15 + Math.cos(phase * 2) * 0.07)), [0, 0, 0], [4.8, -2.2, 33.2 + bob2]);
      S.box(0, 0, 0, 4.1, 3.9, 3.6, ice, (lx, ly, lz, hin, nz) => (nz > 0.5 || ly > 2.2) ? iceTop : ice);
      S.end();
    });

    // Upper hollow glass rim lip + faceted kiriko crystal outer wall highlights (punch transparent gaps!)
    S.tube(0, 0, 33.5, 43.2, 15.1, 15.8, 1.8, 33.5, glassEdge, (x, y, z, hin, nz) => {
      if (hin) return null;
      if (z > 41.2) return nz > 0.5 ? glassHi : glassEdge;
      const ang = Math.atan2(y, x);
      const dG = Math.abs(ang - (gleamA * 0.25 + 1.9));
      if (dG < 0.16 && z < 41.0) return glassHi;
      if (Math.abs(ang - 0.85) < 0.1) return glassHi;
      if (Math.abs(ang + 0.5) < 0.1) return glassDeep;
      return null;
    });

    // Kiriko diamond-cut crystal lattice & crisp vertical glass highlights wrapping lower tapered glass wall
    S.cyl(0, 0, 5.4, 34.5, 13.0, 15.1, glassEdge, (x, y, z, hin, nz) => {
      if (nz > 0.5 || nz < -0.5) return null;
      const ang = Math.atan2(y, x);
      // Outer crisp glass wall rim edges visible along extreme silhouettes
      const rimEdge = Math.abs(Math.cos(ang - 0.785));
      if (rimEdge < 0.18) return ang > 0 ? glassHi : glassDeep;
      // Etched kiriko diagonal diamond criss-cross cuts around the lower third
      if (z < 17.5) {
        const c1 = Math.abs(Math.sin(ang * 5.0 + z * 0.42));
        const c2 = Math.abs(Math.sin(ang * 5.0 - z * 0.42));
        if (c1 < 0.1 || c2 < 0.1) return kirikoCut;
      }
      // Cool sparkling highlight streak traveling gently across the front glass!
      const sw = ((ang - (0.3 + Math.sin(phase) * 0.7)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (sw < 0.16 && z > 10 && z < 34) return glassHi;
      return null;
    });

    // Crisp cooling glints along ice & rim
    S.tw(t, 6, [-9.5, 11.5, 42.2], hx("#e8faff"));
    S.tw(t, 28, [-5.0, 5.5, 36.8 + bob1], hx("#ffffff"));
    S.tw(t, 40, [8.5, 12.2, 22.0], hx("#dff5ff"));
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; curLayer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    subCol.fill(0); subDep.fill(-1e9);

    // Pass 1: submerged interior objects (plum + rising bubbles)
    for (const p of prims) {
      if (p.layer !== 1) continue;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= subDep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          subDep[i] = dv;
          subCol[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        }
      }
    }

    // Pass 2: exterior glass, volumetric ray-tinted amber syrup, floating ice & rim
    for (const p of prims) {
      if (p.layer === 1) continue;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hin, hnz); if (!r) continue; }
          let cOut = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          // Volumetric opaque tinting when viewing submerged green plum & bubbles through amber syrup!
          if (p.layer === 2 && subCol[i] && dv > subDep[i] && nz < 0.5) {
            cOut = tintABGR(subCol[i], amberTintRGB, 0.34);
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = cOut;
          lin[i] = r[0];
        }
      }
    }

    const near = [-1, 1, -size, size];
    for (let y = 6; y < 76; y++) {
      const row = y * size;
      for (let x = 14; x < 66; x++) {
        const i = row + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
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
return iced_plum_syrup_water_iso;
},
function(){
const electric_tea_kettle_brew_iso = (() => {
  // 茶こし内蔵のガラス電気ティー器　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const subCol = new Uint32Array(len), subDep = new Float32Array(len);
  const OX = 40, OY = 56, K = 0.84;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function tintABGR(c, tintRGB, k) {
    const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
    return pack(mix([r, g, b], tintRGB, k));
  }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [40, 20, 50], L = [255, 248, 226];
    return [mix(b, D, d), mix(b, D, d * 0.45), b, mix(b, L, 0.28), mix(b, L, 0.65)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f4f6ff"), MISTL = hx("#9a94b8");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], mist = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false, curLayer = 0;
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
    o.k = k; o.M = curM; o.t = curT; o.id = gid || ++nid; o.s = strong; o.layer = curLayer;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  const S = {
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    layer(l, fn) { const prev = curLayer; curLayer = l; fn(); curLayer = prev; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, step) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const st = step || 1.2, n = Math.max(1, Math.ceil(tot / st));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    puff(x, y, r) { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.abs(i) + Math.abs(j) <= r) mist.push([x + i, y + j]); },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#e6f8ff")]); }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      if (Math.abs(A) < 1e-9) {
        if (Math.abs(dz) < 1e-9) return false;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        const lo = sa > za ? sa : za;
        if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
        else {
          if (sb < lo) return false;
          s = sb;
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
          const l = Math.hypot(x, y, kk * r) || 1;
          hnx = x / l; hny = y / l; hnz = -kk * r / l;
        }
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

  const slate = ramp("#383e4e", 0.56);
  const slateTop = ramp("#566078", 0.45);
  const powerLed = flat("#ff6d3a");
  const glassEdge = ramp("#90b8db", 0.4);
  const glassHi = flat("#f2fcff");
  const glassDk = ramp("#5c749e", 0.48);
  const teaAmber = ramp("#d97e24", 0.4);
  const teaDeep = ramp("#ab4f14", 0.46);
  const teaTop = ramp("#f5b44a", 0.28);
  const teaTintRGB = rgb("#d97a20");
  const meshSilver = ramp("#aebad0", 0.46);
  const meshHole = flat("#473026");
  const leafDark = flat("#4c2818");
  const bubble = flat("#fff4c4");

  function build(t) {
    const phase = (t / N) * Math.PI * 2;

    // Layer 1 (submerged interior): central perforated silver tea infuser cylinder + dancing tea leaves + boiling bubbles
    S.layer(1, () => {
      S.cyl(0, 0, 10.2, 31.8, 5.4, 5.6, meshSilver, (x, y, z) => {
        if (z < 11.4 || z > 30.2) return meshSilver;
        const ang = Math.atan2(y, x);
        // Fine perforated silver mesh dot lattice
        const row = Math.sin(z * 2.2);
        const colA = Math.sin(ang * 9.0 + (Math.floor(z * 0.7) % 2) * 1.5);
        if (row > 0.15 && colA > 0.15) return meshHole;
        return meshSilver;
      });
      // Swirling tea leaves dancing gently in the warm amber brew!
      for (let k = 0; k < 6; k++) {
        const a = phase * (k % 2 === 0 ? 1 : -1) + k * 1.05;
        const rr = 8.2 + Math.sin(phase * 2 + k) * 1.6;
        const bz = 11.0 + Math.sin(phase * 2 + k * 1.4) * 5.2 + (k % 3) * 3.0;
        S.ell(Math.cos(a) * rr, Math.sin(a) * rr, bz, 1.4, 0.9, 1.0, leafDark);
      }
      // Rising boiling micro-bubbles surging steadily from the bottom heater plate
      for (let k = 0; k < 8; k++) {
        const u = ((t * 1.5 + k * 6) % N) / N;
        const a = k * 0.8 + u * 2.0;
        const rr = 6.8 + (k % 3) * 2.2;
        const bz = 7.5 + u * 20.5;
        S.ell(Math.cos(a) * rr, Math.sin(a) * rr, bz, 0.95, 0.95, 0.95, bubble);
      }
    });

    // 1. Dark slate electric heating base pad + glowing power indicator LED
    S.grp(() => {
      S.cyl(0, 0, 0.5, 5.2, 16.0, 15.6, slate);
      S.cyl(0, 0, 5.0, 6.2, 14.8, 14.2, slateTop);
      S.ell(10.6, 11.4, 2.8, 1.5, 1.5, 1.2, (t % 24 < 18) ? powerLed : slateTop);
    });

    // 2. Plump amber brewed tea interior volume (layer 2 volumetric ray-tint!)
    S.layer(2, () => {
      S.cyl(0, 0, 6.4, 26.8, 12.6, 13.8, teaAmber, (x, y, z, nz) => {
        if (nz > 0.5) {
          const r = Math.hypot(x, y);
          return Math.sin(r * 0.9 - phase * 4) > 0.6 ? teaTop : teaAmber;
        }
        return z < 12.5 ? teaDeep : teaAmber;
      });
    });

    // 3. Outer clear rounded glass carafe wall highlights (punches transparent interior!)
    S.ell(0, 0, 18.2, 16.2, 16.2, 13.6, glassEdge, (x, y, z) => {
      if (z < 6.4 || z > 29.8) return null;
      const ang = Math.atan2(y, x);
      const rim = Math.abs(Math.cos(ang - 0.785));
      if (rim < 0.16) return ang > 0 ? glassHi : glassDk;
      if (ang > 1.3 && ang < 1.58 && z > 10.0 && z < 28.0) return glassHi;
      if (ang > -0.1 && ang < 0.12 && z > 13.0 && z < 25.0) return glassHi;
      return null;
    });

    // 4. Glass pouring spout on screen-left (+y/+x side angled toward -x, +y)
    S.line_(() => {
      S.rot(Ry(0.68), [0, 0, 0], [-14.0, 14.0, 21.8]);
      // Spout points cleanly along (-x, +y) toward screen left
      S.end();
      S.rot(mul(Rz(2.35), Ry(0.88)), [0, 0, 0], [-10.8, 10.8, 22.8]);
      S.cyl(0, 0, 0.0, 8.6, 4.4, 2.2, glassEdge, (lx, ly, lz) => {
        return lx < -0.5 ? glassHi : glassEdge;
      });
      S.end();
    });

    // 5. Sleek curved dark insulated C-handle on screen-right (+x, -y)
    S.line_(() => {
      S.chain([
        [10.8, -10.8, 26.8],
        [15.4, -15.4, 25.6],
        [17.2, -17.2, 20.0],
        [16.0, -16.0, 13.2],
        [10.8, -10.8, 10.5]
      ], 2.5, 2.2, slate, 1.3);
      // Metal collar attachments
      S.ell(10.8, -10.8, 26.8, 2.9, 2.9, 2.6, slateTop);
      S.ell(10.8, -10.8, 10.5, 2.8, 2.8, 2.4, slateTop);
    });

    // 6. Stepped dark-slate lid + steel collar + top lift knob
    S.line_(() => {
      S.grp(() => {
        S.cyl(0, 0, 29.5, 32.0, 12.6, 11.8, meshSilver);
        S.cyl(0, 0, 31.8, 34.4, 11.6, 10.4, slate);
        S.cyl(0, 0, 34.4, 35.6, 10.2, 7.6, slateTop);
        S.cyl(0, 0, 35.6, 37.8, 2.2, 2.4, slate);
        S.ell(0, 0, 38.4, 3.8, 3.8, 2.0, slateTop);
      });
    });

    // 7. Gentle rising white steam puffs drifting from the pouring spout tip!
    const tip = scr(-17.0, 17.0, 27.8);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const sx = Math.round(tip[0] - u * 2 + Math.sin(u * Math.PI * 2 + k) * 1.4);
      const sy = Math.round(tip[1] - 2 - u * 10);
      const r = u < 0.3 ? 1 : (u < 0.7 ? 2 : 1);
      if (u < 0.85) S.puff(sx, sy, r);
    }
  }

  function render(t) {
    prims = []; mist = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false; curLayer = 0;
    build(t);
    col.fill(0); dep.fill(-1e9); oid.fill(0); hard.fill(0); buf.fill(0);
    subCol.fill(0); subDep.fill(-1e9);

    for (const p of prims) {
      if (p.layer !== 1) continue;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= subDep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          subDep[i] = dv;
          subCol[i] = r[shade((hnx * LX + hny * LY + hnz * LZ) / LL)];
        }
      }
    }

    for (const p of prims) {
      if (p.layer === 1) continue;
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
          let cOut = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          if (p.layer === 2 && subCol[i] && dv > subDep[i] && nz < 0.5) {
            cOut = tintABGR(subCol[i], teaTintRGB, 0.36);
          }
          dep[i] = dv; oid[i] = p.id; hard[i] = p.s ? 1 : 0;
          col[i] = cOut;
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
    for (const m of mist) {
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = m[0] + d[0], y = m[1] + d[1];
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1 && !buf[y * size + x]) put(x, y, MISTL);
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
return electric_tea_kettle_brew_iso;
},
function(){
const moss_temple_rain_garden_iso = (() => {
  // 雨に濡れる苔庭と小さな濡れ縁　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 52, K = 0.80;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.54 : dk, D = [28, 18, 42], L = [242, 250, 224];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.5)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), RAIN = hx("#d4f0ff"), RAIN_DIM = hx("#7cb4dc");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], lines = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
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
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); }
  };

  const LX = -0.32, LY = 0.54, LZ = 0.78, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const lo = sa > za ? sa : za;
      if (sb >= zb) { if (zb < lo) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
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

  const earth = ramp("#4d382c", 0.56);
  const stonePlinth = ramp("#646974", 0.52);
  const moss = ramp("#318254", 0.5);
  const mossLit = ramp("#4ca864", 0.42);
  const mossDk = ramp("#205c3e", 0.54);
  const cedar = ramp("#6e432d", 0.54);
  const cedarWet = ramp("#8f5d42", 0.44);
  const cedarEdge = ramp("#4c2d20", 0.56);
  const slateStone = ramp("#72808e", 0.48);
  const wetSheen = flat("#cbe6f5");
  const rippleHi = flat("#dff6ff");
  const toroStone = ramp("#8a9198", 0.48);
  const glowA = flat("#ffd866");
  const glowB = flat("#fff2b0");
  const bamboo = ramp("#4c8d48", 0.48);
  const bambooNode = ramp("#83b568", 0.42);
  const bambooLeaf = ramp("#38783f", 0.5);

  const ripples = [
    [-2.5, 6.5, 0],
    [8.2, 2.0, 16],
    [2.2, 12.2, 32]
  ];
  const rainDrops = [
    [16, 8, 0], [26, 2, 11], [38, 10, 23], [50, 4, 34],
    [60, 14, 7], [22, 22, 19], [44, 24, 39], [56, 28, 28],
    [32, 16, 44], [64, 22, 15], [18, 30, 31], [48, 34, 4]
  ];

  function build(t) {
    const H = 20.5;
    const phase = (t / N) * Math.PI * 2;
    const lanternGlow = Math.sin(phase * 3) > 0.25 ? glowB : glowA;

    // 1. Thick isometric cut-out Kyoto temple garden earth & mossy stone plinth
    const plinthPat = (x, y, z, nz) => {
      if (nz > 0.5) {
        // Shallow wet rainwater puddles reflecting light + expanding concentric ripples!
        for (const [rx, ry, off] of ripples) {
          const u = ((t + off) % 24) / 24;
          const d = Math.hypot(x - rx, y - ry);
          if (u < 0.78 && Math.abs(d - u * 5.8) < 0.75) return rippleHi;
        }
        const speck = Math.sin(x * 1.9 + y * 1.3) * Math.cos(x * 0.7 - y * 2.1);
        if (speck > 0.45) return mossLit;
        if (speck < -0.42) return mossDk;
        return moss;
      }
      // Stratified cut-away earth & stone cross section sides
      if (z > 6.2) return mossDk;
      if (z > 4.0) return earth;
      if (z > 2.2) return Math.sin(x * 0.6 + y * 0.6) > 0 ? stonePlinth : earth;
      return stonePlinth;
    };
    S.box(0, 0, 4.0, H, H, 4.0, earth, plinthPat);

    // 2. Sculpted velvet emerald moss mounds adding rich 3D terrain relief
    S.grp(() => {
      S.ell(-6.5, -2.5, 7.6, 11.2, 9.8, 3.6, moss, (x, y, z) => (Math.sin(x * 1.5 + y * 1.4) > 0.5 ? mossLit : moss));
      S.ell(8.5, 7.5, 7.6, 9.5, 8.2, 3.2, moss, (x, y, z) => (Math.cos(x * 1.3 - y * 1.5) > 0.45 ? mossLit : moss));
      S.ell(-2.0, 9.8, 7.6, 8.0, 7.5, 2.8, mossDk);
    });

    // 3. Dark wet cedar engawa veranda deck along the far-right (-y) edge with stilts
    S.line_(() => {
      S.grp(() => {
        for (const sx of [-15.5, -4.5, 6.5, 16.5]) {
          S.box(sx, -13.5, 9.5, 1.3, 1.3, 2.0, cedarEdge);
        }
        S.box(0, -14.8, 12.2, H - 0.6, 5.2, 1.2, cedar, (x, y, z, nz) => {
          if (nz > 0.5) {
            // Individual grooved cedar veranda planks + damp rain gloss
            const seam = ((y + 20) % 2.6 + 2.6) % 2.6;
            if (seam < 0.45) return cedarEdge;
            if (Math.sin(x * 0.35 + phase) > 0.85 && y > -13) return cedarWet;
            return cedar;
          }
          return cedarEdge;
        });
      });
    });

    // 4. Flat wet slate stepping stones (tobi-ishi) curving across the moss carpet
    S.line_(() => {
      const stones = [
        [2.5, 13.0, 4.4, 3.2],
        [8.5, 6.0, 4.8, 3.4],
        [4.0, -1.5, 4.4, 3.5],
        [-3.5, -5.5, 4.6, 3.3]
      ];
      for (const [sx, sy, rx, ry] of stones) {
        S.ell(sx, sy, 9.2, rx, ry, 1.6, slateStone, (x, y, z) => {
          const d = Math.hypot(x - sx, y - sy);
          if (z > 10.3 && d < 2.2 && (t % 24) < 10) return wetSheen;
          return slateStone;
        });
      }
    });

    // 5. Carved stone toro lantern with warm glowing amber candle pane!
    S.line_(() => {
      S.grp(() => {
        S.cyl(-10.5, 3.5, 8.8, 12.0, 3.2, 2.5, toroStone);
        S.cyl(-10.5, 3.5, 12.0, 14.0, 2.2, 2.0, toroStone);
        S.box(-10.5, 3.5, 15.8, 3.2, 3.2, 2.0, toroStone);
        // Glowing warm paper fire-box chamber
        S.box(-10.5, 3.5, 19.6, 2.3, 2.3, 2.1, lanternGlow);
        // Stone corner pillars flanking the glowing pane
        for (const px of [-2.2, 2.2]) for (const py of [-2.2, 2.2]) {
          S.box(-10.5 + px, 3.5 + py, 19.6, 0.55, 0.55, 2.2, toroStone);
        }
        // Wide pitched stone roof cap + lotus finial
        S.cyl(-10.5, 3.5, 21.6, 24.4, 6.2, 2.2, toroStone);
        S.ell(-10.5, 3.5, 25.0, 1.4, 1.4, 1.8, toroStone);
      });
    });

    // 6. Slender segmented bamboo stalks rising in the back-left corner with pointed leaf clusters
    const sway = Math.sin(phase) * 0.04;
    S.line_(() => {
      const stalks = [
        [-16.5, -9.5, 38.0, 1.5],
        [-11.5, -13.5, 32.0, 1.35],
        [-15.5, -3.5, 28.0, 1.25]
      ];
      for (const [bx, by, h, r] of stalks) {
        S.rot(Ry(sway), [bx, by, 10], [0, 0, 0]);
        S.cyl(bx, by, 9.0, h, r, r * 0.85, bamboo, (x, y, z) => {
          const nd = ((z - 10) % 6.2 + 6.2) % 6.2;
          return nd < 0.7 ? bambooNode : bamboo;
        });
        // Pointed bamboo leaf tufts fanning gracefully off the stalks
        S.ell(bx + 2.6, by + 1.8, h - 3.5, 3.8, 1.1, 0.9, bambooLeaf);
        S.ell(bx - 2.2, by + 2.4, h - 7.5, 1.1, 3.6, 0.9, bambooLeaf);
        S.end();
      }
    });

    // 7. Animated falling diagonal rain streaks across the quiet garden
    for (const [x0, y0, off] of rainDrops) {
      const u = ((t * 2 + off) % 48) / 48;
      const sx = Math.round(x0 - u * 8);
      const sy = Math.round(y0 + 8 + u * 38);
      if (sy > 11 && sy < 62 && sx > 12 && sx < 68) {
        lines.push([sx, sy, 3]);
      }
    }
  }

  function render(t) {
    prims = []; lines = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    // Crisp slanted falling rain streaks drawn only over/near garden silhouette (alpha 255!)
    for (const [rx, ry, lenR] of lines) {
      for (let k = 0; k < lenR; k++) {
        put(rx - (k >> 1), ry + k, k === lenR - 1 ? RAIN : RAIN_DIM);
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
return moss_temple_rain_garden_iso;
},
function(){
const curled_goat_ears_iso = (() => {
  // ふわふわ横向きのヤギ耳　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 48, K = 0.86;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.5 : dk, D = [58, 30, 52], L = [255, 252, 240];
    return [mix(b, D, d), mix(b, D, d * 0.44), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#251728");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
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
    rot(M, pivot, move) {
      const p = pivot, v = move || [0, 0, 0];
      curM = M;
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const n = Math.max(1, Math.ceil(tot / 1.1));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
        }
      });
    }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.14 ? 2 : l > -0.42 ? 1 : 0; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
    const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
    const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
    if (D < 0) return false;
    const s = (-B + Math.sqrt(D)) / A;
    const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
    hs = s; hnx = nx / l; hny = ny / l; hnz = nz / l;
    hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const cream = ramp("#f4e8d2", 0.36);
  const creamFluff = ramp("#fff7e8", 0.25);
  const innerPink = ramp("#d19a86", 0.42);
  const horn = ramp("#9a7962", 0.5);
  const hornRidge = ramp("#765844", 0.54);

  function earTwitch(t, start) {
    const d = (t - start + N) % N;
    if (d < 5) return Math.sin((d / 5) * Math.PI) * 0.32;
    if (d >= 7 && d < 12) return Math.sin(((d - 7) / 5) * Math.PI) * 0.22;
    return 0;
  }

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const bob = Math.sin(phase) * 0.85;
    const baseM = Rz(-0.56);
    const twitchL = earTwitch(t, 4) + Math.sin(phase) * 0.08;
    const twitchR = earTwitch(t, 26) - Math.sin(phase) * 0.08;

    S.rot(baseM, [0, 0, 0], [0, 0, bob]);

    // 1. Soft fluffy cream crown & forehead tufts
    S.grp(() => {
      S.ell(0, 0, 5.2, 11.8, 10.2, 8.2, cream);
      S.ell(0, 2.5, 11.4, 7.6, 6.2, 4.6, creamFluff);
      S.ell(-4.5, 1.2, 10.2, 4.8, 4.4, 4.0, creamFluff);
      S.ell(4.5, 1.2, 10.2, 4.8, 4.4, 4.0, creamFluff);
      S.ell(0, 5.5, 6.2, 8.8, 5.6, 5.2, creamFluff);
    });

    // 2. Two cute curved ribbed kid horns arching gently up & back from the crown
    S.line_(() => {
      for (const s of [-1, 1]) {
        const hPat = (lx, ly, lz) => Math.sin(lz * 2.5) > 0.5 ? hornRidge : horn;
        S.chain([
          [s * 4.8, -1.8, 11.8],
          [s * 6.8, -4.6, 16.5],
          [s * 8.2, -7.8, 19.6]
        ], 2.8, 1.15, horn, hPat);
      }
    });

    // 3. Left wide fluffy sideways curled goat ear (pivots from skull with twitchL)
    S.line_(() => {
      const mL = mul(baseM, mul(Ry(-twitchL), Rz(twitchL * 0.4)));
      S.rot(mL, [-8.5, 0.5, 6.5], [0, 0, 0]);
      S.grp(() => {
        S.ell(-14.5, 0.5, 5.6, 8.0, 3.8, 4.9, cream);
        S.ell(-20.8, 2.0, 3.6, 6.4, 3.2, 3.9, creamFluff);
        S.ell(-25.2, 3.8, 1.6, 4.0, 2.3, 2.6, creamFluff);
        S.ell(-15.0, 3.4, 5.4, 6.2, 1.9, 3.2, innerPink);
        S.ell(-20.8, 4.5, 3.6, 4.6, 1.6, 2.3, innerPink);
      });
    });

    // 4. Right wide fluffy sideways curled goat ear (pivots from skull with twitchR)
    S.line_(() => {
      const mR = mul(baseM, mul(Ry(twitchR), Rz(-twitchR * 0.4)));
      S.rot(mR, [8.5, 0.5, 6.5], [0, 0, 0]);
      S.grp(() => {
        S.ell(14.5, 0.5, 5.6, 8.0, 3.8, 4.9, cream);
        S.ell(20.8, 2.0, 3.6, 6.4, 3.2, 3.9, creamFluff);
        S.ell(25.2, 3.8, 1.6, 4.0, 2.3, 2.6, creamFluff);
        S.ell(15.0, 3.4, 5.4, 6.2, 1.9, 3.2, innerPink);
        S.ell(20.8, 4.5, 3.6, 4.6, 1.6, 2.3, innerPink);
      });
    });

    S.end();
  }

  function render(t) {
    prims = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return curled_goat_ears_iso;
},
function(){
const woven_wheat_harvest_knot_iso = (() => {
  // 黄金の麦穂で編んだ収穫の飾り　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);
  const OX = 40, OY = 41, K = 1.05;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk, D = [50, 22, 42], L = [255, 248, 208];
    return [mix(b, D, d), mix(b, D, d * 0.48), b, mix(b, L, 0.28), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  const OUT = hx("#251728"), WHITE = hx("#fff9dc");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  let prims = [], sparks = [], curM = null, curT = null, nid = 0, gid = 0, strong = false;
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
      curT = [
        p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0],
        p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1],
        p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]
      ];
    },
    end() { curM = null; curT = null; },
    grp(fn, line) { const g = gid, s = strong; gid = g || ++nid; strong = line || s; fn(); gid = g; strong = s; },
    line_(fn) { const s = strong; strong = true; fn(); strong = s; },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat) {
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        seg.push(l); tot += l;
      }
      const n = Math.max(1, Math.ceil(tot / 1.4));
      S.grp(() => {
        for (let j = 0; j <= n; j++) {
          let d = tot * j / n, i = 0;
          while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
          const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
          S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        }
      });
    },
    spark(x, y, r, c) { sparks.push([x, y, r, c || hx("#ffe882")]); },
    tw(f, at, p, c) { const d = (f - at + N) % N; if (d < 8) { const s = scr(p[0], p[1], p[2]); S.spark(s[0], s[1], [0, 1, 2, 2, 1, 1, 0, 0][d], c); } }
  };

  const LX = -0.32, LY = 0.56, LZ = 0.76, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.42 ? 1 : 0; }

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
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz;
        const num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P[bi], P[bi + 1], P[bi + 2]);
      hnx = P[bi] / l; hny = P[bi + 1] / l; hnz = P[bi + 2] / l;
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

  const wheat = ramp("#dfb03e", 0.48);
  const wheatLit = ramp("#f7d66a", 0.36);
  const wheatDk = ramp("#a87526", 0.54);
  const wheatHot = flat("#fff2a8");
  const red = ramp("#d13838", 0.48);
  const redLit = ramp("#ea5b56", 0.4);

  function build(t) {
    const phase = (t / N) * Math.PI * 2;
    const sway = Math.sin(phase) * 0.08;
    const baseM = Rz(-0.56);
    const shimmerA = phase;

    S.rot(baseM, [0, 0, 0], [0, 0, 0]);

    // 1. Braided golden wheat ring wreath standing upright at top
    const ringZ = 12.2, ringR = 11.4, SEG = 18;
    S.grp(() => {
      for (let i = 0; i < SEG; i++) {
        const a = (i / SEG) * Math.PI * 2;
        const twist = Math.sin(a * 6.0) * 1.4;
        const cx = Math.cos(a) * ringR;
        const cz = ringZ + Math.sin(a) * ringR;
        const shiny = Math.cos(a - shimmerA) > 0.78;
        const kMat = shiny ? wheatHot : (i % 2 === 0 ? wheatLit : wheat);
        // Inner braided kernel lobe
        S.ell(cx, twist, cz, 3.8, 3.1, 3.8, kMat);
        // Outer golden ear tip / awn spike framing the harvest wreath
        if (i % 2 === 0 && cz > 5.0) {
          S.ell(Math.cos(a) * (ringR + 3.4), twist * 0.7, ringZ + Math.sin(a) * (ringR + 3.4), 1.9, 1.4, 2.2, wheatDk);
        }
      }
    });

    // 2. Lower fanned golden sheaf of wheat heads bursting downward from the cinched knot!
    S.grp(() => {
      for (let i = -4; i <= 4; i++) {
        const spread = i * 0.14;
        const xMid = Math.sin(spread) * 12.5;
        const zMid = -10.5 - Math.cos(spread) * 6.0;
        const yOff = (i % 2 === 0 ? 0.8 : -0.9);
        const lit = Math.abs(i - Math.sin(phase) * 3.0) < 1.1;
        S.ell(xMid * 0.55, yOff, -5.0, 2.6, 2.2, 5.2, i % 2 === 0 ? wheat : wheatDk);
        S.ell(xMid, yOff, zMid, 2.6, 2.2, 5.6, lit ? wheatLit : wheat);
        S.ell(xMid * 1.18, yOff, zMid - 6.2, 1.4, 1.2, 3.2, wheatDk);
      }
    });

    // 3. Cinched vivid crimson woven ribbon bow with two plump loops and central knot!
    S.line_(() => {
      S.grp(() => {
        // Wrapped waist band cinching the wheat tightly
        S.box(0, 0.2, -0.5, 6.4, 3.8, 2.6, red);
        // Center bow knot cushion
        S.ell(0, 4.0, -0.5, 3.0, 2.1, 2.8, redLit);
        // Left & right folded bow loops
        S.ell(-7.2, 3.4, 0.2, 5.6, 2.2, 3.6, red);
        S.ell(7.2, 3.4, 0.2, 5.6, 2.2, 3.6, red);
      });
    });

    // 4. Two gently swaying curved crimson ribbon tails fluttering down in front of the wheat sheaf
    S.line_(() => {
      for (const s of [-1, 1]) {
        const lag = sway * (s < 0 ? 1.0 : 0.85);
        S.chain([
          [s * 1.6, 4.2, -2.5],
          [s * (4.4 + lag * 16), 4.6, -9.8],
          [s * (6.2 + lag * 28), 4.8, -17.5]
        ], 2.2, 1.5, red);
      }
    });

    // Crisp sunlit sparkles twinkling over the golden wheat ring & lower sheaf
    S.tw(t, 4, [-7.5, 3.0, 21.5], hx("#fff3a0"));
    S.tw(t, 20, [8.2, 3.2, 16.0], hx("#ffe466"));
    S.tw(t, 36, [-4.5, 3.5, -14.0], hx("#fff3a0"));
    S.end();
  }

  function render(t) {
    prims = []; sparks = []; curM = null; curT = null; nid = 0; gid = 0; strong = false;
    build(t);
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
          if (dep[y * size + x] >= far || !hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) {
            nx = M[0] * hnx + M[1] * hny + M[2] * hnz;
            ny = M[3] * hnx + M[4] * hny + M[5] * hnz;
            nz = M[6] * hnx + M[7] * hny + M[8] * hnz;
          }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnz); if (!r) continue; }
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
return woven_wheat_harvest_knot_iso;
}
]);
